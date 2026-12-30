import { memo, useEffect, useId, useRef, useState } from 'react';

export type CurvedTransitionVariant =
  | 'ivory-to-parchment'
  | 'sand-to-ivory'
  | 'ivory-to-white'
  | 'light-to-burgundy'
  | 'burgundy-to-footer';

export type CurvedSweepDirection = 'left' | 'right';

export interface CurvedSectionTransitionProps {
  variant: CurvedTransitionVariant;
  direction?: CurvedSweepDirection;
  /** When true, softens upper edge fade so adjacent sticky foreground content above is never occluded. */
  fadeUpperEdge?: boolean;
  className?: string;
}

interface CurvedPaletteSpec {
  colorFrom: string;
  ribbonColor: string;
  ribbonOpacity: number;
  colorTo: string;
  radialToGlow?: string;
}

const VARIANT_PALETTES: Record<CurvedTransitionVariant, CurvedPaletteSpec> = {
  // 1. Hero bottom (#F4EFE5) -> Hanging Tasting Gallery top (#EAE1D1)
  'ivory-to-parchment': {
    colorFrom: '#F4EFE5',
    ribbonColor: '#F7F2E8',
    ribbonOpacity: 0.7,
    colorTo: '#EAE1D1',
  },
  // 2. Hanging Tasting Gallery bottom (#E7DDCC) -> Brand Portfolio (#F4EFE5)
  'sand-to-ivory': {
    colorFrom: '#E7DDCC',
    ribbonColor: '#EFE7D8',
    ribbonOpacity: 0.62,
    colorTo: '#F4EFE5',
  },
  // 3. Brand Portfolio (#F4EFE5) -> About Ratan Impex (#FAF7F1)
  'ivory-to-white': {
    colorFrom: '#F4EFE5',
    ribbonColor: '#F6F1E7',
    ribbonOpacity: 0.64,
    colorTo: '#FAF7F1',
  },
  // 4. About / Capabilities (#FAF7F1) -> Dramatic Oxblood-Espresso Trade Desk (#241917 + selective #651F2D glow)
  'light-to-burgundy': {
    colorFrom: '#FAF7F1',
    ribbonColor: '#651F2D',
    ribbonOpacity: 0.28,
    colorTo: '#241917',
    radialToGlow: 'rgba(101, 31, 45, 0.34)',
  },
  // 5. Dramatic Trade Desk bottom (#1D1916) -> Architectural Espresso Footer (#1D1916)
  'burgundy-to-footer': {
    colorFrom: '#1F1816',
    ribbonColor: '#3B2823',
    ribbonOpacity: 0.36,
    colorTo: '#1D1916',
  },
};

interface TransitionInstance {
  anchorEl: HTMLDivElement;
  waveEl: HTMLDivElement;
  direction: CurvedSweepDirection;
  currentProgress: number;
  lastAppliedTransform: string;
}

function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

function easeInOutSine(t: number): number {
  const x = clamp01(t);
  return 0.5 - 0.5 * Math.cos(Math.PI * x);
}

const instances = new Set<TransitionInstance>();
let rafId = 0;
let lastFrameTime = 0;
let listenersAttached = false;

function computeRawProgress(anchorEl: HTMLDivElement): number {
  const rect = anchorEl.getBoundingClientRect();
  const vh = window.innerHeight || 900;
  // Visible scroll window spanning from lower viewport entry through upper exit
  const startY = vh * 1.12;
  const endY = -vh * 0.14;
  return clamp01((startY - rect.top) / Math.max(260, startY - endY));
}

function applyWaveTransform(inst: TransitionInstance, progress: number) {
  const eased = easeInOutSine(progress);
  const dirSign = inst.direction === 'right' ? -1 : 1;

  // Expressive continuous curved wave sweep directly driven by scroll position
  const translateY = 54 - 108 * eased;
  const translateXPercent = dirSign * (2.6 - 5.2 * eased);
  const scaleY = 0.96 + 0.08 * Math.sin(Math.PI * eased);

  const transform = `translate3d(${translateXPercent.toFixed(3)}%, ${translateY.toFixed(2)}px, 0) scaleY(${scaleY.toFixed(4)})`;
  if (inst.lastAppliedTransform !== transform) {
    inst.lastAppliedTransform = transform;
    inst.waveEl.style.transform = transform;
  }
}

function stepAll(now: number) {
  rafId = 0;
  if (instances.size === 0) {
    lastFrameTime = 0;
    return;
  }

  const dt = lastFrameTime > 0 ? Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000)) : 0.016;
  lastFrameTime = now;
  const smoothFactor = 1 - Math.exp(-18 * dt);

  let needsNextFrame = false;
  const vh = window.innerHeight || 900;

  for (const inst of instances) {
    const rect = inst.anchorEl.getBoundingClientRect();
    const targetP = computeRawProgress(inst.anchorEl);
    const delta = targetP - inst.currentProgress;

    if (rect.top > vh * 1.5 || rect.top < -vh * 0.5) {
      if (Math.abs(delta) > 0.0005) {
        inst.currentProgress = targetP;
        applyWaveTransform(inst, inst.currentProgress);
      }
      continue;
    }

    if (Math.abs(delta) < 0.0005) {
      if (inst.currentProgress !== targetP) {
        inst.currentProgress = targetP;
        applyWaveTransform(inst, inst.currentProgress);
      }
    } else {
      inst.currentProgress += delta * smoothFactor;
      applyWaveTransform(inst, inst.currentProgress);
      needsNextFrame = true;
    }
  }

  if (needsNextFrame) {
    rafId = window.requestAnimationFrame(stepAll);
  } else {
    lastFrameTime = 0;
  }
}

function scheduleUpdate() {
  if (!rafId && instances.size > 0) {
    rafId = window.requestAnimationFrame(stepAll);
  }
}

function attachListeners() {
  if (listenersAttached || typeof window === 'undefined') return;
  listenersAttached = true;
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
}

function detachListenersIfEmpty() {
  if (!listenersAttached || instances.size > 0) return;
  listenersAttached = false;
  window.removeEventListener('scroll', scheduleUpdate);
  window.removeEventListener('resize', scheduleUpdate);
  if (rafId) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
  lastFrameTime = 0;
}

/**
 * Zero-height section boundary renderer producing a clearly visible, continuous
 * scroll-linked curved colour boundary between consecutive homepage sections.
 */
export const CurvedSectionTransition = memo(function CurvedSectionTransition({
  variant,
  direction = 'left',
  fadeUpperEdge = false,
  className = '',
}: CurvedSectionTransitionProps) {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const waveRef = useRef<HTMLDivElement | null>(null);
  const rawUid = useId().replace(/:/g, '');
  const blurFilterId = `ri-curve-blur-${rawUid}`;
  const radialGlowId = `ri-curve-glow-${rawUid}`;
  const upperFadeId = `ri-curve-fade-${rawUid}`;

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const anchorEl = anchorRef.current;
    const waveEl = waveRef.current;
    if (!anchorEl || !waveEl) return;

    if (reducedMotion) {
      waveEl.style.transform = 'translate3d(0%, 0px, 0) scaleY(1)';
      return;
    }

    const inst: TransitionInstance = {
      anchorEl,
      waveEl,
      direction,
      currentProgress: computeRawProgress(anchorEl),
      lastAppliedTransform: '',
    };

    applyWaveTransform(inst, inst.currentProgress);
    instances.add(inst);
    attachListeners();
    scheduleUpdate();

    return () => {
      instances.delete(inst);
      detachListenersIfEmpty();
    };
  }, [direction, reducedMotion]);

  const palette = VARIANT_PALETTES[variant];

  // Sweeping asymmetrical S-curve spanning y ∈ [370, 530] inside a 900-unit tall SVG
  // with wide solid top/bottom margins (-260..1160) so Gaussian blur leaves zero edge seams.
  const upperRegionPath =
    direction === 'left'
      ? 'M -260 -260 L 1700 -260 L 1700 516 C 1220 554, 960 492, 720 450 C 480 408, 220 346, -260 384 Z'
      : 'M -260 -260 L 1700 -260 L 1700 384 C 1220 346, 960 408, 720 450 C 480 492, 220 554, -260 516 Z';

  const softRibbonPath =
    direction === 'left'
      ? 'M -260 364 C 220 326, 480 390, 720 432 C 960 474, 1220 536, 1700 498 L 1700 554 C 1220 592, 960 528, 720 486 C 480 444, 220 380, -260 418 Z'
      : 'M -260 498 C 220 536, 480 474, 720 432 C 960 390, 1220 326, 1700 364 L 1700 418 C 1220 380, 960 444, 720 486 C 480 528, 220 592, -260 554 Z';

  return (
    <div
      ref={anchorRef}
      aria-hidden="true"
      className={`relative h-0 w-full pointer-events-none select-none z-[5] !my-0 ${className}`}
    >
      <div className="absolute inset-x-0 -top-[220px] sm:-top-[270px] h-[440px] sm:h-[540px] overflow-hidden pointer-events-none">
        <div
          ref={waveRef}
          style={{ willChange: reducedMotion ? 'auto' : 'transform' }}
          className="absolute -left-[7%] w-[114%] -top-[195px] h-[830px] sm:h-[940px] pointer-events-none"
        >
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className="w-full h-full block"
          >
            <defs>
              <filter
                id={blurFilterId}
                x="-15%"
                y="-25%"
                width="130%"
                height="150%"
                colorInterpolationFilters="sRGB"
              >
                <feGaussianBlur stdDeviation="16 34" />
              </filter>
              {palette.radialToGlow && (
                <radialGradient
                  id={radialGlowId}
                  cx="50%"
                  cy="62%"
                  r="54%"
                  fx="50%"
                  fy="62%"
                >
                  <stop offset="0%" stopColor={palette.radialToGlow} />
                  <stop offset="100%" stopColor="rgba(40, 11, 18, 0)" />
                </radialGradient>
              )}
              {fadeUpperEdge && (
                <linearGradient id={upperFadeId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
                  <stop offset="32%" stopColor="#FFFFFF" stopOpacity="0.65" />
                  <stop offset="56%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
                </linearGradient>
              )}
              {fadeUpperEdge && (
                <mask id={`${upperFadeId}-mask`}>
                  <rect x="-260" y="-260" width="1960" height="1420" fill={`url(#${upperFadeId})`} />
                </mask>
              )}
            </defs>

            <g mask={fadeUpperEdge ? `url(#${upperFadeId}-mask)` : undefined}>
              {/* Lower section base fill extending seamlessly down into Section B */}
              <rect x="-260" y="-260" width="1960" height="1420" fill={palette.colorTo} />

              {/* Optional matched burgundy radial luminescence when entering Trade Desk */}
              {palette.radialToGlow && (
                <rect
                  x="0"
                  y="320"
                  width="1440"
                  height="580"
                  fill={`url(#${radialGlowId})`}
                />
              )}

              {/* Softly diffused curved tonal bridge + upper section curved sweep */}
              <g filter={`url(#${blurFilterId})`}>
                <path
                  d={softRibbonPath}
                  fill={palette.ribbonColor}
                  fillOpacity={palette.ribbonOpacity}
                />
                <path d={upperRegionPath} fill={palette.colorFrom} />
              </g>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
});
