import React, { useState } from 'react';
import type { EngravingPlate } from '../shared/types';

interface ArchivalPlateVisualProps {
  plate: EngravingPlate;
  className?: string;
  aspectClass?: string;
}

const EtchingPresetSvg: React.FC<{ preset?: EngravingPlate['svgPreset']; title: string }> = ({
  preset,
  title,
}) => {
  // Authentic fine-line 19th-century architectural & coastal woodcut engravings in sepia/charcoal ink
  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full block select-none"
      role="img"
      aria-label={`Archival woodcut engraving: ${title}`}
    >
      <defs>
        <pattern id={`hatch-${preset || 'def'}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#222629" strokeWidth="0.5" strokeOpacity="0.22" />
        </pattern>
        <pattern id={`sky-${preset || 'def'}`} width="12" height="5" patternUnits="userSpaceOnUse">
          <line x1="0" y1="2.5" x2="12" y2="2.5" stroke="#222629" strokeWidth="0.4" strokeOpacity="0.18" />
        </pattern>
      </defs>

      {/* Aged rag paper sheet */}
      <rect width="400" height="300" fill="#F2E9D6" />
      <rect x="14" y="14" width="372" height="272" fill="#F6EFE0" stroke="#222629" strokeWidth="1.2" />
      <rect x="18" y="18" width="364" height="264" fill="none" stroke="#222629" strokeWidth="0.45" strokeOpacity="0.6" />

      {/* Sky hatching */}
      <rect x="19" y="19" width="362" height="115" fill={`url(#sky-${preset || 'def'})`} />

      {preset === 'landing-jaffa' && (
        <g stroke="#222629" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Distant Jaffa promontory & minaret */}
          <path d="M19 135 Q120 120 215 95 L270 84 L381 120 L381 155 L19 155 Z" fill="#E8DEC7" strokeWidth="1" />
          <path d="M238 88 L238 56 L246 56 L246 88" fill="#F6EFE0" strokeWidth="1" />
          <path d="M239 56 Q242 46 245 56" fill="#222629" />
          <rect x="200" y="96" width="26" height="18" fill="#F6EFE0" strokeWidth="0.9" />
          <rect x="255" y="92" width="32" height="22" fill="#F6EFE0" strokeWidth="0.9" />
          <rect x="292" y="102" width="28" height="20" fill="#F6EFE0" strokeWidth="0.9" />
          {/* Jagged Harbor Reefs */}
          <path d="M40 198 L65 178 L95 190 L118 182 L134 202 Z" fill={`url(#hatch-${preset})`} strokeWidth="1.2" />
          <path d="M280 208 L312 184 L348 194 L375 212 Z" fill={`url(#hatch-${preset})`} strokeWidth="1.2" />
          {/* Foam & rolling Mediterranean surf */}
          <path d="M19 175 Q80 165 140 176 T260 174 T381 178" strokeWidth="0.9" />
          <path d="M19 205 Q90 192 165 206 T310 202 T381 210" strokeWidth="1.1" />
          <path d="M19 242 Q110 228 205 245 T381 238" strokeWidth="1.2" />
          <path d="M19 266 Q125 256 240 268 T381 260" strokeWidth="0.9" />
          {/* Wooden landing skiff with oarsmen */}
          <path d="M135 215 Q195 236 262 212 L252 228 Q195 248 144 228 Z" fill="#222629" strokeWidth="1.3" />
          <line x1="168" y1="216" x2="148" y2="248" strokeWidth="1.3" />
          <line x1="196" y1="220" x2="180" y2="254" strokeWidth="1.3" />
          <line x1="224" y1="218" x2="212" y2="250" strokeWidth="1.3" />
          {/* Silhouetted boatmen */}
          <circle cx="166" cy="204" r="3.5" fill="#222629" />
          <path d="M161 216 L166 208 L171 216" fill="#222629" />
          <circle cx="195" cy="206" r="3.5" fill="#222629" />
          <path d="M190 218 L195 210 L200 218" fill="#222629" />
          <circle cx="226" cy="203" r="3.5" fill="#222629" />
          <path d="M221 216 L226 207 L231 216" fill="#222629" />
        </g>
      )}

      {preset === 'naura' && (
        <g stroke="#222629" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Orchard trees & prickly pear background */}
          <path d="M19 195 Q110 185 200 192 T381 188 L381 281 L19 281 Z" fill="#E9DFC9" strokeWidth="0.9" />
          <circle cx="66" cy="142" r="28" fill={`url(#hatch-${preset})`} strokeWidth="1" />
          <circle cx="94" cy="150" r="22" fill={`url(#hatch-${preset})`} strokeWidth="1" />
          <circle cx="332" cy="136" r="32" fill={`url(#hatch-${preset})`} strokeWidth="1" />
          {/* Stone cistern wall */}
          <rect x="112" y="176" width="176" height="72" fill="#F6EFE0" strokeWidth="1.3" />
          <line x1="112" y1="200" x2="288" y2="200" strokeWidth="0.6" />
          <line x1="112" y1="224" x2="288" y2="224" strokeWidth="0.6" />
          <line x1="156" y1="176" x2="156" y2="248" strokeWidth="0.6" />
          <line x1="200" y1="176" x2="200" y2="248" strokeWidth="0.6" />
          <line x1="244" y1="176" x2="244" y2="248" strokeWidth="0.6" />
          {/* Vertical wooden water-wheel (Na'ura) */}
          <circle cx="176" cy="142" r="52" strokeWidth="2" />
          <circle cx="176" cy="142" r="42" strokeWidth="0.9" />
          <circle cx="176" cy="142" r="7" fill="#222629" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <g key={deg}>
                <line
                  x1={176 + Math.cos(rad) * 7}
                  y1={142 + Math.sin(rad) * 7}
                  x2={176 + Math.cos(rad) * 52}
                  y2={142 + Math.sin(rad) * 52}
                  strokeWidth="0.85"
                />
                <rect
                  x={176 + Math.cos(rad) * 47 - 4}
                  y={142 + Math.sin(rad) * 47 - 4}
                  width="8"
                  height="8"
                  fill="#F2E9D6"
                  strokeWidth="0.9"
                />
              </g>
            );
          })}
          {/* Timber beam & gear drive */}
          <line x1="176" y1="142" x2="275" y2="142" strokeWidth="3" />
          <line x1="258" y1="142" x2="258" y2="225" strokeWidth="2.5" />
          <ellipse cx="258" cy="166" rx="22" ry="8" strokeWidth="1.2" />
          {/* Water trough spill */}
          <path d="M126 168 L80 168 L74 230" strokeWidth="1.4" />
          <path d="M74 230 Q84 246 98 242" strokeWidth="1" />
        </g>
      )}

      {preset === 'abu-nabut' && (
        <g stroke="#222629" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Road & ground */}
          <path d="M19 220 Q160 208 260 215 T381 210 L381 281 L19 281 Z" fill="#E8DEC7" strokeWidth="1" />
          {/* Flanking sycamore & cypress silhouettes */}
          <path d="M62 215 L62 110 Q55 95 62 78 Q69 95 62 110" fill="#222629" strokeWidth="1" />
          <path d="M84 215 L84 130 Q79 116 84 102 Q89 116 84 130" fill="#222629" strokeWidth="1" />
          <circle cx="322" cy="144" r="34" fill={`url(#hatch-${preset})`} strokeWidth="1" />
          <line x1="322" y1="178" x2="322" y2="218" strokeWidth="2.5" />
          {/* Central Ottoman Sabil & Domed Monument of Abu Nabut */}
          <rect x="128" y="138" width="144" height="82" fill="#F6EFE0" strokeWidth="1.4" />
          {/* Main Central Dome */}
          <path d="M158 138 Q200 74 242 138 Z" fill={`url(#hatch-${preset})`} strokeWidth="1.4" />
          <line x1="200" y1="88" x2="200" y2="70" strokeWidth="1.3" />
          <circle cx="200" cy="68" r="2.5" fill="#222629" />
          {/* Flanking small cupolas */}
          <path d="M134 138 Q148 112 162 138 Z" fill="#E9DFC9" strokeWidth="1.1" />
          <path d="M238 138 Q252 112 266 138 Z" fill="#E9DFC9" strokeWidth="1.1" />
          {/* Pointed Ottoman Fountain Arches */}
          <path d="M144 220 L144 176 Q160 156 176 176 L176 220" fill="#222629" fillOpacity="0.12" strokeWidth="1.2" />
          <path d="M184 220 L184 172 Q200 150 216 172 L216 220" fill="#222629" fillOpacity="0.18" strokeWidth="1.3" />
          <path d="M224 220 L224 176 Q240 156 256 176 L256 220" fill="#222629" fillOpacity="0.12" strokeWidth="1.2" />
          {/* Stone water basin in front */}
          <rect x="164" y="214" width="72" height="14" fill="#F6EFE0" strokeWidth="1.2" />
          {/* Two wayside travelers */}
          <circle cx="114" cy="206" r="3.5" fill="#222629" />
          <path d="M108 232 L114 210 L120 232 Z" fill="#222629" />
          <circle cx="286" cy="208" r="3.5" fill="#222629" />
          <path d="M280 233 L286 212 L292 233 Z" fill="#222629" />
        </g>
      )}

      {preset === 'ecce-homo' && (
        <g stroke="#222629" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* Left & Right Old City Jerusalem stone walls in perspective */}
          <polygon points="19,19 112,62 112,248 19,281" fill={`url(#hatch-${preset})`} strokeWidth="1.2" />
          <polygon points="381,19 288,62 288,248 381,281" fill={`url(#hatch-${preset})`} strokeWidth="1.2" />
          {/* Cobblestone street of Via Dolorosa */}
          <polygon points="19,281 112,248 288,248 381,281" fill="#E8DEC7" strokeWidth="1.1" />
          <line x1="80" y1="264" x2="320" y2="264" strokeWidth="0.6" />
          <line x1="52" y1="274" x2="348" y2="274" strokeWidth="0.6" />
          {/* Iconic Roman Ecce Homo Arch spanning the street */}
          <path d="M104 66 L296 66 L296 248 L256 248 L256 154 A56 56 0 0 0 144 154 L144 248 L104 248 Z" fill="#F6EFE0" strokeWidth="1.6" />
          {/* Upper gallery windows above the arch */}
          <rect x="172" y="80" width="22" height="30" rx="11" fill="#222629" fillOpacity="0.2" strokeWidth="1.1" />
          <rect x="206" y="80" width="22" height="30" rx="11" fill="#222629" fillOpacity="0.2" strokeWidth="1.1" />
          {/* Voussoir radial stones on arch */}
          {[-75, -50, -25, 0, 25, 50, 75].map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={200 + Math.cos(rad) * 56}
                y1={154 + Math.sin(rad) * 56}
                x2={200 + Math.cos(rad) * 68}
                y2={154 + Math.sin(rad) * 68}
                strokeWidth="0.9"
              />
            );
          })}
          {/* Distant archway & sunlit alley beyond */}
          <path d="M174 248 L174 198 Q200 176 226 198 L226 248" strokeWidth="0.9" strokeOpacity="0.7" />
          {/* Quiet figures walking beneath the arch */}
          <circle cx="186" cy="222" r="3" fill="#222629" />
          <path d="M181 247 L186 226 L191 247 Z" fill="#222629" />
          <circle cx="218" cy="226" r="2.8" fill="#222629" />
          <path d="M214 247 L218 229 L222 247 Z" fill="#222629" />
        </g>
      )}

      {!preset && (
        <g stroke="#222629" fill="none">
          <path d="M40 210 Q140 160 220 190 T360 175 L360 260 L40 260 Z" fill={`url(#hatch-def)`} strokeWidth="1" />
          <circle cx="200" cy="110" r="30" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
};

function resolvePlateImageUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    const base = import.meta.env.BASE_URL || '/';
    if (base === './') {
      return `./${trimmed.slice(1)}`;
    }
    return `${base.replace(/\/$/, '')}${trimmed}`;
  }
  if (
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    /^data:image\/(jpeg|png|webp|gif);base64,/i.test(trimmed)
  ) {
    return trimmed;
  }
  return '';
}

export const ArchivalPlateVisual: React.FC<ArchivalPlateVisualProps> = ({
  plate,
  className = '',
  aspectClass = 'aspect-[4/3]',
}) => {
  const [imgError, setImgError] = useState(false);
  const resolvedSrc = resolvePlateImageUrl(plate.imageUrl || '');
  const showImage = Boolean(resolvedSrc.length > 0 && !imgError);

  return (
    <div
      className={`relative overflow-hidden ${aspectClass} ${className}`}
      style={{ backgroundColor: 'var(--bg-secondary)' }}
    >
      {showImage ? (
        <img
          src={resolvedSrc}
          alt={`${plate.title} — ${plate.pageRef}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      ) : (
        <EtchingPresetSvg preset={plate.svgPreset} title={plate.title} />
      )}
    </div>
  );
};
