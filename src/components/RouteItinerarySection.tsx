import React, { useMemo, useState } from 'react';
import { BookOpen, Compass, MapPin, ZoomIn } from 'lucide-react';
import type { EngravingPlate, RouteStop } from '../shared/types';

interface RouteItinerarySectionProps {
  stops: RouteStop[];
  plates: EngravingPlate[];
  onJumpToChapter: (chapterId: string) => void;
  onOpenPlate: (plateId: string) => void;
}

// Cartographic coordinates mapped onto an illustrated 19th-century Levant route diagram
const STOP_COORDS: Record<string, { x: number; y: number; labelPos?: 'top' | 'bottom' | 'left' | 'right' }> = {
  'stop-jaffa': { x: 88, y: 240, labelPos: 'left' },
  'stop-sharon': { x: 148, y: 235, labelPos: 'top' },
  'stop-ramla': { x: 205, y: 256, labelPos: 'bottom' },
  'stop-lydda': { x: 222, y: 218, labelPos: 'top' },
  'stop-bab-el-wad': { x: 290, y: 258, labelPos: 'bottom' },
  'stop-abu-ghosh': { x: 355, y: 246, labelPos: 'top' },
  'stop-jerusalem': { x: 432, y: 252, labelPos: 'top' },
  'stop-bethlehem': { x: 422, y: 318, labelPos: 'bottom' },
  'stop-jericho': { x: 540, y: 248, labelPos: 'right' },
  'stop-nablus': { x: 420, y: 152, labelPos: 'right' },
  'stop-carmel': { x: 235, y: 78, labelPos: 'top' },
};

export const RouteItinerarySection: React.FC<RouteItinerarySectionProps> = ({
  stops,
  plates,
  onJumpToChapter,
  onOpenPlate,
}) => {
  const orderedStops = useMemo(
    () => [...stops].sort((a, b) => a.order - b.order),
    [stops],
  );
  const [selectedStopId, setSelectedStopId] = useState<string>(
    orderedStops[0]?.id || 'stop-jaffa',
  );

  const activeStop =
    orderedStops.find((s) => s.id === selectedStopId) || orderedStops[0] || null;

  const linkedPlate = activeStop?.plateId
    ? plates.find((p) => p.id === activeStop.plateId)
    : undefined;

  return (
    <section
      id="route"
      data-section="1893 Route Itinerary"
      className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p
            className="text-xs font-mono-ref tracking-[0.16em] uppercase"
            style={{ color: 'var(--accent-primary)' }}
          >
            Spring 1893 Field Itinerary
          </p>
          <h2
            className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight"
            style={{ color: 'var(--ink-dark)', textWrap: 'balance' }}
          >
            Tracing Klement’s Journey Across Ottoman Palestine
          </h2>
          <p
            className="mt-3 text-base leading-relaxed"
            style={{ color: 'color-mix(in srgb, var(--ink-dark) 78%, transparent)' }}
          >
            From the rocky reefs of Jaffa by horseback across the Plain of Sharon into the Judean Hills, onward to Bethlehem, Jericho, Nablus, and the northern ridges of Mount Carmel. Select any station to read Klement’s observation.
          </p>
        </div>

        <div
          className="flex items-center gap-2 text-xs font-mono-ref shrink-0"
          style={{ color: 'color-mix(in srgb, var(--ink-dark) 65%, transparent)' }}
        >
          <Compass className="w-4 h-4" style={{ color: 'var(--border-brass)' }} />
          <span>{orderedStops.length} Historical Stations · May 1893</span>
        </div>
      </div>

      {/* Horizontal Interactive Stop Strip */}
      <div className="mt-10 overflow-x-auto pb-3">
        <div className="flex items-center gap-2 min-w-max">
          {orderedStops.map((stop, index) => {
            const isActive = activeStop?.id === stop.id;
            return (
              <React.Fragment key={stop.id}>
                <button
                  type="button"
                  onClick={() => setSelectedStopId(stop.id)}
                  className="px-3.5 py-2.5 border text-left transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
                  style={{
                    backgroundColor: isActive ? 'var(--accent-primary)' : 'var(--bg-canvas)',
                    color: isActive ? '#F7F1E3' : 'var(--ink-dark)',
                    borderColor: isActive
                      ? 'var(--accent-primary)'
                      : 'color-mix(in srgb, var(--border-brass) 55%, transparent)',
                  }}
                >
                  <span className="font-mono-ref text-[11px] opacity-80">
                    {String(stop.order).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-medium">{stop.name}</span>
                </button>
                {index < orderedStops.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="w-4 h-px shrink-0"
                    style={{ backgroundColor: 'var(--border-brass)' }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Cartographic Diagram + Active Station Detail Card */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Antique Engraved Route Chart */}
        <div
          className="lg:col-span-7 brass-frame p-4 sm:p-6 flex flex-col justify-between"
          style={{ backgroundColor: 'var(--bg-secondary)' }}
        >
          <div className="flex items-center justify-between text-xs font-mono-ref pb-3 border-b" style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 40%, transparent)', color: 'color-mix(in srgb, var(--ink-dark) 68%, transparent)' }}>
            <span>CARTOGRAPHIC ROUTE STUDY · 1893</span>
            <span>MEDITERRANEAN TO JORDAN VALLEY</span>
          </div>

          <svg
            viewBox="0 0 640 370"
            className="w-full h-auto my-2 select-none"
            role="img"
            aria-label="Interactive 1893 route map across Palestine from Jaffa to Jerusalem, Bethlehem, Jericho, Nablus, and Mount Carmel"
          >
            {/* Subtle cartographic grid */}
            {[90, 180, 270].map((y) => (
              <line key={y} x1="16" y1={y} x2="624" y2={y} stroke="#C59B48" strokeOpacity="0.2" strokeDasharray="3 4" />
            ))}
            {[160, 320, 480].map((x) => (
              <line key={x} x1={x} y1="16" x2={x} y2="354" stroke="#C59B48" strokeOpacity="0.2" strokeDasharray="3 4" />
            ))}

            {/* Mediterranean Sea tint */}
            <path
              d="M16 16 L205 16 Q165 80 135 145 Q105 210 68 300 L52 354 L16 354 Z"
              fill="#3D4C3A"
              fillOpacity="0.09"
            />
            <path
              d="M205 16 Q165 80 135 145 Q105 210 68 300 L52 354"
              fill="none"
              stroke="#3D4C3A"
              strokeOpacity="0.45"
              strokeWidth="1.4"
            />
            <text
              x="44"
              y="148"
              transform="rotate(-70 44 148)"
              fill="#3D4C3A"
              fillOpacity="0.65"
              fontSize="11"
              letterSpacing="3"
              fontFamily="Cormorant Garamond, serif"
              fontStyle="italic"
            >
              MEDITERRANEAN SEA
            </text>

            {/* Jordan River & Dead Sea stylized */}
            <path
              d="M556 50 Q568 125 562 205 Q555 245 554 275"
              fill="none"
              stroke="#3D4C3A"
              strokeOpacity="0.4"
              strokeWidth="1.5"
            />
            <ellipse
              cx="555"
              cy="312"
              rx="18"
              ry="34"
              fill="#3D4C3A"
              fillOpacity="0.11"
              stroke="#3D4C3A"
              strokeOpacity="0.4"
              strokeWidth="1"
            />
            <text
              x="582"
              y="316"
              fill="#3D4C3A"
              fillOpacity="0.65"
              fontSize="10"
              fontFamily="Cormorant Garamond, serif"
              fontStyle="italic"
            >
              Dead Sea
            </text>

            {/* Judean Highlands hachure contours */}
            <path
              d="M285 290 Q355 210 445 205 Q490 202 510 265"
              fill="none"
              stroke="#9E4A36"
              strokeOpacity="0.2"
              strokeWidth="1"
              strokeDasharray="2 4"
            />

            {/* Klement's 1893 Route Paths */}
            {/* Main road Jaffa -> Sharon -> Ramla -> Bab el-Wad -> Abu Ghosh -> Jerusalem */}
            <path
              d="M88 240 L148 235 L205 256 L290 258 L355 246 L432 252"
              fill="none"
              stroke="#9E4A36"
              strokeWidth="2.2"
              strokeDasharray="5 3"
            />
            {/* Lydda excursion */}
            <path d="M205 256 L222 218" fill="none" stroke="#9E4A36" strokeWidth="1.4" strokeDasharray="3 3" />
            {/* Jerusalem -> Bethlehem */}
            <path d="M432 252 L422 318" fill="none" stroke="#9E4A36" strokeWidth="1.8" strokeDasharray="5 3" />
            {/* Jerusalem -> Jericho */}
            <path d="M432 252 L540 248" fill="none" stroke="#9E4A36" strokeWidth="1.8" strokeDasharray="5 3" />
            {/* Jerusalem -> Nablus -> Mount Carmel */}
            <path
              d="M432 252 Q435 198 420 152 Q340 112 235 78"
              fill="none"
              stroke="#9E4A36"
              strokeWidth="2"
              strokeDasharray="5 3"
            />

            {/* Compass Rose */}
            <g transform="translate(572 64)" stroke="#C59B48" fill="none" strokeWidth="1">
              <circle cx="0" cy="0" r="18" strokeOpacity="0.55" />
              <path d="M0 -22 L3 -3 L22 0 L3 3 L0 22 L-3 3 L-22 0 L-3 -3 Z" fill="#C59B48" fillOpacity="0.22" />
              <text x="0" y="-26" textAnchor="middle" fill="#222629" fontSize="9" fontFamily="Cormorant Garamond, serif">
                N
              </text>
            </g>

            {/* Interactive Station Nodes */}
            {orderedStops.map((stop) => {
              const coord = STOP_COORDS[stop.id];
              if (!coord) return null;
              const isSelected = activeStop?.id === stop.id;
              const dx =
                coord.labelPos === 'left' ? -12 : coord.labelPos === 'right' ? 12 : 0;
              const dy =
                coord.labelPos === 'top' ? -13 : coord.labelPos === 'bottom' ? 19 : 4;
              const anchor =
                coord.labelPos === 'left'
                  ? 'end'
                  : coord.labelPos === 'right'
                    ? 'start'
                    : 'middle';

              return (
                <g
                  key={stop.id}
                  onClick={() => setSelectedStopId(stop.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Select stop ${stop.order}: ${stop.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedStopId(stop.id);
                    }
                  }}
                >
                  {isSelected && (
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r="11"
                      fill="#9E4A36"
                      fillOpacity="0.18"
                      stroke="#9E4A36"
                      strokeWidth="1.2"
                    />
                  )}
                  <circle
                    cx={coord.x}
                    cy={coord.y}
                    r={isSelected ? 5.5 : 4}
                    fill={isSelected ? '#9E4A36' : '#F7F1E3'}
                    stroke={isSelected ? '#222629' : '#9E4A36'}
                    strokeWidth="1.8"
                  />
                  <text
                    x={coord.x + dx}
                    y={coord.y + dy}
                    textAnchor={anchor}
                    fill={isSelected ? '#9E4A36' : '#222629'}
                    fontSize={isSelected ? '12.5' : '11'}
                    fontWeight={isSelected ? '700' : '500'}
                    fontFamily="Cormorant Garamond, serif"
                  >
                    {stop.name}
                  </text>
                </g>
              );
            })}
          </svg>

          <p className="text-xs italic text-center" style={{ color: 'color-mix(in srgb, var(--ink-dark) 62%, transparent)' }}>
            Click any waypoint on the chart or itinerary strip to inspect Klement’s 1893 field notes.
          </p>
        </div>

        {/* Selected Station Historical Card */}
        {activeStop && (
          <div className="lg:col-span-5 brass-frame p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div
                className="flex items-center gap-2 text-xs font-mono-ref"
                style={{ color: 'var(--accent-primary)' }}
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Station {String(activeStop.order).padStart(2, '0')} of {orderedStops.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeStop.distanceNote}</span>
              </div>

              <h3
                className="mt-3 font-display text-3xl sm:text-4xl font-semibold"
                style={{ color: 'var(--ink-dark)' }}
              >
                {activeStop.name}
              </h3>
              <p
                className="mt-1 font-display text-lg italic"
                style={{ color: 'var(--accent-secondary)' }}
              >
                {activeStop.historicName}
              </p>

              <dl
                className="mt-6 py-4 border-y grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm"
                style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 40%, transparent)' }}
              >
                <div>
                  <dt
                    className="text-xs font-mono-ref uppercase tracking-wider"
                    style={{ color: 'color-mix(in srgb, var(--ink-dark) 58%, transparent)' }}
                  >
                    Mode of Travel
                  </dt>
                  <dd className="mt-1 font-medium" style={{ color: 'var(--ink-dark)' }}>
                    {activeStop.travelMode}
                  </dd>
                </div>
                <div>
                  <dt
                    className="text-xs font-mono-ref uppercase tracking-wider"
                    style={{ color: 'color-mix(in srgb, var(--ink-dark) 58%, transparent)' }}
                  >
                    Stage Timing
                  </dt>
                  <dd className="mt-1 font-medium" style={{ color: 'var(--ink-dark)' }}>
                    {activeStop.distanceNote}
                  </dd>
                </div>
              </dl>

              <p
                className="mt-6 text-base leading-[1.8]"
                style={{ color: 'var(--ink-dark)' }}
              >
                {activeStop.snippet}
              </p>
            </div>

            <div className="mt-8 pt-5 border-t flex flex-wrap items-center gap-3" style={{ borderColor: 'color-mix(in srgb, var(--border-brass) 40%, transparent)' }}>
              <button
                type="button"
                onClick={() => onJumpToChapter(activeStop.chapterId)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#F7F1E3] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
                style={{ backgroundColor: 'var(--accent-secondary)' }}
              >
                <BookOpen className="w-4 h-4" />
                <span>Read Related Chapter</span>
              </button>

              {linkedPlate && (
                <button
                  type="button"
                  onClick={() => onOpenPlate(linkedPlate.id)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border transition-colors hover:opacity-80 whitespace-nowrap shrink-0 cursor-pointer"
                  style={{
                    borderColor: 'var(--border-brass)',
                    color: 'var(--ink-dark)',
                  }}
                >
                  <ZoomIn className="w-4 h-4" />
                  <span>View Plate</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
