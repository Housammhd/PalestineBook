import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface PublicHeaderProps {
  brandMark: string;
}

export const PublicHeader: React.FC<PublicHeaderProps> = ({ brandMark }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '#about', label: 'About' },
    { href: '#chapters', label: 'Chapters' },
    { href: '#engravings', label: 'Engravings' },
    { href: '#route', label: '1893 Route' },
    { href: '#editions', label: 'Editions' },
  ];

  const scrollToSection = (href: string) => {
    setMobileOpen(false);
    const id = href.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      data-section="Navigation Bar"
      className="sticky top-0 z-40 border-b backdrop-blur-sm"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 95%, transparent)',
        borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-2xl font-semibold tracking-wide whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
          style={{ color: 'var(--ink-dark)' }}
        >
          {brandMark}
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(item.href);
              }}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:opacity-100 opacity-80 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-px after:transition-all hover:after:w-full"
              style={{
                color: 'var(--ink-dark)',
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action (+ mobile menu trigger on small screens) */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#editions"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('#editions');
            }}
            className="px-5 py-2.5 text-sm font-medium text-[#F7F1E3] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Buy the Book
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 border cursor-pointer"
            style={{
              borderColor: 'color-mix(in srgb, var(--border-brass) 60%, transparent)',
              color: 'var(--ink-dark)',
            }}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t px-6 py-4 flex flex-col gap-3"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'color-mix(in srgb, var(--border-brass) 40%, transparent)',
          }}
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                scrollToSection(item.href);
              }}
              className="py-2 text-base font-medium border-b last:border-b-0"
              style={{
                color: 'var(--ink-dark)',
                borderColor: 'color-mix(in srgb, var(--border-brass) 25%, transparent)',
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
};
