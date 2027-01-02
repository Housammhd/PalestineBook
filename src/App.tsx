import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Lock, ZoomIn } from 'lucide-react';
import type { DesignAnnotation, EngravingPlate, SiteContent, ThemeSettings } from './shared/types';
import { api } from './lib/api';
import { PublicHeader } from './components/PublicHeader';
import { OrnamentalDivider } from './components/OrnamentalDivider';
import { ArchivalPlateVisual } from './components/ArchivalPlateVisual';
import { PlateLightbox } from './components/PlateLightbox';
import { ChapterReaderSection } from './components/ChapterReaderSection';
import { RouteItinerarySection } from './components/RouteItinerarySection';
import { EditionsAndInquirySection } from './components/EditionsAndInquirySection';
import { AdminDashboard } from './components/AdminDashboard';
import { AnnotationOverlay } from './components/AnnotationOverlay';

function applyThemeVariables(theme: ThemeSettings): void {
  const root = document.documentElement;
  root.style.setProperty('--bg-canvas', theme.bgCanvas);
  root.style.setProperty('--bg-secondary', theme.bgSecondary);
  root.style.setProperty('--accent-primary', theme.accentPrimary);
  root.style.setProperty('--accent-secondary', theme.accentSecondary);
  root.style.setProperty('--ink-dark', theme.inkDark);
  root.style.setProperty('--border-brass', theme.borderBrass);
  root.style.setProperty('--font-scale', String(theme.fontScale));
}

function getInitialRoute(): 'public' | 'admin' {
  if (window.location.hash === '#/admin') return 'admin';
  const normalizedPath = window.location.pathname.replace(/\/+$/, '');
  return normalizedPath === '/admin' || normalizedPath.endsWith('/admin') ? 'admin' : 'public';
}

function isSubpathDeployment(): boolean {
  const normalizedPath = window.location.pathname.replace(/\/+$/, '');
  return normalizedPath !== '' && normalizedPath !== '/admin';
}

export default function App() {
  const [route, setRoute] = useState<'public' | 'admin'>(getInitialRoute);
  const [content, setContent] = useState<SiteContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Admin session token kept exclusively in React memory (never localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [staticStudioMode, setStaticStudioMode] = useState(false);
  const [annotations, setAnnotations] = useState<DesignAnnotation[]>([]);
  const [annotationMode, setAnnotationMode] = useState(false);

  // Interactive reader & lightbox states
  const [activeChapterId, setActiveChapterId] = useState<string>('foreword');
  const [lightboxPlateId, setLightboxPlateId] = useState<string | null>(null);

  const navigate = useCallback((nextRoute: 'public' | 'admin') => {
    if (isSubpathDeployment() || window.location.hash === '#/admin') {
      const nextHash = nextRoute === 'admin' ? '#/admin' : '';
      if (window.location.hash !== nextHash) {
        window.history.pushState({}, '', nextHash || window.location.pathname);
      }
    } else {
      const targetPath = nextRoute === 'admin' ? '/admin' : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const handleLocationChange = () => {
      setRoute(getInitialRoute());
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await api.getContent();
      setContent(data);
      applyThemeVariables(data.theme);
      if (data.chapters.length > 0) {
        setActiveChapterId((prev) =>
          data.chapters.some((c) => c.id === prev) ? prev : data.chapters[0].id,
        );
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load publication content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  useEffect(() => {
    if (adminToken) {
      api.getAnnotations(adminToken).then(setAnnotations).catch(() => {});
      return;
    }
    if (staticStudioMode) {
      setAnnotations(api.getStaticAnnotations());
      return;
    }
    setAnnotationMode(false);
    setAnnotations([]);
  }, [adminToken, staticStudioMode]);

  const heroBookCoverPlate: EngravingPlate = useMemo(
    () => ({
      id: 'hero-palestyna-cover',
      title: 'Palestýna (1893) — František Klement',
      caption: 'PALESTÝNA (1893) · FRANTIŠEK KLEMENT',
      pageRef: 'First & Only English Edition',
      chapterId: 'foreword',
      imageUrl: '/assets/aistudio/Gemini_Generated_Palestyna_book_4e917397.jpeg',
      historicalNote:
        'Clothbound edition inspired by the original 1893 travelogue Palestýna by Austrian traveler and writer František Klement—presented in its first and only English translation.',
    }),
    [],
  );

  const lightboxPlates = useMemo(() => {
    if (!content) return [];
    if (lightboxPlateId === heroBookCoverPlate.id) {
      return [heroBookCoverPlate, ...content.plates];
    }
    return content.plates;
  }, [content, lightboxPlateId, heroBookCoverPlate]);

  const handleJumpToChapter = (chapterId: string) => {
    setActiveChapterId(chapterId);
    const el = document.getElementById('chapters');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen parchment-surface flex items-center justify-center px-6">
        <div className="text-center space-y-2">
          <p className="font-display text-3xl font-semibold">Palestine, 1893</p>
          <p className="text-sm opacity-70">Preparing archival edition...</p>
        </div>
      </div>
    );
  }

  if (loadError || !content) {
    return (
      <div className="min-h-screen parchment-surface flex items-center justify-center px-6">
        <div className="brass-frame p-8 max-w-md text-center space-y-4">
          <h1 className="font-display text-3xl font-semibold">Archive Unavailable</h1>
          <p className="text-sm opacity-80">{loadError || 'Unable to load edition data.'}</p>
          <button
            type="button"
            onClick={loadContent}
            className="px-5 py-2.5 text-sm font-medium text-[#F7F1E3] cursor-pointer"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (route === 'admin') {
    return (
      <AdminDashboard
        content={content}
        token={adminToken}
        staticStudioMode={staticStudioMode}
        annotations={annotations}
        onTokenChange={setAdminToken}
        onStaticStudioModeChange={setStaticStudioMode}
        onContentSaved={(updated) => {
          setContent(updated);
          applyThemeVariables(updated.theme);
        }}
        onLiveThemePreview={applyThemeVariables}
        onAnnotationsChange={setAnnotations}
        onBackToSite={(enableAnnotation = false) => {
          setAnnotationMode(enableAnnotation);
          navigate('public');
        }}
      />
    );
  }

  const { siteCopy } = content;

  return (
    <div id="top" className="relative min-h-screen parchment-surface">
      <PublicHeader brandMark={siteCopy.brandMark} />

      <main>
        {/* 1. HERO SECTION */}
        <section
          data-section="Hero Banner"
          className="border-b"
          style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)' }}
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
              {/* Left Column: Title, Subtitle, Pull-Quote & CTAs */}
              <div className="lg:col-span-6">
                <p
                  className="text-xs font-mono-ref tracking-[0.16em] uppercase"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {siteCopy.authorLine}
                </p>

                <h1
                  className="mt-4 font-display font-semibold leading-[1.08] tracking-tight"
                  style={{
                    fontSize: 'clamp(2.3rem, 4.1vw, 3.65rem)',
                    color: 'var(--ink-dark)',
                    textWrap: 'balance',
                  }}
                >
                  {siteCopy.bookTitle}
                </h1>

                <p
                  className="mt-5 font-display text-xl sm:text-2xl italic leading-snug max-w-2xl"
                  style={{ color: 'var(--accent-secondary)' }}
                >
                  {siteCopy.bookSubtitle}
                </p>

                {/* Evocative Pull-Quote framed with delicate top & bottom brass hairlines */}
                <figure
                  className="mt-8 py-6 border-y max-w-2xl"
                  style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 55%, transparent)' }}
                >
                  <blockquote
                    className="font-display text-xl sm:text-2xl italic leading-relaxed"
                    style={{ color: 'var(--ink-dark)' }}
                  >
                    “{siteCopy.heroQuote}”
                  </blockquote>
                  <figcaption
                    className="mt-2.5 text-xs font-mono-ref tracking-wider uppercase"
                    style={{ color: 'color-mix(in srgb, var(--ink-dark) 62%, transparent)' }}
                  >
                    {siteCopy.heroQuoteSource}
                  </figcaption>
                </figure>

                {/* Primary & Secondary CTAs */}
                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <a
                    href="#editions"
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById('editions')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-7 py-3.5 text-sm font-medium text-[#F7F1E3] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  >
                    Buy the Book
                  </a>

                  <a
                    href="#chapters"
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById('chapters')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium border transition-colors hover:opacity-80 whitespace-nowrap shrink-0"
                    style={{
                      borderColor: 'var(--border-brass)',
                      color: 'var(--ink-dark)',
                      backgroundColor: 'color-mix(in srgb, var(--bg-secondary) 65%, transparent)',
                    }}
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Read Chapter Previews</span>
                  </a>
                </div>
              </div>

              {/* Right Column: Featured Palestýna Hardcover Photograph */}
              <div className="lg:col-span-6">
                <button
                  type="button"
                  onClick={() => setLightboxPlateId(heroBookCoverPlate.id)}
                  className="group w-full brass-frame p-4 sm:p-5 text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 cursor-pointer shadow-sm"
                >
                  <div className="relative">
                    <ArchivalPlateVisual
                      plate={heroBookCoverPlate}
                      aspectClass="aspect-[4/3]"
                    />
                    <span
                      className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#F7F1E3] opacity-90 group-hover:opacity-100 transition-opacity"
                      style={{ backgroundColor: 'rgba(34, 38, 41, 0.84)' }}
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span>Inspect Edition</span>
                    </span>
                  </div>

                  <div
                    className="mt-4 pt-3.5 border-t text-center"
                    style={{
                      borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)',
                    }}
                  >
                    <p
                      className="font-display text-sm sm:text-base font-semibold tracking-[0.14em] uppercase"
                      style={{ color: 'var(--ink-dark)' }}
                    >
                      {heroBookCoverPlate.caption}
                    </p>
                    <p
                      className="mt-1 text-xs font-mono-ref"
                      style={{ color: 'color-mix(in srgb, var(--ink-dark) 62%, transparent)' }}
                    >
                      First &amp; Only English Edition · Original 1893 Travelogue
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 2. ABOUT THE BOOK & TRANSLATOR'S NOTE */}
        <section
          id="about"
          data-section="About & Translator Note"
          className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            {/* Left Editorial Column: About the 1893 Travelogue */}
            <div className="lg:col-span-7">
              <p
                className="text-xs font-mono-ref tracking-[0.16em] uppercase"
                style={{ color: 'var(--accent-primary)' }}
              >
                About the 1893 Chronicle
              </p>
              <h2
                className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight"
                style={{ color: 'var(--ink-dark)', textWrap: 'balance' }}
              >
                {siteCopy.aboutHeading}
              </h2>
              <p
                className="mt-4 font-display text-xl italic leading-relaxed"
                style={{ color: 'var(--accent-secondary)' }}
              >
                {siteCopy.aboutLead}
              </p>

              <OrnamentalDivider compact className="my-7" />

              <div
                className="space-y-5 max-w-[65ch] text-base leading-[1.85]"
                style={{ color: 'var(--ink-dark)' }}
              >
                {siteCopy.aboutParagraphs.map((paragraph, index) => (
                  <p key={index} className={index === 0 ? 'editorial-dropcap' : ''}>
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Archival Bibliographic Specs */}
              <dl
                className="mt-10 border-t"
                style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)' }}
              >
                {siteCopy.editionSpecs.map((spec, idx) => (
                  <div
                    key={idx}
                    className="py-3.5 border-b grid grid-cols-1 sm:grid-cols-12 gap-2 text-sm"
                    style={{
                      borderColor: 'color-mix(in srgb, var(--border-brass) 35%, transparent)',
                    }}
                  >
                    <dt
                      className="sm:col-span-4 font-mono-ref text-xs uppercase tracking-wider pt-0.5"
                      style={{ color: 'color-mix(in srgb, var(--ink-dark) 62%, transparent)' }}
                    >
                      {spec.label}
                    </dt>
                    <dd className="sm:col-span-8 font-medium" style={{ color: 'var(--ink-dark)' }}>
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Right Editorial Column: Translator's Note (Admin-Editable) */}
            <aside
              className="lg:col-span-5 brass-frame p-7 sm:p-9"
              style={{ backgroundColor: 'var(--bg-secondary)' }}
            >
              <p
                className="text-xs font-mono-ref tracking-[0.16em] uppercase"
                style={{ color: 'var(--accent-primary)' }}
              >
                Editorial Foreword
              </p>
              <h3
                className="mt-2 font-display text-3xl font-semibold leading-snug"
                style={{ color: 'var(--ink-dark)' }}
              >
                {siteCopy.translatorHeading}
              </h3>
              <p
                className="mt-1 text-xs font-mono-ref"
                style={{ color: 'color-mix(in srgb, var(--ink-dark) 62%, transparent)' }}
              >
                {siteCopy.translatorName}
              </p>

              <OrnamentalDivider compact className="my-5" />

              <div
                className="space-y-4 text-sm sm:text-[0.96rem] leading-[1.82]"
                style={{ color: 'var(--ink-dark)' }}
              >
                {siteCopy.translatorParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {siteCopy.proofreadingNote && (
                <div
                  className="mt-7 pt-5 border-t text-xs leading-relaxed"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--border-brass) 50%, transparent)',
                    color: 'color-mix(in srgb, var(--ink-dark) 75%, transparent)',
                  }}
                >
                  {siteCopy.proofreadingNote}
                </div>
              )}
            </aside>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <OrnamentalDivider compact />
        </div>

        {/* 3. INTERACTIVE CHAPTER READER & ENGRAVING GALLERY */}
        <ChapterReaderSection
          chapters={content.chapters}
          plates={content.plates}
          activeChapterId={activeChapterId}
          onSelectChapter={setActiveChapterId}
          onOpenPlate={(plateId) => setLightboxPlateId(plateId)}
        />

        {/* 4. INTERACTIVE 1893 ROUTE ITINERARY */}
        <RouteItinerarySection
          stops={content.routeStops}
          plates={content.plates}
          onJumpToChapter={handleJumpToChapter}
          onOpenPlate={(plateId) => setLightboxPlateId(plateId)}
        />

        {/* 5. BUY EDITIONS & WAITLIST / INQUIRY FORM */}
        <EditionsAndInquirySection
          editions={content.editions}
          contactEmail={siteCopy.contactEmail}
        />
      </main>

      {/* Quiet Editorial Footer Colophon */}
      <footer
        data-section="Footer Colophon"
        className="border-t py-12"
        style={{
          backgroundColor: 'var(--bg-canvas)',
          borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)',
        }}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="font-display text-2xl font-semibold" style={{ color: 'var(--ink-dark)' }}>
              {siteCopy.brandMark}
            </p>
            <p
              className="mt-1.5 text-xs leading-relaxed"
              style={{ color: 'color-mix(in srgb, var(--ink-dark) 68%, transparent)' }}
            >
              {siteCopy.footerColophon}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <a
              href="#about"
              className="opacity-75 hover:opacity-100 underline-offset-4 hover:underline"
            >
              About
            </a>
            <a
              href="#chapters"
              className="opacity-75 hover:opacity-100 underline-offset-4 hover:underline"
            >
              Chapters
            </a>
            <a
              href="#engravings"
              className="opacity-75 hover:opacity-100 underline-offset-4 hover:underline"
            >
              Engravings
            </a>
            <a
              href="#route"
              className="opacity-75 hover:opacity-100 underline-offset-4 hover:underline"
            >
              1893 Route
            </a>
            <a
              href="#editions"
              className="opacity-75 hover:opacity-100 underline-offset-4 hover:underline"
            >
              Editions
            </a>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="inline-flex items-center gap-1.5 font-medium opacity-80 hover:opacity-100 cursor-pointer"
              style={{ color: 'var(--accent-primary)' }}
            >
              <Lock className="w-3 h-3" />
              <span>Admin Desk</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Zoomable Engraving Plate Lightbox Modal */}
      <PlateLightbox
        plates={lightboxPlates}
        activePlateId={lightboxPlateId}
        onClose={() => setLightboxPlateId(null)}
        onSelectPlate={(id) => setLightboxPlateId(id)}
      />

      {/* Built-in Live Design Annotation Mode (Visible when signed in as Admin or in Static Editorial Studio) */}
      {(adminToken || staticStudioMode) && (
        <AnnotationOverlay
          token={adminToken}
          staticMode={staticStudioMode && !adminToken}
          annotations={annotations}
          annotationMode={annotationMode}
          onToggleMode={setAnnotationMode}
          onAnnotationsChange={setAnnotations}
          onGoToAdmin={() => {
            setAnnotationMode(false);
            navigate('admin');
          }}
        />
      )}
    </div>
  );
}
