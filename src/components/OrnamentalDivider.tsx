import React from 'react';

interface OrnamentalDividerProps {
  className?: string;
  compact?: boolean;
}

export const OrnamentalDivider: React.FC<OrnamentalDividerProps> = ({
  className = '',
  compact = false,
}) => {
  return (
    <div
      className={`flex items-center justify-center gap-4 ${compact ? 'my-4' : 'my-10'} ${className}`}
      aria-hidden="true"
    >
      <div
        className="h-px flex-1"
        style={{
          background:
            'linear-gradient(to right, transparent, color-mix(in srgb, var(--border-brass) 65%, transparent))',
        }}
      />
      <svg
        width="54"
        height="14"
        viewBox="0 0 54 14"
        fill="none"
        className="shrink-0"
        style={{ color: 'var(--border-brass)' }}
      >
        <path
          d="M1 7H17M37 7H53"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.7"
        />
        <path
          d="M27 1.5L32.5 7L27 12.5L21.5 7L27 1.5Z"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path d="M27 4.2L29.8 7L27 9.8L24.2 7L27 4.2Z" fill="currentColor" fillOpacity="0.7" />
        <circle cx="17.5" cy="7" r="1.2" fill="currentColor" fillOpacity="0.75" />
        <circle cx="36.5" cy="7" r="1.2" fill="currentColor" fillOpacity="0.75" />
      </svg>
      <div
        className="h-px flex-1"
        style={{
          background:
            'linear-gradient(to left, transparent, color-mix(in srgb, var(--border-brass) 65%, transparent))',
        }}
      />
    </div>
  );
};
