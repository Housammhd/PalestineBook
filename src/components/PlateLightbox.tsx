import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { EngravingPlate } from '../shared/types';
import { ArchivalPlateVisual } from './ArchivalPlateVisual';

interface PlateLightboxProps {
  plates: EngravingPlate[];
  activePlateId: string | null;
  onClose: () => void;
  onSelectPlate: (id: string) => void;
}

export const PlateLightbox: React.FC<PlateLightboxProps> = ({
  plates,
  activePlateId,
  onClose,
  onSelectPlate,
}) => {
  const [zoomed, setZoomed] = useState(false);

  const activeIndex = plates.findIndex((p) => p.id === activePlateId);
  const plate = activeIndex >= 0 ? plates[activeIndex] : null;

  useEffect(() => {
    setZoomed(false);
  }, [activePlateId]);

  useEffect(() => {
    if (!plate) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && plates.length > 1) {
        onSelectPlate(plates[(activeIndex + 1) % plates.length].id);
      }
      if (e.key === 'ArrowLeft' && plates.length > 1) {
        onSelectPlate(plates[(activeIndex - 1 + plates.length) % plates.length].id);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [plate, activeIndex, plates, onClose, onSelectPlate]);

  if (!plate) return null;

  const goPrev = () => onSelectPlate(plates[(activeIndex - 1 + plates.length) % plates.length].id);
  const goNext = () => onSelectPlate(plates[(activeIndex + 1) % plates.length].id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
      style={{ backgroundColor: 'rgba(24, 26, 28, 0.88)' }}
      role="dialog"
      aria-modal="true"
      aria-label={`Engraving Plate: ${plate.title}`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden brass-frame shadow-2xl"
        style={{ backgroundColor: 'var(--bg-canvas)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Lightbox Controls */}
        <div
          className="flex items-center justify-between gap-4 px-5 py-3.5 border-b"
          style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)' }}
        >
          <div className="flex items-center gap-3 min-w-0 text-xs tracking-wider uppercase" style={{ color: 'color-mix(in srgb, var(--ink-dark) 70%, transparent)' }}>
            <span className="font-mono-ref shrink-0">{plate.pageRef}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{plate.title}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setZoomed((z) => !z)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)',
                color: 'var(--ink-dark)',
              }}
              aria-label={zoomed ? 'Reset zoom' : 'Zoom plate'}
            >
              {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
              <span>{zoomed ? '100%' : 'Zoom 175%'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 border transition-colors cursor-pointer"
              style={{
                borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)',
                color: 'var(--ink-dark)',
              }}
              aria-label="Close plate viewer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Plate Image Viewport */}
        <div
          className="relative flex-1 overflow-auto flex items-center justify-center p-4 md:p-8"
          style={{ backgroundColor: 'var(--bg-secondary)' }}
        >
          {plates.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                className="fixed md:absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center border shadow-sm transition-colors cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-brass)',
                  color: 'var(--ink-dark)',
                }}
                aria-label="Previous plate"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="fixed md:absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center border shadow-sm transition-colors cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-brass)',
                  color: 'var(--ink-dark)',
                }}
                aria-label="Next plate"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div
            onClick={() => setZoomed((z) => !z)}
            className={`transition-transform duration-300 ease-out ${zoomed ? 'cursor-zoom-out scale-150 md:scale-[1.75] origin-center my-16' : 'cursor-zoom-in max-w-2xl w-full'}`}
          >
            <div className="p-2.5 brass-frame shadow-md">
              <ArchivalPlateVisual plate={plate} aspectClass="aspect-auto max-h-[58vh]" />
            </div>
          </div>
        </div>

        {/* Centered Uppercase Caption & Archival Note */}
        <div
          className="px-6 py-5 border-t text-center"
          style={{
            borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)',
            backgroundColor: 'var(--bg-canvas)',
          }}
        >
          <p
            className="font-display text-base md:text-lg font-semibold tracking-[0.14em] uppercase"
            style={{ color: 'var(--ink-dark)' }}
          >
            {plate.caption}
          </p>
          <p
            className="mt-1.5 text-sm max-w-2xl mx-auto leading-relaxed"
            style={{ color: 'color-mix(in srgb, var(--ink-dark) 75%, transparent)' }}
          >
            {plate.historicalNote}
          </p>
          <p
            className="mt-2 text-xs font-mono-ref"
            style={{ color: 'color-mix(in srgb, var(--ink-dark) 55%, transparent)' }}
          >
            {plate.pageRef} · Plate {activeIndex + 1} of {plates.length}
          </p>
        </div>
      </div>
    </div>
  );
};
