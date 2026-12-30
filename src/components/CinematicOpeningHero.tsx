import { memo, useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type RefObject } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import {
  EDITORIAL_SHOWCASE_PRODUCTS,
  type EditorialShowcaseProduct,
  type ShowcaseDepthTier,
  type ShowcaseFootprint,
} from '../data/editorialShowcaseProducts';
import type { HangingSlotTarget } from './VintageHangingGallery';
import heroTravertineWallImg from '../assets/images/hero_travertine_wall_atelier_1798643852629.jpg';

export interface HeroExhibitionBridge {
  scrollTrackRef: RefObject<HTMLDivElement | null>;
  stickyStageRef: RefObject<HTMLDivElement | null>;
  galleryBackdropRef: RefObject<HTMLDivElement | null>;
  setGalleryProgress: (p: number) => void;
  measureGalleryTargets: (containerEl: HTMLElement) => Map<string, HangingSlotTarget>;
  galleryLayoutTick: number;
}

export interface CinematicOpeningHeroProps {
  onExplorePortfolio?: () => void;
  onGetInTouch?: () => void;
  onSelectProduct?: (productPath: string) => void;
  exhibitionBridge?: HeroExhibitionBridge;
  skipOpeningCurtain?: boolean;
  onIntroNavbarVisibilityChange?: (visible: boolean) => void;
}

const DEPTH_IMAGE_STYLE: Record<ShowcaseDepthTier, string> = {
  back: '[filter:brightness(0.985)_contrast(0.985)_saturate(0.97)_drop-shadow(5px_4px_7px_rgba(38,28,20,0.16))]',
  mid: '[filter:brightness(0.995)_drop-shadow(6px_5px_9px_rgba(34,24,18,0.19))]',
  front: '[filter:drop-shadow(8px_6px_11px_rgba(30,21,15,0.22))]',
};

const FOOTPRINT_SHADOW_CLASSES: Record<
  ShowcaseFootprint,
  { cast: string; ambient: string; contact: string }
> = {
  wide: {
    cast: '-bottom-[5px] left-[6%] -right-[11%] h-[10px]',
    ambient: '-bottom-[2.5px] inset-x-[3%] h-[6.5px]',
    contact: '-bottom-[0.5px] inset-x-[7%] h-[3px]',
  },
  medium: {
    cast: '-bottom-[5px] left-[12%] -right-[13%] h-[10px]',
    ambient: '-bottom-[2.5px] inset-x-[10%] h-[6.5px]',
    contact: '-bottom-[0.5px] inset-x-[15%] h-[3px]',
  },
  narrow: {
    cast: '-bottom-[5px] left-[22%] -right-[8%] h-[9px]',
    ambient: '-bottom-[2.5px] inset-x-[19%] h-[6px]',
    contact: '-bottom-[0.5px] inset-x-[24%] h-[3px]',
  },
};

const TRAVERTINE_MINERAL_GRAIN_SVG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='96' viewBox='0 0 220 96'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.06 0.42' numOctaves='3' seed='11'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='220' height='96' filter='url(%23n)' opacity='0.14'/%3E%3C/svg%3E\")";

interface TravertineTierProps {
  deckBottomPct: number;
  deckHeightPct: number;
  riserHeightPct: number;
  insetXClass: string;
  veinShiftX: string;
  isBasePlinth?: boolean;
}

/**
 * Monolithic honed Roman travertine display tier with pure sedimentary stone
 * veining (no room-corner artifacts), foreshortened sunlit top plane, subtle
 * warm chamfer catchlight, honed stone front fascia, and soft architectural
 * underside overhang shadow.
 */
function TravertineDisplayTier({
  deckBottomPct,
  deckHeightPct,
  riserHeightPct,
  insetXClass,
  veinShiftX,
  isBasePlinth = false,
}: TravertineTierProps) {
  const actualRiserPct = isBasePlinth ? deckBottomPct : riserHeightPct;
  const totalHeightPct = deckHeightPct + actualRiserPct;
  const bottomPct = isBasePlinth ? 0 : deckBottomPct - actualRiserPct;
  const topDeckRelPct = (deckHeightPct / totalHeightPct) * 100;
  const riserRelPct = (actualRiserPct / totalHeightPct) * 100;

  return (
    <div
      className={`pointer-events-none absolute ${insetXClass}`}
      style={{
        bottom: `${bottomPct}%`,
        height: `${totalHeightPct}%`,
      }}
    >
      {/* Foreshortened sunlit top Roman travertine deck (lit from upper-left daylight) */}
      <div
        className="relative w-full overflow-hidden"
        style={{
          height: `${topDeckRelPct}%`,
          clipPath: isBasePlinth
            ? 'polygon(1.1% 0%, 98.9% 0%, 100% 100%, 0% 100%)'
            : 'polygon(2.0% 0%, 98.0% 0%, 100% 100%, 0% 100%)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(104deg, #EDE4D6 0%, #E3D6C3 48%, #D6C6B0 100%)',
          }}
        />
        {/* Natural sedimentary horizontal travertine mineral bands */}
        <div
          className="absolute inset-0 opacity-[0.42]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(180deg, rgba(132,108,82,0.06) 0px, rgba(132,108,82,0.06) 2px, transparent 2px, transparent 6px, rgba(255,250,242,0.14) 6px, rgba(255,250,242,0.14) 8px, transparent 8px, transparent 15px)',
          }}
        />
        <div
          className="absolute inset-0 mix-blend-multiply opacity-[0.52]"
          style={{
            backgroundImage: TRAVERTINE_MINERAL_GRAIN_SVG,
            backgroundSize: '260px 100%',
            backgroundPosition: `${veinShiftX} 0%`,
          }}
        />
        {/* Subtle rear wall ambient occlusion where stone platform meets vertical gallery wall */}
        <div
          className="absolute inset-x-0 top-0 h-[48%]"
          style={{
            background:
              'linear-gradient(180deg, rgba(64,49,36,0.18) 0%, rgba(64,49,36,0.04) 55%, rgba(64,49,36,0) 100%)',
          }}
        />
        {/* Soft sunlit stone chamfer catchlight along the leading edge */}
        <div
          className="absolute inset-x-0 bottom-0 h-[1px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(252,248,240,0.78) 0%, rgba(246,238,224,0.62) 55%, rgba(226,213,194,0.34) 100%)',
          }}
        />
      </div>

      {/* Solid monolithic honed travertine front fascia riser */}
      <div
        className="relative w-full overflow-hidden border-t border-[#F7F1E6]/50"
        style={{
          height: `${riserRelPct}%`,
          boxShadow: isBasePlinth
            ? 'inset 0 1px 0 rgba(255,250,242,0.42)'
            : '0 16px 26px -8px rgba(34,24,16,0.32), 0 4px 10px -3px rgba(34,24,16,0.18)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: isBasePlinth
              ? 'linear-gradient(100deg, #D5C5AE 0%, #C7B59C 52%, #B6A288 100%)'
              : 'linear-gradient(100deg, #D8C9B3 0%, #CAB89F 52%, #B8A48A 100%)',
          }}
        />
        {/* Organic sedimentary travertine veins across the carved stone face */}
        <div
          className="absolute inset-0 opacity-[0.46]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(180deg, rgba(96,76,55,0.09) 0px, rgba(96,76,55,0.09) 1.5px, transparent 1.5px, transparent 7px, rgba(252,246,236,0.12) 7px, rgba(252,246,236,0.12) 9px, transparent 9px, transparent 18px)',
          }}
        />
        <div
          className="absolute inset-0 mix-blend-multiply opacity-[0.62]"
          style={{
            backgroundImage: TRAVERTINE_MINERAL_GRAIN_SVG,
            backgroundSize: '280px 100%',
            backgroundPosition: `${veinShiftX} 40%`,
          }}
        />
        {/* Architectural directional shading (brighter upper-left, deeper lower-right) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(250,244,234,0.10) 0%, rgba(44,33,24,0.04) 46%, rgba(34,25,18,0.20) 100%)',
          }}
        />
        {/* Subtle stone end-bevel depth returns on floating ledges */}
        {!isBasePlinth && (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-[#FAF4E8]/26 to-transparent"
            />
            <span
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-[#3A2B1E]/18 to-transparent"
            />
          </>
        )}
        {/* Hairline recessed bronze architectural reveal along bottom arris */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#7B6445]/12 via-[#7B6445]/34 to-[#7B6445]/12"
        />
      </div>

      {/* Realistic architectural shadow cast directly beneath elevated stone overhangs */}
      {!isBasePlinth && (
        <div
          className="w-full h-6"
          style={{
            background:
              'linear-gradient(180deg, rgba(36,26,18,0.24) 0%, rgba(36,26,18,0.09) 42%, rgba(36,26,18,0) 100%)',
          }}
        />
      )}
    </div>
  );
}

type GsapWithScrollTrigger = {
  gsap: typeof import('gsap').default;
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
};

let gsapLoaderPromise: Promise<GsapWithScrollTrigger> | null = null;

function loadGsap(): Promise<GsapWithScrollTrigger> {
  if (!gsapLoaderPromise) {
    gsapLoaderPromise = Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]).then(([gsapMod, stMod]) => {
      const gsapInstance = gsapMod.default;
      const ScrollTriggerPlugin = stMod.ScrollTrigger;
      gsapInstance.registerPlugin(ScrollTriggerPlugin);
      return { gsap: gsapInstance, ScrollTrigger: ScrollTriggerPlugin };
    });
  }
  return gsapLoaderPromise;
}

/* ============================================================================
 * DIRECT SCROLL-DRIVEN HERO-TO-GALLERY TRANSFORMATION SPEC
 * Maps each real hero product directly to its corresponding Hanging Tasting
 * Gallery slot with subtle organic stagger and zero intermediate rotation.
 * ============================================================================ */

interface DirectHandoverSpec {
  /** Mapped gallery product ID for 1-to-1 product identity continuity */
  galleryId: string;
  /** Subtle start/arrival stagger (fraction of timeline) for organic settling */
  flightDelay: number;
  /** Gentle parabolic vertical arc offset (px) during mid-flight */
  arcLiftY: number;
  /** Subtle depth lift (px) along Z during mid-flight so overlapping packs pass cleanly */
  depthLiftZ: number;
}

const DIRECT_HANDOVER_SPEC: Record<string, DirectHandoverSpec> = {
  'roshen__konafetto-dark': {
    galleryId: 'roshen__konafetto-hazelnut',
    flightDelay: 0.0,
    arcLiftY: -18,
    depthLiftZ: 24,
  },
  'coco-royal__coconut-milk-drink-papaya': {
    galleryId: 'coco-royal__red-grape-basil-seed-drink',
    flightDelay: 0.035,
    arcLiftY: 10,
    depthLiftZ: 14,
  },
  'nabil__digestive-fibre-biscuits': {
    galleryId: 'nabil__nutgestive-almond-and-cashew-biscuits',
    flightDelay: 0.045,
    arcLiftY: 14,
    depthLiftZ: 10,
  },
  'roshen__roshen-special-brut-dark-chocolate-56': {
    galleryId: 'roshen__special-dark-chocolate-brut-56',
    flightDelay: 0.028,
    arcLiftY: 8,
    depthLiftZ: 18,
  },
  'julies__le-mond-cheddar-cheese-sandwich-pillow': {
    galleryId: 'julies__le-mond-cheddar-cheese-puff-sandwich',
    flightDelay: 0.015,
    arcLiftY: -14,
    depthLiftZ: 12,
  },
  'bika__mix-n-shake-mexican-saucy-bbq': {
    galleryId: 'bika__mix-n-shake-cheesy-cheese-balls',
    flightDelay: 0.022,
    arcLiftY: -10,
    depthLiftZ: 16,
  },
  'chiko__chiko-cream-fudge': {
    galleryId: 'chiko__cream-fudge',
    flightDelay: 0.032,
    arcLiftY: -12,
    depthLiftZ: 20,
  },
  'captain-dolphin__konjac-jelly-mango': {
    galleryId: 'captain-dolphin__konjac-jelly-cup-mango',
    flightDelay: 0.042,
    arcLiftY: -6,
    depthLiftZ: 8,
  },
  'koko-kraft__choco-dunes-pistachio-kunafa': {
    galleryId: 'koko-kraft__choco-dunes-pistachio-kunafa-milk-chocolate',
    flightDelay: 0.052,
    arcLiftY: -16,
    depthLiftZ: 14,
  },
};

interface HomeLayoutMetric {
  homeCenterX: number;
  homeCenterY: number;
  outerWidth: number;
  outerHeight: number;
}

function clamp(v: number, min: number, max: number): number {
  return v <= min ? min : v >= max ? max : v;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

/** C2-continuous quintic smootherstep for seamless, kink-free scroll interpolation */
function smootherStep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function computeHeroPerspectivePx(heroW: number, heroH: number): number {
  const diag = Math.hypot(heroW, heroH);
  if (heroW < 640) {
    return Math.round(clamp(diag * 0.96, 780, 1040));
  }
  if (heroW < 1024) {
    return Math.round(clamp(diag * 1.04, 1040, 1380));
  }
  return Math.round(clamp(Math.max(heroW, heroH * 1.35) * 1.12, 1340, 1920));
}

export const CinematicOpeningHero = memo(function CinematicOpeningHero({
  onExplorePortfolio,
  onGetInTouch,
  onSelectProduct,
  exhibitionBridge,
  skipOpeningCurtain = false,
  onIntroNavbarVisibilityChange,
}: CinematicOpeningHeroProps) {
  const heroTrackRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const curtainWordmarkRef = useRef<HTMLDivElement | null>(null);
  const headlineScrollRef = useRef<HTMLDivElement | null>(null);
  const campaignBackdropRef = useRef<HTMLDivElement | null>(null);
  const headlineBlockRef = useRef<HTMLDivElement | null>(null);
  const ctaRowRef = useRef<HTMLDivElement | null>(null);
  const bottomStripRef = useRef<HTMLDivElement | null>(null);
  const perspectiveStageRef = useRef<HTMLDivElement | null>(null);
  const productOuterRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const productAnchorRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const productParallaxRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const productFloatRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const productShadowRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const productButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const layoutMetricsRef = useRef<{
    heroW: number;
    heroH: number;
    isMobile: boolean;
    items: Map<string, HomeLayoutMetric>;
    galleryTargets: Map<string, HangingSlotTarget>;
  }>({
    heroW: 1440,
    heroH: 900,
    isMobile: false,
    items: new Map(),
    galleryTargets: new Map(),
  });
  const scrollProgressRef = useRef<number>(0);
  const introTimelineRef = useRef<ReturnType<GsapWithScrollTrigger['gsap']['timeline']> | null>(null);
  const showcaseTimelineRef = useRef<ReturnType<GsapWithScrollTrigger['gsap']['timeline']> | null>(null);
  const bridgeRef = useRef<HeroExhibitionBridge | undefined>(exhibitionBridge);
  bridgeRef.current = exhibitionBridge;
  const onIntroNavbarVisibilityChangeRef = useRef(onIntroNavbarVisibilityChange);
  onIntroNavbarVisibilityChangeRef.current = onIntroNavbarVisibilityChange;

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const manualReplayRef = useRef<boolean>(false);

  const [curtainDismissed, setCurtainDismissed] = useState<boolean>(() => {
    if (skipOpeningCurtain) return true;
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [compositionSettled, setCompositionSettled] = useState<boolean>(() => {
    if (skipOpeningCurtain) return true;
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [activeProduct, setActiveProduct] = useState<EditorialShowcaseProduct | null>(null);
  const activeProductIdRef = useRef<string | null>(null);
  activeProductIdRef.current = activeProduct?.id ?? null;

  const setOuterRef = useCallback((id: string, node: HTMLDivElement | null) => {
    if (node) productOuterRefs.current.set(id, node);
    else productOuterRefs.current.delete(id);
  }, []);

  const setAnchorRef = useCallback((id: string, node: HTMLDivElement | null) => {
    if (node) productAnchorRefs.current.set(id, node);
    else productAnchorRefs.current.delete(id);
  }, []);

  const setParallaxRef = useCallback((id: string, node: HTMLDivElement | null) => {
    if (node) productParallaxRefs.current.set(id, node);
    else productParallaxRefs.current.delete(id);
  }, []);

  const setFloatRef = useCallback((id: string, node: HTMLDivElement | null) => {
    if (node) productFloatRefs.current.set(id, node);
    else productFloatRefs.current.delete(id);
  }, []);

  const setShadowRef = useCallback((id: string, node: HTMLDivElement | null) => {
    if (node) productShadowRefs.current.set(id, node);
    else productShadowRefs.current.delete(id);
  }, []);

  const setButtonRef = useCallback((id: string, node: HTMLButtonElement | null) => {
    if (node) productButtonRefs.current.set(id, node);
    else productButtonRefs.current.delete(id);
  }, []);

  /**
   * Measure static neutral bounding centers of the hero, every .ri-showcase-item,
   * and (when linked) exact target coordinates of the Hanging Tasting Gallery slots.
   */
  const measureHeroLayout = useCallback(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;
    const heroW = sectionEl.clientWidth || window.innerWidth;
    const heroH = sectionEl.clientHeight || window.innerHeight;
    const isMobile = window.innerWidth < 640;
    const itemsMap = new Map<string, HomeLayoutMetric>();

    for (const item of EDITORIAL_SHOWCASE_PRODUCTS) {
      const outer = productOuterRefs.current.get(item.id);
      if (!outer) continue;
      if (isMobile && !item.mobilePlacement) continue;
      const homeCenterX = outer.offsetLeft + outer.offsetWidth * 0.5;
      const homeCenterY = outer.offsetTop + outer.offsetHeight * 0.5;
      itemsMap.set(item.id, {
        homeCenterX,
        homeCenterY,
        outerWidth: outer.offsetWidth,
        outerHeight: outer.offsetHeight,
      });
    }

    const activeBridge = bridgeRef.current;
    const stickyEl = activeBridge?.stickyStageRef.current ?? sectionEl;
    const galleryTargets = activeBridge
      ? activeBridge.measureGalleryTargets(stickyEl)
      : new Map<string, HangingSlotTarget>();

    const perspectivePx = computeHeroPerspectivePx(heroW, heroH);
    if (perspectiveStageRef.current) {
      perspectiveStageRef.current.style.perspective = `${perspectivePx}px`;
      perspectiveStageRef.current.style.perspectiveOrigin = '50% 52%';
    }

    layoutMetricsRef.current = {
      heroW,
      heroH,
      isMobile,
      items: itemsMap,
      galleryTargets,
    };
  }, []);

  /**
   * Pure deterministic evaluator mapping scroll progress [0..1] directly from
   * the hero product composition into the Hanging Tasting Gallery frames:
   *   0.00 - 0.24 : Hero typography & travertine stage yield smoothly; warm gallery parchment blooms
   *   0.04 - 0.80 : Real hero product cutouts travel directly to their exact gallery frame slots
   *   0.24 - 0.54 : Horizontal antique-brass hanging rail & wall mounts draw into view
   *   0.38 - 0.66 : Brass suspension clips drop onto the rail (center-out stagger)
   *   0.52 - 0.78 : Frosted glass vitrine frames form cleanly around arriving products
   *   0.66 - 0.89 : Gallery heading, ledger & live product layer crossfade in as hero layer yields
   */
  const applyHeroScrollProgress = useCallback((rawProgress: number) => {
    const p = clamp01(rawProgress);
    scrollProgressRef.current = p;

    if (p > 0.012 && showcaseTimelineRef.current && showcaseTimelineRef.current.progress() < 1) {
      showcaseTimelineRef.current.progress(1);
    }

    const activeBridge = bridgeRef.current;
    const hasGalleryHandover =
      Boolean(activeBridge) && layoutMetricsRef.current.galleryTargets.size > 0;

    if (activeBridge) {
      activeBridge.setGalleryProgress(p);
      const backdropEl = activeBridge.galleryBackdropRef.current;
      if (backdropEl) {
        backdropEl.style.opacity = smootherStep(0.08, 0.54, p).toFixed(3);
      }
    }

    const { items, galleryTargets } = layoutMetricsRef.current;
    const heroHandoverFadeOut = hasGalleryHandover ? 1 - smootherStep(0.79, 0.88, p) : 1;
    const groundShadowOpacity = 1 - smootherStep(0.0, 0.08, p);
    const zBlend = smootherStep(0.22, 0.72, p);
    const allowHeroProductPointer = !hasGalleryHandover || p < 0.84;

    for (const item of EDITORIAL_SHOWCASE_PRODUCTS) {
      const parallaxEl = productParallaxRefs.current.get(item.id);
      const outerEl = productOuterRefs.current.get(item.id);
      const floatEl = productFloatRefs.current.get(item.id);
      const shadowEl = productShadowRefs.current.get(item.id);
      const buttonEl = productButtonRefs.current.get(item.id);
      const spec = DIRECT_HANDOVER_SPEC[item.id];
      const metric = items.get(item.id);

      if (!parallaxEl || !outerEl || !spec) continue;

      if (floatEl) {
        const shouldPauseFloat = p > 0.005 || activeProductIdRef.current === item.id;
        floatEl.classList.toggle('ri-float-paused', shouldPauseFloat);
      }

      if (shadowEl) {
        shadowEl.style.opacity = groundShadowOpacity.toFixed(3);
      }

      if (buttonEl) {
        buttonEl.style.pointerEvents = allowHeroProductPointer ? 'auto' : 'none';
      }

      if (!metric) {
        parallaxEl.style.transform = `translate3d(0px, 0px, 0px) rotateZ(${item.entrance.settleRotate}deg) scale(1)`;
        continue;
      }

      const galleryTarget = hasGalleryHandover ? galleryTargets.get(spec.galleryId) : undefined;

      if (hasGalleryHandover && galleryTarget) {
        // Compute exact isotropic scale so the Hero <img> matches the Gallery <img> pixel-for-pixel
        const ratio = item.intrinsicWidth / item.intrinsicHeight;
        const maxImgW =
          galleryTarget.imageWellWidth * (ratio < 0.65 ? 0.78 : ratio > 1.32 ? 0.92 : 0.86);
        const maxImgH =
          galleryTarget.imageWellHeight * (ratio < 0.65 ? 0.9 : ratio > 1.32 ? 0.78 : 0.86);
        const targetImgWidth =
          item.intrinsicWidth *
          Math.min(maxImgW / item.intrinsicWidth, maxImgH / item.intrinsicHeight);
        const galleryImgScale =
          metric.outerWidth > 0 ? targetImgWidth / metric.outerWidth : 0.82;

        // Direct, smooth scroll-controlled interpolation from hero slot to gallery frame
        const tStart = 0.04 + spec.flightDelay;
        const tEnd = 0.74 + spec.flightDelay;
        const wTravel = smootherStep(tStart, tEnd, p);
        const arcBell = Math.sin(Math.PI * wTravel);

        const targetDx = galleryTarget.centerX - metric.homeCenterX;
        const targetDy = galleryTarget.centerY - metric.homeCenterY;

        const dx = lerp(0, targetDx, wTravel);
        const dy = lerp(0, targetDy, wTravel) + arcBell * spec.arcLiftY;
        const dz = arcBell * spec.depthLiftZ;
        const scale = lerp(1, galleryImgScale, wTravel);
        const rotZ = lerp(item.entrance.settleRotate, galleryTarget.restTiltDeg, wTravel);

        // Visible slots stay crisp through arrival and crossfade seamlessly onto the live gallery specimen;
        // off-rail flanking slots (e.g. narrow mobile) fade softly as they glide past the edge vignettes.
        const opacity = galleryTarget.isVisibleAtRest
          ? heroHandoverFadeOut
          : 1 - smootherStep(0.56, 0.78, p);

        parallaxEl.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, ${dz.toFixed(2)}px) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        parallaxEl.style.opacity = opacity.toFixed(3);

        // Smoothly align stacking order with the gallery's center-focused depth hierarchy
        const targetSlotZ = 34 - Math.abs(galleryTarget.dx0) * 0.02;
        const dynamicZ = Math.round(lerp(item.zIndex, targetSlotZ, zBlend));
        outerEl.style.zIndex = String(dynamicZ);
      } else {
        // Standalone fallback (no gallery bridge): subtle vertical parallax only
        const dy = item.parallaxY * smootherStep(0, 1, p);
        parallaxEl.style.transform = `translate3d(0px, ${dy.toFixed(2)}px, 0px) rotateZ(${item.entrance.settleRotate}deg) scale(1)`;
        parallaxEl.style.opacity = '1';
      }
    }

    // Smoothly yield left monograph headline & right travertine backdrop as products glide into the gallery
    const headlineScrollEl = headlineScrollRef.current;
    const campaignEl = campaignBackdropRef.current;
    const hFade = smootherStep(0.01, 0.24, p);
    const hOpacity = 1 - hFade;
    if (headlineScrollEl) {
      headlineScrollEl.style.opacity = hOpacity.toFixed(3);
      headlineScrollEl.style.transform = `translate3d(0px, ${(-32 * hFade).toFixed(2)}px, 0px) scale(${(1 - 0.025 * hFade).toFixed(4)})`;
    }
    if (campaignEl) {
      campaignEl.style.opacity = hOpacity.toFixed(3);
      campaignEl.style.transform = `translate3d(${(18 * hFade).toFixed(2)}px, 0px, 0px)`;
    }
    if (ctaRowRef.current) {
      ctaRowRef.current.style.pointerEvents = hOpacity > 0.25 ? 'auto' : 'none';
    }

    const stripEl = bottomStripRef.current;
    if (stripEl) {
      const sFade = smootherStep(0.0, 0.14, p);
      stripEl.style.opacity = (1 - sFade).toFixed(3);
      stripEl.style.transform = `translate3d(0px, ${(-14 * sFade).toFixed(2)}px, 0px)`;
      stripEl.style.pointerEvents = 1 - sFade > 0.25 ? 'auto' : 'none';
    }

    if (sectionRef.current && hasGalleryHandover) {
      sectionRef.current.style.visibility = p >= 0.9 ? 'hidden' : 'visible';
    }
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) {
        introTimelineRef.current?.kill();
        showcaseTimelineRef.current?.kill();
        setCurtainDismissed(true);
        setCompositionSettled(true);
        onIntroNavbarVisibilityChangeRef.current?.(true);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    return () => {
      onIntroNavbarVisibilityChangeRef.current?.(true);
    };
  }, []);

  const runShowcaseChoreography = useCallback(
    async (immediate = false) => {
      if (prefersReducedMotion || immediate) {
        const headlineEl = headlineBlockRef.current;
        const ctaEl = ctaRowRef.current;
        if (headlineEl) {
          headlineEl.style.opacity = '1';
          headlineEl.style.transform = 'translate3d(0, 0, 0)';
        }
        if (ctaEl) {
          ctaEl.style.opacity = '1';
          ctaEl.style.transform = 'translate3d(0, 0, 0)';
        }
        for (const item of EDITORIAL_SHOWCASE_PRODUCTS) {
          const anchor = productAnchorRefs.current.get(item.id);
          if (anchor) {
            anchor.style.opacity = '1';
            anchor.style.transform = 'translate3d(0, 0, 0) scale(1)';
          }
          const parallaxEl = productParallaxRefs.current.get(item.id);
          if (parallaxEl) {
            parallaxEl.style.transform = `translate3d(0px, 0px, 0px) rotateZ(${item.entrance.settleRotate}deg) scale(1)`;
          }
        }
        setCompositionSettled(true);
        return;
      }

      const { gsap } = await loadGsap();
      showcaseTimelineRef.current?.kill();

      const tl = gsap.timeline({
        onComplete: () => {
          setCompositionSettled(true);
        },
      });
      showcaseTimelineRef.current = tl;

      const headlineEl = headlineBlockRef.current;
      const ctaEl = ctaRowRef.current;

      if (headlineEl) {
        tl.fromTo(
          headlineEl,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: 'power3.out',
            force3D: true,
          },
          0,
        );
      }

      if (ctaEl) {
        tl.fromTo(
          ctaEl,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            force3D: true,
          },
          0.32,
        );
      }

      for (const item of EDITORIAL_SHOWCASE_PRODUCTS) {
        const anchor = productAnchorRefs.current.get(item.id);
        if (!anchor) continue;

        tl.fromTo(
          anchor,
          {
            opacity: 0,
            x: item.entrance.fromX,
            y: item.entrance.fromY,
            rotation: item.entrance.fromRotate - item.entrance.settleRotate,
            scale: item.entrance.fromScale,
          },
          {
            opacity: 1,
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            duration: item.entrance.duration,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'will-change',
          },
          item.entrance.delay,
        );
      }

      if (scrollProgressRef.current > 0.02) {
        tl.progress(1);
      }
    },
    [prefersReducedMotion],
  );

  // Part 1 — Black Screen -> Monumental Oversized RATAN IMPEX -> Smooth Vertical Exit
  useEffect(() => {
    if (prefersReducedMotion || curtainDismissed) {
      onIntroNavbarVisibilityChangeRef.current?.(true);
      const immediate = prefersReducedMotion || (skipOpeningCurtain && !manualReplayRef.current);
      manualReplayRef.current = false;
      runShowcaseChoreography(immediate);
      return;
    }

    onIntroNavbarVisibilityChangeRef.current?.(false);

    let cancelled = false;
    let showcaseTriggered = false;
    let navbarRevealed = false;

    const triggerShowcaseOnce = () => {
      if (showcaseTriggered || cancelled) return;
      showcaseTriggered = true;
      runShowcaseChoreography(false);
    };

    const revealNavbarOnce = () => {
      if (navbarRevealed || cancelled) return;
      navbarRevealed = true;
      onIntroNavbarVisibilityChangeRef.current?.(true);
    };

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const curtain = curtainRef.current;
      const wordmark = curtainWordmarkRef.current;
      if (!curtain || !wordmark) {
        revealNavbarOnce();
        setCurtainDismissed(true);
        triggerShowcaseOnce();
        return;
      }

      gsap.set(curtain, { yPercent: 0 });
      gsap.set(wordmark, { opacity: 0, y: 36 });

      const tl = gsap.timeline({
        onComplete: () => {
          if (cancelled) return;
          revealNavbarOnce();
          setCurtainDismissed(true);
        },
      });
      introTimelineRef.current = tl;

      tl.to(wordmark, {
        opacity: 1,
        y: 0,
        duration: 0.42,
        ease: 'power3.out',
        force3D: true,
      })
        .to({}, { duration: 0.72 })
        .add('exit')
        .to(
          wordmark,
          {
            yPercent: -26,
            duration: 0.96,
            ease: 'power3.inOut',
            force3D: true,
          },
          'exit',
        )
        .to(
          curtain,
          {
            yPercent: -100,
            duration: 0.96,
            ease: 'power3.inOut',
            force3D: true,
          },
          'exit',
        )
        .call(triggerShowcaseOnce, [], 'exit+=0.34')
        .call(revealNavbarOnce, [], 'exit+=0.86');
    });

    return () => {
      cancelled = true;
      introTimelineRef.current?.kill();
    };
  }, [prefersReducedMotion, curtainDismissed, runShowcaseChoreography]);

  // Measure hero & gallery geometry + mount scrubbed ScrollTrigger choreography
  useEffect(() => {
    measureHeroLayout();

    if (prefersReducedMotion) {
      applyHeroScrollProgress(0);
      return;
    }

    const trackEl = exhibitionBridge?.scrollTrackRef.current ?? heroTrackRef.current;
    const sectionEl = sectionRef.current;
    if (!trackEl || !sectionEl) return;

    let cancelled = false;
    let stInstance: { kill: () => void } | null = null;
    let scrollTriggerApi: GsapWithScrollTrigger['ScrollTrigger'] | null = null;

    const handleRelayout = () => {
      measureHeroLayout();
      applyHeroScrollProgress(scrollProgressRef.current);
      scrollTriggerApi?.refresh();
    };

    const resizeObserver = new ResizeObserver(handleRelayout);
    resizeObserver.observe(sectionEl);
    if (exhibitionBridge?.stickyStageRef.current) {
      resizeObserver.observe(exhibitionBridge.stickyStageRef.current);
    }

    applyHeroScrollProgress(scrollProgressRef.current);

    loadGsap().then(({ ScrollTrigger }) => {
      if (cancelled) return;
      scrollTriggerApi = ScrollTrigger;

      stInstance = ScrollTrigger.create({
        trigger: trackEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.55,
        onUpdate: (self) => {
          applyHeroScrollProgress(self.progress);
        },
      });

      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      resizeObserver.disconnect();
      stInstance?.kill();
    };
  }, [prefersReducedMotion, measureHeroLayout, applyHeroScrollProgress, exhibitionBridge]);

  // Refresh gallery target measurements whenever gallery responsive layout updates
  useEffect(() => {
    if (!exhibitionBridge || prefersReducedMotion) return;
    measureHeroLayout();
    applyHeroScrollProgress(scrollProgressRef.current);
  }, [exhibitionBridge?.galleryLayoutTick, exhibitionBridge, prefersReducedMotion, measureHeroLayout, applyHeroScrollProgress]);

  const handleSkipIntro = useCallback(() => {
    if (curtainDismissed) return;
    introTimelineRef.current?.kill();

    const curtain = curtainRef.current;
    if (!curtain || prefersReducedMotion) {
      onIntroNavbarVisibilityChangeRef.current?.(true);
      setCurtainDismissed(true);
      runShowcaseChoreography(prefersReducedMotion);
      return;
    }

    loadGsap().then(({ gsap }) => {
      let navbarRevealed = false;
      const revealNavbarOnce = () => {
        if (navbarRevealed) return;
        navbarRevealed = true;
        onIntroNavbarVisibilityChangeRef.current?.(true);
      };

      const skipTl = gsap.timeline({
        onComplete: () => {
          revealNavbarOnce();
          setCurtainDismissed(true);
        },
      });
      introTimelineRef.current = skipTl;

      skipTl
        .to(curtain, {
          yPercent: -100,
          duration: 0.52,
          ease: 'power3.inOut',
          force3D: true,
        })
        .call(revealNavbarOnce, [], 0.46);
      runShowcaseChoreography(false);
    });
  }, [curtainDismissed, prefersReducedMotion, runShowcaseChoreography]);

  // Allow Escape key or wheel/swipe gesture on the black curtain to smoothly continue
  useEffect(() => {
    if (curtainDismissed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        handleSkipIntro();
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 18) {
        handleSkipIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onWheel);
    };
  }, [curtainDismissed, handleSkipIntro]);

  const handleReplayIntro = useCallback(() => {
    if (prefersReducedMotion) return;
    manualReplayRef.current = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showcaseTimelineRef.current?.kill();
    if (headlineScrollRef.current) {
      headlineScrollRef.current.style.opacity = '1';
      headlineScrollRef.current.style.transform = 'translate3d(0, 0, 0)';
    }
    if (campaignBackdropRef.current) {
      campaignBackdropRef.current.style.opacity = '1';
      campaignBackdropRef.current.style.transform = 'translate3d(0, 0, 0)';
    }
    if (headlineBlockRef.current) {
      headlineBlockRef.current.style.opacity = '0';
      headlineBlockRef.current.style.transform = 'translate3d(0, 28px, 0)';
    }
    if (ctaRowRef.current) {
      ctaRowRef.current.style.opacity = '0';
      ctaRowRef.current.style.transform = 'translate3d(0, 18px, 0)';
      ctaRowRef.current.style.pointerEvents = 'auto';
    }
    for (const anchor of productAnchorRefs.current.values()) {
      anchor.style.opacity = '0';
    }
    applyHeroScrollProgress(0);
    setActiveProduct(null);
    setCompositionSettled(false);
    onIntroNavbarVisibilityChangeRef.current?.(false);
    setCurtainDismissed(false);
  }, [prefersReducedMotion, applyHeroScrollProgress]);

  const handleScrollToGallery = useCallback(
    (e: ReactMouseEvent<HTMLAnchorElement>) => {
      const trackEl = exhibitionBridge?.scrollTrackRef.current;
      if (!trackEl || prefersReducedMotion) return;
      e.preventDefault();
      const targetY = Math.max(
        0,
        trackEl.getBoundingClientRect().top + window.scrollY + trackEl.offsetHeight - window.innerHeight,
      );
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    },
    [exhibitionBridge, prefersReducedMotion],
  );

  const heroSectionContent = (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Ratan Impex International Portfolio Showcase"
      className={`${
        prefersReducedMotion
          ? 'relative bg-[linear-gradient(180deg,#F9F5EE_0%,#F6F1E8_74%,#F4EFE5_100%)]'
          : exhibitionBridge
            ? 'absolute inset-x-0 top-0 z-20 pointer-events-none bg-transparent'
            : 'sticky top-0 bg-[linear-gradient(180deg,#F9F5EE_0%,#F6F1E8_74%,#F4EFE5_100%)]'
      } w-full min-h-[600px] sm:min-h-[640px] lg:min-h-[680px] h-[100svh] max-h-[960px] overflow-hidden text-[#28231F]`}
    >
      {/* Right-Hand Sunlit Roman Travertine Architectural Exhibition Stage (yields smoothly into gallery on scroll) */}
      <div
        ref={campaignBackdropRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 inset-x-0 sm:left-[47%] sm:right-0 z-[5] overflow-hidden will-change-[opacity,transform]"
      >
        {/* Serene sunlit Roman travertine gallery alcove wall */}
        <div className="absolute inset-x-0 top-[51.5%] sm:top-0 bottom-0 overflow-hidden border-t sm:border-t-0 sm:border-l border-[#28231F]/12">
          <img
            src={heroTravertineWallImg}
            alt=""
            loading="eager"
            decoding="async"
            draggable={false}
            className="w-full h-full object-cover object-center select-none scale-[1.02]"
          />
          {/* Consistent upper-left Milanese morning sunlight atmospheric wash */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(132deg, rgba(252,248,240,0.22) 0%, rgba(244,239,229,0.06) 46%, rgba(42,32,23,0.16) 100%)',
            }}
          />
          {/* Subtle architectural vignette anchoring the right gallery corner */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 92% 76% at 32% 18%, rgba(255,251,244,0.16) 0%, rgba(44,33,24,0.08) 100%)',
            }}
          />
          {/* Delicate horizontal architectural plinth datum */}
          <div className="hidden sm:flex items-center justify-between absolute inset-x-6 lg:inset-x-9 top-[82px] border-b border-[#28231F]/14 pb-2.5 text-[10px] font-mono uppercase tracking-[0.2em] text-[#28231F]/65">
            <span>Campaign Plate I</span>
            <span>6 Sourcing Origins · 12 Houses</span>
          </div>
        </div>

        {/* Desktop & Tablet: Cohesive 3-Tier Stepped Roman Travertine Display Installation */}
        <div className="hidden sm:block absolute inset-0">
          {/* Tier 1 — Back Row Elevated Travertine Ledge (supports Julie's, Captain Dolphin, Koko Kraft at bottom 67.8%) */}
          <TravertineDisplayTier
            deckBottomPct={66.2}
            deckHeightPct={3.4}
            riserHeightPct={2.9}
            insetXClass="inset-x-[5.5%]"
            veinShiftX="12%"
          />
          {/* Tier 2 — Middle Row Balanced Travertine Terrace (supports Coco Royal, Chiko, Bika at bottom 41.0%) */}
          <TravertineDisplayTier
            deckBottomPct={39.2}
            deckHeightPct={3.8}
            riserHeightPct={3.2}
            insetXClass="inset-x-[3%]"
            veinShiftX="48%"
          />
          {/* Tier 3 — Front Row Wide Monolithic Hero Plinth (supports Nabil, Roshen Konafetto, Roshen 56% at bottom 10.2%) */}
          <TravertineDisplayTier
            deckBottomPct={8.4}
            deckHeightPct={4.2}
            riserHeightPct={8.4}
            insetXClass="inset-x-0"
            veinShiftX="78%"
            isBasePlinth
          />
        </div>

        {/* Mobile: Cohesive 2-Tier Stepped Roman Travertine Display Installation */}
        <div className="block sm:hidden absolute inset-0">
          {/* Upper Mobile Travertine Ledge (supports Julie's, Chiko, Roshen 56% at bottom 28.8%) */}
          <TravertineDisplayTier
            deckBottomPct={27.6}
            deckHeightPct={2.6}
            riserHeightPct={2.2}
            insetXClass="inset-x-[3.5%]"
            veinShiftX="24%"
          />
          {/* Foreground Mobile Travertine Plinth (supports Coco Royal, Konafetto, Nabil at bottom 7.5%) */}
          <TravertineDisplayTier
            deckBottomPct={6.2}
            deckHeightPct={2.8}
            riserHeightPct={6.2}
            insetXClass="inset-x-0"
            veinShiftX="64%"
            isBasePlinth
          />
        </div>
      </div>

      {/* Left Architectural Monograph Typography Column */}
      <div className="relative z-20 h-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 flex flex-col justify-start sm:justify-center pointer-events-none pt-[84px] sm:pt-[68px] pb-14">
        <div
          ref={headlineScrollRef}
          className="w-full sm:w-[45%] lg:w-[44%] flex flex-col items-start text-left will-change-transform"
        >
          <div
            ref={headlineBlockRef}
            style={prefersReducedMotion || skipOpeningCurtain ? undefined : { opacity: 0 }}
            className="w-full space-y-4 sm:space-y-6 will-change-transform"
          >
            <div
              data-morph-id="hero-eyebrow"
              className="flex items-center gap-3.5"
            >
              <span aria-hidden="true" className="w-7 h-px bg-[#B49A70] shrink-0" />
              <p className="font-sans text-[10.5px] sm:text-[11px] font-medium tracking-[0.24em] uppercase text-[#7A633E]">
                Ratan Impex Pvt. Ltd. · Hyderabad · Est. 2009
              </p>
            </div>

            <h1
              data-morph-id="hero-title"
              className="font-display font-normal text-[#28231F] text-[clamp(2.55rem,5.2vw,5.1rem)] leading-[0.91] tracking-[-0.03em]"
            >
              <span className="block">Bringing</span>
              <span className="block italic text-[#651F2D] font-normal pl-3 sm:pl-6">
                International
              </span>
              <span className="block">Brands to</span>
              <span className="block">Indian Shelves.</span>
            </h1>

            <div className="hidden sm:block pt-1 max-w-[38ch] border-t border-[#28231F]/14">
              <p className="pt-4 font-sans text-[13.5px] lg:text-[14.5px] leading-[1.72] text-[#645A52]">
                Direct international sourcing and national B2B distribution of twelve established
                confectionery, biscuit, dessert, and beverage houses across India.
              </p>
            </div>
          </div>

          <div
            ref={ctaRowRef}
            data-morph-id="hero-cta-row"
            style={prefersReducedMotion || skipOpeningCurtain ? undefined : { opacity: 0 }}
            className="pointer-events-auto mt-5 sm:mt-8 flex flex-wrap items-center justify-start gap-3 will-change-transform"
          >
            <button
              type="button"
              onClick={onExplorePortfolio}
              className="ri-btn-primary shadow-[0_14px_30px_-16px_rgba(40,35,31,0.42)]"
            >
              <span>Explore Our Products</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={onGetInTouch}
              className="ri-btn-secondary"
            >
              <span>Partner With Us</span>
            </button>
          </div>
        </div>
      </div>

      {/* Perspective Stage for Real Product Cutouts & Direct Hero-to-Gallery Choreography */}
      <div
        ref={perspectiveStageRef}
        aria-label="Floating international product portfolio showcase"
        style={{
          perspective: '1500px',
          perspectiveOrigin: '50% 53%',
        }}
        className="absolute inset-0 z-10 pointer-events-none"
      >
        {EDITORIAL_SHOWCASE_PRODUCTS.map((item, productIdx) => {
          const desktopVars = {
            '--ri-top': item.desktopPlacement.top ?? 'auto',
            '--ri-bottom': item.desktopPlacement.bottom ?? 'auto',
            '--ri-left': item.desktopPlacement.left ?? 'auto',
            '--ri-right': item.desktopPlacement.right ?? 'auto',
            '--ri-width': item.desktopPlacement.width,
            '--ri-m-top': item.mobilePlacement?.top ?? 'auto',
            '--ri-m-bottom': item.mobilePlacement?.bottom ?? 'auto',
            '--ri-m-left': item.mobilePlacement?.left ?? 'auto',
            '--ri-m-right': item.mobilePlacement?.right ?? 'auto',
            '--ri-m-width': item.mobilePlacement?.width ?? '0px',
            zIndex: item.zIndex,
          } as CSSProperties;

          const showOnMobile = Boolean(item.mobilePlacement);

          return (
            <div
              key={item.id}
              ref={(node) => setOuterRef(item.id, node)}
              style={desktopVars}
              className={`ri-showcase-item ${showOnMobile ? 'block' : 'hidden sm:block'}`}
            >
              {/* Scroll-driven Direct Hero-to-Gallery Repositioning Layer */}
              <div
                ref={(node) => setParallaxRef(item.id, node)}
                style={{
                  transform: `translate3d(0px, 0px, 0px) rotateZ(${item.entrance.settleRotate}deg) scale(1)`,
                }}
                className="will-change-transform"
              >
                {/* GSAP Entrance Animated Wrapper */}
                <div
                  ref={(node) => setAnchorRef(item.id, node)}
                  style={prefersReducedMotion || skipOpeningCurtain ? undefined : { opacity: 0 }}
                  className="will-change-transform"
                >
                  {/* Grounded architectural wrapper (stationary on stone plinths at rest; lifts cleanly on scroll) */}
                  <div ref={(node) => setFloatRef(item.id, node)}>
                    <button
                      ref={(node) => setButtonRef(item.id, node)}
                      type="button"
                      data-morph-id={`hero-product-${productIdx}`}
                      data-morph-product-id={item.id}
                      onClick={() => onSelectProduct?.(item.productPath)}
                      onMouseEnter={() => setActiveProduct(item)}
                      onMouseLeave={() =>
                        setActiveProduct((prev) => (prev?.id === item.id ? null : prev))
                      }
                      onFocus={() => setActiveProduct(item)}
                      onBlur={() =>
                        setActiveProduct((prev) => (prev?.id === item.id ? null : prev))
                      }
                      aria-label={`${item.brandName} ${item.productName} (${item.country}) — View product`}
                      className="relative pointer-events-auto group block w-full bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B49A70] transition-transform duration-300 ease-out hover:scale-[1.035] hover:-translate-y-[2px]"
                    >
                      {/* Realistic Grounded Contact Shadow & Directional Cast Shadow on Travertine */}
                      <div
                        ref={(node) => setShadowRef(item.id, node)}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 will-change-opacity"
                      >
                        {/* Directional upper-left daylight cast shadow extending gently down-right */}
                        <span
                          className={`block absolute ${FOOTPRINT_SHADOW_CLASSES[item.footprint].cast} rounded-[100%] bg-[#32241A]/20 blur-[7px]`}
                        />
                        {/* Soft ambient occlusion base penumbra */}
                        <span
                          className={`block absolute ${FOOTPRINT_SHADOW_CLASSES[item.footprint].ambient} rounded-[100%] bg-[#281D15]/30 blur-[3.5px]`}
                        />
                        {/* Tight physical contact seam where packaging rests on honed stone */}
                        <span
                          className={`block absolute ${FOOTPRINT_SHADOW_CLASSES[item.footprint].contact} rounded-[100%] bg-[#1E150F]/46 blur-[1.1px]`}
                        />
                      </div>

                      <img
                        src={item.imageSrc}
                        alt={`${item.brandName} ${item.productName}`}
                        width={item.intrinsicWidth}
                        height={item.intrinsicHeight}
                        sizes="(max-width: 640px) 160px, 280px"
                        loading="eager"
                        decoding="async"
                        draggable={false}
                        className={`relative z-10 w-full h-auto block select-none transition-[filter] duration-300 ${DEPTH_IMAGE_STYLE[item.depthTier]}`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Quiet Transition Strip: Active Product Metadata OR Gentle Scroll Continuation */}
      <div
        ref={bottomStripRef}
        className="pointer-events-none absolute inset-x-0 bottom-4 sm:bottom-5 z-30 px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4 max-w-[1440px] mx-auto"
      >
        <div className="hidden sm:flex items-center gap-5 min-w-[140px]">
          {compositionSettled && !prefersReducedMotion && (
            <button
              type="button"
              onClick={handleReplayIntro}
              className="pointer-events-auto font-sans text-[10.5px] font-medium tracking-[0.2em] uppercase text-[#645A52] hover:text-[#651F2D] border-b border-[#28231F]/22 hover:border-[#651F2D] pb-0.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              Replay Film
            </button>
          )}
        </div>

        <div className="flex-1 flex justify-center sm:justify-start lg:pl-4">
          {activeProduct ? (
            <button
              type="button"
              onClick={() => onSelectProduct?.(activeProduct.productPath)}
              className="pointer-events-auto inline-flex items-center gap-2.5 bg-[#FAF7F1]/96 px-4 py-2 border border-[#28231F]/22 rounded-[1px] shadow-[0_12px_28px_-14px_rgba(40,35,31,0.28)] font-sans text-[11px] tracking-[0.14em] uppercase text-[#28231F] hover:border-[#651F2D] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="font-semibold text-[#651F2D]">{activeProduct.brandName}</span>
              <span aria-hidden="true" className="text-[#B49A70]">·</span>
              <span className="truncate max-w-[36vw] sm:max-w-none">{activeProduct.productName}</span>
              <span aria-hidden="true" className="text-[#B49A70]">·</span>
              <span className="hidden md:inline text-[#645A52]">{activeProduct.country}</span>
              <ArrowRight className="w-3 h-3 text-[#651F2D] shrink-0" strokeWidth={1.7} />
            </button>
          ) : (
            <a
              href="#vintage-hanging-gallery"
              onClick={handleScrollToGallery}
              aria-label="Scroll to Tasting Gallery"
              className="pointer-events-auto inline-flex items-center gap-2.5 px-3.5 py-1.5 bg-[#F4EFE5]/92 sm:bg-transparent border border-[#28231F]/14 sm:border-0 text-[#28231F] sm:text-[#645A52] hover:text-[#651F2D] transition-colors"
            >
              <span className="font-sans text-[10.5px] font-medium tracking-[0.22em] uppercase whitespace-nowrap">
                Scroll to Explore
              </span>
              <ArrowDown
                className={`w-3.5 h-3.5 text-[#7A633E] ${prefersReducedMotion ? '' : 'animate-bounce'}`}
                strokeWidth={1.5}
              />
            </a>
          )}
        </div>

        <div className="hidden sm:flex justify-end min-w-[140px]">
          <span className="font-mono text-[10.5px] font-medium tracking-[0.14em] uppercase text-[#28231F] bg-[#F4EFE5]/90 backdrop-blur-sm border border-[#28231F]/14 px-3 py-1 tabular-nums whitespace-nowrap">
            9 Featured Products
          </span>
        </div>
      </div>
    </section>
  );

  return (
    <>
      {/* =====================================================================
          PART 1 — MONUMENTAL BLACK-SCREEN TYPOGRAPHY OPENING CURTAIN
          ===================================================================== */}
      {!curtainDismissed && (
        <div
          ref={curtainRef}
          role="region"
          aria-label="Ratan Impex Opening Title"
          className="fixed inset-0 z-50 bg-[#050505] text-[#FFFFFF] overflow-hidden flex items-center justify-center select-none"
        >
          <div
            ref={curtainWordmarkRef}
            className="w-max min-w-[112vw] flex flex-col items-center justify-center text-center pointer-events-none"
          >
            <span className="font-sans font-bold uppercase text-[#FFFFFF] text-[clamp(5.2rem,28.5vw,26rem)] leading-[0.81] tracking-[-0.055em] whitespace-nowrap">
              RATAN
            </span>
            <span className="font-sans font-bold uppercase text-[#FFFFFF] text-[clamp(5.2rem,28.5vw,26rem)] leading-[0.81] tracking-[-0.055em] whitespace-nowrap">
              IMPEX
            </span>
          </div>

          <button
            type="button"
            onClick={handleSkipIntro}
            className="absolute bottom-6 right-6 sm:bottom-8 sm:right-10 min-h-[44px] px-4 py-2 font-sans text-[11px] font-medium tracking-[0.24em] uppercase text-[#FAF7F1]/90 hover:text-[#FFFFFF] border-b border-[#FAF7F1]/40 hover:border-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap"
          >
            Skip Intro
          </button>
        </div>
      )}

      {/* =====================================================================
          PART 2 — EDITORIAL PRODUCT EXHIBITION SHOWCASE
          ===================================================================== */}
      {exhibitionBridge || prefersReducedMotion ? (
        heroSectionContent
      ) : (
        <div
          ref={heroTrackRef}
          className="relative z-0 h-[320svh] min-h-[2400px] sm:min-h-[2700px] lg:min-h-[2900px]"
        >
          {heroSectionContent}
        </div>
      )}
    </>
  );
});
