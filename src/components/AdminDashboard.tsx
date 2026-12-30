import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ClipboardCopy,
  Download,
  Eye,
  Lock,
  LogOut,
  Pin,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AuthStatus,
  ChapterPreview,
  DesignAnnotation,
  EngravingPlate,
  PurchaseEdition,
  ReaderInquiry,
  SiteContent,
  ThemeSettings,
} from '../shared/types';
import { api } from '../lib/api';
import { formatAnnotationsAsPrompt } from './AnnotationOverlay';

interface AdminDashboardProps {
  content: SiteContent;
  token: string | null;
  staticStudioMode: boolean;
  annotations: DesignAnnotation[];
  onTokenChange: (token: string | null) => void;
  onStaticStudioModeChange: (enabled: boolean) => void;
  onContentSaved: (updated: SiteContent) => void;
  onLiveThemePreview: (theme: ThemeSettings) => void;
  onAnnotationsChange: (next: DesignAnnotation[]) => void;
  onBackToSite: (enableAnnotationMode?: boolean) => void;
}

type AdminTab = 'editions' | 'copy' | 'chapters' | 'theme' | 'notes';

const DEFAULT_THEME: ThemeSettings = {
  bgCanvas: '#F7F1E3',
  bgSecondary: '#EFE6D5',
  accentPrimary: '#9E4A36',
  accentSecondary: '#3D4C3A',
  inkDark: '#222629',
  borderBrass: '#C59B48',
  fontScale: 1,
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  content,
  token,
  staticStudioMode,
  annotations,
  onTokenChange,
  onStaticStudioModeChange,
  onContentSaved,
  onLiveThemePreview,
  onAnnotationsChange,
  onBackToSite,
}) => {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('editions');
  const [draft, setDraft] = useState<SiteContent>(content);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [inquiries, setInquiries] = useState<ReaderInquiry[]>([]);
  const [uploadingPlateId, setUploadingPlateId] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    setDraft(content);
    setDirty(false);
  }, [content]);

  useEffect(() => {
    api
      .getAuthStatus(token)
      .then((status) => {
        setAuthStatus(status);
        if (!status.authenticated && token) {
          onTokenChange(null);
        }
      })
      .catch(() => {
        setAuthStatus({ authenticated: false, needsSetup: false, envConfigured: false });
      });
  }, [token, onTokenChange]);

  useEffect(() => {
    if (!token) return;
    api.getInquiries(token).then(setInquiries).catch(() => {});
    api.getAnnotations(token).then(onAnnotationsChange).catch(() => {});
  }, [token, onAnnotationsChange]);

  const updateDraft = (updater: (prev: SiteContent) => SiteContent) => {
    setDraft((prev) => {
      const next = updater(prev);
      return next;
    });
    setDirty(true);
    setSaveNotice(null);
    setSaveError(null);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      if (authStatus?.needsSetup) {
        if (password.length < 8) {
          throw new Error('Please choose a passphrase of at least 8 characters.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passphrases do not match.');
        }
        const res = await api.setupAdmin(password);
        onTokenChange(res.token);
        setPassword('');
        setConfirmPassword('');
      } else {
        const res = await api.loginAdmin(password);
        onTokenChange(res.token);
        setPassword('');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await api.logoutAdmin(token).catch(() => {});
      onTokenChange(null);
    }
    if (staticStudioMode) {
      onStaticStudioModeChange(false);
    }
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setSaveError(null);
    setSaveNotice(null);
    try {
      if (staticStudioMode && !token) {
        const saved = api.saveStaticDraft(draft);
        onContentSaved(saved);
        setDirty(false);
        setSaveNotice(
          'Saved to your browser draft. Click "Download content.json" and commit it to data/content.json in GitHub to publish for all visitors.',
        );
        return;
      }
      if (!token) return;
      const saved = await api.saveContent(draft, token);
      onContentSaved(saved);
      setDirty(false);
      setSaveNotice('All changes saved and published.');
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadContentJson = () => {
    const payload: SiteContent = {
      ...draft,
      updatedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'content.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setSaveNotice(
      'Downloaded content.json. Replace data/content.json in your GitHub repository and push to publish.',
    );
  };

  const handleResetStaticDraft = async () => {
    const fresh = await api.resetStaticDraft();
    onContentSaved(fresh);
    onLiveThemePreview(fresh.theme);
    setDirty(false);
    setSaveNotice('Reverted local browser draft back to the published repository edition.');
  };

  const handlePlateFileUpload = async (plateId: string, file: File | undefined) => {
    if (!file) return;
    if (staticStudioMode && !token) {
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
        setSaveError('Please choose a JPG, PNG, WebP, or GIF image.');
        return;
      }
      if (file.size > 1.5 * 1024 * 1024) {
        setSaveError(
          'In Static Mode, please keep inline preview images under 1.5 MB—or place larger scans inside src/assets/images/ and reference /src/assets/images/your-file.jpg.',
        );
        return;
      }
      setUploadingPlateId(plateId);
      setSaveError(null);
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (dataUrl.startsWith('data:image/')) {
          updateDraft((prev) => ({
            ...prev,
            plates: prev.plates.map((p) => (p.id === plateId ? { ...p, imageUrl: dataUrl } : p)),
          }));
        }
        setUploadingPlateId(null);
      };
      reader.onerror = () => {
        setSaveError('Could not read selected image file.');
        setUploadingPlateId(null);
      };
      reader.readAsDataURL(file);
      return;
    }
    if (!token) return;
    setUploadingPlateId(plateId);
    setSaveError(null);
    try {
      const { url } = await api.uploadImage(file, token);
      updateDraft((prev) => ({
        ...prev,
        plates: prev.plates.map((p) => (p.id === plateId ? { ...p, imageUrl: url } : p)),
      }));
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingPlateId(null);
    }
  };

  // --- Editions helpers ---
  const addEdition = () => {
    const newItem: PurchaseEdition = {
      id: `edition-${Date.now()}`,
      platformName: 'Direct Press',
      editionType: 'New Edition Format',
      price: '$24',
      description: 'Describe this edition format, paper stock, or digital features.',
      specs: ['248 Pages', 'Restored 1893 Engravings'],
      externalUrl: '',
      buttonText: 'Buy Now',
      comingSoonLabel: 'Coming Soon — Join the Waitlist',
      enabled: true,
      featured: false,
    };
    updateDraft((prev) => ({ ...prev, editions: [...prev.editions, newItem] }));
  };

  const moveEdition = (index: number, direction: -1 | 1) => {
    updateDraft((prev) => {
      const targetIdx = index + direction;
      if (targetIdx < 0 || targetIdx >= prev.editions.length) return prev;
      const copy = [...prev.editions];
      const [item] = copy.splice(index, 1);
      copy.splice(targetIdx, 0, item);
      return { ...prev, editions: copy };
    });
  };

  // --- Chapters helpers ---
  const addChapter = () => {
    const newChap: ChapterPreview = {
      id: `chapter-${Date.now()}`,
      numeral: `Chapter ${draft.chapters.length}`,
      title: 'New Chapter Excerpt',
      subtitle: 'Historical Subtitle',
      dateLocation: 'Ottoman Palestine · 1893',
      pageRange: 'pp. 143–170',
      openingQuote: 'Enter an evocative opening line from Klement’s manuscript...',
      paragraphs: ['Enter the first translated paragraph of this chapter preview...'],
      translatorFootnote: '',
    };
    updateDraft((prev) => ({ ...prev, chapters: [...prev.chapters, newChap] }));
  };

  // --- Plates helpers ---
  const addPlate = () => {
    const newPlate: EngravingPlate = {
      id: `plate-${Date.now()}`,
      title: 'New Archival Engraving',
      caption: 'NEW ARCHIVAL ENGRAVING',
      pageRef: `Plate ${draft.plates.length + 1}`,
      chapterId: draft.chapters[0]?.id || 'foreword',
      imageUrl: '',
      historicalNote: 'Brief historical note about this 1893 woodcut plate.',
    };
    updateDraft((prev) => ({ ...prev, plates: [...prev.plates, newPlate] }));
  };

  // --- Theme helper ---
  const handleThemeField = <K extends keyof ThemeSettings>(key: K, value: ThemeSettings[K]) => {
    const nextTheme: ThemeSettings = { ...draft.theme, [key]: value };
    updateDraft((prev) => ({ ...prev, theme: nextTheme }));
    onLiveThemePreview(nextTheme);
  };

  // --- Export Notes as Prompt ---
  const handleCopyPrompt = async () => {
    const text = formatAnnotationsAsPrompt(annotations);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  // --- Unauthenticated Login / First-Run Claim View ---
  if (!token && !staticStudioMode) {
    if (authStatus?.staticHost) {
      return (
        <div className="min-h-screen parchment-surface flex flex-col items-center justify-center px-6 py-12">
          <div className="w-full max-w-md brass-frame p-8 sm:p-10 shadow-lg space-y-5">
            <div
              className="flex items-center justify-between gap-4 pb-4 border-b"
              style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)' }}
            >
              <button
                type="button"
                onClick={() => onBackToSite(false)}
                className="inline-flex items-center gap-1.5 text-xs font-medium opacity-75 hover:opacity-100 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Publication</span>
              </button>
              <Lock className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
            </div>

            <h1 className="font-display text-3xl font-semibold">Editorial Studio (Static Mode)</h1>
            <p className="text-sm leading-relaxed opacity-85">
              GitHub Pages serves a static copy of the site without a Node.js server. You can open the Editorial Studio right here to edit buy links, copy, chapters, plates, colors, and live Design Annotations in your browser.
            </p>
            <p className="text-sm leading-relaxed opacity-80">
              When ready to publish your edits for all visitors, click <span className="font-medium">Download content.json</span> and replace <span className="font-mono-ref">data/content.json</span> in your GitHub repository.
            </p>
            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onStaticStudioModeChange(true)}
                className="w-full py-3 text-sm font-medium text-[#F7F1E3] transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                Open Editorial Studio
              </button>
              <button
                type="button"
                onClick={() => onBackToSite(false)}
                className="w-full py-2.5 text-sm font-medium border transition-colors hover:opacity-80 cursor-pointer"
                style={{ borderColor: 'var(--border-brass)' }}
              >
                Back to the Book
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen parchment-surface flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md brass-frame p-8 sm:p-10 shadow-lg">
          <div className="flex items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)' }}>
            <button
              type="button"
              onClick={() => onBackToSite(false)}
              className="inline-flex items-center gap-1.5 text-xs font-medium opacity-75 hover:opacity-100 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Publication</span>
            </button>
            <Lock className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
          </div>

          <h1 className="mt-6 font-display text-3xl font-semibold">
            {authStatus?.needsSetup ? 'Claim Admin Editorial Desk' : 'Admin Editorial Desk'}
          </h1>

          <p className="mt-2 text-sm leading-relaxed opacity-80">
            {authStatus?.needsSetup
              ? 'No ADMIN_PASSWORD secret is configured yet. Create your initial admin passphrase below (stored securely hashed on the server) to manage editions, copy, plates, and live design notes.'
              : 'Sign in with your editorial passphrase to edit purchase links, book copy, woodcut plates, theme colors, and visual design notes.'}
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-mono-ref uppercase tracking-wider mb-1.5"
              >
                {authStatus?.needsSetup ? 'Choose Admin Passphrase (min. 8 chars)' : 'Admin Passphrase'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter passphrase"
                className="w-full px-3.5 py-2.5 text-sm border bg-transparent focus:outline-none focus:border-[var(--accent-primary)]"
                style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 65%, transparent)' }}
              />
            </div>

            {authStatus?.needsSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-mono-ref uppercase tracking-wider mb-1.5"
                >
                  Confirm Passphrase
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter passphrase"
                  className="w-full px-3.5 py-2.5 text-sm border bg-transparent focus:outline-none focus:border-[var(--accent-primary)]"
                  style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 65%, transparent)' }}
                />
              </div>
            )}

            {authError && (
              <p className="text-sm font-medium" style={{ color: 'var(--accent-primary)' }} role="alert">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting || authStatus === null}
              className="w-full py-3 text-sm font-medium text-[#F7F1E3] transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              {authSubmitting
                ? 'Verifying...'
                : authStatus?.needsSetup
                  ? 'Save Passphrase & Enter Dashboard'
                  : 'Sign In to Dashboard'}
            </button>
          </form>

          <p className="mt-6 pt-4 border-t text-xs opacity-65 leading-relaxed" style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 35%, transparent)' }}>
            Tip: You can override this anytime by setting <span className="font-mono-ref">ADMIN_PASSWORD</span> in your environment secrets.
          </p>
        </div>
      </div>
    );
  }

  // --- Authenticated Admin Dashboard ---
  return (
    <div className="min-h-screen parchment-surface pb-20">
      {/* Admin Top Header */}
      <header
        className="sticky top-0 z-40 border-b backdrop-blur-sm"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 96%, transparent)',
          borderColor: 'color-mix(in srgb, var(--border-brass) 50%, transparent)',
        }}
      >
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onBackToSite(false)}
              className="inline-flex items-center gap-1.5 text-sm font-medium hover:opacity-75 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>View Site</span>
            </button>
            <span aria-hidden="true" className="opacity-30">|</span>
            <h1 className="font-display text-2xl font-semibold whitespace-nowrap">
              Editorial CMS
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onBackToSite(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                borderColor: 'var(--border-brass)',
                backgroundColor: 'var(--bg-secondary)',
              }}
            >
              <Pin className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
              <span>Open Live Annotation Mode</span>
            </button>

            <button
              type="button"
              onClick={handleSaveAll}
              disabled={saving || !dirty}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#F7F1E3] disabled:opacity-45 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {saving
                  ? 'Saving...'
                  : dirty
                    ? staticStudioMode && !token
                      ? 'Save Local Draft'
                      : 'Save Changes'
                    : 'Saved'}
              </span>
            </button>

            {staticStudioMode && !token && (
              <button
                type="button"
                onClick={handleDownloadContentJson}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#F7F1E3] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-secondary)' }}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download content.json</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border opacity-80 hover:opacity-100 whitespace-nowrap shrink-0 cursor-pointer"
              style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 55%, transparent)' }}
              aria-label={staticStudioMode && !token ? 'Exit studio' : 'Sign out'}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{staticStudioMode && !token ? 'Exit Studio' : 'Sign Out'}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 pt-8">
        {staticStudioMode && !token && (
          <div
            className="mb-6 p-4 border flex flex-wrap items-center justify-between gap-3 text-xs leading-relaxed"
            style={{
              borderColor: 'var(--border-brass)',
              backgroundColor: 'var(--bg-secondary)',
            }}
          >
            <p className="max-w-3xl">
              <span className="font-semibold">GitHub Pages Static Mode:</span> Edits preview immediately in this browser. To publish changes for all visitors, click <span className="font-semibold">Download content.json</span> and replace <span className="font-mono-ref">data/content.json</span> in your repository.
            </p>
            {api.hasStaticDraft() && (
              <button
                type="button"
                onClick={handleResetStaticDraft}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border font-medium whitespace-nowrap shrink-0 cursor-pointer"
                style={{ borderColor: 'var(--border-brass)', backgroundColor: 'var(--bg-canvas)' }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Local Draft</span>
              </button>
            )}
          </div>
        )}
        {/* Status Banners */}
        {saveNotice && (
          <div
            className="mb-6 p-3.5 border text-sm flex items-center gap-2"
            style={{
              borderColor: 'var(--accent-secondary)',
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--accent-secondary)',
            }}
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{saveNotice}</span>
          </div>
        )}
        {saveError && (
          <div
            className="mb-6 p-3.5 border text-sm"
            style={{
              borderColor: 'var(--accent-primary)',
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--accent-primary)',
            }}
            role="alert"
          >
            {saveError}
          </div>
        )}

        {/* Admin Section Tabs */}
        <div
          role="tablist"
          className="flex items-center gap-2 overflow-x-auto pb-2 border-b"
          style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)' }}
        >
          {(
            [
              { id: 'editions', label: `Buy Links & Pricing (${draft.editions.length})` },
              { id: 'copy', label: 'Site Copy & Hero' },
              { id: 'chapters', label: `Chapters & Engravings (${draft.chapters.length} / ${draft.plates.length})` },
              { id: 'theme', label: 'Theme & Colors' },
              { id: 'notes', label: `Design Notes (${annotations.filter((a) => !a.resolved).length}) & Inquiries (${inquiries.length})` },
            ] as Array<{ id: AdminTab; label: string }>
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className="px-4 py-2.5 text-sm font-medium border-b-2 -mb-[9px] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                style={{
                  borderBottomColor: active ? 'var(--accent-primary)' : 'transparent',
                  color: active ? 'var(--accent-primary)' : 'var(--ink-dark)',
                  opacity: active ? 1 : 0.72,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: EXTERNAL BUY LINKS & PRICING */}
        {activeTab === 'editions' && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-semibold">External Buy Links & Editions</h2>
                <p className="text-sm opacity-75">
                  Configure Gumroad, Amazon KDP, Lemon Squeezy, or direct links. Leave External URL empty to automatically show the “Coming Soon” waitlist button.
                </p>
              </div>
              <button
                type="button"
                onClick={addEdition}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#F7F1E3] cursor-pointer"
                style={{ backgroundColor: 'var(--accent-secondary)' }}
              >
                <Plus className="w-4 h-4" />
                <span>Add Edition</span>
              </button>
            </div>

            <div className="space-y-5">
              {draft.editions.map((edition, idx) => (
                <div key={edition.id} className="brass-frame p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b" style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 35%, transparent)' }}>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-ref text-xs opacity-60">#{idx + 1}</span>
                      <span className="font-display text-xl font-semibold">{edition.editionType}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer mr-2">
                        <input
                          type="checkbox"
                          checked={edition.enabled}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              editions: prev.editions.map((ed) =>
                                ed.id === edition.id ? { ...ed, enabled: e.target.checked } : ed,
                              ),
                            }))
                          }
                        />
                        <span>Visible</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer mr-2">
                        <input
                          type="checkbox"
                          checked={Boolean(edition.featured)}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              editions: prev.editions.map((ed) =>
                                ed.id === edition.id ? { ...ed, featured: e.target.checked } : ed,
                              ),
                            }))
                          }
                        />
                        <span>Recommended</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => moveEdition(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 border disabled:opacity-35 cursor-pointer"
                        style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 55%, transparent)' }}
                        aria-label="Move edition up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveEdition(idx, 1)}
                        disabled={idx === draft.editions.length - 1}
                        className="p-1.5 border disabled:opacity-35 cursor-pointer"
                        style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 55%, transparent)' }}
                        aria-label="Move edition down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            editions: prev.editions.filter((ed) => ed.id !== edition.id),
                          }))
                        }
                        className="p-1.5 border cursor-pointer"
                        style={{
                          borderColor: 'color-mix(in srgb, var(--accent-primary) 55%, transparent)',
                          color: 'var(--accent-primary)',
                        }}
                        aria-label="Delete edition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-mono-ref uppercase mb-1">Platform Name</label>
                      <input
                        type="text"
                        value={edition.platformName}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            editions: prev.editions.map((ed) =>
                              ed.id === edition.id ? { ...ed, platformName: e.target.value } : ed,
                            ),
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border bg-transparent"
                        style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono-ref uppercase mb-1">Edition Type</label>
                      <input
                        type="text"
                        value={edition.editionType}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            editions: prev.editions.map((ed) =>
                              ed.id === edition.id ? { ...ed, editionType: e.target.value } : ed,
                            ),
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border bg-transparent"
                        style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono-ref uppercase mb-1">Price</label>
                      <input
                        type="text"
                        value={edition.price}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            editions: prev.editions.map((ed) =>
                              ed.id === edition.id ? { ...ed, price: e.target.value } : ed,
                            ),
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border bg-transparent"
                        style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-1">
                      <label className="block text-xs font-mono-ref uppercase mb-1">External URL (https://...)</label>
                      <input
                        type="url"
                        value={edition.externalUrl}
                        placeholder="Leave blank for Coming Soon"
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            editions: prev.editions.map((ed) =>
                              ed.id === edition.id ? { ...ed, externalUrl: e.target.value } : ed,
                            ),
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border bg-transparent"
                        style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono-ref uppercase mb-1">Active Button Label</label>
                      <input
                        type="text"
                        value={edition.buttonText}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            editions: prev.editions.map((ed) =>
                              ed.id === edition.id ? { ...ed, buttonText: e.target.value } : ed,
                            ),
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border bg-transparent"
                        style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono-ref uppercase mb-1">Coming Soon Label</label>
                      <input
                        type="text"
                        value={edition.comingSoonLabel}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            editions: prev.editions.map((ed) =>
                              ed.id === edition.id ? { ...ed, comingSoonLabel: e.target.value } : ed,
                            ),
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border bg-transparent"
                        style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono-ref uppercase mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={edition.description}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          editions: prev.editions.map((ed) =>
                            ed.id === edition.id ? { ...ed, description: e.target.value } : ed,
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border bg-transparent"
                      style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: SITE COPY & HERO */}
        {activeTab === 'copy' && (
          <div className="mt-8 space-y-6">
            <div>
              <h2 className="font-display text-3xl font-semibold">Site Copy, Hero & Translator’s Note</h2>
              <p className="text-sm opacity-75">
                Update the book title, hero pull-quote, historical overview, translator’s note, proofreading status, and contact email.
              </p>
            </div>

            <div className="brass-frame p-6 space-y-5">
              <h3 className="font-display text-2xl font-semibold border-b pb-2" style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 35%, transparent)' }}>
                Hero & Title Block
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono-ref uppercase mb-1">Book Title</label>
                  <input
                    type="text"
                    value={draft.siteCopy.bookTitle}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        siteCopy: { ...prev.siteCopy, bookTitle: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border bg-transparent"
                    style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono-ref uppercase mb-1">Header Wordmark</label>
                  <input
                    type="text"
                    value={draft.siteCopy.brandMark}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        siteCopy: { ...prev.siteCopy, brandMark: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border bg-transparent"
                    style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono-ref uppercase mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={draft.siteCopy.bookSubtitle}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        siteCopy: { ...prev.siteCopy, bookSubtitle: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border bg-transparent"
                    style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono-ref uppercase mb-1">Author & Date Line</label>
                  <input
                    type="text"
                    value={draft.siteCopy.authorLine}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        siteCopy: { ...prev.siteCopy, authorLine: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border bg-transparent"
                    style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-ref uppercase mb-1">Hero Pull-Quote</label>
                <textarea
                  rows={2}
                  value={draft.siteCopy.heroQuote}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      siteCopy: { ...prev.siteCopy, heroQuote: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border bg-transparent"
                  style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono-ref uppercase mb-1">Frontispiece Plate</label>
                  <select
                    value={draft.siteCopy.frontispiecePlateId}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        siteCopy: { ...prev.siteCopy, frontispiecePlateId: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border"
                    style={{
                      borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)',
                      backgroundColor: 'var(--bg-canvas)',
                    }}
                  >
                    {draft.plates.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.pageRef})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono-ref uppercase mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={draft.siteCopy.contactEmail}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        siteCopy: { ...prev.siteCopy, contactEmail: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border bg-transparent"
                    style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                  />
                </div>
              </div>
            </div>

            <div className="brass-frame p-6 space-y-5">
              <h3 className="font-display text-2xl font-semibold border-b pb-2" style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 35%, transparent)' }}>
                About the Book & Translator’s Note
              </h3>
              <div>
                <label className="block text-xs font-mono-ref uppercase mb-1">About Heading</label>
                <input
                  type="text"
                  value={draft.siteCopy.aboutHeading}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      siteCopy: { ...prev.siteCopy, aboutHeading: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border bg-transparent"
                  style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-mono-ref uppercase mb-1">About Paragraphs (separate paragraphs with a blank line)</label>
                <textarea
                  rows={6}
                  value={draft.siteCopy.aboutParagraphs.join('\n\n')}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      siteCopy: {
                        ...prev.siteCopy,
                        aboutParagraphs: e.target.value
                          .split(/\n\s*\n/)
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border bg-transparent leading-relaxed"
                  style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono-ref uppercase mb-1">Translator’s Note Heading</label>
                  <input
                    type="text"
                    value={draft.siteCopy.translatorHeading}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        siteCopy: { ...prev.siteCopy, translatorHeading: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border bg-transparent"
                    style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono-ref uppercase mb-1">Translator / Desk Attribution</label>
                  <input
                    type="text"
                    value={draft.siteCopy.translatorName}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        siteCopy: { ...prev.siteCopy, translatorName: e.target.value },
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border bg-transparent"
                    style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-ref uppercase mb-1">Translator’s Note Paragraphs (blank line between paragraphs)</label>
                <textarea
                  rows={5}
                  value={draft.siteCopy.translatorParagraphs.join('\n\n')}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      siteCopy: {
                        ...prev.siteCopy,
                        translatorParagraphs: e.target.value
                          .split(/\n\s*\n/)
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border bg-transparent leading-relaxed"
                  style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                />
              </div>

              <div>
                <label className="block text-xs font-mono-ref uppercase mb-1">Proofreading & Archival Status Note</label>
                <textarea
                  rows={2}
                  value={draft.siteCopy.proofreadingNote}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      siteCopy: { ...prev.siteCopy, proofreadingNote: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 text-sm border bg-transparent"
                  style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CHAPTERS & ENGRAVINGS MANAGER */}
        {activeTab === 'chapters' && (
          <div className="mt-8 space-y-10">
            {/* Chapters Section */}
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-3xl font-semibold">Chapter Previews</h2>
                  <p className="text-sm opacity-75">
                    Edit translated excerpts shown in the interactive book-spread reader.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addChapter}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#F7F1E3] cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-secondary)' }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Chapter</span>
                </button>
              </div>

              {draft.chapters.map((chapter) => (
                <div key={chapter.id} className="brass-frame p-6 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-2xl font-semibold">
                      {chapter.numeral} — {chapter.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((prev) => ({
                          ...prev,
                          chapters: prev.chapters.filter((c) => c.id !== chapter.id),
                        }))
                      }
                      className="inline-flex items-center gap-1 text-xs cursor-pointer"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-mono-ref uppercase mb-1">Numeral</label>
                      <input
                        type="text"
                        value={chapter.numeral}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            chapters: prev.chapters.map((c) =>
                              c.id === chapter.id ? { ...c, numeral: e.target.value } : c,
                            ),
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border bg-transparent"
                        style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-mono-ref uppercase mb-1">Title</label>
                      <input
                        type="text"
                        value={chapter.title}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            chapters: prev.chapters.map((c) =>
                              c.id === chapter.id ? { ...c, title: e.target.value } : c,
                            ),
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border bg-transparent"
                        style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-mono-ref uppercase mb-1">Page Range</label>
                      <input
                        type="text"
                        value={chapter.pageRange}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            chapters: prev.chapters.map((c) =>
                              c.id === chapter.id ? { ...c, pageRange: e.target.value } : c,
                            ),
                          }))
                        }
                        className="w-full px-3 py-2 text-sm border bg-transparent"
                        style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono-ref uppercase mb-1">Chapter Excerpt Paragraphs (blank line between paragraphs)</label>
                    <textarea
                      rows={5}
                      value={chapter.paragraphs.join('\n\n')}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          chapters: prev.chapters.map((c) =>
                            c.id === chapter.id
                              ? {
                                  ...c,
                                  paragraphs: e.target.value
                                    .split(/\n\s*\n/)
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                }
                              : c,
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border bg-transparent leading-relaxed"
                      style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Woodcut Engravings Section */}
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-3xl font-semibold">1893 Woodcut Plates & Uploads</h2>
                  <p className="text-sm opacity-75">
                    Upload scanned plate images directly to the server or paste verified image URLs, update captions, and assign page references.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addPlate}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#F7F1E3] cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-secondary)' }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Plate</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {draft.plates.map((plate) => (
                  <div key={plate.id} className="brass-frame p-5 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-semibold truncate">{plate.title}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            plates: prev.plates.filter((p) => p.id !== plate.id),
                          }))
                        }
                        className="text-xs inline-flex items-center gap-1 shrink-0 cursor-pointer"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-mono-ref uppercase mb-1">Plate Title</label>
                        <input
                          type="text"
                          value={plate.title}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              plates: prev.plates.map((p) =>
                                p.id === plate.id ? { ...p, title: e.target.value } : p,
                              ),
                            }))
                          }
                          className="w-full px-3 py-1.5 text-sm border bg-transparent"
                          style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono-ref uppercase mb-1">Page Reference</label>
                        <input
                          type="text"
                          value={plate.pageRef}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              plates: prev.plates.map((p) =>
                                p.id === plate.id ? { ...p, pageRef: e.target.value } : p,
                              ),
                            }))
                          }
                          className="w-full px-3 py-1.5 text-sm border bg-transparent"
                          style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-mono-ref uppercase mb-1">Plate Caption</label>
                        <input
                          type="text"
                          value={plate.caption}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              plates: prev.plates.map((p) =>
                                p.id === plate.id ? { ...p, caption: e.target.value } : p,
                              ),
                            }))
                          }
                          className="w-full px-3 py-1.5 text-sm border bg-transparent"
                          style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono-ref uppercase mb-1">Linked Chapter</label>
                        <select
                          value={plate.chapterId}
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              plates: prev.plates.map((p) =>
                                p.id === plate.id ? { ...p, chapterId: e.target.value } : p,
                              ),
                            }))
                          }
                          className="w-full px-3 py-1.5 text-sm border"
                          style={{
                            borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)',
                            backgroundColor: 'var(--bg-canvas)',
                          }}
                        >
                          {draft.chapters.map((ch) => (
                            <option key={ch.id} value={ch.id}>
                              {ch.numeral} — {ch.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono-ref uppercase mb-1">Image URL or Upload Scan</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={plate.imageUrl}
                          placeholder="/uploads/... or https://..."
                          onChange={(e) =>
                            updateDraft((prev) => ({
                              ...prev,
                              plates: prev.plates.map((p) =>
                                p.id === plate.id ? { ...p, imageUrl: e.target.value } : p,
                              ),
                            }))
                          }
                          className="flex-1 px-3 py-1.5 text-xs font-mono-ref border bg-transparent"
                          style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                        />
                        <label
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border cursor-pointer whitespace-nowrap shrink-0"
                          style={{
                            borderColor: 'var(--border-brass)',
                            backgroundColor: 'var(--bg-secondary)',
                          }}
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingPlateId === plate.id ? 'Uploading...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="hidden"
                            onChange={(e) => handlePlateFileUpload(plate.id, e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-mono-ref uppercase mb-1">Historical Note</label>
                      <textarea
                        rows={2}
                        value={plate.historicalNote}
                        onChange={(e) =>
                          updateDraft((prev) => ({
                            ...prev,
                            plates: prev.plates.map((p) =>
                              p.id === plate.id ? { ...p, historicalNote: e.target.value } : p,
                            ),
                          }))
                        }
                        className="w-full px-3 py-1.5 text-xs border bg-transparent"
                        style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: THEME & COLORS TWEAKER */}
        {activeTab === 'theme' && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-semibold">Theme, Palette & Typography Scale</h2>
                <p className="text-sm opacity-75">
                  Adjust the Levantine heritage colors and base reading scale with instant live preview. Click Save Changes to persist.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  updateDraft((prev) => ({ ...prev, theme: DEFAULT_THEME }));
                  onLiveThemePreview(DEFAULT_THEME);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border cursor-pointer"
                style={{ borderColor: 'var(--border-brass)' }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore 1893 Defaults</span>
              </button>
            </div>

            <div className="brass-frame p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {(
                  [
                    { key: 'bgCanvas', label: 'Primary Parchment Canvas' },
                    { key: 'bgSecondary', label: 'Aged Folio Secondary' },
                    { key: 'accentPrimary', label: 'Primary Accent (Terracotta)' },
                    { key: 'accentSecondary', label: 'Secondary Accent (Cedar Olive)' },
                    { key: 'inkDark', label: 'Ottoman Charcoal Ink' },
                    { key: 'borderBrass', label: 'Burnished Brass Border' },
                  ] as Array<{ key: Exclude<keyof ThemeSettings, 'fontScale'>; label: string }>
                ).map(({ key, label }) => (
                  <div key={key} className="p-4 border space-y-2" style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)' }}>
                    <label className="block text-xs font-mono-ref uppercase">{label}</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={draft.theme[key]}
                        onChange={(e) => handleThemeField(key, e.target.value)}
                        className="w-10 h-10 border cursor-pointer bg-transparent"
                      />
                      <input
                        type="text"
                        value={draft.theme[key]}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (/^#[0-9a-fA-F]{0,6}$/.test(val)) {
                            updateDraft((prev) => ({
                              ...prev,
                              theme: { ...prev.theme, [key]: val },
                            }));
                            if (/^#[0-9a-fA-F]{6}$/.test(val)) {
                              onLiveThemePreview({ ...draft.theme, [key]: val });
                            }
                          }
                        }}
                        className="flex-1 px-2.5 py-1.5 text-sm font-mono-ref border bg-transparent"
                        style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 55%, transparent)' }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t" style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 35%, transparent)' }}>
                <div className="flex items-center justify-between">
                  <label htmlFor="font-scale-range" className="text-xs font-mono-ref uppercase">
                    Typography Scale
                  </label>
                  <span className="text-sm font-mono-ref font-medium">
                    {Math.round(draft.theme.fontScale * 100)}%
                  </span>
                </div>
                <input
                  id="font-scale-range"
                  type="range"
                  min={0.9}
                  max={1.15}
                  step={0.01}
                  value={draft.theme.fontScale}
                  onChange={(e) => handleThemeField('fontScale', Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--accent-primary)] cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: DESIGN NOTES & READER INQUIRIES */}
        {activeTab === 'notes' && (
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Pinned Design Notes */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-3xl font-semibold">Pinned Design Notes</h2>
                  <p className="text-sm opacity-75">
                    Visual annotations pinned directly on the public pages.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onBackToSite(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border cursor-pointer"
                    style={{ borderColor: 'var(--border-brass)' }}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Pin New Notes</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    disabled={annotations.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#F7F1E3] disabled:opacity-45 cursor-pointer"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  >
                    {copiedPrompt ? <Check className="w-3.5 h-3.5" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
                    <span>{copiedPrompt ? 'Copied Prompt' : 'Export Notes as Prompt'}</span>
                  </button>
                </div>
              </div>

              {annotations.length === 0 ? (
                <div className="brass-frame p-6 text-sm opacity-75">
                  No design notes pinned yet. Click “Pin New Notes” to open the live site in Annotation Mode.
                </div>
              ) : (
                <div className="space-y-3">
                  {annotations.map((note) => (
                    <div key={note.id} className="brass-frame p-4 flex items-start justify-between gap-4">
                      <div className="min-w-0 space-y-1">
                        <p className="text-xs font-mono-ref" style={{ color: 'var(--accent-primary)' }}>
                          #{note.number} · {note.section}
                        </p>
                        <p className={`text-sm ${note.resolved ? 'line-through opacity-60' : ''}`}>
                          {note.comment}
                        </p>
                        <p className="text-[11px] font-mono-ref opacity-60 truncate">
                          {note.selector}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={async () => {
                            if (staticStudioMode && !token) {
                              const nextList = annotations.map((a) =>
                                a.id === note.id ? { ...a, resolved: !a.resolved } : a,
                              );
                              api.saveStaticAnnotations(nextList);
                              onAnnotationsChange(nextList);
                              return;
                            }
                            if (!token) return;
                            const updated = await api.updateAnnotation(
                              note.id,
                              { resolved: !note.resolved },
                              token,
                            );
                            onAnnotationsChange(
                              annotations.map((a) => (a.id === note.id ? updated : a)),
                            );
                          }}
                          className="text-xs underline underline-offset-2 cursor-pointer"
                        >
                          {note.resolved ? 'Reopen' : 'Resolve'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (staticStudioMode && !token) {
                              const nextList = annotations.filter((a) => a.id !== note.id);
                              api.saveStaticAnnotations(nextList);
                              onAnnotationsChange(nextList);
                              return;
                            }
                            if (!token) return;
                            await api.deleteAnnotation(note.id, token);
                            onAnnotationsChange(annotations.filter((a) => a.id !== note.id));
                          }}
                          className="opacity-70 hover:opacity-100 cursor-pointer"
                          aria-label={`Delete design note ${note.number}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Reader Waitlist & Inquiries */}
            <div className="lg:col-span-5 space-y-4">
              <div>
                <h2 className="font-display text-3xl font-semibold">Reader Inquiries & Waitlist</h2>
                <p className="text-sm opacity-75">
                  {staticStudioMode && !token
                    ? 'On GitHub Pages static hosting, inquiries open directly to your editorial email address.'
                    : 'Submissions from the public waitlist and correspondence form.'}
                </p>
              </div>

              {inquiries.length === 0 ? (
                <div className="brass-frame p-6 text-sm opacity-75">
                  {staticStudioMode && !token
                    ? `Reader waitlist and correspondence messages are routed directly to ${draft.siteCopy.contactEmail} in static mode.`
                    : 'No waitlist signups or reader inquiries submitted yet.'}
                </div>
              ) : (
                <div className="space-y-3">
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="brass-frame p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sm">{inq.name}</span>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!token) return;
                            await api.deleteInquiry(inq.id, token);
                            setInquiries((prev) => prev.filter((item) => item.id !== inq.id));
                          }}
                          className="opacity-65 hover:opacity-100 cursor-pointer"
                          aria-label={`Delete inquiry from ${inq.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs font-mono-ref opacity-75">
                        {inq.email} · {inq.topic}
                        {inq.editionInterest ? ` · ${inq.editionInterest}` : ''}
                      </p>
                      {inq.message && <p className="text-xs leading-relaxed opacity-85">{inq.message}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
