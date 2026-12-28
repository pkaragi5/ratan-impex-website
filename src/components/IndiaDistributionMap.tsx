import { useEffect, useMemo, useRef, useState } from 'react';
import indiaMapRaw from '@svg-maps/india';
import { X } from 'lucide-react';
import { COMPANY_INFO } from '../data/company';

interface SvgMapLocation {
  id: string;
  name: string;
  path: string;
}

interface SvgMapData {
  label: string;
  viewBox: string;
  locations: SvgMapLocation[];
}

interface VerifiedIndiaHub {
  id: 'hyderabad' | 'ahmedabad' | 'mumbai' | 'bangalore';
  city: string;
  alternateName?: string;
  state: string;
  stateId: string;
  role: string;
  detail: string;
  isHq: boolean;
  /** Pinpoint coordinates calibrated to @svg-maps/india viewBox (0 0 612 696) */
  x: number;
  y: number;
  /** Label anchor offset so city names stay crisp and never collide with route curves */
  labelOffset: { dx: number; dy: number; anchor: 'start' | 'end' | 'middle' };
  /** Control point offset for graceful cartographic curve from Hyderabad */
  curveControl?: { cx: number; cy: number };
}

const INDIA_MAP: SvgMapData =
  (indiaMapRaw as unknown as { default?: SvgMapData }).default ??
  (indiaMapRaw as unknown as SvgMapData);

/**
 * Strictly verified Ratan Impex Indian headquarters & regional offices/warehouses
 * sourced directly from the official Ratan Impex catalogue & corporate records.
 */
const VERIFIED_INDIA_HUBS: readonly VerifiedIndiaHub[] = [
  {
    id: 'hyderabad',
    city: 'Hyderabad',
    state: 'Telangana',
    stateId: 'tg',
    role: 'Central Headquarters & National Hub',
    detail: `${COMPANY_INFO.addressLines.join(', ')} · Central import coordination and nationwide distribution since ${COMPANY_INFO.foundedYear}.`,
    isHq: true,
    x: 218,
    y: 468,
    labelOffset: { dx: 16, dy: 5, anchor: 'start' },
  },
  {
    id: 'ahmedabad',
    city: 'Ahmedabad',
    state: 'Gujarat',
    stateId: 'gj',
    role: 'Regional Office & Warehouse',
    detail: 'Verified regional office and warehousing location connected from Hyderabad HQ.',
    isHq: false,
    x: 92,
    y: 339,
    labelOffset: { dx: -12, dy: -10, anchor: 'end' },
    curveControl: { cx: 174, cy: 378 },
  },
  {
    id: 'mumbai',
    city: 'Mumbai',
    alternateName: 'Bombay',
    state: 'Maharashtra',
    stateId: 'mh',
    role: 'Regional Office & Warehouse',
    detail: 'Verified regional office and warehousing location connected from Hyderabad HQ.',
    isHq: false,
    x: 101,
    y: 429,
    labelOffset: { dx: -13, dy: 4, anchor: 'end' },
    curveControl: { cx: 158, cy: 422 },
  },
  {
    id: 'bangalore',
    city: 'Bangalore',
    state: 'Karnataka',
    stateId: 'ka',
    role: 'Regional Office & Warehouse',
    detail: 'Verified regional office and warehousing location connected from Hyderabad HQ.',
    isHq: false,
    x: 196,
    y: 569,
    labelOffset: { dx: -13, dy: 5, anchor: 'end' },
    curveControl: { cx: 192, cy: 518 },
  },
] as const;

const HYDERABAD_HUB = VERIFIED_INDIA_HUBS[0];
const REGIONAL_HUBS = VERIFIED_INDIA_HUBS.filter((h) => !h.isHq);
const VERIFIED_STATE_IDS = new Set(VERIFIED_INDIA_HUBS.map((h) => h.stateId));

function buildRoutePath(hub: VerifiedIndiaHub): string {
  const ctrl = hub.curveControl ?? {
    cx: (HYDERABAD_HUB.x + hub.x) / 2,
    cy: (HYDERABAD_HUB.y + hub.y) / 2 - 22,
  };
  return `M ${HYDERABAD_HUB.x} ${HYDERABAD_HUB.y} Q ${ctrl.cx} ${ctrl.cy} ${hub.x} ${hub.y}`;
}

export function IndiaDistributionMap() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hoveredHubId, setHoveredHubId] = useState<VerifiedIndiaHub['id'] | null>(null);
  const [pinnedHubId, setPinnedHubId] = useState<VerifiedIndiaHub['id'] | null>(null);

  const activeHubId = pinnedHubId ?? hoveredHubId;
  const activeHub = useMemo(
    () => VERIFIED_INDIA_HUBS.find((h) => h.id === activeHubId) ?? null,
    [activeHubId],
  );
  const [displayedHub, setDisplayedHub] = useState<VerifiedIndiaHub | null>(null);

  useEffect(() => {
    if (activeHub) {
      setDisplayedHub(activeHub);
      return;
    }
    const t = window.setTimeout(() => setDisplayedHub(null), 180);
    return () => window.clearTimeout(t);
  }, [activeHub]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.22 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const routesDrawn = inView || reducedMotion;
  const isHyderabadFocused = activeHubId === 'hyderabad';

  // Position floating tooltip cleanly beside the active marker inside the SVG stage
  const tooltipCoords = useMemo(() => {
    const target = displayedHub;
    if (!target) return { leftPct: 50, topPct: 50 };
    const nx = (target.x / 612) * 100;
    const ny = (target.y / 696) * 100;
    // Place tooltip gently to the right of western/central hubs so it never clips the left edge
    const leftPct = nx < 45 ? Math.min(62, nx + 7) : Math.max(8, nx - 38);
    const topPct = Math.min(72, Math.max(10, ny - 10));
    return { leftPct, topPct };
  }, [displayedHub]);

  return (
    <div ref={containerRef} className="w-full flex flex-col items-center">
      {/* Main India Cartographic Stage (60–70% of desktop content width) */}
      <div
        className="relative w-full max-w-[420px] sm:max-w-[580px] lg:max-w-[780px] mx-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget && pinnedHubId) {
            setPinnedHubId(null);
          }
        }}
      >
        {/* Subtle Architectural Cartographic Frame */}
        <div className="relative rounded-[6px] bg-[#F7EFE2] border border-[#C49A52]/34 px-3 py-5 sm:px-8 sm:py-8 shadow-[0_24px_60px_-34px_rgba(75,16,29,0.22)]">
          {/* Fine Corner Registration Marks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t border-l border-[#C49A52]/65"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t border-r border-[#C49A52]/65"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b border-l border-[#C49A52]/65"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b border-r border-[#C49A52]/65"
          />

          <svg
            viewBox={INDIA_MAP.viewBox}
            role="img"
            aria-label="Map of India highlighting Ratan Impex headquarters in Hyderabad and verified regional offices and warehouses in Ahmedabad, Mumbai, and Bangalore"
            className="w-full h-auto block select-none overflow-visible"
          >
            <defs>
              {/* Warm Ivory Parchment Land Gradient */}
              <radialGradient id="ri-india-land" cx="44%" cy="54%" r="62%">
                <stop offset="0%" stopColor="#FFFDF8" />
                <stop offset="68%" stopColor="#F8F0E2" />
                <stop offset="100%" stopColor="#EFE3CE" />
              </radialGradient>

              {/* Soft Elevation Shadow Under India Outline */}
              <filter id="ri-india-shadow" x="-6%" y="-6%" width="112%" height="114%">
                <feDropShadow
                  dx="0"
                  dy="5"
                  stdDeviation="6"
                  floodColor="#4B101D"
                  floodOpacity="0.1"
                />
              </filter>

              {/* Subtle Golden Glow for Hyderabad Central Origin */}
              <radialGradient id="ri-hyd-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#C49A52" stopOpacity="0.45" />
                <stop offset="65%" stopColor="#C49A52" stopOpacity="0.14" />
                <stop offset="100%" stopColor="#C49A52" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Very Subtle Antique-Gold Coordinate Grid */}
            <g aria-hidden="true" stroke="#C49A52" strokeOpacity="0.15" strokeWidth="0.7">
              {[86, 186, 286, 386, 486, 566].map((gx) => (
                <line key={`vx-${gx}`} x1={gx} y1="12" x2={gx} y2="684" />
              ))}
              {[90, 196, 302, 408, 514, 620].map((gy) => (
                <line key={`hy-${gy}`} x1="12" y1={gy} x2="600" y2={gy} />
              ))}
            </g>

            {/* Restrained Cartographic Coordinate Ticks */}
            <g
              aria-hidden="true"
              fill="#8D6E3E"
              fillOpacity="0.58"
              fontSize="8.5"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="0.06em"
            >
              <text x="86" y="10" textAnchor="middle">72°E</text>
              <text x="286" y="10" textAnchor="middle">82°E</text>
              <text x="486" y="10" textAnchor="middle">92°E</text>
              <text x="598" y="193" textAnchor="end">28°N</text>
              <text x="598" y="405" textAnchor="end">20°N</text>
              <text x="598" y="617" textAnchor="end">10°N</text>
            </g>

            {/* Accurate India States & Boundaries (@svg-maps/india) */}
            <g filter="url(#ri-india-shadow)">
              {INDIA_MAP.locations.map((loc) => {
                const isTelangana = loc.id === HYDERABAD_HUB.stateId;
                const isVerifiedHubState = VERIFIED_STATE_IDS.has(loc.id);
                const isActiveState = activeHub?.stateId === loc.id;

                let fill = 'url(#ri-india-land)';
                if (isTelangana) {
                  fill = isActiveState ? '#4B101D30' : '#4B101D1E';
                } else if (isActiveState) {
                  fill = '#C49A5236';
                } else if (isVerifiedHubState) {
                  fill = '#C49A521A';
                }

                return (
                  <path
                    key={loc.id}
                    d={loc.path}
                    fill={fill}
                    stroke={isActiveState ? '#4B101D' : '#C49A52'}
                    strokeOpacity={isActiveState ? 0.8 : 0.72}
                    strokeWidth={isActiveState ? 1.25 : 0.9}
                    strokeLinejoin="round"
                    style={{
                      transition: 'fill 220ms ease, stroke 220ms ease, stroke-opacity 220ms ease',
                    }}
                  />
                );
              })}
            </g>

            {/* Elegant Burgundy & Muted-Gold Distribution Curves from Hyderabad to Verified Hubs */}
            <g aria-label="Verified distribution connections from Hyderabad">
              {REGIONAL_HUBS.map((hub, idx) => {
                const d = buildRoutePath(hub);
                const isHighlighted =
                  isHyderabadFocused || activeHubId === hub.id;
                const isDimmed =
                  activeHubId !== null && !isHighlighted;
                const delayMs = reducedMotion ? 0 : idx * 170;

                return (
                  <g key={hub.id}>
                    {/* Subtle antique-gold luminous under-stroke */}
                    <path
                      d={d}
                      fill="none"
                      stroke="#C49A52"
                      strokeWidth={isHighlighted ? 4.4 : 2.8}
                      strokeLinecap="round"
                      strokeOpacity={isDimmed ? 0.14 : isHighlighted ? 0.55 : 0.34}
                      pathLength={1}
                      strokeDasharray={1}
                      strokeDashoffset={routesDrawn ? 0 : 1}
                      style={{
                        transition: reducedMotion
                          ? 'stroke-opacity 200ms ease, stroke-width 200ms ease'
                          : `stroke-dashoffset 1050ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, stroke-opacity 220ms ease, stroke-width 220ms ease`,
                      }}
                    />

                    {/* Primary deep burgundy architectural route curve */}
                    <path
                      d={d}
                      fill="none"
                      stroke="#4B101D"
                      strokeWidth={isHighlighted ? 2.4 : 1.65}
                      strokeLinecap="round"
                      strokeOpacity={isDimmed ? 0.25 : isHighlighted ? 0.96 : 0.82}
                      pathLength={1}
                      strokeDasharray={1}
                      strokeDashoffset={routesDrawn ? 0 : 1}
                      style={{
                        transition: reducedMotion
                          ? 'stroke-opacity 200ms ease, stroke-width 200ms ease'
                          : `stroke-dashoffset 1050ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, stroke-opacity 220ms ease, stroke-width 220ms ease`,
                      }}
                    />
                  </g>
                );
              })}
            </g>

            {/* Verified Regional Office & Warehouse Markers */}
            {REGIONAL_HUBS.map((hub) => {
              const isHighlighted =
                isHyderabadFocused || activeHubId === hub.id;
              const isDimmed = activeHubId !== null && !isHighlighted;

              return (
                <g
                  key={hub.id}
                  transform={`translate(${hub.x}, ${hub.y})`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${hub.city}, ${hub.state} — ${hub.role}`}
                  onMouseEnter={() => setHoveredHubId(hub.id)}
                  onMouseLeave={() => setHoveredHubId((prev) => (prev === hub.id ? null : prev))}
                  onFocus={() => setHoveredHubId(hub.id)}
                  onBlur={() => setHoveredHubId((prev) => (prev === hub.id ? null : prev))}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPinnedHubId((prev) => (prev === hub.id ? null : hub.id));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setPinnedHubId((prev) => (prev === hub.id ? null : hub.id));
                    }
                  }}
                  className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[#5A1522] focus-visible:outline-offset-4 rounded-full"
                  style={{
                    opacity: isDimmed ? 0.45 : 1,
                    transition: 'opacity 200ms ease',
                  }}
                >
                  {/* Generous invisible hit area for effortless desktop hover & mobile tap */}
                  <circle r="18" fill="transparent" />

                  {/* Outer antique-gold halo ring */}
                  <circle
                    r={isHighlighted ? 11.5 : 8}
                    fill="#C49A52"
                    fillOpacity={isHighlighted ? 0.24 : 0.14}
                    stroke="#C49A52"
                    strokeWidth={isHighlighted ? 1.4 : 1}
                    style={{ transition: 'r 200ms ease, fill-opacity 200ms ease, stroke-width 200ms ease' }}
                  />

                  {/* Deep burgundy destination marker core */}
                  <circle
                    r={isHighlighted ? 5.2 : 4.2}
                    fill="#4B101D"
                    stroke="#FFFDF9"
                    strokeWidth="1.4"
                    style={{ transition: 'r 200ms ease' }}
                  />

                  {/* Refined Cartographic City Label */}
                  <text
                    x={hub.labelOffset.dx}
                    y={hub.labelOffset.dy}
                    textAnchor={hub.labelOffset.anchor}
                    fill={isHighlighted ? '#4B101D' : '#2D1A14'}
                    fontSize="12"
                    fontWeight={isHighlighted ? 600 : 500}
                    fontFamily="Figtree, sans-serif"
                    letterSpacing="0.02em"
                    className="pointer-events-none"
                  >
                    {hub.city}
                  </text>
                </g>
              );
            })}

            {/* Hyderabad Central Distribution Hub Origin Marker */}
            <g
              transform={`translate(${HYDERABAD_HUB.x}, ${HYDERABAD_HUB.y})`}
              role="button"
              tabIndex={0}
              aria-label="Hyderabad Headquarters — Central Distribution Hub"
              onMouseEnter={() => setHoveredHubId('hyderabad')}
              onMouseLeave={() => setHoveredHubId((prev) => (prev === 'hyderabad' ? null : prev))}
              onFocus={() => setHoveredHubId('hyderabad')}
              onBlur={() => setHoveredHubId((prev) => (prev === 'hyderabad' ? null : prev))}
              onClick={(e) => {
                e.stopPropagation();
                setPinnedHubId((prev) => (prev === 'hyderabad' ? null : 'hyderabad'));
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setPinnedHubId((prev) => (prev === 'hyderabad' ? null : 'hyderabad'));
                }
              }}
              className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[#5A1522] focus-visible:outline-offset-4 rounded-full"
            >
              {/* Generous hit target */}
              <circle r="22" fill="transparent" />

              {/* Warm radial aura */}
              <circle r="24" fill="url(#ri-hyd-glow)" />

              {/* Subtle animated gold pulse ring (disabled under reduced motion) */}
              {!reducedMotion && (
                <circle
                  r="10"
                  fill="none"
                  stroke="#C49A52"
                  strokeWidth="1.3"
                  strokeOpacity="0.65"
                >
                  <animate
                    attributeName="r"
                    from="9"
                    to="22"
                    dur="2.8s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="stroke-opacity"
                    from="0.65"
                    to="0"
                    dur="2.8s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}

              {/* Outer antique-gold architectural ring */}
              <circle
                r={isHyderabadFocused ? 12 : 10}
                fill="#FFFDF9"
                stroke="#C49A52"
                strokeWidth="2"
                style={{ transition: 'r 200ms ease' }}
              />

              {/* Deep burgundy HQ jewel core */}
              <circle
                r={isHyderabadFocused ? 6.5 : 5.6}
                fill="#4B101D"
              />
              <circle r="2" fill="#E8CA89" />

              {/* Prominent Editorial Label */}
              <text
                x={HYDERABAD_HUB.labelOffset.dx}
                y={HYDERABAD_HUB.labelOffset.dy - 3}
                textAnchor="start"
                fill="#4B101D"
                fontSize="13.5"
                fontWeight="700"
                fontFamily="Cormorant Garamond, Georgia, serif"
                letterSpacing="0.06em"
                className="pointer-events-none"
              >
                HYDERABAD
              </text>
              <text
                x={HYDERABAD_HUB.labelOffset.dx}
                y={HYDERABAD_HUB.labelOffset.dy + 9}
                textAnchor="start"
                fill="#8A6938"
                fontSize="8.5"
                fontWeight="600"
                fontFamily="Figtree, sans-serif"
                letterSpacing="0.14em"
                className="pointer-events-none"
              >
                CENTRAL HUB (HQ)
              </text>
            </g>

            {/* Restrained Minimalist Compass Rose (Bottom-Left Open Ocean Space) */}
            <g
              aria-hidden="true"
              transform="translate(58, 636)"
              stroke="#C49A52"
              strokeOpacity="0.58"
              fill="none"
            >
              <circle r="18" strokeWidth="0.7" />
              <circle r="13" strokeWidth="0.45" strokeOpacity="0.45" />
              <path d="M 0 -22 L 3 -3 L 22 0 L 3 3 L 0 22 L -3 3 L -22 0 L -3 -3 Z" strokeWidth="0.75" fill="#F7EFE2" />
              <path d="M 0 -22 L 3 -3 L 0 0 Z" fill="#4B101D" fillOpacity="0.65" stroke="none" />
              <text
                x="0"
                y="-26"
                textAnchor="middle"
                fill="#8A6938"
                fillOpacity="0.75"
                stroke="none"
                fontSize="8"
                fontFamily="JetBrains Mono, monospace"
              >
                N
              </text>
            </g>
          </svg>

          {/* Refined Floating Destination Info Panel (Hover on Desktop, Tap on Mobile) */}
          <div
            style={{
              ['--ri-map-left' as string]: `${tooltipCoords.leftPct.toFixed(1)}%`,
              ['--ri-map-top' as string]: `${tooltipCoords.topPct.toFixed(1)}%`,
            }}
            className={`z-20 transition-[opacity,transform] duration-200 ease-out
              absolute left-1/2 -translate-x-1/2 bottom-3 w-[calc(100%-1.5rem)] max-w-[290px]
              md:left-[var(--ri-map-left)] md:top-[var(--ri-map-top)] md:bottom-auto md:translate-x-0 md:w-[260px]
              ${
                activeHub
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 translate-y-1.5 pointer-events-none'
              }`}
          >
            {displayedHub && (
              <div className="rounded-[5px] bg-[#FFFDF9] text-[#231510] border border-[#C49A52]/65 shadow-[0_18px_36px_-14px_rgba(75,16,29,0.28)] overflow-hidden">
                <div
                  className="h-1 w-full"
                  style={{
                    backgroundColor: displayedHub.isHq ? '#4B101D' : '#C49A52',
                  }}
                />
                <div className="p-3.5 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7B1E2E]">
                        {displayedHub.role}
                      </p>
                      <h3 className="font-display text-xl font-semibold leading-tight text-[#231510]">
                        {displayedHub.city}
                        {displayedHub.alternateName ? ` (${displayedHub.alternateName})` : ''}
                        <span className="font-sans text-xs font-normal text-[#5F5047]">
                          {' '}· {displayedHub.state}
                        </span>
                      </h3>
                    </div>

                    {pinnedHubId && (
                      <button
                        type="button"
                        onClick={() => setPinnedHubId(null)}
                        aria-label="Close location details"
                        className="p-1 -mr-1 text-[#5F5047] hover:text-[#231510] cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.7} />
                      </button>
                    )}
                  </div>
                  <p className="font-sans text-[12px] leading-relaxed text-[#5F5047]">
                    {displayedHub.detail}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Discreet Single-Row Verified Locations Bar (Zero Clutter, Effortless Keyboard/Mobile Access) */}
      <div className="mt-6 w-full max-w-2xl flex flex-col items-center gap-3 text-center">
        <div
          role="group"
          aria-label="Inspect verified Indian hubs"
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
        >
          {VERIFIED_INDIA_HUBS.map((hub) => {
            const active = activeHubId === hub.id;
            return (
              <button
                key={hub.id}
                type="button"
                onMouseEnter={() => {
                  if (!pinnedHubId) setHoveredHubId(hub.id);
                }}
                onMouseLeave={() => {
                  if (!pinnedHubId) setHoveredHubId(null);
                }}
                onClick={() =>
                  setPinnedHubId((prev) => (prev === hub.id ? null : hub.id))
                }
                className={`inline-flex items-center gap-2 py-1 text-[12.5px] font-sans tracking-[0.03em] border-b transition-colors cursor-pointer ${
                  active
                    ? 'text-[#4B101D] border-[#4B101D] font-semibold'
                    : 'text-[#5F5047] border-transparent hover:text-[#4B101D]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    hub.isHq
                      ? 'bg-[#4B101D] ring-2 ring-[#C49A52]/65'
                      : 'bg-[#C49A52]'
                  }`}
                />
                <span>
                  {hub.city}
                  {hub.isHq ? ' (HQ)' : ''}
                </span>
              </button>
            );
          })}
        </div>

        <p className="font-sans text-[12px] text-[#5F5047]/85">
          Hover or tap Hyderabad or any regional office &amp; warehouse to inspect verified distribution links
        </p>
      </div>
    </div>
  );
}
