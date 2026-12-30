import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Mail, Send } from 'lucide-react';
import type { PurchaseEdition, ReaderInquiry } from '../shared/types';
import { api } from '../lib/api';
import { OrnamentalDivider } from './OrnamentalDivider';

interface EditionsAndInquirySectionProps {
  editions: PurchaseEdition[];
  contactEmail: string;
}

export const EditionsAndInquirySection: React.FC<EditionsAndInquirySectionProps> = ({
  editions,
  contactEmail,
}) => {
  const visibleEditions = editions.filter((ed) => ed.enabled);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<ReaderInquiry['topic']>('waitlist');
  const [editionInterest, setEditionInterest] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleJoinWaitlist = (editionTitle: string) => {
    setTopic('waitlist');
    setEditionInterest(editionTitle);
    setSubmittedMsg(null);
    setErrorMsg(null);
    const formEl = document.getElementById('inquire');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const [mailtoFallbackHref, setMailtoFallbackHref] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedMsg(null);
    setMailtoFallbackHref(null);
    setSubmitting(true);
    try {
      const res = await api.submitInquiry({
        name,
        email,
        topic,
        editionInterest: editionInterest || undefined,
        message,
      });
      setSubmittedMsg(res.message);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send your message.';
      if (msg.includes('404')) {
        const subject = encodeURIComponent(
          `Palestine (1893) Inquiry — ${topic}${editionInterest ? ` (${editionInterest})` : ''}`,
        );
        const body = encodeURIComponent(
          `Name: ${name}\nEmail: ${email}\nEdition: ${editionInterest || 'General'}\n\n${message}`,
        );
        setMailtoFallbackHref(`mailto:${contactEmail}?subject=${subject}&body=${body}`);
        setSubmittedMsg(
          'This static site does not store form submissions directly. Click below to send your pre-filled inquiry directly to the editorial desk.',
        );
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="editions"
      data-section="Editions & Purchase"
      className="border-t py-16 lg:py-24"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="max-w-3xl mx-auto text-center">
          <p
            className="text-xs font-mono-ref tracking-[0.16em] uppercase"
            style={{ color: 'var(--accent-primary)' }}
          >
            Available Formats & Collector Printings
          </p>
          <h2
            className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight"
            style={{ color: 'var(--ink-dark)', textWrap: 'balance' }}
          >
            Acquire the First English Edition
          </h2>
          <p
            className="mt-3 text-base leading-relaxed"
            style={{ color: 'color-mix(in srgb, var(--ink-dark) 78%, transparent)' }}
          >
            Every format preserves the unabridged translation of František Klement’s May 1893 manuscript alongside restored woodcut engravings and archival notes.
          </p>
        </div>

        {/* Editions Grid */}
        {visibleEditions.length === 0 ? (
          <div className="mt-10 brass-frame p-8 text-center">
            <p className="text-base" style={{ color: 'var(--ink-dark)' }}>
              Purchase links are currently being prepared. Please join our reader waitlist below to be notified upon release.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 items-stretch">
            {visibleEditions.map((edition) => {
              const hasConfiguredLink =
                edition.externalUrl &&
                (edition.externalUrl.startsWith('https://') ||
                  edition.externalUrl.startsWith('http://'));

              return (
                <div
                  key={edition.id}
                  className="brass-frame p-7 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                  }}
                >
                  <div>
                    <div
                      className="flex items-center justify-between gap-3 text-xs font-mono-ref pb-3 border-b"
                      style={{
                        borderColor: 'color-mix(in srgb, var(--border-brass) 40%, transparent)',
                        color: 'color-mix(in srgb, var(--ink-dark) 66%, transparent)',
                      }}
                    >
                      <span className="truncate">{edition.platformName}</span>
                      {edition.featured && (
                        <span
                          className="shrink-0 uppercase tracking-wider font-medium"
                          style={{ color: 'var(--accent-primary)' }}
                        >
                          Recommended
                        </span>
                      )}
                    </div>

                    <h3
                      className="mt-4 font-display text-2xl sm:text-3xl font-semibold leading-snug"
                      style={{ color: 'var(--ink-dark)' }}
                    >
                      {edition.editionType}
                    </h3>

                    <p
                      className="mt-2 font-display text-4xl font-semibold tabular-nums"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      {edition.price}
                    </p>

                    <p
                      className="mt-4 text-sm leading-relaxed"
                      style={{ color: 'color-mix(in srgb, var(--ink-dark) 80%, transparent)' }}
                    >
                      {edition.description}
                    </p>

                    {edition.specs.length > 0 && (
                      <ul
                        className="mt-5 pt-4 border-t space-y-2 text-xs"
                        style={{
                          borderColor: 'color-mix(in srgb, var(--border-brass) 35%, transparent)',
                          color: 'color-mix(in srgb, var(--ink-dark) 75%, transparent)',
                        }}
                      >
                        {edition.specs.map((spec, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span style={{ color: 'var(--border-brass)' }} aria-hidden="true">
                              ◆
                            </span>
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-8">
                    {hasConfiguredLink ? (
                      <a
                        href={edition.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-[#F7F1E3] transition-opacity hover:opacity-90 whitespace-nowrap"
                        style={{
                          backgroundColor: edition.featured
                            ? 'var(--accent-primary)'
                            : 'var(--ink-dark)',
                        }}
                      >
                        <span>{edition.buttonText || 'Order Edition'}</span>
                        <ArrowUpRight className="w-4 h-4 shrink-0" />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleJoinWaitlist(edition.editionType)}
                        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium border transition-colors hover:opacity-85 whitespace-nowrap cursor-pointer"
                        style={{
                          borderColor: 'var(--border-brass)',
                          backgroundColor: 'var(--bg-secondary)',
                          color: 'var(--ink-dark)',
                        }}
                      >
                        <span>{edition.comingSoonLabel || 'Coming Soon — Join the Waitlist'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <OrnamentalDivider className="my-16" />

        {/* Waitlist, Press & Scholarly Inquiry Form */}
        <div
          id="inquire"
          data-section="Waitlist & Inquiries"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
        >
          <div className="lg:col-span-5">
            <p
              className="text-xs font-mono-ref tracking-[0.16em] uppercase"
              style={{ color: 'var(--accent-primary)' }}
            >
              Correspondence & Waitlist
            </p>
            <h3
              className="mt-2 font-display text-3xl sm:text-4xl font-semibold leading-tight"
              style={{ color: 'var(--ink-dark)' }}
            >
              Join the Collector’s Waitlist or Send an Editorial Inquiry
            </h3>
            <p
              className="mt-4 text-sm sm:text-base leading-relaxed"
              style={{ color: 'color-mix(in srgb, var(--ink-dark) 78%, transparent)' }}
            >
              Reserve early notice for the clothbound hardcover printing, request a scholarly review copy, or inquire about library acquisitions and bulk orders.
            </p>

            <div
              className="mt-6 pt-5 border-t flex items-center gap-3 text-sm"
              style={{
                borderColor: 'color-mix(in srgb, var(--border-brass) 45%, transparent)',
                color: 'var(--ink-dark)',
              }}
            >
              <Mail className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
              <span>Direct Editorial Desk: </span>
              <a
                href={`mailto:${contactEmail}`}
                className="underline underline-offset-4 hover:opacity-75"
                style={{ color: 'var(--accent-primary)' }}
              >
                {contactEmail}
              </a>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 brass-frame p-6 sm:p-8 space-y-5"
            style={{ backgroundColor: 'var(--bg-canvas)' }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="inq-name"
                  className="block text-xs font-mono-ref uppercase tracking-wider mb-1.5"
                  style={{ color: 'var(--ink-dark)' }}
                >
                  Full Name
                </label>
                <input
                  id="inq-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Clara Nováková"
                  className="w-full px-3.5 py-2.5 text-sm border bg-transparent focus:outline-none focus:border-[var(--accent-primary)]"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--border-brass) 65%, transparent)',
                    color: 'var(--ink-dark)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="inq-email"
                  className="block text-xs font-mono-ref uppercase tracking-wider mb-1.5"
                  style={{ color: 'var(--ink-dark)' }}
                >
                  Email Address
                </label>
                <input
                  id="inq-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reader@university.edu"
                  className="w-full px-3.5 py-2.5 text-sm border bg-transparent focus:outline-none focus:border-[var(--accent-primary)]"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--border-brass) 65%, transparent)',
                    color: 'var(--ink-dark)',
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="inq-topic"
                  className="block text-xs font-mono-ref uppercase tracking-wider mb-1.5"
                  style={{ color: 'var(--ink-dark)' }}
                >
                  Inquiry Subject
                </label>
                <select
                  id="inq-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as ReaderInquiry['topic'])}
                  className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus:border-[var(--accent-primary)]"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--border-brass) 65%, transparent)',
                    backgroundColor: 'var(--bg-canvas)',
                    color: 'var(--ink-dark)',
                  }}
                >
                  <option value="waitlist">Edition Release Waitlist</option>
                  <option value="scholarly">Scholarly / Library Acquisition</option>
                  <option value="press">Press & Review Copy</option>
                  <option value="bulk">Bookstore / Bulk Inquiry</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="inq-edition"
                  className="block text-xs font-mono-ref uppercase tracking-wider mb-1.5"
                  style={{ color: 'var(--ink-dark)' }}
                >
                  Edition of Interest (Optional)
                </label>
                <input
                  id="inq-edition"
                  type="text"
                  value={editionInterest}
                  onChange={(e) => setEditionInterest(e.target.value)}
                  placeholder="Clothbound Collector’s Hardcover"
                  className="w-full px-3.5 py-2.5 text-sm border bg-transparent focus:outline-none focus:border-[var(--accent-primary)]"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--border-brass) 65%, transparent)',
                    color: 'var(--ink-dark)',
                  }}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inq-message"
                className="block text-xs font-mono-ref uppercase tracking-wider mb-1.5"
                style={{ color: 'var(--ink-dark)' }}
              >
                Notes or Questions
              </label>
              <textarea
                id="inq-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your shipping region, institution, or note for the editorial desk..."
                className="w-full px-3.5 py-2.5 text-sm border bg-transparent focus:outline-none focus:border-[var(--accent-primary)]"
                style={{
                  borderColor: 'color-mix(in srgb, var(--border-brass) 65%, transparent)',
                  color: 'var(--ink-dark)',
                }}
              />
            </div>

            {errorMsg && (
              <p className="text-sm font-medium" style={{ color: 'var(--accent-primary)' }} role="alert">
                {errorMsg}
              </p>
            )}

            {submittedMsg && (
              <div
                className="flex flex-col gap-2.5 text-sm p-3.5 border"
                style={{
                  borderColor: 'var(--accent-secondary)',
                  color: 'var(--accent-secondary)',
                  backgroundColor: 'var(--bg-secondary)',
                }}
                role="status"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submittedMsg}</span>
                </div>
                {mailtoFallbackHref && (
                  <a
                    href={mailtoFallbackHref}
                    className="inline-flex items-center gap-1.5 self-start px-3.5 py-2 text-xs font-medium text-[#F7F1E3] transition-opacity hover:opacity-90"
                    style={{ backgroundColor: 'var(--accent-secondary)' }}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Open Email to {contactEmail}</span>
                  </a>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-[#F7F1E3] transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Sending...' : 'Submit Inquiry'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
