import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type SyntheticEvent,
} from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import {
  HANGING_GALLERY_PRODUCTS,
  type HangingGalleryProduct,
} from '../data/hangingGalleryProducts';
import { liquidGlassPointerProps } from '../utils/liquidGlassPointer';
import exhibitionTravertineWallImg from '../assets/images/exhibition_travertine_wall_1798657101820.jpg';
import { ScrollTrigger, gsap, useGsapReducedMotion } from '../utils/gsapMotion';

export interface HangingSlotTarget {
  galleryId: string;
  galleryIndex: number;
  dx0: number;
  centerX: number;
  centerY: number;
  imageWellWidth: number;
  imageWellHeight: number;
  slotScale: number;
  restTiltDeg: number;
  isVisibleAtRest: boolean;
}

export interface HangingGalleryHandoverBridge {
  registerGalleryCallbacks: (callbacks: {
    setHandoverProgress: (p: number) => void;
    measureTargets: (containerEl: HTMLElement) => Map<string, HangingSlotTarget>;
  }) => () => void;
  onGalleryLayoutChange?: () => void;
}

export interface VintageHangingGalleryProps {
  onNavigate: (path: string) => void;
  productIds?: readonly string[];
  className?: string;
  handoverBridge?: HangingGalleryHandoverBridge;
}

export const DEFAULT_HANGING_GALLERY_IDS = [
  'julies__le-mond-cheddar-cheese-puff-sandwich',
  'roshen__konafetto-hazelnut',
  'koko-kraft__choco-dunes-pistachio-kunafa-milk-chocolate',
  'chiko__cream-fudge',
  'nabil__nutgestive-almond-and-cashew-biscuits',
  'coco-royal__red-grape-basil-seed-drink',
  'captain-dolphin__konjac-jelly-cup-mango',
  'roshen__special-dark-chocolate-brut-56',
  'bika__mix-n-shake-cheesy-cheese-balls',
] as const;

const HERO_MAPPED_GALLERY_IDS = new Set<string>([
  'julies__le-mond-cheddar-cheese-puff-sandwich',
  'roshen__konafetto-hazelnut',
  'koko-kraft__choco-dunes-pistachio-kunafa-milk-chocolate',
  'chiko__cream-fudge',
  'nabil__nutgestive-almond-and-cashew-biscuits',
  'coco-royal__red-grape-basil-seed-drink',
  'captain-dolphin__konjac-jelly-cup-mango',
  'roshen__special-dark-chocolate-brut-56',
  'bika__mix-n-shake-cheesy-cheese-balls',
]);

/** On <640px mobile, Hero displays 6 core items */
const HERO_MOBILE_MAPPED_GALLERY_IDS = new Set<string>([
  'julies__le-mond-cheddar-cheese-puff-sandwich',
  'roshen__konafetto-hazelnut',
  'chiko__cream-fudge',
  'coco-royal__red-grape-basil-seed-drink',
  'nabil__nutgestive-almond-and-cashew-biscuits',
  'roshen__special-dark-chocolate-brut-56',
]);

type ExhibitionTier = 'hero' | 'supporting';
type DepthLayer = 'hero' | 'supporting';

interface ExhibitionSlotBlueprint {
  /** Horizontal center along the architectural colonnade loop */
  cx: number;
  /** Vertical suspension drop from rail axis (y=26) to vitrine top */
  cableDrop: number;
  /** Architectural glass vitrine width */
  w: number;
  /** Architectural glass vitrine height */
  h: number;
  tier: ExhibitionTier;
  depth: DepthLayer;
  revealOrder: number;
  parallaxY: number;
  mobile: {
    w: number;
    h: number;
    cableDrop: number;
  };
}

/**
 * Curated Italian luxury exhibition cadence:
 * Four spacious glass vitrines inhabit the 1320px architectural horizon at once
 * (two grand hero vitrines paired with two supporting displays), while all nine
 * authentic portfolio items travel seamlessly along a 2940px loop with generous
 * travertine negative space and zero overlapping clutter.
 */
const EXHIBITION_BLUEPRINTS: Record<string, ExhibitionSlotBlueprint> = {
  'julies__le-mond-cheddar-cheese-puff-sandwich': {
    cx: 182,
    cableDrop: 108,
    w: 244,
    h: 224,
    tier: 'supporting',
    depth: 'supporting',
    revealOrder: 1,
    parallaxY: -28,
    mobile: { w: 256, h: 252, cableDrop: 58 },
  },
  'roshen__konafetto-hazelnut': {
    cx: 486,
    cableDrop: 54,
    w: 268,
    h: 368,
    tier: 'hero',
    depth: 'hero',
    revealOrder: 0,
    parallaxY: -46,
    mobile: { w: 268, h: 332, cableDrop: 24 },
  },
  'koko-kraft__choco-dunes-pistachio-kunafa-milk-chocolate': {
    cx: 814,
    cableDrop: 118,
    w: 256,
    h: 214,
    tier: 'supporting',
    depth: 'supporting',
    revealOrder: 2,
    parallaxY: -28,
    mobile: { w: 262, h: 246, cableDrop: 62 },
  },
  'chiko__cream-fudge': {
    cx: 1134,
    cableDrop: 62,
    w: 274,
    h: 356,
    tier: 'hero',
    depth: 'hero',
    revealOrder: 0,
    parallaxY: -44,
    mobile: { w: 270, h: 326, cableDrop: 28 },
  },
  'nabil__nutgestive-almond-and-cashew-biscuits': {
    cx: 1474,
    cableDrop: 112,
    w: 258,
    h: 216,
    tier: 'supporting',
    depth: 'supporting',
    revealOrder: 3,
    parallaxY: -28,
    mobile: { w: 262, h: 246, cableDrop: 60 },
  },
  'coco-royal__red-grape-basil-seed-drink': {
    cx: 1806,
    cableDrop: 58,
    w: 252,
    h: 352,
    tier: 'hero',
    depth: 'hero',
    revealOrder: 4,
    parallaxY: -42,
    mobile: { w: 262, h: 326, cableDrop: 26 },
  },
  'captain-dolphin__konjac-jelly-cup-mango': {
    cx: 2124,
    cableDrop: 102,
    w: 236,
    h: 258,
    tier: 'supporting',
    depth: 'supporting',
    revealOrder: 5,
    parallaxY: -30,
    mobile: { w: 252, h: 276, cableDrop: 50 },
  },
  'roshen__special-dark-chocolate-brut-56': {
    cx: 2442,
    cableDrop: 68,
    w: 248,
    h: 342,
    tier: 'hero',
    depth: 'hero',
    revealOrder: 6,
    parallaxY: -42,
    mobile: { w: 256, h: 318, cableDrop: 32 },
  },
  'bika__mix-n-shake-cheesy-cheese-balls': {
    cx: 2760,
    cableDrop: 92,
    w: 232,
    h: 292,
    tier: 'supporting',
    depth: 'supporting',
    revealOrder: 7,
    parallaxY: -32,
    mobile: { w: 248, h: 296, cableDrop: 42 },
  },
};

const FALLBACK_BLUEPRINT: ExhibitionSlotBlueprint = {
  cx: 660,
  cableDrop: 84,
  w: 250,
  h: 286,
  tier: 'supporting',
  depth: 'supporting',
  revealOrder: 3,
  parallaxY: -30,
  mobile: { w: 256, h: 288, cableDrop: 42 },
};

const CANONICAL_WALL_W = 1320;
const TABLET_WALL_W = 980;
const CANONICAL_LOOP_W = 2940;
const CANONICAL_MAX_DROP_AND_FRAME = 422;
const CANONICAL_BOTTOM_PAD = 36;
const MOBILE_MAX_W = 270;
const MOBILE_MAX_DROP_AND_FRAME = 356;
const RAIL_AXIS_Y = 26;

/** Calm, unhurried architectural rail travel (px/sec right-to-left) */
const DESKTOP_RAIL_SPEED_PX = 20;
const MOBILE_RAIL_SPEED_PX = 18;

/** Four balanced architectural track-mounted spotlights aligned to the composition */
const TRACK_SPOTLIGHTS = [
  { id: 'spot-1', cx: 182, aimDeg: 2, intensity: 0.72 },
  { id: 'spot-2', cx: 486, aimDeg: 0, intensity: 0.96 },
  { id: 'spot-3', cx: 814, aimDeg: 0, intensity: 0.74 },
  { id: 'spot-4', cx: 1134, aimDeg: -2, intensity: 0.96 },
] as const;

interface FrameKinematicsState {
  lingerX: number;
  liveCenterX: number;
}

function makeInstanceKey(copyIndex: number, productId: string): string {
  return `${copyIndex}:${productId}`;
}

function parseProductIdFromInstanceKey(key: string | null): string | null {
  if (!key) return null;
  const sep = key.indexOf(':');
  return sep >= 0 ? key.slice(sep + 1) : key;
}

function isCleanMetadata(value?: string): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  return trimmed.length > 0 && !trimmed.includes('[ADD]');
}

function wrapSigned(value: number, period: number): number {
  const mod = ((value % period) + period) % period;
  return mod > period / 2 ? mod - period : mod;
}

function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

function smootherStep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Brushed champagne-brass architectural wall bracket anchoring each end of the track.
 */
function BrassTrackBracket({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute top-1/2 -translate-y-1/2 z-40 pointer-events-none flex items-center ${
        side === 'left' ? 'left-0' : 'right-0 flex-row-reverse'
      }`}
    >
      <span className="relative w-3 h-9 rounded-[2px] bg-gradient-to-b from-[#EFE2C8] via-[#C1A577] to-[#655033] border border-[#524026]/50 shadow-[0_5px_12px_rgba(32,22,14,0.3),1px_0_0_rgba(255,250,238,0.45)_inset]">
        <span className="absolute top-1.5 left-1/2 -translate-x-1/2 w-[3px] h-[3px] rounded-full bg-[#4F3D24]/70" />
        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[3px] h-[3px] rounded-full bg-[#4F3D24]/70" />
      </span>
      <span className="w-4 h-[7px] bg-gradient-to-b from-[#F3E8D0] via-[#C3A779] to-[#685234] border-y border-[#524026]/35 shadow-[0_4px_7px_rgba(32,22,14,0.22)]" />
      <span className="w-2.5 h-3 -mx-0.5 rounded-[1px] bg-gradient-to-b from-[#F6EDD9] via-[#BDA173] to-[#5B472B] border border-[#4D3B22]/60" />
    </div>
  );
}

/**
 * Intermediate brushed champagne-brass architectural rail standoff collar.
 */
function BrassRailStandoff({ leftPercent }: { leftPercent: number }) {
  return (
    <div
      aria-hidden="true"
      className="hidden sm:flex flex-col items-center absolute -top-[9px] -translate-x-1/2 z-20 pointer-events-none"
      style={{ left: `${leftPercent}%` }}
    >
      <span className="w-3.5 h-[3px] rounded-t-[1px] bg-gradient-to-r from-[#6D5636] via-[#E9D9B8] to-[#644E30] shadow-[0_2px_4px_rgba(30,21,14,0.2)]" />
      <span className="w-[2.5px] h-[8px] bg-gradient-to-r from-[#685234] via-[#F2E6CC] to-[#5D482C]" />
      <span className="w-4 h-[8px] -mt-[1px] rounded-[1px] bg-gradient-to-b from-[#F1E4C9] via-[#BC9F70] to-[#5E4A2D] border border-[#4F3D24]/45 shadow-[0_3px_6px_rgba(30,21,14,0.22)]" />
    </div>
  );
}

/**
 * Minimalist brushed champagne-brass architectural spotlight mounted on the overhead track.
 */
function TrackSpotlightFixture({
  leftPx,
  aimDeg,
  intensity,
  isBoosted,
  washHeightPx = 460,
}: {
  leftPx: number;
  aimDeg: number;
  intensity: number;
  isBoosted: boolean;
  washHeightPx?: number;
}) {
  const effectiveIntensity = Math.min(0.92, intensity * 0.68 + (isBoosted ? 0.24 : 0));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-[1px] z-10 -translate-x-1/2"
      style={{ left: `${leftPx}px` }}
    >
      <div className="relative z-20 flex flex-col items-center">
        <span className="w-3.5 h-[5px] rounded-[1px] bg-gradient-to-r from-[#6A5334] via-[#ECE0C4] to-[#624C2E] shadow-[0_1px_3px_rgba(32,22,14,0.3)]" />
        <span className="w-[2px] h-2 bg-gradient-to-b from-[#D7C199] to-[#6B5434]" />
        <div
          className="relative w-3.5 h-4 rounded-b-[3px] rounded-t-[1.5px] bg-gradient-to-r from-[#5D482C] via-[#E5D3AF] to-[#574328] border border-[#4F3D24]/40 shadow-[0_4px_9px_rgba(28,19,12,0.28)]"
          style={{ transform: `rotate(${aimDeg}deg)` }}
        >
          <span
            className="absolute inset-x-[2px] -bottom-[1px] h-[2px] rounded-full transition-opacity duration-350"
            style={{
              background:
                'radial-gradient(ellipse at center, #FFFDF7 0%, #F4E0B5 62%, rgba(226,184,116,0) 100%)',
              boxShadow: isBoosted
                ? '0 2px 7px 0.5px rgba(244, 214, 152, 0.5)'
                : '0 1px 4px 0 rgba(236, 206, 146, 0.28)',
              opacity: isBoosted ? 0.95 : 0.68,
            }}
          />
        </div>
      </div>

      {/* Soft architectural travertine gallery light wash */}
      <div
        className="pointer-events-none absolute top-[18px] left-1/2 w-[260px] lg:w-[360px] origin-top transition-[transform,opacity] duration-450 ease-out"
        style={{
          height: `${Math.max(220, Math.round(washHeightPx))}px`,
          transform: `translateX(-50%) rotate(${aimDeg * 1.04}deg) scale(${isBoosted ? 1.05 : 1})`,
          opacity: effectiveIntensity,
          background:
            'radial-gradient(ellipse 46% 78% at 50% 10%, rgba(255,252,242,0.34) 0%, rgba(246,230,196,0.14) 40%, rgba(230,210,174,0.04) 70%, rgba(234,225,209,0) 90%)',
        }}
      />
    </div>
  );
}

/**
 * Architectural twin-pin champagne-brass suspension rod assembly with crisp travertine shadow.
 */
function BrassCableSuspension({
  cableLengthPx,
  isHero,
  isFocused,
}: {
  cableLengthPx: number;
  isHero: boolean;
  isFocused: boolean;
}) {
  const uid = useId();
  const brassGradId = `riExBrass-${uid}`;
  const plateGradId = `riExPlate-${uid}`;
  const wireLen = Math.max(24, Math.round(cableLengthPx));

  return (
    <div
      aria-hidden="true"
      className="relative z-20 flex flex-col items-center pointer-events-none select-none"
      style={{ height: `${wireLen}px` }}
    >
      {/* Track runner carriage */}
      <div
        data-rail-carriage="true"
        className="relative z-20 -mt-[5.5px] flex flex-col items-center shrink-0"
      >
        <span className="w-4 h-[8px] rounded-[2px] bg-gradient-to-r from-[#5E492D] via-[#EFE3C8] to-[#564328] border border-[#4D3B22]/50 shadow-[0_2px_5px_rgba(30,21,14,0.26)]" />
        <span className="w-1.5 h-[3px] -mt-[0.5px] rounded-b-[1px] bg-gradient-to-r from-[#6B5434] via-[#E5D4B0] to-[#5F4B2E]" />
      </div>

      {/* Tensioned brushed-brass architectural suspension rod + wall cast shadow */}
      <div className="relative flex-1 min-h-[8px] w-6 flex justify-center">
        <span
          className="absolute inset-y-0 left-1/2 translate-x-[6px] w-[1.5px] blur-[1.6px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(42,30,19,0.16) 0%, rgba(42,30,19,0.10) 70%, rgba(42,30,19,0.03) 100%)',
          }}
        />
        <span
          className="relative z-10 h-full transition-opacity duration-300"
          style={{
            width: isHero ? '1.5px' : '1.25px',
            background: isFocused
              ? 'linear-gradient(90deg, #7A613C 0%, #FAF1DC 50%, #705835 100%)'
              : 'linear-gradient(90deg, #725A37 0%, #E8D7B6 50%, #685131 100%)',
          }}
        />
      </div>

      {/* Minimal machined brass vitrine top clamp */}
      <svg
        width="34"
        height="20"
        viewBox="0 0 34 20"
        fill="none"
        className="relative z-20 -mt-[4px] -mb-[4px] shrink-0 overflow-visible drop-shadow-[0_3px_5px_rgba(34,24,15,0.22)]"
      >
        <defs>
          <linearGradient id={brassGradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#624C2F" />
            <stop offset="28%" stopColor="#DFCBA4" />
            <stop offset="50%" stopColor="#F6ECD6" />
            <stop offset="76%" stopColor="#B6996A" />
            <stop offset="100%" stopColor="#554227" />
          </linearGradient>
          <linearGradient id={plateGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E6D5B4" />
            <stop offset="48%" stopColor="#B99C6D" />
            <stop offset="100%" stopColor="#695234" />
          </linearGradient>
        </defs>
        <rect
          x="15.2"
          y="1.2"
          width="3.6"
          height="5.2"
          rx="1"
          fill={`url(#${brassGradId})`}
          stroke="#4F3D24"
          strokeWidth="0.45"
        />
        <ellipse cx="17" cy="7.2" rx="3.1" ry="1.2" fill={`url(#${brassGradId})`} />
        <path
          d="M13 8.2 L21 8.2 L23 13.8 L11 13.8 Z"
          fill={`url(#${plateGradId})`}
          stroke="#4F3D24"
          strokeWidth="0.55"
        />
        <rect
          x={isHero ? '6' : '8.2'}
          y="13.6"
          width={isHero ? '22' : '17.6'}
          height="5"
          rx="1.5"
          fill={`url(#${brassGradId})`}
          stroke="#4F3D24"
          strokeWidth="0.55"
        />
        <line
          x1={isHero ? '8' : '10'}
          y1="15.2"
          x2={isHero ? '26' : '24'}
          y2="15.2"
          stroke="#FAF3E4"
          strokeOpacity="0.86"
          strokeWidth="0.7"
        />
      </svg>
    </div>
  );
}

interface ExhibitionSpecimenFrameProps {
  instanceKey: string;
  product: HangingGalleryProduct;
  displayImageSrc: string;
  index: number;
  isDuplicateCopy: boolean;
  frameWidth: number;
  frameHeight: number;
  cableLengthPx: number;
  tier: ExhibitionTier;
  depth: DepthLayer;
  isFlipped: boolean;
  isFocused: boolean;
  isDimmed: boolean;
  shouldLoadImage: boolean;
  reducedMotion: boolean;
  handoverActive: boolean;
  onPendulumRef?: (node: HTMLDivElement | null) => void;
  onCableRef?: (node: HTMLDivElement | null) => void;
  onPlatePerspectiveRef?: (node: HTMLDivElement | null) => void;
  onFrameShellRef?: (node: HTMLDivElement | null) => void;
  onImageWellRef?: (node: HTMLDivElement | null) => void;
  onSpecimenContentRef?: (node: HTMLDivElement | null) => void;
  onHoverChange: (instanceKey: string | null) => void;
  onSelectFrame: (
    instanceKey: string,
    productId: string,
    index: number,
    pointerType?: string,
  ) => void;
  onDiscover: (path: string) => void;
  onStep: (delta: -1 | 1) => void;
}

/**
 * Architectural Low-Iron Glass Vitrine Display:
 * Translucent warm-ivory museum glass casing, brushed champagne-brass inner trim,
 * honed limestone pedestal shelf inside the vitrine, clean Brand + Product nameplate,
 * and smooth 3D reverse product specification card.
 */
function ExhibitionSpecimenFrame({
  instanceKey,
  product,
  displayImageSrc,
  index,
  isDuplicateCopy,
  frameWidth,
  frameHeight,
  cableLengthPx,
  tier,
  isFlipped,
  isFocused,
  isDimmed,
  shouldLoadImage,
  reducedMotion,
  handoverActive,
  onPendulumRef,
  onCableRef,
  onPlatePerspectiveRef,
  onFrameShellRef,
  onImageWellRef,
  onSpecimenContentRef,
  onHoverChange,
  onSelectFrame,
  onDiscover,
  onStep,
}: ExhibitionSpecimenFrameProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const lastPointerTypeRef = useRef<string>('mouse');
  const [aspectShape, setAspectShape] = useState<'tall' | 'wide' | 'balanced'>(() => {
    const ratio = product.intrinsicWidth / product.intrinsicHeight;
    if (ratio < 0.65) return 'tall';
    if (ratio > 1.32) return 'wide';
    return 'balanced';
  });

  useEffect(() => {
    setImgFailed(false);
  }, [displayImageSrc]);

  const productPath = `/our-products/${product.brandSlug}/${product.slug}/`;
  const hasCountry = isCleanMetadata(product.country);
  const hasDescription = isCleanMetadata(product.description);
  const isHero = tier === 'hero';

  const handleImageLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    if (!img.naturalWidth || !img.naturalHeight) return;
    const ratio = img.naturalWidth / img.naturalHeight;
    if (ratio < 0.65) setAspectShape('tall');
    else if (ratio > 1.32) setAspectShape('wide');
    else setAspectShape('balanced');
  };

  // Preserves exact proportions & 1:1 scroll handover scaling with CinematicOpeningHero
  const imageConstraintClass =
    aspectShape === 'tall'
      ? 'max-h-[90%] max-w-[78%]'
      : aspectShape === 'wide'
        ? 'max-w-[92%] max-h-[78%]'
        : 'max-h-[86%] max-w-[86%]';

  const shadowWidthClass =
    aspectShape === 'tall'
      ? 'w-[48%]'
      : aspectShape === 'wide'
        ? 'w-[76%]'
        : 'w-[62%]';

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectFrame(instanceKey, product.id, index, 'keyboard');
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      onStep(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onStep(-1);
    }
  };

  const handleDiscoverClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    event.stopPropagation();
    onDiscover(productPath);
  };

  const handleTurnBackClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onSelectFrame(instanceKey, product.id, index, 'mouse');
  };

  const isCompact = frameHeight < 210 || frameWidth < 195;
  const focusScale = isFlipped ? 1.05 : isFocused ? 1.045 : 1;
  const focusLiftY = isFlipped ? -6 : isFocused ? -8 : 0;

  return (
    <div
      ref={onPendulumRef}
      className="ri-exhibition-pendulum-pivot flex flex-col items-center"
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') {
          onHoverChange(instanceKey);
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'touch') {
          onHoverChange(null);
        }
      }}
    >
      {/* Brushed champagne-brass suspension rod & vitrine mount */}
      <div
        ref={onCableRef}
        className="origin-top will-change-transform transition-opacity duration-300"
        style={{ opacity: isDimmed ? 0.74 : 1 }}
      >
        <BrassCableSuspension
          cableLengthPx={cableLengthPx}
          isHero={isHero}
          isFocused={isFocused || isFlipped}
        />
      </div>

      {/* Untransformed perspective host (ensures exact Hero -> Vitrine docking) */}
      <div
        ref={onPlatePerspectiveRef}
        className="relative ri-hanging-perspective"
        style={{ width: `${frameWidth}px`, height: `${frameHeight}px` }}
      >
        <div
          ref={onFrameShellRef}
          className="relative w-full h-full will-change-transform"
        >
          {/* Soft architectural travertine wall glow behind focused & hero vitrines */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-8 -top-10 rounded-full transition-opacity duration-500 ease-out ${
              isFocused || isFlipped
                ? 'opacity-60'
                : isHero
                  ? 'opacity-28'
                  : 'opacity-0'
            }`}
            style={{
              background:
                'radial-gradient(ellipse 68% 64% at 50% 42%, rgba(255,252,244,0.48) 0%, rgba(246,235,212,0.18) 46%, rgba(234,225,209,0) 76%)',
            }}
          />

          {/* Ambient & directional wall shadow cast onto the limestone elevation */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-3 top-4 -bottom-3 rounded-2xl transition-[transform,opacity] duration-400 ease-out ${
              isFocused || isFlipped
                ? 'translate-x-2.5 translate-y-4 bg-[#22160D]/[0.24] blur-[26px] opacity-100'
                : isHero
                  ? 'translate-x-1.5 translate-y-2.5 bg-[#281B11]/[0.18] blur-[18px] opacity-90'
                  : 'translate-x-1 translate-y-1.5 bg-[#2D1F15]/[0.14] blur-[14px] opacity-80'
            }`}
          />

          <motion.div
            role="button"
            tabIndex={isDuplicateCopy ? -1 : 0}
            aria-pressed={isFlipped}
            aria-hidden={isDuplicateCopy ? undefined : false}
            aria-label={
              isFlipped
                ? `${product.brandName} ${product.name} — press to return to display`
                : `${product.brandName} ${product.name} — press to view details`
            }
            onPointerDown={(event) => {
              lastPointerTypeRef.current = event.pointerType || 'mouse';
            }}
            onClick={(event) => {
              event.stopPropagation();
              onSelectFrame(
                instanceKey,
                product.id,
                index,
                lastPointerTypeRef.current,
              );
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => onHoverChange(instanceKey)}
            onBlur={() => onHoverChange(null)}
            initial={false}
            animate={{
              rotateY: isFlipped ? 180 : 0,
              y: reducedMotion ? 0 : focusLiftY,
              scale: reducedMotion ? 1 : focusScale,
              opacity: isDimmed ? 0.78 : 1,
            }}
            transition={
              reducedMotion
                ? { duration: 0.2 }
                : {
                    rotateY: {
                      duration: 0.72,
                      ease: [0.22, 1, 0.36, 1],
                    },
                    y: { duration: 0.38, ease: [0.16, 1, 0.3, 1] },
                    scale: { duration: 0.38, ease: [0.16, 1, 0.3, 1] },
                    opacity: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
                  }
            }
            className="ri-hanging-card-3d w-full h-full cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#651F2D] rounded-2xl"
          >
            {/* ================= FRONT: ARCHITECTURAL GLASS VITRINE ================= */}
            <div
              aria-hidden={isFlipped}
              {...liquidGlassPointerProps}
              className={`ri-hanging-face ri-exhibition-frame-front ${
                isHero ? 'ri-exhibition-frame-hero' : 'ri-exhibition-frame-recessed'
              } ${
                isFocused || isFlipped ? 'ri-exhibition-frame-focused' : ''
              } absolute inset-0 rounded-2xl overflow-hidden flex flex-col justify-between ${
                isCompact ? 'p-2.5' : 'p-4'
              } ${
                isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
              }`}
            >
              {/* Soft contact shadow from the champagne-brass top clamp */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-10 h-2 rounded-b-full bg-gradient-to-b from-[#241A12]/22 to-transparent blur-[1.5px]"
              />

              {/* Subtle brushed champagne-brass inner architectural reveal */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute ${
                  isCompact ? 'inset-[6px]' : 'inset-[8px]'
                } rounded-xl border transition-colors duration-350 ${
                  isFocused
                    ? 'border-[#B49A70]/65 bg-[linear-gradient(180deg,rgba(255,253,248,0.34)_0%,rgba(244,236,222,0.12)_100%)]'
                    : isHero
                      ? 'border-[#B49A70]/42 bg-[linear-gradient(180deg,rgba(255,252,246,0.28)_0%,rgba(244,236,222,0.08)_100%)]'
                      : 'border-[#B49A70]/28 bg-[linear-gradient(180deg,rgba(255,252,246,0.20)_0%,rgba(244,236,222,0.06)_100%)]'
                }`}
              />

              {/* Warm honed limestone interior shelf base inside the lower vitrine */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute ${
                  isCompact
                    ? 'inset-x-[7px] bottom-[7px] h-[40px]'
                    : 'inset-x-[9px] bottom-[9px] h-[54px]'
                } rounded-b-[11px] bg-gradient-to-t from-[#E5D8C2]/80 via-[#EFE6D6]/55 to-transparent border-t border-[#FFFFFF]/55`}
              />

              {/* Centered Authentic Product Packaging Showcase */}
              <div
                ref={onImageWellRef}
                className={`relative z-10 flex-1 flex items-center justify-center min-h-0 ${
                  isCompact
                    ? 'px-2 pt-1.5 pb-1'
                    : isHero
                      ? 'px-4 pt-4 pb-2'
                      : 'px-4 pt-2 pb-2'
                }`}
              >
                <div
                  ref={onSpecimenContentRef}
                  className="relative w-full h-full flex items-center justify-center will-change-opacity"
                >
                  {/* Realistic grounded contact shadow on the vitrine shelf */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 h-2 rounded-full bg-[#241810]/18 blur-[6px] transition-[transform,opacity] duration-380 ${shadowWidthClass} ${
                      isFocused ? 'opacity-95 scale-x-105' : 'opacity-70'
                    }`}
                  />

                  {shouldLoadImage && displayImageSrc && !imgFailed ? (
                    <img
                      src={displayImageSrc}
                      alt={`${product.brandName} ${product.name}`}
                      width={product.intrinsicWidth}
                      height={product.intrinsicHeight}
                      loading={handoverActive && !isDuplicateCopy ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onLoad={handleImageLoad}
                      onError={() => setImgFailed(true)}
                      className={`relative z-10 ${imageConstraintClass} w-auto h-auto object-contain select-none [image-rendering:-webkit-optimize-contrast] ri-exhibition-specimen-img ${
                        isFocused ? 'ri-exhibition-specimen-img-focused' : ''
                      }`}
                    />
                  ) : !imgFailed ? (
                    <div
                      aria-hidden="true"
                      className="relative z-10 w-12 h-16 rounded-lg bg-[#E8DFCE]/55"
                    />
                  ) : (
                    <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 py-2">
                      <span className="type-kicker-sm text-[#6B5330]">
                        {product.brandName}
                      </span>
                      <span className="mt-2 type-card-title text-[#28231F]">
                        {product.name}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Minimal Museum Nameplate (Brand & Product Name only) */}
              <div
                className={`relative z-10 ${
                  isCompact ? 'px-1.5 pt-1.5 pb-0.5' : 'px-2 pt-2 pb-1'
                } border-t border-[#B49A70]/24 text-center`}
              >
                <span
                  className={`block type-kicker-sm truncate transition-colors duration-250 ${
                    isFocused ? 'text-[#651F2D]' : 'text-[#574C45]'
                  }`}
                >
                  {product.brandName}
                </span>
                <span
                  className={`block ${
                    isCompact ? 'mt-0.5 text-[14px] leading-tight' : 'mt-1'
                  } type-card-title text-[#28231F] truncate`}
                >
                  {product.name}
                </span>
              </div>
            </div>

            {/* ================= REVERSE: FROSTED GLASS PRODUCT CARD ================= */}
            <div
              aria-hidden={!isFlipped}
              {...liquidGlassPointerProps}
              className={`ri-hanging-face ri-hanging-face-back ri-exhibition-frame-back absolute inset-0 rounded-2xl overflow-hidden flex flex-col justify-between p-4 ${
                isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[8px] rounded-xl border border-[#B49A70]/35"
              />

              <div className="relative z-10 my-auto py-2 space-y-2 text-left">
                <p className="type-kicker-sm text-[#651F2D] truncate">
                  {product.brandName}
                </p>

                <h3 className="type-card-title text-[#28231F] line-clamp-2">
                  {product.name}
                </h3>

                <div aria-hidden="true" className="w-8 h-[1px] bg-[#B49A70]/75" />

                {hasDescription && (
                  <p className="type-body-sm text-[#574C45] line-clamp-3">
                    {product.description}
                  </p>
                )}

                {hasCountry && (
                  <p className="type-meta text-[#6B5330] pt-1">
                    {product.country}
                  </p>
                )}
              </div>

              <div className="relative z-10 pt-2 border-t border-[#B49A70]/28 flex items-center justify-between gap-2">
                <a
                  href={productPath}
                  tabIndex={isFlipped ? 0 : -1}
                  onClick={handleDiscoverClick}
                  className="inline-flex items-center gap-2 min-h-[32px] whitespace-nowrap shrink-0 type-kicker-sm text-[#651F2D] hover:text-[#28231F] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#651F2D] rounded-lg"
                >
                  <span className="border-b border-[#651F2D]/50 pb-1">
                    View Product
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                </a>

                <button
                  type="button"
                  tabIndex={isFlipped ? 0 : -1}
                  onClick={handleTurnBackClick}
                  aria-label={`Return ${product.name} to display`}
                  className="inline-flex items-center gap-2 min-h-[32px] px-2 rounded-lg border border-[#B49A70]/45 bg-[#FAF7F1]/88 text-[#28231F]/88 hover:text-[#651F2D] hover:border-[#651F2D]/45 type-kicker-sm whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.985] transition-[color,border-color,transform]"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" strokeWidth={1.7} />
                  <span>Front</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export function VintageHangingGallery({
  onNavigate,
  productIds = DEFAULT_HANGING_GALLERY_IDS,
  className = '',
  handoverBridge,
}: VintageHangingGalleryProps) {
  const reducedMotion = useGsapReducedMotion();
  const handoverActive = Boolean(handoverBridge) && !reducedMotion;

  const products = useMemo(() => {
    const byId = new Map(HANGING_GALLERY_PRODUCTS.map((item) => [item.id, item]));
    return productIds
      .map((id) => byId.get(id))
      .filter((item): item is HangingGalleryProduct => Boolean(item && item.image));
  }, [productIds]);

  const count = products.length;

  const [flippedKey, setFlippedKey] = useState<string | null>(null);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [selectedTouchKey, setSelectedTouchKey] = useState<string | null>(null);
  const [boostedSpotlightId, setBoostedSpotlightId] = useState<string | null>(null);
  const [selectedMobileIndex, setSelectedMobileIndex] = useState(0);
  const [stageWidth, setStageWidth] = useState(() =>
    typeof window !== 'undefined' ? Math.min(1380, window.innerWidth) : 1320,
  );
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  );
  const [viewportHeight, setViewportHeight] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight : 900,
  );
  const [chromeHeight, setChromeHeight] = useState({ header: 72, ledger: 56 });
  const [nearViewport, setNearViewport] = useState(() => handoverActive);
  const [sectionVisible, setSectionVisible] = useState(() => handoverActive);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden,
  );

  const flippedKeyRef = useRef<string | null>(null);
  const hoveredKeyRef = useRef<string | null>(null);
  const selectedTouchKeyRef = useRef<string | null>(null);
  const boostedSpotlightIdRef = useRef<string | null>(null);

  useEffect(() => {
    flippedKeyRef.current = flippedKey;
  }, [flippedKey]);
  useEffect(() => {
    hoveredKeyRef.current = hoveredKey;
  }, [hoveredKey]);
  useEffect(() => {
    selectedTouchKeyRef.current = selectedTouchKey;
  }, [selectedTouchKey]);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const cableRefs = useRef<(HTMLDivElement | null)[]>([]);
  const platePerspectiveRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frameShellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageWellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const specimenContentRefs = useRef<(HTMLDivElement | null)[]>([]);

  const slotTrackRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const pendulumRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const kinematicsRef = useRef<Map<string, FrameKinematicsState>>(new Map());
  const edgeWingLeftRef = useRef<HTMLDivElement | null>(null);
  const edgeWingRightRef = useRef<HTMLDivElement | null>(null);

  const handoverFilamentRef = useRef<HTMLDivElement | null>(null);
  const handoverPaperRef = useRef<HTMLDivElement | null>(null);
  const handoverSpotlightRef = useRef<HTMLDivElement | null>(null);
  const handoverHeaderRef = useRef<HTMLDivElement | null>(null);
  const handoverHeadingMaskRef = useRef<HTMLSpanElement | null>(null);
  const handoverTrackBarRef = useRef<HTMLDivElement | null>(null);
  const handoverSpotlightsWrapRef = useRef<HTMLDivElement | null>(null);
  const handoverMountLeftRef = useRef<HTMLDivElement | null>(null);
  const handoverMountRightRef = useRef<HTMLDivElement | null>(null);
  const handoverLedgerRef = useRef<HTMLDivElement | null>(null);

  const handoverProgressRef = useRef<number>(handoverActive ? 0 : 1);
  const handoverSettledRef = useRef<boolean>(!handoverActive);

  const railOffsetRef = useRef(0);
  const motionRampRef = useRef(handoverActive ? 0 : 1);
  const physicsClockRef = useRef(0);

  const mobileOffsetRef = useRef(0);
  const mobileTargetOffsetRef = useRef<number | null>(null);
  const mobileDragVelocityRef = useRef(0);
  const mobileDragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTs: 0,
    lockedHorizontal: false,
    movedEnoughToCancelClick: false,
  });

  const filamentWrapRef = useRef<HTMLDivElement | null>(null);
  const trackWrapRef = useRef<HTMLDivElement | null>(null);
  const headerExitWrapRef = useRef<HTMLDivElement | null>(null);
  const ledgerExitWrapRef = useRef<HTMLDivElement | null>(null);
  const stageEntranceWrapRef = useRef<HTMLDivElement | null>(null);

  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;

  const wallMetrics = useMemo(() => {
    const safeStageW = Math.max(280, stageWidth);
    const topSafePad = isMobile ? 96 : isTablet ? 112 : 116;
    const bottomSafePad = isMobile ? 24 : isTablet ? 28 : 32;
    const headerGap = isMobile ? 16 : isTablet ? 20 : 24;
    const ledgerGap = isMobile ? 12 : 16;
    const mobileDotsReserve = isMobile ? 40 : 0;
    const reservedVertical =
      topSafePad +
      bottomSafePad +
      chromeHeight.header +
      headerGap +
      chromeHeight.ledger +
      ledgerGap +
      mobileDotsReserve;
    const availableStageH = viewportHeight - reservedVertical;

    if (isMobile) {
      const targetStageH = Math.max(248, Math.min(430, availableStageH));
      const scaleByW = Math.min(276, safeStageW * 0.72) / MOBILE_MAX_W;
      const scaleByH =
        (targetStageH - RAIL_AXIS_Y - 24) / MOBILE_MAX_DROP_AND_FRAME;
      const mobileScale = Math.max(0.52, Math.min(1.02, scaleByW, scaleByH));
      const scaledMaxCardW = Math.round(MOBILE_MAX_W * mobileScale);
      const mobileGap = Math.max(24, Math.min(52, Math.round(safeStageW * 0.095)));
      const mobileStride = scaledMaxCardW + mobileGap;
      const stageHeight = Math.ceil(
        RAIL_AXIS_Y + MOBILE_MAX_DROP_AND_FRAME * mobileScale + 24,
      );

      return {
        isMobile: true as const,
        scale: mobileScale,
        offsetX: 0,
        wallWidth: safeStageW,
        loopWidth: count * mobileStride,
        copyCount: 1,
        stageHeight,
        mobileStride,
      };
    }

    // Tablet presents three prominent vitrines centered symmetrically across the stage;
    // Desktop presents the full four-vitrine architectural elevation.
    const spanW = isTablet ? TABLET_WALL_W : CANONICAL_WALL_W;
    const targetStageH = Math.max(260, Math.min(516, availableStageH));
    const scaleByW = safeStageW / spanW;
    const scaleByH =
      (targetStageH - RAIL_AXIS_Y) /
      (CANONICAL_MAX_DROP_AND_FRAME + CANONICAL_BOTTOM_PAD);
    const scale = Math.max(0.46, Math.min(1.04, scaleByW, scaleByH));
    const scaledW = CANONICAL_WALL_W * scale;
    const loopWidth = CANONICAL_LOOP_W * scale;
    const stageHeight = Math.ceil(
      RAIL_AXIS_Y +
        (CANONICAL_MAX_DROP_AND_FRAME + CANONICAL_BOTTOM_PAD) * scale,
    );
    const offsetX = isTablet
      ? safeStageW * 0.5 - 501 * scale
      : (safeStageW - scaledW) * 0.5;

    const copyCount = reducedMotion
      ? 1
      : Math.max(
          2,
          Math.ceil((safeStageW + 640 * scale) / Math.max(700, loopWidth)) + 1,
        );

    return {
      isMobile: false as const,
      scale,
      offsetX,
      wallWidth: scaledW,
      loopWidth,
      copyCount,
      stageHeight,
      mobileStride: 312,
    };
  }, [
    isMobile,
    isTablet,
    stageWidth,
    viewportHeight,
    chromeHeight.header,
    chromeHeight.ledger,
    reducedMotion,
    count,
  ]);

  const activeSpotlights = useMemo(() => {
    if (wallMetrics.isMobile) return [];
    const candidates = isTablet ? TRACK_SPOTLIGHTS.slice(0, 3) : TRACK_SPOTLIGHTS;
    const minX = 40;
    const maxX = Math.max(minX + 1, stageWidth - 40);
    return candidates
      .map((spot) => ({
        ...spot,
        leftPx: wallMetrics.offsetX + spot.cx * wallMetrics.scale,
      }))
      .filter((spot) => spot.leftPx >= minX && spot.leftPx <= maxX);
  }, [wallMetrics.isMobile, wallMetrics.offsetX, wallMetrics.scale, isTablet, stageWidth]);

  // Synchronize refs during render so useLayoutEffect always reads fresh metrics
  const wallMetricsRef = useRef(wallMetrics);
  wallMetricsRef.current = wallMetrics;

  const activeSpotlightsRef = useRef(activeSpotlights);
  activeSpotlightsRef.current = activeSpotlights;

  const prevMetricsRef = useRef<{
    isMobile: boolean;
    scale: number;
    loopWidth: number;
    mobileStride: number;
  }>({
    isMobile: wallMetrics.isMobile,
    scale: wallMetrics.scale,
    loopWidth: wallMetrics.loopWidth,
    mobileStride: wallMetrics.mobileStride,
  });

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || reducedMotion) return;

    const ctx = gsap.context(() => {
      if (!handoverActive) {
        if (filamentWrapRef.current) {
          gsap.fromTo(
            filamentWrapRef.current,
            { scaleY: 0.12, opacity: 0.15, transformOrigin: '50% 0%' },
            {
              scaleY: 1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionEl,
                start: 'top 95%',
                end: 'top 45%',
                scrub: 0.45,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        if (trackWrapRef.current) {
          gsap.fromTo(
            trackWrapRef.current,
            { scaleX: 0.62, opacity: 0, transformOrigin: '50% 50%' },
            {
              scaleX: 1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionEl,
                start: 'top 84%',
                end: 'top 38%',
                scrub: 0.45,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        if (stageEntranceWrapRef.current) {
          gsap.fromTo(
            stageEntranceWrapRef.current,
            { y: 18, opacity: 0.35 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: sectionEl,
                start: 'top 90%',
                end: 'top 34%',
                scrub: 0.45,
                invalidateOnRefresh: true,
              },
            },
          );
        }
      }

      const exitTriggerEl =
        handoverActive && sectionEl.parentElement?.parentElement
          ? sectionEl.parentElement.parentElement
          : sectionEl;

      if (headerExitWrapRef.current) {
        gsap.fromTo(
          headerExitWrapRef.current,
          { y: 0, opacity: 1 },
          {
            y: -16,
            opacity: 0.42,
            ease: 'none',
            scrollTrigger: {
              trigger: exitTriggerEl,
              start: 'bottom 92%',
              end: 'bottom 12%',
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      if (ledgerExitWrapRef.current) {
        gsap.fromTo(
          ledgerExitWrapRef.current,
          { y: 0, opacity: 1 },
          {
            y: -12,
            opacity: 0.45,
            ease: 'none',
            scrollTrigger: {
              trigger: exitTriggerEl,
              start: 'bottom 92%',
              end: 'bottom 12%',
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          },
        );
      }
    }, sectionEl);

    return () => ctx.revert();
  }, [handoverActive, reducedMotion]);

  const renderedInstances = useMemo(() => {
    const copies = wallMetrics.copyCount;
    const list: Array<{
      copyIndex: number;
      index: number;
      product: HangingGalleryProduct;
      instanceKey: string;
      bp: ExhibitionSlotBlueprint;
      phaseRad: number;
    }> = [];

    for (let copyIndex = 0; copyIndex < copies; copyIndex++) {
      for (let index = 0; index < count; index++) {
        const product = products[index];
        const bp = EXHIBITION_BLUEPRINTS[product.id] ?? FALLBACK_BLUEPRINT;
        const phaseRad = index * 1.15 + copyIndex * 2.1;

        list.push({
          copyIndex,
          index,
          product,
          instanceKey: makeInstanceKey(copyIndex, product.id),
          bp,
          phaseRad,
        });
      }
    }

    return list;
  }, [wallMetrics.copyCount, count, products]);

  const renderedInstancesRef = useRef(renderedInstances);
  renderedInstancesRef.current = renderedInstances;

  useEffect(() => {
    const stageNode = stageRef.current;
    if (!stageNode) return;

    let rafId = 0;
    const measureLayout = () => {
      rafId = 0;
      const nextStageW = Math.round(stageNode.clientWidth);
      const nextVw = window.innerWidth;
      const nextVh = window.innerHeight;
      const nextHeaderH = Math.round(headerExitWrapRef.current?.offsetHeight ?? 72);
      const nextLedgerH = Math.round(ledgerExitWrapRef.current?.offsetHeight ?? 56);

      if (nextStageW > 0) {
        setStageWidth((prev) => (prev === nextStageW ? prev : nextStageW));
      }
      setViewportWidth((prev) => (prev === nextVw ? prev : nextVw));
      setViewportHeight((prev) => (prev === nextVh ? prev : nextVh));
      setChromeHeight((prev) =>
        Math.abs(prev.header - nextHeaderH) <= 1 && Math.abs(prev.ledger - nextLedgerH) <= 1
          ? prev
          : { header: nextHeaderH, ledger: nextLedgerH },
      );
    };

    const scheduleMeasure = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(measureLayout);
    };

    measureLayout();

    window.addEventListener('resize', scheduleMeasure, { passive: true });
    window.addEventListener('orientationchange', scheduleMeasure, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(scheduleMeasure);
      observer.observe(stageNode);
      if (headerExitWrapRef.current) observer.observe(headerExitWrapRef.current);
      if (ledgerExitWrapRef.current) observer.observe(ledgerExitWrapRef.current);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('orientationchange', scheduleMeasure);
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  /**
   * Seamless compositor-only horizontal museum glide with subtle individual focus linger
   * and zero distracting pendulum oscillation.
   */
  const renderExhibitionFrame = useCallback(
    (dt: number, advanceClock: boolean) => {
      const metrics = wallMetricsRef.current;
      const instances = renderedInstancesRef.current;
      if (count === 0 || instances.length === 0) return;

      const stageW = stageRef.current?.clientWidth || stageWidth;
      const p = handoverProgressRef.current;
      const canRunLiveMotion = !reducedMotion && (!handoverActive || handoverSettledRef.current);

      if (advanceClock) {
        const rampTarget = canRunLiveMotion ? 1 : 0;
        const rampRate = rampTarget > motionRampRef.current ? 1.45 : 7.5;
        motionRampRef.current +=
          (rampTarget - motionRampRef.current) * (1 - Math.exp(-rampRate * dt));
        if (Math.abs(rampTarget - motionRampRef.current) < 0.002) {
          motionRampRef.current = rampTarget;
        }
        physicsClockRef.current += dt;
      }

      const ramp = reducedMotion ? 0 : motionRampRef.current;
      const tSec = physicsClockRef.current;
      const activeFocusKey =
        flippedKeyRef.current ?? hoveredKeyRef.current ?? selectedTouchKeyRef.current;

      const wingAlpha = metrics.isMobile
        ? 1
        : handoverActive
          ? smootherStep(0.86, 0.96, p) * Math.min(1, ramp * 1.4)
          : reducedMotion
            ? 0
            : 1;
      if (edgeWingLeftRef.current) {
        edgeWingLeftRef.current.style.opacity = wingAlpha.toFixed(3);
      }
      if (edgeWingRightRef.current) {
        edgeWingRightRef.current.style.opacity = wingAlpha.toFixed(3);
      }

      // ================= MOBILE SINGLE-FOCUS EXHIBITION RAIL =================
      if (metrics.isMobile) {
        const stride = metrics.mobileStride;
        const loopLength = count * stride;
        const halfWidth = stageW * 0.5;
        const cullBoundary = halfWidth + stride * 1.15;

        if (advanceClock && !mobileDragRef.current.active) {
          if (mobileTargetOffsetRef.current !== null) {
            const diff = mobileTargetOffsetRef.current - mobileOffsetRef.current;
            if (Math.abs(diff) < 0.6) {
              mobileOffsetRef.current = mobileTargetOffsetRef.current;
              mobileTargetOffsetRef.current = null;
            } else {
              mobileOffsetRef.current += diff * Math.min(1, dt * 8.5);
            }
          } else if (canRunLiveMotion) {
            if (Math.abs(mobileDragVelocityRef.current) > 2) {
              mobileOffsetRef.current += mobileDragVelocityRef.current * dt;
              mobileDragVelocityRef.current *= Math.exp(-3.8 * dt);
            } else {
              mobileDragVelocityRef.current = 0;
            }
            const speedFactor = flippedKeyRef.current || selectedTouchKeyRef.current ? 0.14 : 1;
            mobileOffsetRef.current += MOBILE_RAIL_SPEED_PX * speedFactor * ramp * dt;
          }
        }

        let closestIdx = 0;
        let closestAbs = Infinity;

        for (let i = 0; i < instances.length; i++) {
          const inst = instances[i];
          const slotEl = slotTrackRefs.current.get(inst.instanceKey);
          const pendulumEl = pendulumRefs.current.get(inst.instanceKey);
          if (!slotEl) continue;

          let kin = kinematicsRef.current.get(inst.instanceKey);
          if (!kin) {
            kin = { lingerX: 0, liveCenterX: halfWidth };
            kinematicsRef.current.set(inst.instanceKey, kin);
          }

          const isFocusedInst =
            activeFocusKey === inst.instanceKey ||
            flippedKeyRef.current === inst.instanceKey;

          if (advanceClock) {
            if (isFocusedInst && canRunLiveMotion && !mobileDragRef.current.active) {
              const maxLinger = flippedKeyRef.current === inst.instanceKey ? 72 : 44;
              kin.lingerX = Math.min(
                maxLinger,
                kin.lingerX + MOBILE_RAIL_SPEED_PX * 0.78 * ramp * dt,
              );
            } else {
              kin.lingerX *= Math.exp(-3.6 * dt);
              if (Math.abs(kin.lingerX) < 0.08) kin.lingerX = 0;
            }
          }

          const baseDx = wrapSigned(inst.index * stride - mobileOffsetRef.current, loopLength);
          const dx = baseDx + kin.lingerX;
          const absDx = Math.abs(dx);
          if (absDx < closestAbs) {
            closestAbs = absDx;
            closestIdx = inst.index;
          }

          const isVisible = absDx <= cullBoundary;
          if (!isVisible) {
            slotEl.style.visibility = 'hidden';
            slotEl.style.pointerEvents = 'none';
            if (flippedKeyRef.current === inst.instanceKey) setFlippedKey(null);
            if (selectedTouchKeyRef.current === inst.instanceKey) setSelectedTouchKey(null);
            continue;
          }

          const norm = Math.min(1, absDx / stride);
          const focusWeight = Math.pow(Math.cos(norm * Math.PI * 0.5), 1.35);
          const scale = 0.84 + focusWeight * 0.16;
          const centerX = halfWidth + dx;
          const frameW = Math.round(inst.bp.mobile.w * metrics.scale);
          const x = centerX - frameW * 0.5;
          kin.liveCenterX = centerX;

          const baseZ = Math.round(12 + focusWeight * 20);
          const slotZ =
            flippedKeyRef.current === inst.instanceKey
              ? 52
              : isFocusedInst
                ? 44
                : baseZ;

          slotEl.style.visibility = 'visible';
          slotEl.style.pointerEvents = 'auto';
          slotEl.style.opacity = (0.58 + focusWeight * 0.42).toFixed(3);
          slotEl.style.zIndex = String(slotZ);
          slotEl.style.transform = `translate3d(${x.toFixed(1)}px, 0px, 0px) scale(${scale.toFixed(4)})`;

          if (pendulumEl) {
            const calmFloatY =
              reducedMotion || ramp < 0.004
                ? 0
                : Math.sin(tSec * 1.15 + inst.phaseRad) * -1.1 * ramp;
            pendulumEl.style.transform = `translate3d(0px, ${calmFloatY.toFixed(2)}px, 0px)`;
          }
        }

        if (!selectedTouchKeyRef.current && !flippedKeyRef.current) {
          setSelectedMobileIndex((prev) => (prev === closestIdx ? prev : closestIdx));
        }
        return;
      }

      // ================= DESKTOP & TABLET ARCHITECTURAL EXHIBITION PATH =================
      const s = metrics.scale;
      const loopW = metrics.loopWidth;
      const totalTrackW = metrics.copyCount * loopW;
      const minLeftWrap = -Math.round(320 * s) - 96;
      const duplicateAlpha = handoverActive ? smootherStep(0.86, 0.95, p) : 1;

      if (advanceClock) {
        if (canRunLiveMotion) {
          railOffsetRef.current += DESKTOP_RAIL_SPEED_PX * ramp * dt;
          if (railOffsetRef.current >= totalTrackW * 16) {
            railOffsetRef.current -= totalTrackW * 16;
          }
        } else if (handoverActive && p < 0.86 && Math.abs(railOffsetRef.current) > 0.05) {
          const wrappedBack = wrapSigned(railOffsetRef.current, totalTrackW);
          railOffsetRef.current = wrappedBack * Math.exp(-9 * dt);
          if (Math.abs(railOffsetRef.current) < 0.2) railOffsetRef.current = 0;
        }
      }

      const effectiveRailOffset = reducedMotion ? 0 : railOffsetRef.current;
      let focusedLiveCenterX: number | null = null;

      for (let i = 0; i < instances.length; i++) {
        const inst = instances[i];
        const slotEl = slotTrackRefs.current.get(inst.instanceKey);
        const pendulumEl = pendulumRefs.current.get(inst.instanceKey);
        if (!slotEl) continue;

        let kin = kinematicsRef.current.get(inst.instanceKey);
        if (!kin) {
          kin = {
            lingerX: 0,
            liveCenterX: metrics.offsetX + inst.bp.cx * s,
          };
          kinematicsRef.current.set(inst.instanceKey, kin);
        }

        const frameW = Math.round(inst.bp.w * s);
        const isHoveredInst = hoveredKeyRef.current === inst.instanceKey;
        const isTouchSelInst = selectedTouchKeyRef.current === inst.instanceKey;
        const isFlippedInst = flippedKeyRef.current === inst.instanceKey;
        const isFocusedInst = isHoveredInst || isTouchSelInst || isFlippedInst;

        if (advanceClock) {
          if (isFocusedInst && canRunLiveMotion) {
            const maxLinger = isFlippedInst
              ? Math.min(160, frameW * 0.7)
              : Math.min(84, frameW * 0.36);
            const counterSpeed =
              DESKTOP_RAIL_SPEED_PX * (isFlippedInst ? 0.9 : 0.78) * ramp;
            const headroom = Math.max(0, 1 - kin.lingerX / Math.max(1, maxLinger));
            kin.lingerX += counterSpeed * (0.3 + 0.7 * headroom) * dt;
            if (kin.lingerX > maxLinger) kin.lingerX = maxLinger;
          } else {
            kin.lingerX *= Math.exp(-3.2 * dt);
            if (Math.abs(kin.lingerX) < 0.08) kin.lingerX = 0;
          }
        }

        const rawCenterX =
          metrics.offsetX + inst.bp.cx * s + inst.copyIndex * loopW - effectiveRailOffset;

        const wrappedCenterX =
          reducedMotion || (handoverActive && p < 0.86)
            ? rawCenterX
            : minLeftWrap +
              ((((rawCenterX - minLeftWrap) % totalTrackW) + totalTrackW) % totalTrackW);

        const finalCenterX = wrappedCenterX + kin.lingerX;
        const leftPx = finalCenterX - frameW * 0.5;
        kin.liveCenterX = finalCenterX;

        if (isFocusedInst) {
          focusedLiveCenterX = finalCenterX;
        }

        const isOffscreen =
          finalCenterX < -frameW * 0.75 || finalCenterX > stageW + frameW * 0.75;
        const hideDuplicateDuringHandover = inst.copyIndex > 0 && duplicateAlpha < 0.01;

        if ((isOffscreen && !(inst.copyIndex === 0 && handoverActive && p < 0.88)) || hideDuplicateDuringHandover) {
          slotEl.style.visibility = 'hidden';
          slotEl.style.pointerEvents = 'none';
          if (isOffscreen) {
            kin.lingerX = 0;
            if (isFlippedInst) setFlippedKey(null);
            if (isHoveredInst) setHoveredKey(null);
            if (isTouchSelInst) setSelectedTouchKey(null);
          }
          continue;
        }

        const baseZ = inst.bp.depth === 'hero' ? 24 : 18;
        const slotZ = isFlippedInst ? 56 : isFocusedInst ? 46 : baseZ;

        slotEl.style.visibility = 'visible';
        slotEl.style.pointerEvents = handoverActive && p < 0.88 ? 'none' : 'auto';
        slotEl.style.opacity = inst.copyIndex > 0 ? duplicateAlpha.toFixed(3) : '1';
        slotEl.style.zIndex = String(slotZ);
        slotEl.style.transform = `translate3d(${leftPx.toFixed(2)}px, 0px, 0px)`;

        if (pendulumEl) {
          if (reducedMotion || ramp < 0.004 || isFocusedInst) {
            pendulumEl.style.transform = 'translate3d(0px, 0px, 0px)';
          } else {
            // Ultra-subtle serene architectural float anchored to rail carriage
            const calmFloatY = Math.sin(tSec * 0.9 + inst.phaseRad) * -1.2 * ramp;
            pendulumEl.style.transform = `translate3d(0px, ${calmFloatY.toFixed(2)}px, 0px)`;
          }
        }
      }

      let nearestSpotId: string | null = null;
      if (focusedLiveCenterX !== null) {
        let bestDist = Infinity;
        for (const spot of activeSpotlightsRef.current) {
          const dist = Math.abs(spot.leftPx - focusedLiveCenterX);
          if (dist < bestDist) {
            bestDist = dist;
            nearestSpotId = spot.id;
          }
        }
        if (bestDist > 260 * s) {
          nearestSpotId = null;
        }
      }
      if (nearestSpotId !== boostedSpotlightIdRef.current) {
        boostedSpotlightIdRef.current = nearestSpotId;
        setBoostedSpotlightId(nearestSpotId);
      }
    },
    [count, stageWidth, reducedMotion, handoverActive],
  );

  // Preserve visual phase & spacing smoothly across live resizes and breakpoint transitions
  useLayoutEffect(() => {
    const prev = prevMetricsRef.current;

    if (prev.isMobile !== wallMetrics.isMobile) {
      kinematicsRef.current.clear();
      mobileTargetOffsetRef.current = null;
      mobileDragVelocityRef.current = 0;
      setHoveredKey(null);
      setSelectedTouchKey(null);
      setFlippedKey(null);
      if (wallMetrics.isMobile) {
        mobileOffsetRef.current = 0;
        setSelectedMobileIndex(0);
      } else {
        railOffsetRef.current = 0;
      }
    } else if (!wallMetrics.isMobile && prev.loopWidth > 0 && prev.loopWidth !== wallMetrics.loopWidth) {
      const scaledOffset = (railOffsetRef.current / prev.loopWidth) * wallMetrics.loopWidth;
      railOffsetRef.current =
        !handoverActive || handoverProgressRef.current >= 0.86
          ? ((scaledOffset % wallMetrics.loopWidth) + wallMetrics.loopWidth) % wallMetrics.loopWidth
          : scaledOffset;
      const scaleRatio = prev.scale > 0 ? wallMetrics.scale / prev.scale : 1;
      kinematicsRef.current.forEach((kin) => {
        kin.lingerX *= scaleRatio;
      });
    } else if (wallMetrics.isMobile && prev.mobileStride > 0 && prev.mobileStride !== wallMetrics.mobileStride) {
      const ratio = wallMetrics.mobileStride / prev.mobileStride;
      mobileOffsetRef.current *= ratio;
      if (mobileTargetOffsetRef.current !== null) {
        mobileTargetOffsetRef.current *= ratio;
      }
    }

    prevMetricsRef.current = {
      isMobile: wallMetrics.isMobile,
      scale: wallMetrics.scale,
      loopWidth: wallMetrics.loopWidth,
      mobileStride: wallMetrics.mobileStride,
    };

    renderExhibitionFrame(0, false);
  }, [renderExhibitionFrame, wallMetrics, renderedInstances, handoverActive]);

  // Notify Hero handover bridge & recalculate ScrollTrigger AFTER DOM layout commits
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      if (handoverBridge?.onGalleryLayoutChange) {
        handoverBridge.onGalleryLayoutChange();
      } else {
        ScrollTrigger.refresh();
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [
    handoverBridge,
    stageWidth,
    viewportWidth,
    viewportHeight,
    wallMetrics.scale,
    wallMetrics.stageHeight,
    wallMetrics.isMobile,
    wallMetrics.copyCount,
  ]);

  useEffect(() => {
    if (count === 0) return;

    renderExhibitionFrame(0, false);
    if (reducedMotion || !sectionVisible || !tabVisible) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      renderExhibitionFrame(dt, true);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [count, reducedMotion, sectionVisible, tabVisible, renderExhibitionFrame]);

  const glideMobileToIndex = useCallback(
    (targetIdx: number) => {
      if (!wallMetricsRef.current.isMobile || count === 0) return;
      const stride = wallMetricsRef.current.mobileStride;
      const loopLength = count * stride;
      const normalized = ((targetIdx % count) + count) % count;
      const current = mobileOffsetRef.current;
      const delta = wrapSigned(normalized * stride - current, loopLength);
      mobileTargetOffsetRef.current = current + delta;
      setSelectedMobileIndex(normalized);
    },
    [count],
  );

  // Sync direct Hero -> Hanging Tasting Gallery scroll handover (100% preserved)
  useLayoutEffect(() => {
    if (!handoverBridge || reducedMotion) return;

    const setHandoverProgress = (rawP: number) => {
      const p = clamp01(rawP);
      handoverProgressRef.current = p;

      const settled = handoverSettledRef.current ? p >= 0.86 : p >= 0.89;
      if (settled !== handoverSettledRef.current) {
        handoverSettledRef.current = settled;
        if (!settled) {
          if (flippedKeyRef.current) setFlippedKey(null);
          if (hoveredKeyRef.current) setHoveredKey(null);
          if (selectedTouchKeyRef.current) setSelectedTouchKey(null);
        }
      }

      if (wallMetricsRef.current.isMobile && p < 0.84 && Math.abs(mobileOffsetRef.current) > 0.5) {
        mobileOffsetRef.current = 0;
        mobileTargetOffsetRef.current = null;
      }

      const wPaper = smootherStep(0.1, 0.56, p);
      if (handoverPaperRef.current) {
        handoverPaperRef.current.style.opacity = (wPaper * 0.055).toFixed(4);
      }
      const wSpotlight = smootherStep(0.18, 0.68, p);
      if (handoverSpotlightRef.current) {
        handoverSpotlightRef.current.style.opacity = wSpotlight.toFixed(3);
      }

      const wFilament = smootherStep(0.18, 0.42, p);
      if (handoverFilamentRef.current) {
        handoverFilamentRef.current.style.opacity = wFilament.toFixed(3);
        handoverFilamentRef.current.style.transform = `translateX(-50%) scaleY(${(0.12 + 0.88 * wFilament).toFixed(4)})`;
      }

      const wTrackDraw = smootherStep(0.22, 0.5, p);
      const wTrackAlpha = smootherStep(0.2, 0.36, p);
      if (handoverTrackBarRef.current) {
        handoverTrackBarRef.current.style.opacity = wTrackAlpha.toFixed(3);
        handoverTrackBarRef.current.style.transform = `scaleX(${wTrackDraw.toFixed(4)})`;
      }

      const wMounts = smootherStep(0.4, 0.56, p);
      if (handoverMountLeftRef.current) handoverMountLeftRef.current.style.opacity = wMounts.toFixed(3);
      if (handoverMountRightRef.current) handoverMountRightRef.current.style.opacity = wMounts.toFixed(3);
      const wTrackSpots = smootherStep(0.36, 0.64, p);
      if (handoverSpotlightsWrapRef.current) {
        handoverSpotlightsWrapRef.current.style.opacity = wTrackSpots.toFixed(3);
      }

      const wHeader = smootherStep(0.62, 0.84, p);
      if (handoverHeaderRef.current) {
        handoverHeaderRef.current.style.opacity = wHeader.toFixed(3);
        handoverHeaderRef.current.style.transform = `translate3d(0px, ${(18 * (1 - wHeader)).toFixed(2)}px, 0px)`;
      }
      const wHeadingMask = smootherStep(0.64, 0.86, p);
      if (handoverHeadingMaskRef.current) {
        handoverHeadingMaskRef.current.style.transform = `translate3d(0px, ${(102 * (1 - wHeadingMask)).toFixed(2)}%, 0px)`;
      }

      const wLedger = smootherStep(0.7, 0.88, p);
      if (handoverLedgerRef.current) {
        handoverLedgerRef.current.style.opacity = wLedger.toFixed(3);
        handoverLedgerRef.current.style.transform = `translate3d(0px, ${(14 * (1 - wLedger)).toFixed(2)}px, 0px)`;
      }

      const isMobileStage = wallMetricsRef.current.isMobile;
      const mappedSet = isMobileStage ? HERO_MOBILE_MAPPED_GALLERY_IDS : HERO_MAPPED_GALLERY_IDS;
      const wSpecimenHero = smootherStep(0.76, 0.86, p);
      const wSpecimenExtra = smootherStep(0.68, 0.88, p);

      for (let i = 0; i < count; i++) {
        const prod = products[i];
        if (!prod) continue;
        const bp = EXHIBITION_BLUEPRINTS[prod.id] ?? FALLBACK_BLUEPRINT;
        const stagger = bp.revealOrder * 0.015;

        const wCable = smootherStep(0.32 + stagger, 0.56 + stagger, p);
        const cableEl = cableRefs.current[i];
        if (cableEl) {
          cableEl.style.opacity = wCable.toFixed(3);
          cableEl.style.transform = `scaleY(${(0.08 + 0.92 * wCable).toFixed(4)})`;
        }

        const wFrame = smootherStep(0.46 + stagger, 0.74 + stagger, p);
        const frameEl = frameShellRefs.current[i];
        if (frameEl) {
          frameEl.style.opacity = wFrame.toFixed(3);
          frameEl.style.transform = `translate3d(0px, ${(-22 * (1 - wFrame)).toFixed(2)}px, 0px) scale(${(0.95 + 0.05 * wFrame).toFixed(4)})`;
        }

        const specimenEl = specimenContentRefs.current[i];
        if (specimenEl) {
          const isHeroMapped = mappedSet.has(prod.id);
          specimenEl.style.opacity = (isHeroMapped ? wSpecimenHero : wSpecimenExtra).toFixed(3);
        }
      }

      if (stageRef.current) {
        stageRef.current.style.pointerEvents = p >= 0.88 ? 'auto' : 'none';
      }
      if (sectionRef.current) {
        sectionRef.current.style.pointerEvents = p >= 0.88 ? 'auto' : 'none';
      }

      renderExhibitionFrame(0, false);
    };

    const measureTargets = (containerEl: HTMLElement): Map<string, HangingSlotTarget> => {
      const targets = new Map<string, HangingSlotTarget>();
      const stageEl = stageRef.current;
      if (!stageEl || count === 0) return targets;

      const containerRect = containerEl.getBoundingClientRect();
      const stageRect = stageEl.getBoundingClientRect();
      const metrics = wallMetricsRef.current;
      const stageOriginX = stageRect.left - containerRect.left;
      const stageOriginY = stageRect.top - containerRect.top;
      const currentStageW = stageEl.clientWidth || stageWidth;

      for (let i = 0; i < count; i++) {
        const prod = products[i];
        const wellEl = imageWellRefs.current[i];
        const specimenEl = specimenContentRefs.current[i];
        if (!prod || !wellEl) continue;

        const bp = EXHIBITION_BLUEPRINTS[prod.id] ?? FALLBACK_BLUEPRINT;
        const innerW = specimenEl?.offsetWidth || Math.max(1, wellEl.offsetWidth - 12);
        const innerH = specimenEl?.offsetHeight || Math.max(1, wellEl.offsetHeight - 12);
        const wellTopInsideFrame = wellEl.offsetTop + (specimenEl ? specimenEl.offsetTop : 4);

        if (metrics.isMobile) {
          const stride = metrics.mobileStride;
          const loopLength = count * stride;
          const halfWidth = currentStageW * 0.5;
          const dx0 = wrapSigned(i * stride, loopLength);
          const absDx = Math.abs(dx0);
          const norm = Math.min(1, absDx / stride);
          const focusWeight = Math.pow(Math.cos(norm * Math.PI * 0.5), 1.35);
          const slotScale = 0.84 + focusWeight * 0.16;
          const fallbackDrop = Math.max(24, Math.round(bp.mobile.cableDrop * metrics.scale));
          const plateTop = platePerspectiveRefs.current[i]?.offsetTop ?? fallbackDrop;

          const centerX = stageOriginX + halfWidth + dx0;
          const centerY =
            stageOriginY +
            RAIL_AXIS_Y +
            (plateTop + wellTopInsideFrame + innerH * 0.5) * slotScale;

          targets.set(prod.id, {
            galleryId: prod.id,
            galleryIndex: i,
            dx0,
            centerX,
            centerY,
            imageWellWidth: innerW * slotScale,
            imageWellHeight: innerH * slotScale,
            slotScale,
            restTiltDeg: 0,
            isVisibleAtRest: absDx <= halfWidth + stride * 0.45,
          });
        } else {
          const s = metrics.scale;
          const cx = metrics.offsetX + bp.cx * s;
          const frameW = Math.round(bp.w * s);
          const fallbackDrop = Math.max(24, Math.round(bp.cableDrop * s));
          const plateTop = platePerspectiveRefs.current[i]?.offsetTop ?? fallbackDrop;
          const centerX = stageOriginX + cx;
          const centerY =
            stageOriginY + RAIL_AXIS_Y + plateTop + wellTopInsideFrame + innerH * 0.5;
          const isVisibleAtRest = cx >= frameW * 0.25 && cx <= currentStageW - frameW * 0.25;

          targets.set(prod.id, {
            galleryId: prod.id,
            galleryIndex: i,
            dx0: cx - currentStageW * 0.5,
            centerX,
            centerY,
            imageWellWidth: innerW,
            imageWellHeight: innerH,
            slotScale: 1,
            restTiltDeg: 0,
            isVisibleAtRest,
          });
        }
      }

      return targets;
    };

    const unregister = handoverBridge.registerGalleryCallbacks({
      setHandoverProgress,
      measureTargets,
    });
    setHandoverProgress(handoverProgressRef.current);

    return () => {
      unregister();
    };
  }, [handoverBridge, reducedMotion, count, products, wallMetrics, renderExhibitionFrame]);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setNearViewport(true);
      setSectionVisible(true);
      return;
    }

    const preloadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setNearViewport(true);
          preloadObserver.disconnect();
        }
      },
      { rootMargin: '420px 0px' },
    );
    preloadObserver.observe(node);

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        setSectionVisible(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin: '140px 0px' },
    );
    visibilityObserver.observe(node);

    return () => {
      preloadObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!flippedKey && !selectedTouchKey) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFlippedKey(null);
        setSelectedTouchKey(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flippedKey, selectedTouchKey]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!wallMetricsRef.current.isMobile) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    if ((event.target as HTMLElement | null)?.closest('a, button')) return;

    mobileDragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTs: performance.now(),
      lockedHorizontal: false,
      movedEnoughToCancelClick: false,
    };
    mobileTargetOffsetRef.current = null;
    mobileDragVelocityRef.current = 0;
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = mobileDragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;

    const totalDx = event.clientX - drag.startX;
    const totalDy = event.clientY - drag.startY;

    if (!drag.lockedHorizontal) {
      if (Math.abs(totalDy) > 10 && Math.abs(totalDy) > Math.abs(totalDx)) {
        drag.active = false;
        return;
      }
      if (Math.abs(totalDx) > 8) {
        drag.lockedHorizontal = true;
        drag.movedEnoughToCancelClick = true;
        setSelectedTouchKey(null);
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Ignore capture errors
        }
      } else {
        return;
      }
    }

    const now = performance.now();
    const dtMs = Math.max(8, now - drag.lastTs);
    const dx = event.clientX - drag.lastX;
    mobileOffsetRef.current -= dx;
    mobileDragVelocityRef.current = (-dx / dtMs) * 1000;
    drag.lastX = event.clientX;
    drag.lastTs = now;
    renderExhibitionFrame(0, false);
  };

  const handlePointerUpOrCancel = (event: PointerEvent<HTMLDivElement>) => {
    const drag = mobileDragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;

    drag.active = false;
    drag.lockedHorizontal = false;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore capture errors
    }

    mobileDragVelocityRef.current = Math.max(
      -260,
      Math.min(260, mobileDragVelocityRef.current * 0.45),
    );

    window.setTimeout(() => {
      mobileDragRef.current.movedEnoughToCancelClick = false;
    }, 60);
  };

  const handleStageBackdropClick = () => {
    if (selectedTouchKey) setSelectedTouchKey(null);
    if (flippedKey) setFlippedKey(null);
  };

  const handleSelectFrame = useCallback(
    (
      instanceKey: string,
      _productId: string,
      index: number,
      pointerType = 'mouse',
    ) => {
      if (mobileDragRef.current.movedEnoughToCancelClick) return;

      const isTouchInteraction = pointerType === 'touch' || wallMetricsRef.current.isMobile;
      if (isTouchInteraction) {
        if (wallMetricsRef.current.isMobile) {
          setSelectedMobileIndex(index);
        }
        if (flippedKeyRef.current === instanceKey) {
          setFlippedKey(null);
          return;
        }
        if (selectedTouchKeyRef.current !== instanceKey) {
          setFlippedKey(null);
          setSelectedTouchKey(instanceKey);
          if (wallMetricsRef.current.isMobile) {
            glideMobileToIndex(index);
          }
          return;
        }
        setFlippedKey(instanceKey);
        return;
      }

      setSelectedTouchKey(null);
      setFlippedKey((prev) => (prev === instanceKey ? null : instanceKey));
    },
    [glideMobileToIndex],
  );

  const handleStep = useCallback(
    (delta: -1 | 1) => {
      if (count === 0) return;
      if (wallMetricsRef.current.isMobile) {
        setFlippedKey(null);
        setSelectedTouchKey(null);
        glideMobileToIndex(selectedMobileIndex + delta);
      } else {
        const currentProductId = parseProductIdFromInstanceKey(
          flippedKey ?? hoveredKey ?? selectedTouchKey,
        );
        const currentIdx = Math.max(
          0,
          products.findIndex((p) => p.id === currentProductId),
        );
        const nextIdx = (currentIdx + delta + count) % count;
        const nextProd = products[nextIdx];
        if (nextProd) {
          const nextKey = makeInstanceKey(0, nextProd.id);
          setHoveredKey(nextKey);
          if (flippedKey) setFlippedKey(nextKey);
        }
      }
    },
    [count, flippedKey, hoveredKey, selectedTouchKey, products, glideMobileToIndex, selectedMobileIndex],
  );

  const handleDiscover = useCallback(
    (path: string) => {
      onNavigate(path);
    },
    [onNavigate],
  );

  if (count === 0) return null;

  const focusedInstanceKey = flippedKey ?? hoveredKey ?? selectedTouchKey;
  const focusedProductId = isMobile
    ? (parseProductIdFromInstanceKey(focusedInstanceKey) ??
      products[selectedMobileIndex]?.id ??
      products[0].id)
    : parseProductIdFromInstanceKey(focusedInstanceKey);

  const activeIndex = isMobile
    ? Math.max(
        0,
        focusedProductId
          ? products.findIndex((p) => p.id === focusedProductId)
          : selectedMobileIndex,
      )
    : Math.max(
        0,
        focusedProductId ? products.findIndex((p) => p.id === focusedProductId) : 0,
      );

  const activeProduct = products[activeIndex] ?? products[0];
  const activeProductPath = `/our-products/${activeProduct.brandSlug}/${activeProduct.slug}/`;
  const showFocusedPlaque = isMobile || Boolean(focusedProductId);

  const ledgerInner = (
    <>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 min-w-0">
        {showFocusedPlaque && (
          <>
            <span className="type-kicker-sm text-[#651F2D] shrink-0">
              {activeProduct.brandName}
            </span>
            <span aria-hidden="true" className="w-[1px] h-3.5 bg-[#B49A70]/42 shrink-0" />
            <span className="type-card-title text-[#28231F] truncate">
              {activeProduct.name}
            </span>
            {isCleanMetadata(activeProduct.country) && (
              <>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-block w-[1px] h-3.5 bg-[#B49A70]/42 shrink-0"
                />
                <span className="hidden sm:inline type-kicker-sm text-[#574C45] shrink-0">
                  {activeProduct.country}
                </span>
              </>
            )}
          </>
        )}
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
        {isMobile && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous product"
              className="ri-glass-control w-8 h-8 rounded-full inline-flex items-center justify-center text-[#28231F]"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next product"
              className="ri-glass-control w-8 h-8 rounded-full inline-flex items-center justify-center text-[#28231F]"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.6} />
            </button>
          </div>
        )}
        {showFocusedPlaque && (
          <a
            href={activeProductPath}
            onClick={(e) => {
              e.preventDefault();
              handleDiscover(activeProductPath);
            }}
            className="inline-flex items-center gap-1.5 type-kicker-sm text-[#651F2D] hover:text-[#28231F] border-b border-[#651F2D]/45 pb-0.5 transition-colors whitespace-nowrap"
          >
            <span>View Product</span>
            <ArrowRight className="w-3 h-3" strokeWidth={1.6} />
          </a>
        )}
      </div>
    </>
  );

  return (
    <section
      ref={sectionRef}
      id="vintage-hanging-gallery"
      aria-label="The Hanging Tasting Gallery"
      className={`relative overflow-x-clip ${
        handoverActive
          ? 'min-h-[100svh] flex flex-col justify-center pt-[96px] sm:pt-[112px] lg:pt-[116px] pb-6 sm:pb-7 lg:pb-8 bg-transparent'
          : 'pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-20 lg:pb-24 bg-[linear-gradient(180deg,#ECE3D3_0%,#E9DFCE_52%,#E5DAC7_100%)]'
      } text-[#28231F] ${className}`}
    >
      {/* Vertical antique champagne-brass architectural axis pin */}
      {handoverActive ? (
        <div
          ref={handoverFilamentRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 z-20 flex flex-col items-center origin-top will-change-transform"
        >
          <span className="w-[1.5px] h-8 bg-gradient-to-b from-[#B49A70]/85 via-[#9A8058]/65 to-[#B49A70]/25" />
          <span className="w-1.5 h-1.5 -mt-0.5 rounded-full bg-[radial-gradient(circle_at_35%_35%,#E8DAC0_0%,#B49A70_58%,#5A482D_100%)] border border-[#544329]/45" />
        </div>
      ) : (
        <div
          ref={filamentWrapRef}
          aria-hidden="true"
          style={{ transform: 'translateX(-50%)' }}
          className="pointer-events-none absolute top-0 left-1/2 z-20 flex flex-col items-center will-change-transform"
        >
          <span className="w-[1.5px] h-10 bg-gradient-to-b from-[#B49A70]/85 via-[#9A8058]/65 to-[#B49A70]/25" />
          <span className="w-1.5 h-1.5 -mt-0.5 rounded-full bg-[radial-gradient(circle_at_35%_35%,#E8DAC0_0%,#B49A70_58%,#5A482D_100%)] border border-[#544329]/45" />
        </div>
      )}

      {/* Subtle natural limestone texture grain */}
      <div
        ref={handoverActive ? handoverPaperRef : undefined}
        aria-hidden="true"
        className={`ri-vintage-paper-grain pointer-events-none absolute inset-0 z-[1] mix-blend-multiply ${
          handoverActive ? '' : 'opacity-[0.045]'
        }`}
      />

      {/* Honed Ivory Roman Travertine Gallery Wall & Architectural Lighting */}
      <div
        ref={handoverActive ? handoverSpotlightRef : undefined}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden will-change-opacity"
      >
        <img
          src={exhibitionTravertineWallImg}
          alt=""
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03] select-none"
        />

        {/* Soft architectural ivory travertine color glaze harmonizing boundary transitions */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(238,230,216,0.56) 0%, rgba(238,230,216,0.18) 20%, rgba(236,228,212,0.14) 76%, rgba(229,218,200,0.68) 100%)',
          }}
        />

        {/* Subtle recessed architectural wainscoting datum shelf along lower gallery wall */}
        <div
          className="absolute inset-x-0 bottom-0 h-[21%] border-t border-[#B49A70]/35"
          style={{
            background:
              'linear-gradient(180deg, rgba(226,214,194,0.34) 0%, rgba(229,219,201,0.52) 100%)',
            boxShadow: 'inset 0 10px 26px -14px rgba(42,30,19,0.14)',
          }}
        />

        {/* Gentle architectural room chiaroscuro */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 84% 78% at 50% 48%, rgba(236,228,214,0) 48%, rgba(62,45,28,0.08) 82%, rgba(38,26,16,0.18) 100%)',
          }}
        />

        {/* Warm architectural daylight graze from upper-left gallery clerestory */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(124deg, rgba(255,250,236,0.24) 0%, rgba(246,232,202,0.10) 30%, rgba(234,225,209,0) 66%)',
          }}
        />

        {/* Soft recessed ceiling soffit wash */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 76% 34% at 50% 4%, rgba(255,251,238,0.4) 0%, rgba(244,228,196,0.15) 48%, rgba(234,225,209,0) 84%)',
          }}
        />
      </div>

      {/* Main Gallery Heading (Clean & Uncluttered) */}
      <div
        ref={headerExitWrapRef}
        className="relative z-20 ri-container mb-4 sm:mb-5 lg:mb-6 will-change-transform"
      >
        <div
          ref={handoverActive ? handoverHeaderRef : undefined}
          className="relative pb-3 sm:pb-4 border-b border-[#A88D60]/38 shadow-[0_1px_0_rgba(255,252,244,0.45)] will-change-transform"
        >
          <div className="max-w-2xl">
            <h2 className="type-section-title text-[#26201C]">
              <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
                {handoverActive ? (
                  <span
                    ref={handoverHeadingMaskRef}
                    className="block will-change-transform"
                  >
                    The Hanging{' '}
                    <span className="italic text-[#651F2D]">Tasting</span> Gallery
                  </span>
                ) : (
                  <span className="block">
                    The Hanging{' '}
                    <span className="italic text-[#651F2D]">Tasting</span> Gallery
                  </span>
                )}
              </span>
            </h2>
          </div>
        </div>
      </div>

      {/* Architectural Brass Track, Spotlights & Suspended Low-Iron Glass Vitrines */}
      <div
        ref={stageEntranceWrapRef}
        className="relative z-10 w-full max-w-[1380px] mx-auto px-2 sm:px-6 lg:px-8 will-change-transform"
      >
        <div
          ref={stageRef}
          onClick={handleStageBackdropClick}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          className={`relative w-full overflow-x-clip ${
            isMobile ? 'cursor-grab active:cursor-grabbing' : ''
          } select-none`}
          style={{
            height: `${wallMetrics.stageHeight}px`,
            touchAction: isMobile ? 'pan-y' : 'auto',
          }}
        >
          {/* Soft warm-travertine side masks below the rail for smooth entrances & exits */}
          <div
            ref={edgeWingLeftRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 w-8 sm:w-16 z-30 will-change-opacity"
            style={{
              top: `${RAIL_AXIS_Y + 2}px`,
              opacity: isMobile ? 1 : 0,
              background:
                'linear-gradient(90deg, rgba(228,219,202,0.96) 0%, rgba(228,219,202,0.68) 44%, rgba(228,219,202,0) 100%)',
            }}
          />
          <div
            ref={edgeWingRightRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 w-8 sm:w-16 z-30 will-change-opacity"
            style={{
              top: `${RAIL_AXIS_Y + 2}px`,
              opacity: isMobile ? 1 : 0,
              background:
                'linear-gradient(270deg, rgba(228,219,202,0.96) 0%, rgba(228,219,202,0.68) 44%, rgba(228,219,202,0) 100%)',
            }}
          />

          {/* Overhead Machined Brushed Champagne-Brass Rail & Track Spotlights */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 z-10 pointer-events-none"
            style={{ top: `${RAIL_AXIS_Y - 5}px` }}
          >
            {handoverActive ? (
              <div className="relative h-[7px]">
                <div
                  ref={handoverTrackBarRef}
                  className="relative h-full origin-center will-change-transform px-2"
                >
                  <div
                    data-brass-rail-bar="true"
                    className="ri-exhibition-brass-track w-full h-[7px] rounded-[2px]"
                  />
                  <div className="ri-exhibition-brass-track-shadow absolute inset-x-2 top-full h-[9px]" />
                  <BrassRailStandoff leftPercent={33} />
                  <BrassRailStandoff leftPercent={67} />
                </div>
                <div
                  ref={handoverMountLeftRef}
                  className="absolute inset-0 pointer-events-none"
                >
                  <BrassTrackBracket side="left" />
                </div>
                <div
                  ref={handoverMountRightRef}
                  className="absolute inset-0 pointer-events-none"
                >
                  <BrassTrackBracket side="right" />
                </div>
              </div>
            ) : (
              <div
                ref={trackWrapRef}
                className="relative h-[7px] px-2 will-change-transform"
              >
                <div
                  data-brass-rail-bar="true"
                  className="ri-exhibition-brass-track w-full h-[7px] rounded-[2px]"
                />
                <div className="ri-exhibition-brass-track-shadow absolute inset-x-2 top-full h-[9px]" />
                <BrassRailStandoff leftPercent={33} />
                <BrassRailStandoff leftPercent={67} />
                <BrassTrackBracket side="left" />
                <BrassTrackBracket side="right" />
              </div>
            )}

            {!isMobile && activeSpotlights.length > 0 && (
              <div
                ref={handoverActive ? handoverSpotlightsWrapRef : undefined}
                className="relative w-full will-change-opacity"
              >
                {activeSpotlights.map((spot) => {
                  const isBoosted = boostedSpotlightId === spot.id;
                  return (
                    <TrackSpotlightFixture
                      key={spot.id}
                      leftPx={spot.leftPx}
                      aimDeg={spot.aimDeg}
                      intensity={spot.intensity}
                      isBoosted={isBoosted}
                      washHeightPx={wallMetrics.stageHeight - RAIL_AXIS_Y}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Spacious Glass Vitrine Product Displays */}
          {renderedInstances.map((inst) => {
            const { copyIndex, index, product, instanceKey, bp } = inst;
            const resolvedSrc = product.image ?? '';
            const isPrimaryCopy = copyIndex === 0;
            const isFlipped = flippedKey === instanceKey;
            const isFocused = isMobile
              ? selectedTouchKey === instanceKey ||
                isFlipped ||
                (!selectedTouchKey && !flippedKey && index === selectedMobileIndex)
              : hoveredKey === instanceKey ||
                selectedTouchKey === instanceKey ||
                isFlipped;
            const isDimmed =
              !isMobile &&
              Boolean(focusedInstanceKey) &&
              focusedInstanceKey !== instanceKey;

            const frameW = isMobile
              ? Math.round(bp.mobile.w * wallMetrics.scale)
              : Math.round(bp.w * wallMetrics.scale);
            const frameH = isMobile
              ? Math.round(bp.mobile.h * wallMetrics.scale)
              : Math.round(bp.h * wallMetrics.scale);
            const cableLen = isMobile
              ? Math.max(24, Math.round(bp.mobile.cableDrop * wallMetrics.scale))
              : Math.max(24, Math.round(bp.cableDrop * wallMetrics.scale));

            const baseZ = bp.depth === 'hero' ? 24 : 18;
            const slotZ = isFlipped ? 56 : isFocused ? 46 : baseZ;

            return (
              <div
                key={instanceKey}
                ref={(el) => {
                  if (el) {
                    slotTrackRefs.current.set(instanceKey, el);
                  } else {
                    slotTrackRefs.current.delete(instanceKey);
                  }
                }}
                data-gallery-slot={instanceKey}
                className="absolute will-change-transform"
                style={{
                  left: 0,
                  top: `${RAIL_AXIS_Y}px`,
                  transformOrigin: '50% 0%',
                  zIndex: slotZ,
                }}
              >
                <ExhibitionSpecimenFrame
                  instanceKey={instanceKey}
                  product={product}
                  displayImageSrc={resolvedSrc}
                  index={index}
                  isDuplicateCopy={!isPrimaryCopy}
                  frameWidth={frameW}
                  frameHeight={frameH}
                  cableLengthPx={cableLen}
                  tier={bp.tier}
                  depth={bp.depth}
                  isFlipped={isFlipped}
                  isFocused={isFocused}
                  isDimmed={isDimmed}
                  shouldLoadImage={nearViewport}
                  reducedMotion={reducedMotion}
                  handoverActive={handoverActive}
                  onPendulumRef={(node) => {
                    if (node) {
                      pendulumRefs.current.set(instanceKey, node);
                    } else {
                      pendulumRefs.current.delete(instanceKey);
                    }
                  }}
                  onCableRef={
                    isPrimaryCopy
                      ? (node) => {
                          cableRefs.current[index] = node;
                        }
                      : undefined
                  }
                  onPlatePerspectiveRef={
                    isPrimaryCopy
                      ? (node) => {
                          platePerspectiveRefs.current[index] = node;
                        }
                      : undefined
                  }
                  onFrameShellRef={
                    isPrimaryCopy
                      ? (node) => {
                          frameShellRefs.current[index] = node;
                        }
                      : undefined
                  }
                  onImageWellRef={
                    isPrimaryCopy
                      ? (node) => {
                          imageWellRefs.current[index] = node;
                        }
                      : undefined
                  }
                  onSpecimenContentRef={
                    isPrimaryCopy
                      ? (node) => {
                          specimenContentRefs.current[index] = node;
                        }
                      : undefined
                  }
                  onHoverChange={setHoveredKey}
                  onSelectFrame={handleSelectFrame}
                  onDiscover={handleDiscover}
                  onStep={handleStep}
                />
              </div>
            );
          })}
        </div>

        {/* Mobile selector dot strip */}
        {isMobile && (
          <div
            role="tablist"
            aria-label="Select featured product"
            className="flex items-center justify-center gap-2 mt-2 px-4"
          >
            {products.map((prod, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={prod.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Focus ${prod.brandName} ${prod.name}`}
                  onClick={() => {
                    setFlippedKey(null);
                    setSelectedTouchKey(makeInstanceKey(0, prod.id));
                    glideMobileToIndex(idx);
                  }}
                  className="min-h-[32px] min-w-[24px] flex items-center justify-center cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className={`block rounded-full transition-[width,background-color] duration-200 ${
                      active
                        ? 'w-4 h-1.5 bg-[#651F2D]'
                        : 'w-1.5 h-1.5 bg-[#7A633E]/45 hover:bg-[#28231F]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected / Active Product Plaque Strip */}
      <div
        ref={ledgerExitWrapRef}
        className="relative z-20 ri-container mt-3 sm:mt-4 will-change-transform"
      >
        <div
          ref={handoverActive ? handoverLedgerRef : undefined}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-h-[40px] pt-3 sm:pt-4 border-t border-[#A88D60]/38 shadow-[inset_0_1px_0_rgba(255,252,244,0.45)] will-change-transform"
        >
          {ledgerInner}
        </div>
      </div>
    </section>
  );
}
