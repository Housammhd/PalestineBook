import type {
  AuthStatus,
  DesignAnnotation,
  ReaderInquiry,
  SiteContent,
} from '../shared/types';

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

export const api = {
  getContent(): Promise<SiteContent> {
    return requestJson<SiteContent>('/api/content');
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

  getAuthStatus(token?: string | null): Promise<AuthStatus> {
    return requestJson<AuthStatus>('/api/auth/status', {}, token);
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
