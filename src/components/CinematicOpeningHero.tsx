import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight } from 'lucide-react';
import {
  EDITORIAL_SHOWCASE_PRODUCTS,
  type EditorialShowcaseProduct,
  type ShowcaseDepthTier,
  type ShowcaseFootprint,
} from '../data/editorialShowcaseProducts';
import type { HangingSlotTarget } from './VintageHangingGallery';
import heroTravertineWallImg from '../assets/images/hero_travertine_wall_atelier_1798643852629.jpg';
import { liquidGlassPointerProps } from '../utils/liquidGlassPointer';

gsap.registerPlugin(ScrollTrigger);

export interface HeroExhibitionBridge {
  scrollTrackRef: RefObject<HTMLDivElement | null>;
  stickyStageRef: RefObject<HTMLDivElement | null>;
  galleryBackdropRef: RefObject<HTMLDivElement | null>;
  setGalleryProgress: (p: number) => void;
  measureGalleryTargets: (containerEl: HTMLElement) => Map<string, HangingSlotTarget>;
  subscribeGalleryLayout: (listener: () => void) => () => void;
}

export interface CinematicOpeningHeroProps {
  onExplorePortfolio?: () => void;
  onGetInTouch?: () => void;
  onSelectProduct?: (productPath: string) => void;
  exhibitionBridge?: HeroExhibitionBridge;
}

const DEPTH_IMAGE_STYLE: Record<ShowcaseDepthTier, string> = {
  back: '[filter:brightness(0.98)_contrast(1.01)_saturate(0.97)_drop-shadow(3px_2px_3px_rgba(26,18,12,0.18))_drop-shadow(9px_7px_11px_rgba(32,22,14,0.16))]',
  mid: '[filter:brightness(0.995)_contrast(1.02)_drop-shadow(4px_3px_4px_rgba(24,16,10,0.22))_drop-shadow(11px_8px_14px_rgba(30,20,13,0.19))]',
  front: '[filter:contrast(1.025)_drop-shadow(5px_4px_5px_rgba(20,14,9,0.25))_drop-shadow(14px_10px_18px_rgba(26,18,12,0.24))]',
};

const FOOTPRINT_SHADOW_CLASSES: Record<
  ShowcaseFootprint,
  { rakingCast: string; ambient: string; contact: string; bounce: string }
> = {
  wide: {
    rakingCast: '-bottom-[7px] left-[8%] -right-[16%] h-[13px]',
    ambient: '-bottom-[3px] inset-x-[2%] h-[8px]',
    contact: '-bottom-[1px] inset-x-[5.5%] h-[3.5px]',
    bounce: '-bottom-[2px] left-[2%] right-[52%] h-[4.5px]',
  },
  medium: {
    rakingCast: '-bottom-[7px] left-[13%] -right-[19%] h-[13px]',
    ambient: '-bottom-[3px] inset-x-[8%] h-[8px]',
    contact: '-bottom-[1px] inset-x-[13%] h-[3.5px]',
    bounce: '-bottom-[2px] left-[8%] right-[50%] h-[4.5px]',
  },
  narrow: {
    rakingCast: '-bottom-[6.5px] left-[22%] -right-[16%] h-[11.5px]',
    ambient: '-bottom-[3px] inset-x-[17%] h-[7px]',
    contact: '-bottom-[1px] inset-x-[22%] h-[3.5px]',
    bounce: '-bottom-[2px] left-[18%] right-[52%] h-[4px]',
  },
};

const DEPTH_SHADOW_INTENSITY: Record<
  ShowcaseDepthTier,
  { castOpacity: string; ambientOpacity: string; contactOpacity: string }
> = {
  back: {
    castOpacity: 'bg-[#2E1F15]/24',
    ambientOpacity: 'bg-[#22160F]/38',
    contactOpacity: 'bg-[#160E09]/56',
  },
  mid: {
    castOpacity: 'bg-[#2A1C12]/28',
    ambientOpacity: 'bg-[#1E140D]/44',
    contactOpacity: 'bg-[#140C08]/64',
  },
  front: {
    castOpacity: 'bg-[#24170E]/33',
    ambientOpacity: 'bg-[#1A110B]/50',
    contactOpacity: 'bg-[#110A06]/72',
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
  lightIntensity?: 'high' | 'mid' | 'base';
  isBasePlinth?: boolean;
}

/**
 * Monolithic honed Roman travertine display tier with pure sedimentary stone
 * veining, raking Milanese upper-left skylight highlights, sculpted chamfer
 * catchlight, warm carved fascia rolloff, and two-stage architectural overhang shadows.
 */
function TravertineDisplayTier({
  deckBottomPct,
  deckHeightPct,
  riserHeightPct,
  insetXClass,
  veinShiftX,
  lightIntensity = 'mid',
  isBasePlinth = false,
}: TravertineTierProps) {
  const actualRiserPct = isBasePlinth ? deckBottomPct : riserHeightPct;
  const totalHeightPct = deckHeightPct + actualRiserPct;
  const bottomPct = isBasePlinth ? 0 : deckBottomPct - actualRiserPct;
  const topDeckRelPct = (deckHeightPct / totalHeightPct) * 100;
  const riserRelPct = (actualRiserPct / totalHeightPct) * 100;

  const topDeckGradient =
    lightIntensity === 'high'
      ? 'linear-gradient(104deg, #F6EFE3 0%, #E7DAC6 46%, #D0BEA5 100%)'
      : lightIntensity === 'base'
        ? 'linear-gradient(104deg, #F1E8DA 0%, #E2D4BF 48%, #C9B69C 100%)'
        : 'linear-gradient(104deg, #F3EBDE 0%, #E4D6C1 47%, #CCB99F 100%)';

  const rakingSheenGradient =
    lightIntensity === 'high'
      ? 'linear-gradient(112deg, rgba(255,251,242,0.56) 0%, rgba(255,248,234,0.22) 34%, rgba(255,248,234,0.03) 64%, rgba(36,25,17,0.08) 100%)'
      : 'linear-gradient(112deg, rgba(255,250,240,0.44) 0%, rgba(255,247,232,0.16) 36%, rgba(255,247,232,0.02) 66%, rgba(34,24,16,0.11) 100%)';

  return (
    <div
      className={`pointer-events-none absolute ${insetXClass}`}
      style={{
        bottom: `${bottomPct}%`,
        height: `${totalHeightPct}%`,
      }}
    >
      {/* Foreshortened sunlit top Roman travertine deck (raking upper-left showroom daylight) */}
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
            background: topDeckGradient,
          }}
        />
        {/* Natural sedimentary soft travertine mineral wash */}
        <div
          className="absolute inset-0 opacity-[0.38]"
          style={{
            background:
              'linear-gradient(172deg, rgba(126,100,74,0.06) 0%, rgba(255,250,242,0.14) 46%, rgba(126,100,74,0.05) 100%)',
          }}
        />
        <div
          className="absolute inset-0 mix-blend-multiply opacity-[0.54]"
          style={{
            backgroundImage: TRAVERTINE_MINERAL_GRAIN_SVG,
            backgroundSize: '260px 100%',
            backgroundPosition: `${veinShiftX} 0%`,
          }}
        />
        {/* Raking Italian skylight specular sheen sweeping across the honed stone top */}
        <div
          className="absolute inset-0"
          style={{
            background: rakingSheenGradient,
          }}
        />
        {/* Deep rear architectural wall-seam ambient occlusion crevice */}
        <div
          className="absolute inset-x-0 top-0 h-[56%]"
          style={{
            background:
              'linear-gradient(180deg, rgba(46,34,23,0.30) 0%, rgba(46,34,23,0.11) 38%, rgba(46,34,23,0) 100%)',
          }}
        />
        {/* Sculpted directional chamfer highlight catching warm showroom light along front arris */}
        <div
          className="absolute inset-x-0 bottom-[1px] h-[2px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,251,243,0.72) 0%, rgba(255,249,238,0.44) 44%, rgba(235,221,200,0.14) 82%, rgba(212,196,174,0.04) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[1px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,252,246,0.96) 0%, rgba(250,243,230,0.82) 48%, rgba(224,209,188,0.44) 84%, rgba(196,178,154,0.22) 100%)',
          }}
        />
      </div>

      {/* Solid monolithic honed travertine front fascia riser */}
      <div
        className="relative w-full overflow-hidden border-t border-[#FAF4E8]/60"
        style={{
          height: `${riserRelPct}%`,
          boxShadow: isBasePlinth
            ? 'inset 0 1px 0 rgba(255,251,244,0.56), inset 0 6px 14px -8px rgba(255,249,236,0.35)'
            : 'inset 0 1px 0 rgba(255,251,244,0.54), 0 18px 32px -8px rgba(26,18,12,0.40), 0 6px 14px -4px rgba(26,18,12,0.26)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: isBasePlinth
              ? 'linear-gradient(100deg, #DCCBB4 0%, #C8B49A 48%, #AE987C 100%)'
              : 'linear-gradient(100deg, #DFCFBA 0%, #CCB99F 48%, #B29C80 100%)',
          }}
        />
        {/* Organic warm limestone tonal depth across the carved stone face */}
        <div
          className="absolute inset-0 opacity-[0.42]"
          style={{
            background:
              'linear-gradient(176deg, rgba(255,249,239,0.14) 0%, rgba(92,71,50,0.08) 52%, rgba(255,249,239,0.06) 100%)',
          }}
        />
        <div
          className="absolute inset-0 mix-blend-multiply opacity-[0.65]"
          style={{
            backgroundImage: TRAVERTINE_MINERAL_GRAIN_SVG,
            backgroundSize: '280px 100%',
            backgroundPosition: `${veinShiftX} 40%`,
          }}
        />
        {/* Directional sculptural modeling: sunlit upper-left bevel rolling into deep warm underside */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,249,238,0.18) 0%, rgba(255,249,238,0.04) 24%, rgba(42,30,20,0.08) 62%, rgba(26,18,12,0.30) 100%)',
          }}
        />
        {/* Soft grazing light bloom on the sunlit left shoulder of the stone fascia */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(255,250,240,0.22) 0%, rgba(255,250,240,0.04) 32%, rgba(28,19,13,0.16) 100%)',
          }}
        />
        {/* Architectural side end-returns with sunlit left chamfer & shaded right return */}
        {!isBasePlinth && (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-[#FFF9EE]/38 via-[#FFF9EE]/10 to-transparent"
            />
            <span
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-[#2A1D13]/28 via-[#2A1D13]/10 to-transparent"
            />
          </>
        )}
        {/* Hairline recessed antique-bronze architectural reveal along bottom arris */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-[#A58962]/24 via-[#6B5439]/45 to-[#3A2B1D]/48"
        />
      </div>

      {/* Two-stage architectural shadow cast on travertine wall beneath cantilevered slabs */}
      {!isBasePlinth && (
        <div className="relative w-full">
          {/* Tight dark soffit contact crevice directly under the stone overhang */}
          <div
            className="w-full h-3"
            style={{
              background:
                'linear-gradient(180deg, rgba(22,15,9,0.46) 0%, rgba(26,18,12,0.20) 52%, rgba(26,18,12,0) 100%)',
              maskImage:
                'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.85) 2.5%, black 8%, black 93%, rgba(0,0,0,0.85) 97.5%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.85) 2.5%, black 8%, black 93%, rgba(0,0,0,0.85) 97.5%, transparent 100%)',
            }}
          />
          {/* Longer feathered directional raking shadow drifting down-right across the travertine wall */}
          <div
            className="w-full -mt-2.5 h-12 blur-[5px]"
            style={{
              background:
                'linear-gradient(175deg, rgba(28,19,12,0.26) 0%, rgba(30,20,13,0.12) 42%, rgba(30,20,13,0.03) 76%, rgba(30,20,13,0) 100%)',
              maskImage:
                'linear-gradient(90deg, transparent 0%, black 7%, black 90%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(90deg, transparent 0%, black 7%, black 90%, transparent 100%)',
            }}
          />
        </div>
      )}
    </div>
  );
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
}: CinematicOpeningHeroProps) {
  const heroTrackRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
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
  const showcaseTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const bridgeRef = useRef<HeroExhibitionBridge | undefined>(exhibitionBridge);
  bridgeRef.current = exhibitionBridge;

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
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
        showcaseTimelineRef.current?.kill();
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const runShowcaseChoreography = useCallback(
    (immediate = false) => {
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
        return;
      }

      showcaseTimelineRef.current?.kill();

      const tl = gsap.timeline();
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

  useLayoutEffect(() => {
    runShowcaseChoreography(prefersReducedMotion);
    return () => {
      showcaseTimelineRef.current?.kill();
    };
  }, [prefersReducedMotion, runShowcaseChoreography]);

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

    const stInstance = ScrollTrigger.create({
      trigger: trackEl,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.55,
      onUpdate: (self) => {
        applyHeroScrollProgress(self.progress);
      },
      onRefresh: (self) => {
        measureHeroLayout();
        applyHeroScrollProgress(self.progress);
      },
    });

    let relayoutRafId = 0;
    const scheduleRelayout = () => {
      if (relayoutRafId) return;
      relayoutRafId = window.requestAnimationFrame(() => {
        relayoutRafId = 0;
        measureHeroLayout();
        ScrollTrigger.refresh();
        applyHeroScrollProgress(stInstance.progress);
      });
    };

    const resizeObserver = new ResizeObserver(scheduleRelayout);
    resizeObserver.observe(sectionEl);
    if (exhibitionBridge?.stickyStageRef.current) {
      resizeObserver.observe(exhibitionBridge.stickyStageRef.current);
    }

    window.addEventListener('resize', scheduleRelayout, { passive: true });
    window.addEventListener('orientationchange', scheduleRelayout, { passive: true });
    const unsubscribeGalleryLayout =
      exhibitionBridge?.subscribeGalleryLayout(scheduleRelayout);

    ScrollTrigger.refresh();
    applyHeroScrollProgress(stInstance.progress);

    return () => {
      if (relayoutRafId) {
        window.cancelAnimationFrame(relayoutRafId);
      }
      unsubscribeGalleryLayout?.();
      window.removeEventListener('resize', scheduleRelayout);
      window.removeEventListener('orientationchange', scheduleRelayout);
      resizeObserver.disconnect();
      stInstance.kill();
    };
  }, [prefersReducedMotion, measureHeroLayout, applyHeroScrollProgress, exhibitionBridge]);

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
          {/* Cinematic raking Milanese morning sunlight chiaroscuro across gallery wall */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(128deg, rgba(255,250,240,0.34) 0%, rgba(252,245,233,0.12) 34%, rgba(56,41,28,0.05) 64%, rgba(30,20,13,0.28) 100%)',
            }}
          />
          {/* Focused warm skylight sunbeam shaft grazing the upper-left stone architecture */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 76% 62% at 22% 14%, rgba(255,251,242,0.26) 0%, rgba(255,248,234,0.08) 44%, rgba(32,22,14,0.16) 100%)',
            }}
          />
          {/* Subtle raking architectural sunbeam falling diagonally across the showroom */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(122deg, rgba(255,251,242,0) 4%, rgba(255,250,238,0.16) 22%, rgba(255,249,236,0.04) 40%, rgba(255,249,236,0) 56%)',
            }}
          />
          {/* Subtle recessed shadow framing along the far right architectural alcove edge */}
          <div
            className="absolute inset-y-0 right-0 w-[18%]"
            style={{
              background:
                'linear-gradient(270deg, rgba(28,19,12,0.20) 0%, rgba(28,19,12,0.06) 46%, rgba(28,19,12,0) 100%)',
            }}
          />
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
            lightIntensity="high"
          />
          {/* Tier 2 — Middle Row Balanced Travertine Terrace (supports Coco Royal, Chiko, Bika at bottom 41.0%) */}
          <TravertineDisplayTier
            deckBottomPct={39.2}
            deckHeightPct={3.8}
            riserHeightPct={3.2}
            insetXClass="inset-x-[3%]"
            veinShiftX="48%"
            lightIntensity="mid"
          />
          {/* Tier 3 — Front Row Wide Monolithic Hero Plinth (supports Nabil, Roshen Konafetto, Roshen 56% at bottom 10.2%) */}
          <TravertineDisplayTier
            deckBottomPct={8.4}
            deckHeightPct={4.2}
            riserHeightPct={8.4}
            insetXClass="inset-x-0"
            veinShiftX="78%"
            lightIntensity="base"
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
            lightIntensity="high"
          />
          {/* Foreground Mobile Travertine Plinth (supports Coco Royal, Konafetto, Nabil at bottom 7.5%) */}
          <TravertineDisplayTier
            deckBottomPct={6.2}
            deckHeightPct={2.8}
            riserHeightPct={6.2}
            insetXClass="inset-x-0"
            veinShiftX="64%"
            lightIntensity="base"
            isBasePlinth
          />
        </div>
      </div>

      {/* Left Architectural Monograph Typography Column */}
      <div className="relative z-20 h-full ri-container flex flex-col justify-start sm:justify-center pointer-events-none pt-16 pb-12">
        <div
          ref={headlineScrollRef}
          className="w-full sm:w-[46%] lg:w-[45%] flex flex-col items-start text-left will-change-transform"
        >
          <div
            ref={headlineBlockRef}
            style={prefersReducedMotion ? undefined : { opacity: 0 }}
            className="w-full space-y-4 sm:space-y-6 will-change-transform"
          >
            <h1
              data-morph-id="hero-title"
              className="type-display-hero text-[#28231F]"
            >
              <span className="block">Bringing</span>
              <span className="block italic text-[#651F2D] font-normal pl-4 sm:pl-6">
                International
              </span>
              <span className="block">Brands to</span>
              <span className="block">Indian Shelves.</span>
            </h1>

            <div className="hidden sm:block pt-2 max-w-[40ch] border-t border-[#28231F]/14">
              <p className="pt-4 type-body-sm text-[#574C45]">
                Direct international sourcing and national B2B distribution of twelve established
                confectionery, biscuit, dessert, and beverage houses across India.
              </p>
            </div>
          </div>

          <div
            ref={ctaRowRef}
            data-morph-id="hero-cta-row"
            style={prefersReducedMotion ? undefined : { opacity: 0 }}
            className="pointer-events-auto mt-6 sm:mt-8 flex flex-wrap items-center justify-start gap-4 will-change-transform"
          >
            <button
              type="button"
              onClick={onExplorePortfolio}
              className="ri-btn-primary shadow-[0_14px_30px_-16px_rgba(40,35,31,0.42)]"
            >
              <span>Explore Our Products</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.6} />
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
                  style={prefersReducedMotion ? undefined : { opacity: 0 }}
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
                      className="relative pointer-events-auto group block w-full bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#651F2D] transition-transform duration-300 ease-out hover:scale-[1.035] hover:-translate-y-[2px]"
                    >
                      {/* Multi-Layered Optical Contact Shadow & Raking Showroom Cast Shadow on Travertine */}
                      <div
                        ref={(node) => setShadowRef(item.id, node)}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 will-change-opacity transition-transform duration-300 ease-out group-hover:scale-x-[1.06] group-hover:translate-y-[2px]"
                      >
                        {/* Long directional raking cast shadow extending down-right from upper-left skylight */}
                        <span
                          className={`block absolute ${FOOTPRINT_SHADOW_CLASSES[item.footprint].rakingCast} rounded-[100%] ${DEPTH_SHADOW_INTENSITY[item.depthTier].castOpacity} blur-[8.5px]`}
                        />
                        {/* Warm travertine indirect bounce highlight along the sunlit front-left edge */}
                        <span
                          className={`block absolute ${FOOTPRINT_SHADOW_CLASSES[item.footprint].bounce} rounded-[100%] bg-[#FFF4DF]/24 blur-[3px]`}
                        />
                        {/* Deep ambient occlusion penumbra hugging the base silhouette */}
                        <span
                          className={`block absolute ${FOOTPRINT_SHADOW_CLASSES[item.footprint].ambient} rounded-[100%] ${DEPTH_SHADOW_INTENSITY[item.depthTier].ambientOpacity} blur-[3.8px]`}
                        />
                        {/* Crisp physical contact crevice where packaging presses onto honed stone */}
                        <span
                          className={`block absolute ${FOOTPRINT_SHADOW_CLASSES[item.footprint].contact} rounded-[100%] ${DEPTH_SHADOW_INTENSITY[item.depthTier].contactOpacity} blur-[1px]`}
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
        className="pointer-events-none absolute inset-x-0 bottom-4 sm:bottom-6 z-30 ri-container flex items-center justify-between gap-4"
      >
        <div className="hidden sm:flex items-center gap-4 min-w-[140px]" />

        <div className="flex-1 min-h-[48px] flex items-center justify-center sm:justify-start lg:pl-4">
          {activeProduct ? (
            <button
              type="button"
              {...liquidGlassPointerProps}
              onClick={() => onSelectProduct?.(activeProduct.productPath)}
              className="ri-glass-plaque pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-full type-kicker-sm text-[#28231F] hover:text-[#651F2D] transition-[color,transform,box-shadow] duration-200 cursor-pointer whitespace-nowrap"
            >
              <span className="font-semibold text-[#651F2D]">{activeProduct.brandName}</span>
              <span aria-hidden="true" className="text-[#B49A70]">·</span>
              <span className="truncate max-w-[36vw] sm:max-w-none">{activeProduct.productName}</span>
              <span aria-hidden="true" className="text-[#B49A70]">·</span>
              <span className="hidden md:inline text-[#574C45]">{activeProduct.country}</span>
              <ArrowRight className="w-4 h-4 text-[#651F2D] shrink-0" strokeWidth={1.7} />
            </button>
          ) : (
            <a
              href="#vintage-hanging-gallery"
              onClick={handleScrollToGallery}
              aria-label="Scroll to Tasting Gallery"
              className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF7F1]/85 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none border border-[#B49A70]/35 sm:border-0 text-[#28231F] sm:text-[#574C45] hover:text-[#651F2D] transition-colors whitespace-nowrap"
            >
              <span className="type-kicker-sm whitespace-nowrap">
                Scroll to Explore
              </span>
              <ArrowDown
                className={`w-4 h-4 text-[#7A633E] ${prefersReducedMotion ? '' : 'animate-bounce'}`}
                strokeWidth={1.5}
              />
            </a>
          )}
        </div>

        <div className="hidden sm:flex justify-end min-w-[140px]" />
      </div>
    </section>
  );

  return exhibitionBridge || prefersReducedMotion ? (
    heroSectionContent
  ) : (
    <div
      ref={heroTrackRef}
      className="relative z-0 h-[320svh] min-h-[2400px] sm:min-h-[2700px] lg:min-h-[2900px]"
    >
      {heroSectionContent}
    </div>
  );
});
