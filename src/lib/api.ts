import type {
  AuthStatus,
  DesignAnnotation,
  ReaderInquiry,
  SiteContent,
} from '../shared/types';
import { DEFAULT_SITE_CONTENT } from '../shared/defaultContent';

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(url, {
    ...options,
    headers,
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    const errMsg =
      data && typeof data === 'object' && 'error' in data && typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed (${res.status})`;
    throw new Error(errMsg);
  }
  return data as T;
}

const STATIC_DRAFT_KEY = 'palestine1893_static_draft_v1';
const STATIC_NOTES_KEY = 'palestine1893_static_notes_v1';

function isValidSiteContent(value: unknown): value is SiteContent {
  if (!value || typeof value !== 'object') return false;
  const obj = value as Partial<SiteContent>;
  return Boolean(
    obj.siteCopy &&
      Array.isArray(obj.chapters) &&
      Array.isArray(obj.plates) &&
      Array.isArray(obj.routeStops) &&
      Array.isArray(obj.editions) &&
      obj.theme,
  );
}

function loadStaticDraft(): SiteContent | null {
  try {
    const raw = window.localStorage.getItem(STATIC_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return isValidSiteContent(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function fetchStaticContent(): Promise<SiteContent> {
  const localDraft = loadStaticDraft();
  if (localDraft) {
    return localDraft;
  }
  try {
    const res = await fetch('./content.json');
    if (res.ok) {
      const parsed = (await res.json()) as unknown;
      if (isValidSiteContent(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to bundled default edition content
  }
  return DEFAULT_SITE_CONTENT;
}

export const api = {
  async getContent(): Promise<SiteContent> {
    try {
      const data = await requestJson<SiteContent>('/api/content');
      if (isValidSiteContent(data)) {
        return data;
      }
    } catch {
      // Static hosts (e.g. GitHub Pages) do not run the Express /api server
    }
    return fetchStaticContent();
  },

  saveStaticDraft(content: SiteContent): SiteContent {
    const updated: SiteContent = {
      ...content,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STATIC_DRAFT_KEY, JSON.stringify(updated));
    return updated;
  },

  async resetStaticDraft(): Promise<SiteContent> {
    window.localStorage.removeItem(STATIC_DRAFT_KEY);
    return fetchStaticContent();
  },

  hasStaticDraft(): boolean {
    return loadStaticDraft() !== null;
  },

  getStaticAnnotations(): DesignAnnotation[] {
    try {
      const raw = window.localStorage.getItem(STATIC_NOTES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? (parsed as DesignAnnotation[]) : [];
    } catch {
      return [];
    }
  },

  saveStaticAnnotations(notes: DesignAnnotation[]): void {
    window.localStorage.setItem(STATIC_NOTES_KEY, JSON.stringify(notes));
  },

  saveContent(content: SiteContent, token: string): Promise<SiteContent> {
    return requestJson<SiteContent>(
      '/api/content',
      { method: 'PUT', body: JSON.stringify(content) },
      token,
    );
  },

  resetContent(token: string): Promise<SiteContent> {
    return requestJson<SiteContent>('/api/content/reset', { method: 'POST' }, token);
  },

  async getAuthStatus(token?: string | null): Promise<AuthStatus> {
    try {
      const data = await requestJson<AuthStatus>('/api/auth/status', {}, token);
      if (data && typeof data === 'object' && typeof data.authenticated === 'boolean') {
        return data;
      }
    } catch {
      // No Express backend available (static hosting)
    }
    return {
      authenticated: false,
      needsSetup: false,
      envConfigured: false,
      staticHost: true,
    };
  },

  setupAdmin(password: string): Promise<{ token: string; message: string }> {
    return requestJson<{ token: string; message: string }>('/api/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  },

  loginAdmin(password: string): Promise<{ token: string }> {
    return requestJson<{ token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  },

  logoutAdmin(token: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }, token);
  },

  uploadImage(
    file: File,
    token: string,
  ): Promise<{ url: string }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read selected file.'));
      reader.onload = async () => {
        try {
          const dataBase64 = typeof reader.result === 'string' ? reader.result : '';
          const result = await requestJson<{ url: string }>(
            '/api/upload',
            {
              method: 'POST',
              body: JSON.stringify({
                mimeType: file.type,
                dataBase64,
              }),
            },
            token,
          );
          resolve(result);
        } catch (err) {
          reject(err);
        }
      };
      reader.readAsDataURL(file);
    });
  },

  getAnnotations(token: string): Promise<DesignAnnotation[]> {
    return requestJson<DesignAnnotation[]>('/api/annotations', {}, token);
  },

  createAnnotation(
    payload: Omit<DesignAnnotation, 'id' | 'number' | 'createdAt' | 'resolved'>,
    token: string,
  ): Promise<DesignAnnotation> {
    return requestJson<DesignAnnotation>(
      '/api/annotations',
      { method: 'POST', body: JSON.stringify(payload) },
      token,
    );
  },

  updateAnnotation(
    id: string,
    payload: { comment?: string; resolved?: boolean },
    token: string,
  ): Promise<DesignAnnotation> {
    return requestJson<DesignAnnotation>(
      `/api/annotations/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token,
    );
  },

  deleteAnnotation(id: string, token: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(
      `/api/annotations/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token,
    );
  },

  clearAnnotations(token: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>('/api/annotations', { method: 'DELETE' }, token);
  },

  submitInquiry(payload: {
    name: string;
    email: string;
    topic: ReaderInquiry['topic'];
    editionInterest?: string;
    message: string;
  }): Promise<{ id: string; message: string }> {
    return requestJson<{ id: string; message: string }>('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getInquiries(token: string): Promise<ReaderInquiry[]> {
    return requestJson<ReaderInquiry[]>('/api/inquiries', {}, token);
  },

  deleteInquiry(id: string, token: string): Promise<{ ok: boolean }> {
    return requestJson<{ ok: boolean }>(
      `/api/inquiries/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token,
    );
  },
};
