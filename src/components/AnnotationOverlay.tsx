import React, { useEffect, useState } from 'react';
import {
  Check,
  ClipboardCopy,
  MessageSquarePlus,
  Pin,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import type { DesignAnnotation } from '../shared/types';
import { api } from '../lib/api';

interface AnnotationOverlayProps {
  token: string | null;
  staticMode?: boolean;
  annotations: DesignAnnotation[];
  annotationMode: boolean;
  onToggleMode: (enabled: boolean) => void;
  onAnnotationsChange: (next: DesignAnnotation[]) => void;
  onGoToAdmin: () => void;
}

interface PendingPin {
  section: string;
  selector: string;
  elementText: string;
  xPercent: number;
  yPx: number;
  clientX: number;
  clientY: number;
}

function buildElementSelector(el: HTMLElement): string {
  const parts: string[] = [];
  let current: HTMLElement | null = el;
  let depth = 0;
  while (current && current !== document.body && depth < 4) {
    let segment = current.tagName.toLowerCase();
    if (current.id) {
      segment += `#${current.id}`;
      parts.unshift(segment);
      break;
    }
    const sectionName = current.getAttribute('data-section');
    if (sectionName) {
      segment += `[data-section="${sectionName}"]`;
      parts.unshift(segment);
      break;
    }
    parts.unshift(segment);
    current = current.parentElement;
    depth++;
  }
  return parts.join(' > ') || 'body';
}

function findSectionName(el: HTMLElement): string {
  const sec = el.closest('[data-section]');
  if (sec) {
    return sec.getAttribute('data-section') || 'Page';
  }
  return 'Page';
}

export function formatAnnotationsAsPrompt(annotations: DesignAnnotation[]): string {
  const openNotes = annotations.filter((n) => !n.resolved);
  const target = openNotes.length > 0 ? openNotes : annotations;
  if (target.length === 0) {
    return 'No design notes have been pinned yet.';
  }
  const lines = [
    'Please apply the following live design tweaks to the Palestine (1893) website:',
    '',
    ...target.map((n) => {
      const snippet = n.elementText ? ` (near "${n.elementText}")` : '';
      return `- [${n.number}] ${n.section} (\`${n.selector}\`${snippet}): ${n.comment}`;
    }),
  ];
  return lines.join('\n');
}

export const AnnotationOverlay: React.FC<AnnotationOverlayProps> = ({
  token,
  staticMode = false,
  annotations,
  annotationMode,
  onToggleMode,
  onAnnotationsChange,
  onGoToAdmin,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [pendingPin, setPendingPin] = useState<PendingPin | null>(null);
  const [draftComment, setDraftComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);

  useEffect(() => {
    if (!annotationMode) {
      setPendingPin(null);
      return;
    }

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-annotation-ui="true"]')) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();

      const section = findSectionName(target);
      const selector = buildElementSelector(target);
      const elementText = (target.innerText || target.getAttribute('aria-label') || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 72);

      const xPercent = Math.round((e.pageX / Math.max(window.innerWidth, 1)) * 1000) / 10;
      const yPx = Math.round(e.pageY);

      setPendingPin({
        section,
        selector,
        elementText,
        xPercent,
        yPx,
        clientX: Math.min(window.innerWidth - 320, Math.max(16, e.clientX)),
        clientY: Math.min(window.innerHeight - 240, Math.max(72, e.clientY)),
      });
      setDraftComment('');
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [annotationMode]);

  const handleCreatePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingPin || !draftComment.trim()) return;
    setSaving(true);
    try {
      if (staticMode || !token) {
        const nextNumber = annotations.reduce((max, item) => Math.max(max, item.number), 0) + 1;
        const created: DesignAnnotation = {
          id: `note_${Date.now()}`,
          number: nextNumber,
          section: pendingPin.section,
          selector: pendingPin.selector,
          elementText: pendingPin.elementText,
          comment: draftComment.trim(),
          xPercent: pendingPin.xPercent,
          yPx: pendingPin.yPx,
          createdAt: new Date().toISOString(),
          resolved: false,
        };
        const nextList = [...annotations, created];
        api.saveStaticAnnotations(nextList);
        onAnnotationsChange(nextList);
      } else {
        const created = await api.createAnnotation(
          {
            section: pendingPin.section,
            selector: pendingPin.selector,
            elementText: pendingPin.elementText,
            comment: draftComment.trim(),
            xPercent: pendingPin.xPercent,
            yPx: pendingPin.yPx,
          },
          token,
        );
        onAnnotationsChange([...annotations, created]);
      }
      setPendingPin(null);
      setDraftComment('');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleResolve = async (note: DesignAnnotation) => {
    if (staticMode || !token) {
      const nextList = annotations.map((n) =>
        n.id === note.id ? { ...n, resolved: !n.resolved } : n,
      );
      api.saveStaticAnnotations(nextList);
      onAnnotationsChange(nextList);
      return;
    }
    const updated = await api.updateAnnotation(note.id, { resolved: !note.resolved }, token);
    onAnnotationsChange(annotations.map((n) => (n.id === note.id ? updated : n)));
  };

  const handleDelete = async (id: string) => {
    if (staticMode || !token) {
      const nextList = annotations.filter((n) => n.id !== id);
      api.saveStaticAnnotations(nextList);
      onAnnotationsChange(nextList);
      if (activeNoteId === id) setActiveNoteId(null);
      return;
    }
    await api.deleteAnnotation(id, token);
    onAnnotationsChange(annotations.filter((n) => n.id !== id));
    if (activeNoteId === id) setActiveNoteId(null);
  };

  const handleCopyPrompt = async () => {
    const promptText = formatAnnotationsAsPrompt(annotations);
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setDrawerOpen(true);
    }
  };

  const unresolvedCount = annotations.filter((a) => !a.resolved).length;

  return (
    <>
      {/* Visual Pins on Page (shown when Annotation Mode is ON or drawer is open) */}
      {(annotationMode || drawerOpen) && (
        <div
          data-annotation-ui="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-40"
          style={{ height: '100%' }}
        >
          {annotations
            .filter((n) => !n.resolved)
            .map((note) => (
              <div
                key={note.id}
                className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${note.xPercent}%`,
                  top: `${note.yPx}px`,
                }}
              >
                <button
                  type="button"
                  onClick={() =>
                    setActiveNoteId((cur) => (cur === note.id ? null : note.id))
                  }
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono-ref font-semibold text-[#F7F1E3] shadow-md border-2 border-[#F7F1E3] transition-transform hover:scale-110 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                  title={`${note.section}: ${note.comment}`}
                >
                  {note.number}
                </button>

                {activeNoteId === note.id && (
                  <div
                    className="mt-2 w-64 p-3.5 border shadow-xl text-left"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-brass)',
                      color: 'var(--ink-dark)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono-ref opacity-70">
                      <span className="truncate">{note.section}</span>
                      <button
                        type="button"
                        onClick={() => setActiveNoteId(null)}
                        className="cursor-pointer"
                        aria-label="Close pin note"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed">{note.comment}</p>
                    <p className="mt-1.5 text-[10px] font-mono-ref opacity-60 truncate">
                      {note.selector}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleResolve(note)}
                        className="text-[11px] underline underline-offset-2 cursor-pointer"
                        style={{ color: 'var(--accent-secondary)' }}
                      >
                        Mark resolved
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(note.id)}
                        className="text-[11px] underline underline-offset-2 cursor-pointer"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
        </div>
      )}

      {/* Active Mode Banner */}
      {annotationMode && (
        <div
          data-annotation-ui="true"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 border shadow-md flex items-center gap-3 text-xs"
          style={{
            backgroundColor: 'var(--ink-dark)',
            borderColor: 'var(--border-brass)',
            color: '#F7F1E3',
          }}
        >
          <MessageSquarePlus className="w-4 h-4 shrink-0" style={{ color: 'var(--border-brass)' }} />
          <span>Annotation Mode active — click any element on the page to pin a visual note.</span>
          <button
            type="button"
            onClick={() => onToggleMode(false)}
            className="underline underline-offset-2 font-medium whitespace-nowrap cursor-pointer"
          >
            Done
          </button>
        </div>
      )}

      {/* New Pin Composer Popover */}
      {pendingPin && (
        <form
          data-annotation-ui="true"
          onSubmit={handleCreatePin}
          className="fixed z-50 w-80 p-4 border shadow-2xl space-y-3"
          style={{
            left: `${pendingPin.clientX}px`,
            top: `${pendingPin.clientY}px`,
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-brass)',
            color: 'var(--ink-dark)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono-ref uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
              Pin Design Note · {pendingPin.section}
            </span>
            <button
              type="button"
              onClick={() => setPendingPin(null)}
              className="cursor-pointer"
              aria-label="Cancel note"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[11px] font-mono-ref opacity-65 truncate">
            {pendingPin.selector}
          </p>
          <textarea
            autoFocus
            rows={3}
            required
            value={draftComment}
            onChange={(e) => setDraftComment(e.target.value)}
            placeholder="e.g., Adjust padding here, or warm up the heading terracotta..."
            className="w-full p-2.5 text-xs border bg-transparent focus:outline-none focus:border-[var(--accent-primary)]"
            style={{
              borderColor: 'color-mix(in srgb, var(--border-brass) 65%, transparent)',
            }}
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setPendingPin(null)}
              className="px-3 py-1.5 text-xs border cursor-pointer"
              style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 55%, transparent)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-3.5 py-1.5 text-xs font-medium text-[#F7F1E3] cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              {saving ? 'Saving...' : 'Pin Note'}
            </button>
          </div>
        </form>
      )}

      {/* Design Notes Slide-Over Drawer */}
      {drawerOpen && (
        <aside
          data-annotation-ui="true"
          className="fixed top-16 right-0 bottom-0 z-50 w-full max-w-md border-l shadow-2xl flex flex-col"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-brass)',
            color: 'var(--ink-dark)',
          }}
          aria-label="Design notes drawer"
        >
          <div
            className="px-5 py-4 border-b flex items-center justify-between gap-3"
            style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)' }}
          >
            <div>
              <h3 className="font-display text-2xl font-semibold">Design Notes</h3>
              <p className="text-xs opacity-70">
                {unresolvedCount} open · {annotations.length} total
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="w-8 h-8 flex items-center justify-center border cursor-pointer"
              style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 55%, transparent)' }}
              aria-label="Close design notes"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {annotations.length === 0 ? (
              <p className="text-sm opacity-70 leading-relaxed">
                No visual notes pinned yet. Turn on Annotation Mode and click any heading, plate, or section to record a design tweak.
              </p>
            ) : (
              annotations.map((note) => (
                <div
                  key={note.id}
                  className="p-3.5 border space-y-2"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--border-brass) 50%, transparent)',
                    backgroundColor: note.resolved ? 'var(--bg-secondary)' : 'var(--bg-canvas)',
                    opacity: note.resolved ? 0.65 : 1,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-mono-ref">
                    <span className="font-semibold" style={{ color: 'var(--accent-primary)' }}>
                      #{note.number} · {note.section}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleResolve(note)}
                        className="underline underline-offset-2 text-[11px] cursor-pointer"
                      >
                        {note.resolved ? 'Reopen' : 'Resolve'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(note.id)}
                        className="opacity-70 hover:opacity-100 cursor-pointer"
                        aria-label={`Delete note ${note.number}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className={`text-sm leading-relaxed ${note.resolved ? 'line-through' : ''}`}>
                    {note.comment}
                  </p>
                  <p className="text-[11px] font-mono-ref opacity-60 truncate">
                    {note.selector}
                  </p>
                </div>
              ))
            )}
          </div>

          <div
            className="p-4 border-t flex items-center gap-2"
            style={{
              borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)',
              backgroundColor: 'var(--bg-secondary)',
            }}
          >
            <button
              type="button"
              onClick={handleCopyPrompt}
              disabled={annotations.length === 0}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-[#F7F1E3] disabled:opacity-45 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              {copied ? <Check className="w-4 h-4" /> : <ClipboardCopy className="w-4 h-4" />}
              <span>{copied ? 'Copied Prompt to Clipboard' : 'Export Notes as Prompt'}</span>
            </button>
          </div>
        </aside>
      )}

      {/* Floating Admin Bottom-Right Toolbar */}
      <div
        data-annotation-ui="true"
        className="fixed bottom-4 right-4 z-50 flex flex-wrap items-center gap-1.5 p-1.5 border shadow-xl"
        style={{
          backgroundColor: 'var(--ink-dark)',
          borderColor: 'var(--border-brass)',
          color: '#F7F1E3',
        }}
      >
        <button
          type="button"
          onClick={() => onToggleMode(!annotationMode)}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          style={{
            backgroundColor: annotationMode ? 'var(--accent-primary)' : 'transparent',
            color: '#F7F1E3',
          }}
        >
          <Pin className="w-3.5 h-3.5" />
          <span>{annotationMode ? 'Annotating: On' : 'Annotation Mode'}</span>
        </button>

        <button
          type="button"
          onClick={() => setDrawerOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-l border-white/15 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Notes ({unresolvedCount})</span>
        </button>

        <button
          type="button"
          onClick={handleCopyPrompt}
          disabled={annotations.length === 0}
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-l border-white/15 hover:bg-white/10 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title="Copy pinned design notes as a prompt"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <ClipboardCopy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Export Prompt'}</span>
        </button>

        <button
          type="button"
          onClick={onGoToAdmin}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-l border-white/15 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Admin</span>
        </button>
      </div>
    </>
  );
};
