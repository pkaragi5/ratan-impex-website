import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import indiaMap from '@svg-maps/india';
import {
  HYDERABAD_ORIGIN,
  INDIA_STATE_METADATA,
  NATIONWIDE_CORRIDOR_IDS,
  buildIndiaArcPath,
  type IndiaRegionRecord,
} from '../data/indiaDistributionData';

interface CorridorArc {
  id: string;
  target: IndiaRegionRecord;
  d: string;
  cx: number;
  cy: number;
  staggerMs: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function evalQuadraticBezier(
  t: number,
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
): { x: number; y: number } {
  const u = 1 - t;
  const uu = u * u;
  const tt = t * t;
  return {
    x: uu * p0.x + 2 * u * t * p1.x + tt * p2.x,
    y: uu * p0.y + 2 * u * t * p1.y + tt * p2.y,
  };
}

export function IndiaDistributionMap() {
  const sectionContainerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const particleRefs = useRef<Array<SVGCircleElement | null>>([]);
  const activeParticleRef = useRef<SVGCircleElement | null>(null);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hasEnteredView, setHasEnteredView] = useState<boolean>(false);
  const [sequenceStage, setSequenceStage] = useState<number>(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  // Detect prefers-reduced-motion cleanly
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setPrefersReducedMotion(mq.matches);
      if (mq.matches) {
        setHasEnteredView(true);
        setSequenceStage(6);
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Trigger the staged reveal when section scrolls into viewport
  useEffect(() => {
    if (prefersReducedMotion || hasEnteredView) return;
    const el = sectionContainerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasEnteredView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReducedMotion, hasEnteredView]);

  // Orchestrate the 6-stage restrained animation sequence
  useEffect(() => {
    if (!hasEnteredView) return;
    if (prefersReducedMotion) {
      setSequenceStage(6);
      return;
    }

    setSequenceStage(1);
    const timers = [
      window.setTimeout(() => setSequenceStage(2), 380),
      window.setTimeout(() => setSequenceStage(3), 980),
      window.setTimeout(() => setSequenceStage(4), 1500),
      window.setTimeout(() => setSequenceStage(5), 2450),
      window.setTimeout(() => setSequenceStage(6), 3100),
    ];

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [hasEnteredView, prefersReducedMotion]);

  // Regional corridor arcs radiating from Hyderabad across all cardinal corners of India
  const corridors: CorridorArc[] = useMemo(() => {
    return NATIONWIDE_CORRIDOR_IDS.map((id, index) => {
      const target = INDIA_STATE_METADATA[id];
      const { d, cx, cy } = buildIndiaArcPath(target.anchor, HYDERABAD_ORIGIN);
      return {
        id,
        target,
        d,
        cx,
        cy,
        staggerMs: index * 85,
      };
    });
  }, []);

  // Selected region object & custom active connection arc (supports ALL 36 states & UTs)
  const selectedRegion: IndiaRegionRecord | null = selectedId
    ? INDIA_STATE_METADATA[selectedId] ?? null
    : null;

  const hoveredRegion: IndiaRegionRecord | null = hoveredId
    ? INDIA_STATE_METADATA[hoveredId] ?? null
    : null;

  const activeConnectionArc = useMemo(() => {
    if (!selectedRegion || selectedRegion.id === HYDERABAD_ORIGIN.id) return null;
    const { d, cx, cy } = buildIndiaArcPath(selectedRegion.anchor, HYDERABAD_ORIGIN);
    return { target: selectedRegion, d, cx, cy };
  }, [selectedRegion]);

  // Zero-GC SVG particle animation loop along Bezier connection paths
  useEffect(() => {
    if (sequenceStage < 5) return;

    if (prefersReducedMotion) {
      corridors.forEach((arc, idx) => {
        const dot = particleRefs.current[idx];
        if (!dot) return;
        const pt = evalQuadraticBezier(0.55, HYDERABAD_ORIGIN, { x: arc.cx, y: arc.cy }, arc.target.anchor);
        dot.setAttribute('cx', pt.x.toFixed(1));
        dot.setAttribute('cy', pt.y.toFixed(1));
        dot.setAttribute('opacity', '0.7');
      });
      if (activeParticleRef.current && activeConnectionArc) {
        const pt = evalQuadraticBezier(
          0.55,
          HYDERABAD_ORIGIN,
          { x: activeConnectionArc.cx, y: activeConnectionArc.cy },
          activeConnectionArc.target.anchor,
        );
        activeParticleRef.current.setAttribute('cx', pt.x.toFixed(1));
        activeParticleRef.current.setAttribute('cy', pt.y.toFixed(1));
        activeParticleRef.current.setAttribute('opacity', '0.9');
      }
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      const baseSpeed = 0.00024;
      for (let i = 0; i < corridors.length; i++) {
        const arc = corridors[i];
        const dot = particleRefs.current[i];
        if (!dot) continue;
        const t = (now * baseSpeed + i * 0.137) % 1;
        const pt = evalQuadraticBezier(t, HYDERABAD_ORIGIN, { x: arc.cx, y: arc.cy }, arc.target.anchor);
        const edgeFade = Math.sin(t * Math.PI);
        const dimFactor = selectedRegion && selectedRegion.id !== arc.id ? 0.35 : 0.85;
        dot.setAttribute('cx', pt.x.toFixed(1));
        dot.setAttribute('cy', pt.y.toFixed(1));
        dot.setAttribute('opacity', (edgeFade * dimFactor).toFixed(2));
      }

      if (activeParticleRef.current && activeConnectionArc) {
        const t = (now * 0.00034) % 1;
        const pt = evalQuadraticBezier(
          t,
          HYDERABAD_ORIGIN,
          { x: activeConnectionArc.cx, y: activeConnectionArc.cy },
          activeConnectionArc.target.anchor,
        );
        const edgeFade = Math.sin(t * Math.PI);
        activeParticleRef.current.setAttribute('cx', pt.x.toFixed(1));
        activeParticleRef.current.setAttribute('cy', pt.y.toFixed(1));
        activeParticleRef.current.setAttribute('opacity', (0.25 + edgeFade * 0.72).toFixed(2));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [sequenceStage, prefersReducedMotion, corridors, activeConnectionArc, selectedRegion]);

  const handleSelectState = useCallback((stateId: string) => {
    setSelectedId((prev) => (prev === stateId ? null : stateId));
  }, []);

  // Tooltip coordinates computed neatly within the SVG's 640x724 box (-14..626, -14..710)
  const hoverTooltipPosition = useMemo(() => {
    if (!hoveredRegion) return null;
    const pctX = clamp(((hoveredRegion.anchor.x + 14) / 640) * 100, 18, 82);
    const pctY = clamp(((hoveredRegion.anchor.y + 14) / 724) * 100, 10, 88);
    return { pctX, pctY };
  }, [hoveredRegion]);

  const mapVisible = sequenceStage >= 1;
  const boundariesVisible = sequenceStage >= 2;
  const originVisible = sequenceStage >= 3;
  const pathsVisible = sequenceStage >= 4;

  return (
    <div ref={sectionContainerRef} className="max-w-[760px] mx-auto">
      <div className="relative bg-[#14040A] border border-[#C6A46A]/22 rounded-lg p-3 sm:p-6 overflow-hidden">
        {/* Responsive Uncropped India Map Canvas */}
        <div
          className="relative w-full max-w-[660px] mx-auto aspect-[640/724] select-none transition-all duration-700 ease-out"
          style={{
            opacity: mapVisible ? 1 : 0,
            transform: mapVisible ? 'scale(1)' : 'scale(0.985)',
          }}
        >
          <svg
            ref={svgRef}
            viewBox="-14 -14 640 724"
            className="w-full h-full block"
            role="img"
            aria-label="Geographically accurate interactive map of India showing states, union territories, and distribution reach from Hyderabad, Telangana"
          >
            <defs>
              <radialGradient id="about-india-hyd-aura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#C6A46A" stopOpacity="0.42" />
                <stop offset="65%" stopColor="#8B5A2B" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#14040A" stopOpacity="0" />
              </radialGradient>
              <filter id="india-land-shadow" x="-5%" y="-5%" width="110%" height="110%">
                <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#070103" floodOpacity="0.65" />
              </filter>
            </defs>

            {/* Subtle Editorial Cartographic Coordinate Hairlines */}
            <g stroke="rgba(198, 164, 106, 0.065)" strokeWidth="0.7" pointerEvents="none">
              {[80, 180, 280, 380, 480, 580].map((x) => (
                <line key={`vx-${x}`} x1={x} y1={-10} x2={x} y2={705} />
              ))}
              {[90, 210, 330, 450, 570, 680].map((y) => (
                <line key={`hy-${y}`} x1={-10} y1={y} x2={622} y2={y} />
              ))}
            </g>

            {/* All 36 States & Union Territories */}
            <g filter="url(#india-land-shadow)">
              {indiaMap.locations.map((loc) => {
                const isOriginState = loc.id === HYDERABAD_ORIGIN.id;
                const isSelected = selectedId === loc.id;
                const isHovered = hoveredId === loc.id;
                const meta = INDIA_STATE_METADATA[loc.id];
                const stateName = meta?.name || loc.name || loc.id.toUpperCase();

                const fill = isSelected
                  ? '#5C1E31'
                  : isOriginState
                    ? '#431624'
                    : isHovered
                      ? '#3B1522'
                      : '#270E17';

                const strokeColor = isSelected
                  ? '#E8C988'
                  : isOriginState
                    ? '#C6A46A'
                    : isHovered
                      ? '#D8CBC4'
                      : 'rgba(216, 203, 196, 0.34)';

                const strokeWidth = isSelected
                  ? 1.45
                  : isOriginState
                    ? 1.2
                    : isHovered
                      ? 1.1
                      : 0.78;

                return (
                  <path
                    key={loc.id}
                    d={loc.path}
                    fill={fill}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    strokeOpacity={boundariesVisible ? 1 : 0}
                    strokeLinejoin="round"
                    role="button"
                    tabIndex={0}
                    aria-label={`${stateName}${meta ? ` (${meta.territoryType})` : ''}`}
                    aria-pressed={isSelected}
                    onMouseEnter={() => setHoveredId(loc.id)}
                    onMouseLeave={() => setHoveredId((prev) => (prev === loc.id ? null : prev))}
                    onFocus={() => setHoveredId(loc.id)}
                    onBlur={() => setHoveredId((prev) => (prev === loc.id ? null : prev))}
                    onClick={() => handleSelectState(loc.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectState(loc.id);
                      }
                    }}
                    className="cursor-pointer outline-none transition-[fill,stroke,stroke-opacity] duration-300"
                  />
                );
              })}
            </g>

            {/* Layer 4: Curved Connection Paths from Hyderabad Across India */}
            <g pointerEvents="none">
              {corridors.map((arc) => {
                const isFocused = selectedId === arc.id;
                const dimOther = Boolean(selectedId && !isFocused);
                return (
                  <path
                    key={`arc-${arc.id}`}
                    d={arc.d}
                    fill="none"
                    stroke={isFocused ? '#E8C988' : '#C6A46A'}
                    strokeWidth={isFocused ? 1.85 : 1.1}
                    strokeOpacity={dimOther ? 0.24 : isFocused ? 0.95 : 0.62}
                    strokeLinecap="round"
                    pathLength={100}
                    strokeDasharray={100}
                    strokeDashoffset={pathsVisible ? 0 : 100}
                    style={{
                      transition: prefersReducedMotion
                        ? 'none'
                        : `stroke-dashoffset 1050ms cubic-bezier(0.22, 1, 0.36, 1) ${arc.staggerMs}ms, stroke-opacity 280ms ease`,
                    }}
                  />
                );
              })}

              {/* Dynamic Connection Path for ANY Selected State Not Already in Corridors */}
              {activeConnectionArc && !NATIONWIDE_CORRIDOR_IDS.includes(activeConnectionArc.target.id) && (
                <path
                  d={activeConnectionArc.d}
                  fill="none"
                  stroke="#E8C988"
                  strokeWidth={1.9}
                  strokeOpacity={0.95}
                  strokeLinecap="round"
                  strokeDasharray="4 3"
                />
              )}
            </g>

            {/* Layer 5: Subtle Understated Destination Endpoint Markers */}
            <g pointerEvents="none">
              {corridors.map((arc) => {
                const isFocused = selectedId === arc.id;
                const dimOther = Boolean(selectedId && !isFocused);
                return (
                  <g
                    key={`dot-${arc.id}`}
                    style={{
                      opacity: pathsVisible ? (dimOther ? 0.38 : 1) : 0,
                      transition: prefersReducedMotion
                        ? 'none'
                        : `opacity 450ms ease ${arc.staggerMs + 550}ms`,
                    }}
                  >
                    <circle
                      cx={arc.target.anchor.x}
                      cy={arc.target.anchor.y}
                      r={isFocused ? 5.2 : 3.6}
                      fill="#C6A46A"
                      fillOpacity={isFocused ? 0.32 : 0.2}
                    />
                    <circle
                      cx={arc.target.anchor.x}
                      cy={arc.target.anchor.y}
                      r={isFocused ? 2.7 : 2.1}
                      fill={isFocused ? '#F5EBDD' : '#C6A46A'}
                      stroke="#14040A"
                      strokeWidth={0.9}
                    />
                  </g>
                );
              })}

              {/* Highlighted Position Dot for Any Selected State / UT */}
              {selectedRegion && selectedRegion.id !== HYDERABAD_ORIGIN.id && (
                <g>
                  <circle
                    cx={selectedRegion.anchor.x}
                    cy={selectedRegion.anchor.y}
                    r={9}
                    fill="none"
                    stroke="#E8C988"
                    strokeOpacity={0.55}
                    strokeWidth={1}
                  />
                  <circle
                    cx={selectedRegion.anchor.x}
                    cy={selectedRegion.anchor.y}
                    r={3.8}
                    fill="#F5EBDD"
                    stroke="#42121F"
                    strokeWidth={1.4}
                  />
                </g>
              )}
            </g>

            {/* Subtle Animated Travelling Particles along Corridors */}
            <g pointerEvents="none" style={{ opacity: sequenceStage >= 5 ? 1 : 0, transition: 'opacity 400ms ease' }}>
              {corridors.map((arc, idx) => (
                <circle
                  key={`particle-${arc.id}`}
                  ref={(el) => {
                    particleRefs.current[idx] = el;
                  }}
                  cx={HYDERABAD_ORIGIN.x}
                  cy={HYDERABAD_ORIGIN.y}
                  r={2.15}
                  fill="#F5DFAA"
                  opacity={0}
                />
              ))}

              {activeConnectionArc && (
                <circle
                  ref={activeParticleRef}
                  cx={HYDERABAD_ORIGIN.x}
                  cy={HYDERABAD_ORIGIN.y}
                  r={2.6}
                  fill="#FFF4D6"
                  opacity={0}
                />
              )}
            </g>

            {/* Layer 3: Hyderabad Central Origin Beacon */}
            <g
              pointerEvents="none"
              style={{
                opacity: originVisible ? 1 : 0,
                transformOrigin: `${HYDERABAD_ORIGIN.x}px ${HYDERABAD_ORIGIN.y}px`,
                transform: originVisible ? 'scale(1)' : 'scale(0.65)',
                transition: prefersReducedMotion
                  ? 'none'
                  : 'opacity 600ms ease, transform 600ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <circle
                cx={HYDERABAD_ORIGIN.x}
                cy={HYDERABAD_ORIGIN.y}
                r={30}
                fill="url(#about-india-hyd-aura)"
              />
              <circle
                cx={HYDERABAD_ORIGIN.x}
                cy={HYDERABAD_ORIGIN.y}
                r={14}
                fill="none"
                stroke="#C6A46A"
                strokeOpacity={0.48}
                strokeWidth={0.95}
              />
              <circle
                cx={HYDERABAD_ORIGIN.x}
                cy={HYDERABAD_ORIGIN.y}
                r={8.5}
                fill="none"
                stroke="#F5EBDD"
                strokeOpacity={0.45}
                strokeWidth={0.8}
              />
              <circle
                cx={HYDERABAD_ORIGIN.x}
                cy={HYDERABAD_ORIGIN.y}
                r={4.8}
                fill="#F5D68E"
                stroke="#260B13"
                strokeWidth={1.6}
              />

              {/* Clean Architectural Origin Callout Anchor */}
              <g transform={`translate(${HYDERABAD_ORIGIN.x + 11}, ${HYDERABAD_ORIGIN.y - 12})`}>
                <rect
                  x={0}
                  y={0}
                  width={116}
                  height={31}
                  rx={2}
                  fill="#1D060E"
                  fillOpacity={0.94}
                  stroke="#C6A46A"
                  strokeOpacity={0.55}
                  strokeWidth={0.85}
                />
                <text
                  x={8}
                  y={12}
                  fill="#C6A46A"
                  fontSize="7.4"
                  fontFamily="Figtree, sans-serif"
                  fontWeight="500"
                  letterSpacing="1.3"
                >
                  CENTRAL ORIGIN
                </text>
                <text
                  x={8}
                  y={24}
                  fill="#F5EBDD"
                  fontSize="10.2"
                  fontFamily="Cormorant Garamond, Georgia, serif"
                  fontWeight="500"
                >
                  Hyderabad, Telangana
                </text>
              </g>
            </g>
          </svg>

          {/* Restrained Hover State Tooltip */}
          {hoveredRegion && hoverTooltipPosition && (
            <div
              aria-hidden="true"
              style={{
                left: `${hoverTooltipPosition.pctX}%`,
                top: `${hoverTooltipPosition.pctY}%`,
                transform: 'translate(-50%, -135%)',
              }}
              className="pointer-events-none absolute z-20 px-3 py-1.5 rounded-sm bg-[#1A050C]/95 border border-[#C6A46A]/55 text-[#F5EBDD] shadow-lg whitespace-nowrap"
            >
              <p className="type-btn-sm text-[#F5EBDD]">{hoveredRegion.name}</p>
              <p className="text-[10px] font-sans text-[#C6A46A] tracking-[0.06em]">
                {hoveredRegion.territoryType} · {hoveredRegion.region}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
