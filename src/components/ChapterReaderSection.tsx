import React, { useMemo, useState } from 'react';
import { BookOpen, ZoomIn } from 'lucide-react';
import type { ChapterPreview, EngravingPlate } from '../shared/types';
import { ArchivalPlateVisual } from './ArchivalPlateVisual';
import { OrnamentalDivider } from './OrnamentalDivider';

interface ChapterReaderSectionProps {
  chapters: ChapterPreview[];
  plates: EngravingPlate[];
  activeChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  onOpenPlate: (plateId: string) => void;
}

export const ChapterReaderSection: React.FC<ChapterReaderSectionProps> = ({
  chapters,
  plates,
  activeChapterId,
  onSelectChapter,
  onOpenPlate,
}) => {
  const [galleryFilter, setGalleryFilter] = useState<string>('all');

  const activeChapter = useMemo(() => {
    return chapters.find((ch) => ch.id === activeChapterId) || chapters[0] || null;
  }, [chapters, activeChapterId]);

  const chapterPlates = useMemo(() => {
    if (!activeChapter) return [];
    return plates.filter((p) => p.chapterId === activeChapter.id);
  }, [plates, activeChapter]);

  const filteredGalleryPlates = useMemo(() => {
    if (galleryFilter === 'all') return plates;
    return plates.filter((p) => p.chapterId === galleryFilter);
  }, [plates, galleryFilter]);

  return (
    <>
      {/* Interactive Chapter Book-Spread Reader */}
      <section
        id="chapters"
        data-section="Chapter Previews"
        className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24"
      >
        <div className="max-w-3xl">
          <p
            className="text-xs font-mono-ref tracking-[0.16em] uppercase"
            style={{ color: 'var(--accent-primary)' }}
          >
            Selected Passages & Original Plates
          </p>
          <h2
            className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight"
            style={{ color: 'var(--ink-dark)', textWrap: 'balance' }}
          >
            Read Chapter Previews
          </h2>
          <p
            className="mt-3 text-base leading-relaxed"
            style={{ color: 'color-mix(in srgb, var(--ink-dark) 78%, transparent)' }}
          >
            Browse translated selections from František Klement’s 1893 manuscript alongside the woodcut engravings that accompanied each stage of the journey.
          </p>
        </div>

        {/* Chapter Selection Tabs */}
        <div
          role="tablist"
          aria-label="Book chapters"
          className="mt-8 flex items-center gap-2 overflow-x-auto pb-2 border-b"
          style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)' }}
        >
          {chapters.map((chapter) => {
            const isSelected = activeChapter?.id === chapter.id;
            return (
              <button
                key={chapter.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => onSelectChapter(chapter.id)}
                className="px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 -mb-[9px] cursor-pointer"
                style={{
                  borderBottomColor: isSelected ? 'var(--accent-primary)' : 'transparent',
                  color: isSelected
                    ? 'var(--accent-primary)'
                    : 'color-mix(in srgb, var(--ink-dark) 72%, transparent)',
                  backgroundColor: isSelected
                    ? 'color-mix(in srgb, var(--bg-secondary) 75%, transparent)'
                    : 'transparent',
                }}
              >
                {chapter.numeral} — {chapter.title}
              </button>
            );
          })}
        </div>

        {/* Open Book-Spread Reader */}
        {activeChapter && (
          <div
            className="mt-8 brass-frame p-6 sm:p-10 lg:p-12"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Left Folio: Literary Text */}
              <article className="lg:col-span-7 lg:pr-8 lg:border-r" style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 35%, transparent)' }}>
                <div
                  className="flex flex-wrap items-center gap-2 text-xs font-mono-ref"
                  style={{ color: 'color-mix(in srgb, var(--ink-dark) 62%, transparent)' }}
                >
                  <span>{activeChapter.numeral}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeChapter.dateLocation}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeChapter.pageRange}</span>
                </div>

                <h3
                  className="mt-3 font-display text-3xl sm:text-4xl font-semibold"
                  style={{ color: 'var(--ink-dark)' }}
                >
                  {activeChapter.title}
                </h3>
                <p
                  className="mt-1 font-display text-lg italic"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  {activeChapter.subtitle}
                </p>

                <OrnamentalDivider compact className="my-6" />

                {/* Literary Prose with Drop Cap */}
                <div className="space-y-5 max-w-[65ch] text-[1.03rem] leading-[1.85]" style={{ color: 'var(--ink-dark)' }}>
                  {activeChapter.paragraphs.map((para, idx) => (
                    <p
                      key={idx}
                      className={idx === 0 ? 'editorial-dropcap' : ''}
                    >
                      {para}
                    </p>
                  ))}
                </div>

                {/* Archival Translator Footnote */}
                {activeChapter.translatorFootnote && (
                  <aside
                    className="mt-8 pt-5 border-t text-xs leading-relaxed flex gap-3"
                    style={{
                      borderColor: 'color-mix(in srgb, var(--border-brass) 40%, transparent)',
                      color: 'color-mix(in srgb, var(--ink-dark) 72%, transparent)',
                    }}
                  >
                    <BookOpen className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--border-brass)' }} />
                    <p>
                      <span className="font-semibold" style={{ color: 'var(--ink-dark)' }}>
                        Editorial Note:{' '}
                      </span>
                      {activeChapter.translatorFootnote}
                    </p>
                  </aside>
                )}
              </article>

              {/* Right Folio: Accompanying Chapter Woodcut Plates */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                <div className="flex items-baseline justify-between gap-4 border-b pb-3" style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 35%, transparent)' }}>
                  <h4
                    className="font-display text-xl font-semibold"
                    style={{ color: 'var(--ink-dark)' }}
                  >
                    Accompanying 1893 Plates
                  </h4>
                  <span
                    className="text-xs font-mono-ref"
                    style={{ color: 'color-mix(in srgb, var(--ink-dark) 60%, transparent)' }}
                  >
                    {chapterPlates.length} {chapterPlates.length === 1 ? 'plate' : 'plates'}
                  </span>
                </div>

                {chapterPlates.length === 0 ? (
                  <p className="text-sm italic" style={{ color: 'color-mix(in srgb, var(--ink-dark) 65%, transparent)' }}>
                    No plates linked to this chapter yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
                    {chapterPlates.map((plate) => (
                      <button
                        key={plate.id}
                        type="button"
                        onClick={() => onOpenPlate(plate.id)}
                        className="group text-left p-3 border transition-colors hover:border-[var(--accent-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-secondary)',
                          borderColor: 'color-mix(in srgb, var(--border-brass) 55%, transparent)',
                        }}
                      >
                        <div className="relative">
                          <ArchivalPlateVisual plate={plate} aspectClass="aspect-[4/3]" />
                          <span
                            className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#F7F1E3] opacity-90 group-hover:opacity-100 transition-opacity"
                            style={{ backgroundColor: 'rgba(34, 38, 41, 0.82)' }}
                          >
                            <ZoomIn className="w-3.5 h-3.5" />
                            <span>Inspect</span>
                          </span>
                        </div>
                        <div className="mt-3 text-center px-1">
                          <p
                            className="font-display text-sm font-semibold tracking-[0.12em] uppercase"
                            style={{ color: 'var(--ink-dark)' }}
                          >
                            {plate.caption}
                          </p>
                          <p
                            className="mt-0.5 text-xs font-mono-ref"
                            style={{ color: 'color-mix(in srgb, var(--ink-dark) 60%, transparent)' }}
                          >
                            {plate.pageRef}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Archival Engraving Gallery */}
      <section
        id="engravings"
        data-section="Engraving Gallery"
        className="border-y py-16 lg:py-24"
        style={{
          backgroundColor: 'var(--bg-secondary)',
          borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)',
        }}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p
                className="text-xs font-mono-ref tracking-[0.16em] uppercase"
                style={{ color: 'var(--accent-primary)' }}
              >
                Illustrated Plate Catalogue
              </p>
              <h2
                className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight"
                style={{ color: 'var(--ink-dark)', textWrap: 'balance' }}
              >
                Original 1893 Woodcut Engravings
              </h2>
              <p
                className="mt-2.5 text-base leading-relaxed"
                style={{ color: 'color-mix(in srgb, var(--ink-dark) 78%, transparent)' }}
              >
                Select any framed plate to examine fine burin linework, full historical notes, and original page references in the archival zoom viewer.
              </p>
            </div>

            {/* Filter controls (interactive buttons) */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGalleryFilter('all')}
                className="px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor:
                    galleryFilter === 'all' ? 'var(--ink-dark)' : 'var(--bg-canvas)',
                  color: galleryFilter === 'all' ? '#F7F1E3' : 'var(--ink-dark)',
                  borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)',
                }}
              >
                All Plates ({plates.length})
              </button>
              {chapters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setGalleryFilter(ch.id)}
                  className="px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  style={{
                    backgroundColor:
                      galleryFilter === ch.id ? 'var(--ink-dark)' : 'var(--bg-canvas)',
                    color: galleryFilter === ch.id ? '#F7F1E3' : 'var(--ink-dark)',
                    borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)',
                  }}
                >
                  {ch.numeral}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredGalleryPlates.map((plate) => (
              <button
                key={plate.id}
                type="button"
                onClick={() => onOpenPlate(plate.id)}
                className="group brass-frame p-4 flex flex-col text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 cursor-pointer"
              >
                <div className="relative w-full">
                  <ArchivalPlateVisual plate={plate} aspectClass="aspect-[4/3]" />
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(34,38,41,0.45), transparent 55%)',
                    }}
                  >
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F7F1E3]">
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span>Zoom Plate</span>
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t text-center flex-1 flex flex-col justify-between" style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 35%, transparent)' }}>
                  <p
                    className="font-display text-sm sm:text-base font-semibold tracking-[0.12em] uppercase leading-snug"
                    style={{ color: 'var(--ink-dark)' }}
                  >
                    {plate.caption}
                  </p>
                  <p
                    className="mt-2 text-xs font-mono-ref"
                    style={{ color: 'color-mix(in srgb, var(--ink-dark) 62%, transparent)' }}
                  >
                    {plate.pageRef}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
