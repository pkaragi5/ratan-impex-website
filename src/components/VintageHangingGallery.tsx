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
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ArrowRight, RotateCcw, RotateCw } from 'lucide-react';
import {
  HANGING_GALLERY_PRODUCTS,
  type HangingGalleryProduct,
} from '../data/hangingGalleryProducts';
import { liquidGlassPointerProps } from '../utils/liquidGlassPointer';
import exhibitionTravertineWallImg from '../assets/images/exhibition_travertine_wall_1798657101820.jpg';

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
  'roshen__konafetto-hazelnut',
  'julies__le-mond-cheddar-cheese-puff-sandwich',
  'chiko__cream-fudge',
  'koko-kraft__choco-dunes-pistachio-kunafa-milk-chocolate',
  'coco-royal__red-grape-basil-seed-drink',
  'captain-dolphin__konjac-jelly-cup-mango',
  'roshen__special-dark-chocolate-brut-56',
  'nabil__nutgestive-almond-and-cashew-biscuits',
  'bika__mix-n-shake-cheesy-cheese-balls',
] as const;

const HERO_MAPPED_GALLERY_IDS = new Set<string>([
  'roshen__konafetto-hazelnut',
  'julies__le-mond-cheddar-cheese-puff-sandwich',
  'chiko__cream-fudge',
  'coco-royal__red-grape-basil-seed-drink',
  'captain-dolphin__konjac-jelly-cup-mango',
  'koko-kraft__choco-dunes-pistachio-kunafa-milk-chocolate',
  'nabil__nutgestive-almond-and-cashew-biscuits',
  'roshen__special-dark-chocolate-brut-56',
  'bika__mix-n-shake-cheesy-cheese-balls',
]);

/** On <640px mobile, Hero only displays 6 cards (omitting Bika, Captain Dolphin, Koko Kraft) */
const HERO_MOBILE_MAPPED_GALLERY_IDS = new Set<string>([
  'roshen__konafetto-hazelnut',
  'julies__le-mond-cheddar-cheese-puff-sandwich',
  'chiko__cream-fudge',
  'coco-royal__red-grape-basil-seed-drink',
  'nabil__nutgestive-almond-and-cashew-biscuits',
  'roshen__special-dark-chocolate-brut-56',
]);

type ExhibitionTier = 'hero' | 'featured' | 'supporting';
type DepthLayer = 'hero' | 'mid' | 'recessed';

interface ExhibitionSlotBlueprint {
  /** Canonical horizontal center on a 1320px architectural wall */
  cx: number;
  /** Canonical vertical cable length from rail axis (y=24) to frame top on a 515px wall */
  cableDrop: number;
  /** Canonical sculpted ivory frame width */
  w: number;
  /** Canonical sculpted ivory frame height */
  h: number;
  tier: ExhibitionTier;
  depth: DepthLayer;
  /** Curated scroll-reveal entrance stagger (0 = first to unfold) */
  revealOrder: number;
  /** Restrained multi-plane vertical parallax distance (px) as section exits */
  parallaxY: number;
  /** Mobile asymmetrical rail frame dimensions & cable drop */
  mobile: {
    w: number;
    h: number;
    cableDrop: number;
  };
}

/**
 * Professionally art-directed asymmetrical museum exhibition coordinates
 * mapped to the exact 9 authentic Ratan Impex portfolio products.
 *
 * Canonical desktop wall: 1320 x 515 (overhead brushed-brass rail at y = 24).
 * Continuous loop period: 1372px (preserves generous curated negative space
 * seamlessly across the loop boundary with zero overlap or blank gaps).
 */
const EXHIBITION_BLUEPRINTS: Record<string, ExhibitionSlotBlueprint> = {
  'roshen__konafetto-hazelnut': {
    cx: 454,
    cableDrop: 70,
    w: 222,
    h: 306,
    tier: 'hero',
    depth: 'hero',
    revealOrder: 0,
    parallaxY: -54,
    mobile: { w: 196, h: 258, cableDrop: 24 },
  },
  'chiko__cream-fudge': {
    cx: 946,
    cableDrop: 114,
    w: 210,
    h: 274,
    tier: 'hero',
    depth: 'hero',
    revealOrder: 1,
    parallaxY: -48,
    mobile: { w: 184, h: 236, cableDrop: 46 },
  },
  'nabil__nutgestive-almond-and-cashew-biscuits': {
    cx: 234,
    cableDrop: 292,
    w: 196,
    h: 148,
    tier: 'featured',
    depth: 'mid',
    revealOrder: 2,
    parallaxY: -36,
    mobile: { w: 186, h: 162, cableDrop: 88 },
  },
  'koko-kraft__choco-dunes-pistachio-kunafa-milk-chocolate': {
    cx: 736,
    cableDrop: 312,
    w: 192,
    h: 138,
    tier: 'featured',
    depth: 'mid',
    revealOrder: 3,
    parallaxY: -34,
    mobile: { w: 180, h: 154, cableDrop: 76 },
  },
  'roshen__special-dark-chocolate-brut-56': {
    cx: 1183,
    cableDrop: 262,
    w: 146,
    h: 204,
    tier: 'featured',
    depth: 'mid',
    revealOrder: 4,
    parallaxY: -38,
    mobile: { w: 156, h: 218, cableDrop: 40 },
  },
  'julies__le-mond-cheddar-cheese-puff-sandwich': {
    cx: 116,
    cableDrop: 46,
    w: 172,
    h: 144,
    tier: 'supporting',
    depth: 'recessed',
    revealOrder: 5,
    parallaxY: -22,
    mobile: { w: 176, h: 156, cableDrop: 32 },
  },
  'captain-dolphin__konjac-jelly-cup-mango': {
    cx: 650,
    cableDrop: 36,
    w: 146,
    h: 158,
    tier: 'supporting',
    depth: 'recessed',
    revealOrder: 6,
    parallaxY: -20,
    mobile: { w: 162, h: 176, cableDrop: 28 },
  },
  'bika__mix-n-shake-cheesy-cheese-balls': {
    cx: 1119,
    cableDrop: 34,
    w: 110,
    h: 198,
    tier: 'supporting',
    depth: 'recessed',
    revealOrder: 7,
    parallaxY: -24,
    mobile: { w: 144, h: 216, cableDrop: 62 },
  },
  'coco-royal__red-grape-basil-seed-drink': {
    cx: 1252,
    cableDrop: 48,
    w: 120,
    h: 184,
    tier: 'supporting',
    depth: 'recessed',
    revealOrder: 8,
    parallaxY: -24,
    mobile: { w: 154, h: 212, cableDrop: 52 },
  },
};

const FALLBACK_BLUEPRINT: ExhibitionSlotBlueprint = {
  cx: 660,
  cableDrop: 80,
  w: 180,
  h: 220,
  tier: 'supporting',
  depth: 'mid',
  revealOrder: 4,
  parallaxY: -30,
  mobile: { w: 172, h: 212, cableDrop: 44 },
};

const CANONICAL_WALL_W = 1320;
const CANONICAL_LOOP_W = 1372;
const CANONICAL_WALL_H = 515;
const RAIL_AXIS_Y = 24;

/** Contemplative museum cruising speeds (px/sec right-to-left along the brass rail) */
const DESKTOP_RAIL_SPEED_PX = 24;
const MOBILE_RAIL_SPEED_PX = 20;

/** Overhead track-mounted directional gallery spotlights (canonical X coordinates) */
const TRACK_SPOTLIGHTS = [
  { id: 'spot-left', cx: 175, aimDeg: 6, intensity: 0.72 },
  { id: 'spot-hero-1', cx: 454, aimDeg: 2, intensity: 1.0 },
  { id: 'spot-center', cx: 792, aimDeg: -10, intensity: 0.76 },
  { id: 'spot-hero-2', cx: 946, aimDeg: -2, intensity: 0.96 },
  { id: 'spot-right', cx: 1183, aimDeg: 0, intensity: 0.74 },
] as const;

interface FrameKinematicsState {
  /** Individual horizontal counter-drift (px) that gently slows this frame on hover/selection */
  lingerX: number;
  /** Individual pendulum sway amplitude multiplier (1.0 resting -> 0.10 steadied on focus) */
  swayDamp: number;
  /** Latest computed live center X inside the stage (used for overhead spotlight tracking) */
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

function formatExhibitionIndex(index: number): string {
  return String(index + 1).padStart(2, '0');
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
 * Machined brushed champagne-brass architectural wall escutcheon anchoring each end of the rail.
 */
function BrassTrackBracket({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute top-1/2 -translate-y-1/2 z-40 pointer-events-none flex items-center ${
        side === 'left' ? 'left-0' : 'right-0 flex-row-reverse'
      }`}
    >
      {/* Wall rosette backplate casting a realistic contact shadow on the travertine */}
      <span className="relative w-3 h-9 rounded-[1px] bg-gradient-to-b from-[#EDE0C6] via-[#BFA476] to-[#655033] border border-[#524026]/55 shadow-[0_5px_12px_rgba(32,22,14,0.34),1px_0_0_rgba(255,250,238,0.45)_inset]">
        <span className="absolute top-1.5 left-1/2 -translate-x-1/2 w-[3px] h-[3px] rounded-full bg-[#4F3D24]/75" />
        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-[3px] h-[3px] rounded-full bg-[#4F3D24]/75" />
      </span>
      {/* Machined horizontal champagne-brass sleeve */}
      <span className="w-4 h-[8px] bg-gradient-to-b from-[#F3E8D0] via-[#C3A779] to-[#685234] border-y border-[#524026]/40 shadow-[0_4px_7px_rgba(32,22,14,0.24)]" />
      {/* Precision end-stop collar & tension pin */}
      <span className="w-2.5 h-3 -mx-0.5 rounded-[1px] bg-gradient-to-b from-[#F6EDD9] via-[#BDA173] to-[#5B472B] border border-[#4D3B22]/65 shadow-[0_2px_4px_rgba(32,22,14,0.28)]" />
    </div>
  );
}

/**
 * Discreet intermediate brushed champagne-brass wall standoff collar supporting the rail span.
 */
function BrassRailStandoff({ leftPercent }: { leftPercent: number }) {
  return (
    <div
      aria-hidden="true"
      className="hidden sm:flex flex-col items-center absolute -top-[9px] -translate-x-1/2 z-20 pointer-events-none"
      style={{ left: `${leftPercent}%` }}
    >
      {/* Recessed travertine anchor collar */}
      <span className="w-3.5 h-[3px] rounded-t-[1px] bg-gradient-to-r from-[#6D5636] via-[#E9D9B8] to-[#644E30] shadow-[0_2px_4px_rgba(30,21,14,0.22)]" />
      {/* Vertical machined brass standoff stem */}
      <span className="w-[3px] h-[8px] bg-gradient-to-r from-[#685234] via-[#F2E6CC] to-[#5D482C]" />
      {/* Rail clasp saddle */}
      <span className="w-4 h-[9px] -mt-[1px] rounded-[1px] bg-gradient-to-b from-[#F1E4C9] via-[#BC9F70] to-[#5E4A2D] border border-[#4F3D24]/50 shadow-[0_3px_6px_rgba(30,21,14,0.26)]" />
    </div>
  );
}

/**
 * Minimalist architectural champagne-brass track spotlight fixture mounted to the overhead rail.
 * Casts a restrained, realistic 2900K museum gallery beam with natural falloff and zero artificial bloom.
 */
function TrackSpotlightFixture({
  leftPx,
  aimDeg,
  intensity,
  isBoosted,
}: {
  leftPx: number;
  aimDeg: number;
  intensity: number;
  isBoosted: boolean;
}) {
  const effectiveIntensity = Math.min(0.95, intensity * 0.72 + (isBoosted ? 0.24 : 0));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-[1px] z-10 -translate-x-1/2"
      style={{ left: `${leftPx}px` }}
    >
      {/* Track clamp collar & slender cylindrical brushed champagne-brass lamp barrel */}
      <div className="relative z-20 flex flex-col items-center">
        <span className="w-3.5 h-[5px] rounded-[1px] bg-gradient-to-r from-[#6A5334] via-[#ECE0C4] to-[#624C2E] shadow-[0_1px_3px_rgba(32,22,14,0.34)]" />
        <span className="w-[2px] h-2 bg-gradient-to-b from-[#D7C199] to-[#6B5434]" />
        <div
          className="relative w-3.5 h-4 rounded-b-[3px] rounded-t-[1.5px] bg-gradient-to-r from-[#5D482C] via-[#E5D3AF] to-[#574328] border border-[#4F3D24]/45 shadow-[0_4px_9px_rgba(28,19,12,0.32)]"
          style={{ transform: `rotate(${aimDeg}deg)` }}
        >
          {/* Recessed dark anti-glare snoot & subtle warm 2900K optical lens */}
          <span
            className="absolute inset-x-[2px] -bottom-[1px] h-[2px] rounded-full transition-opacity duration-350"
            style={{
              background:
                'radial-gradient(ellipse at center, #FFFDF7 0%, #F4E0B5 62%, rgba(226,184,116,0) 100%)',
              boxShadow: isBoosted
                ? '0 2px 7px 0.5px rgba(244, 214, 152, 0.52)'
                : '0 1px 4px 0 rgba(236, 206, 146, 0.32)',
              opacity: isBoosted ? 0.95 : 0.72,
            }}
          />
        </div>
      </div>

      {/* Layer 1: Whisper-soft architectural wall illumination pool on the travertine */}
      <div
        className="pointer-events-none absolute top-[18px] left-1/2 w-[330px] h-[495px] origin-top transition-all duration-450 ease-out"
        style={{
          transform: `translateX(-50%) rotate(${aimDeg * 1.05}deg) scale(${isBoosted ? 1.05 : 1})`,
          opacity: effectiveIntensity,
          background:
            'radial-gradient(ellipse 42% 76% at 50% 10%, rgba(255,251,238,0.32) 0%, rgba(244,226,190,0.13) 38%, rgba(226,204,166,0.04) 68%, rgba(234,225,209,0) 88%)',
        }}
      />

      {/* Layer 2: Restrained sculpted conical gallery beam with feathered optical edge */}
      <div
        className="pointer-events-none absolute top-[16px] left-1/2 w-[265px] h-[475px] origin-top transition-all duration-450 ease-out blur-[22px]"
        style={{
          transform: `translateX(-50%) rotate(${aimDeg * 1.12}deg) scaleX(${isBoosted ? 1.08 : 1})`,
          opacity: Math.min(0.85, effectiveIntensity * (isBoosted ? 0.95 : 0.68)),
        }}
      >
        <div
          className="w-full h-full"
          style={{
            clipPath: 'polygon(45% 0%, 55% 0%, 94% 100%, 6% 100%)',
            background:
              'linear-gradient(180deg, rgba(255,251,236,0.44) 0%, rgba(247,230,194,0.19) 30%, rgba(234,212,172,0.06) 62%, rgba(222,196,154,0) 94%)',
          }}
        />
      </div>
    </div>
  );
}

/**
 * Machined brushed champagne-brass track runner carriage, ultra-fine tensioned suspension cable
 * (with realistic offset travertine wall cast shadow), and minimalist architectural pinch clamp.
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
  const wireLen = Math.max(10, Math.round(cableLengthPx));

  return (
    <div
      aria-hidden="true"
      className="relative z-20 flex flex-col items-center pointer-events-none select-none"
      style={{ height: `${wireLen}px` }}
    >
      {/* Machined champagne-brass track runner carriage & knurled lock collar */}
      <div className="relative z-20 -mt-[6px] flex flex-col items-center shrink-0">
        <span className="w-3.5 h-[8px] rounded-[1px] bg-gradient-to-r from-[#5E492D] via-[#EFE3C8] to-[#564328] border border-[#4D3B22]/55 shadow-[0_2px_5px_rgba(30,21,14,0.28)]" />
        <span className="w-1.5 h-[3px] -mt-[0.5px] rounded-b-[1px] bg-gradient-to-r from-[#6B5434] via-[#E5D4B0] to-[#5F4B2E]" />
      </div>

      {/* Ultra-fine tensioned champagne-brass suspension wire & soft directional travertine wall shadow */}
      <div className="relative flex-1 w-5 flex justify-center">
        {/* Realistic directional wall cast shadow offset down-right from upper-left gallery lighting */}
        <span
          className="absolute inset-y-0 left-1/2 translate-x-[6px] w-[1.5px] blur-[1.6px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(42,30,19,0.17) 0%, rgba(42,30,19,0.11) 70%, rgba(42,30,19,0.04) 100%)',
          }}
        />
        {/* Physical tensioned brass suspension wire */}
        <span
          className="relative z-10 h-full transition-opacity duration-300"
          style={{
            width: isHero ? '1.35px' : '1.1px',
            background: isFocused
              ? 'linear-gradient(90deg, #7A613C 0%, #F7EED8 50%, #705835 100%)'
              : 'linear-gradient(90deg, #725A37 0%, #E6D5B3 50%, #685131 100%)',
            boxShadow: '0 0 1px rgba(58,44,28,0.2)',
          }}
        />
      </div>

      {/* Minimalist machined champagne-brass exhibition pinch-clamp gripping the top ivory bezel */}
      <svg
        width="32"
        height="20"
        viewBox="0 0 32 20"
        fill="none"
        className="relative z-20 -mt-[4px] -mb-[4px] shrink-0 overflow-visible drop-shadow-[0_3px_4px_rgba(34,24,15,0.24)]"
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
        {/* Micro-machined wire collet & tension ferrule */}
        <rect
          x="14.2"
          y="1.2"
          width="3.6"
          height="5.2"
          rx="0.9"
          fill={`url(#${brassGradId})`}
          stroke="#4F3D24"
          strokeWidth="0.45"
        />
        <ellipse cx="16" cy="7.2" rx="3.1" ry="1.2" fill={`url(#${brassGradId})`} />
        {/* Tapered Italian architectural clamp shoulder */}
        <path
          d="M12.2 8.2 L19.8 8.2 L21.6 13.8 L10.4 13.8 Z"
          fill={`url(#${plateGradId})`}
          stroke="#4F3D24"
          strokeWidth="0.55"
        />
        <circle cx="16" cy="11.1" r="1.15" fill="#4E3B22" />
        <circle cx="15.7" cy="10.8" r="0.45" fill="#F4EAD4" />
        {/* Precision brass clamping jaw seated cleanly on the top ivory frame bevel */}
        <rect
          x={isHero ? '6.5' : '8.4'}
          y="13.6"
          width={isHero ? '19' : '15.2'}
          height="4.8"
          rx="0.9"
          fill={`url(#${brassGradId})`}
          stroke="#4F3D24"
          strokeWidth="0.55"
        />
        <line
          x1={isHero ? '8' : '9.8'}
          y1="15.2"
          x2={isHero ? '24' : '22.2'}
          y2="15.2"
          stroke="#FAF3E4"
          strokeOpacity="0.86"
          strokeWidth="0.65"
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
 * Museum-grade warm-ivory sculpted shadowbox display frame with brushed-brass
 * inner fillet trim, authentic packaging showcase, focus spotlight illumination,
 * smooth curatorial product-info reveal, and 3D reverse archival provenance plaque.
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
  depth,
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
  const indexLabel = formatExhibitionIndex(index);
  const isHero = tier === 'hero';
  const isRecessed = depth === 'recessed';
  const isCompactFrame = frameWidth < 142 || frameHeight < 152;

  const handleImageLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    if (!img.naturalWidth || !img.naturalHeight) return;
    const ratio = img.naturalWidth / img.naturalHeight;
    if (ratio < 0.65) setAspectShape('tall');
    else if (ratio > 1.32) setAspectShape('wide');
    else setAspectShape('balanced');
  };

  // Preserves exact proportions & 1:1 handover scaling with CinematicOpeningHero
  const imageConstraintClass =
    aspectShape === 'tall'
      ? 'max-h-[90%] max-w-[78%]'
      : aspectShape === 'wide'
        ? 'max-w-[92%] max-h-[78%]'
        : 'max-h-[86%] max-w-[86%]';

  const shadowWidthClass =
    aspectShape === 'tall'
      ? 'w-[50%]'
      : aspectShape === 'wide'
        ? 'w-[78%]'
        : 'w-[64%]';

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

  const restingDepthScale =
    depth === 'hero' ? 1 : depth === 'mid' ? 0.992 : 0.98;
  const focusScale = isFlipped ? 1.05 : isFocused ? 1.058 : restingDepthScale;
  const focusLiftY = isFlipped ? -7 : isFocused ? -9 : 0;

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
      {/* Brushed-brass ceiling track ferrule, taut suspension cable & frame clamp */}
      <div
        ref={onCableRef}
        className="origin-top will-change-transform transition-opacity duration-300"
        style={{ opacity: isDimmed ? 0.72 : 1 }}
      >
        <BrassCableSuspension
          cableLengthPx={cableLengthPx}
          isHero={isHero}
          isFocused={isFocused || isFlipped}
        />
      </div>

      {/* Untransformed measurement perspective host (guarantees exact 0px handover alignment) */}
      <div
        ref={onPlatePerspectiveRef}
        className="relative ri-hanging-perspective"
        style={{ width: `${frameWidth}px`, height: `${frameHeight}px` }}
      >
        {/* Scroll-handover descent shell (smoothly descends into rest position on scroll) */}
        <div
          ref={onFrameShellRef}
          className="relative w-full h-full will-change-transform"
        >
          {/* Whisper-soft museum gallery wall bounce light behind focused & hero specimens (zero bloom) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -inset-8 -top-10 rounded-full transition-opacity duration-450 ease-out ${
              isFocused || isFlipped
                ? 'opacity-50'
                : isHero
                  ? 'opacity-24'
                  : 'opacity-0'
            }`}
            style={{
              background:
                'radial-gradient(ellipse 68% 64% at 50% 42%, rgba(255,252,244,0.44) 0%, rgba(246,235,212,0.16) 46%, rgba(234,225,209,0) 76%)',
            }}
          />

          {/* Realistic multi-depth directional cast shadow onto the travertine exhibition wall */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-1.5 top-3 -bottom-2.5 rounded-[3px] transition-all duration-380 ease-out ${
              isFocused || isFlipped
                ? 'translate-x-3.5 translate-y-3.5 bg-[#22160D]/[0.29] blur-[22px] opacity-100'
                : isHero
                  ? 'translate-x-2 translate-y-2 bg-[#281B11]/[0.20] blur-[15px] opacity-92'
                  : isRecessed
                    ? 'translate-x-0.5 translate-y-1 bg-[#302216]/[0.12] blur-[8px] opacity-75'
                    : 'translate-x-1.5 translate-y-1.5 bg-[#2D1F15]/[0.16] blur-[12px] opacity-84'
            }`}
          />

          <motion.div
            role="button"
            tabIndex={isDuplicateCopy ? -1 : 0}
            aria-pressed={isFlipped}
            aria-hidden={isDuplicateCopy ? undefined : false}
            aria-label={
              isFlipped
                ? `${product.brandName} ${product.name} — press to flip back to front`
                : `${product.brandName} ${product.name} (${product.country}) — press to inspect provenance`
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
              opacity: isDimmed ? 0.72 : 1,
            }}
            transition={
              reducedMotion
                ? { duration: 0.2 }
                : {
                    rotateY: {
                      duration: 0.74,
                      ease: [0.22, 1, 0.36, 1],
                    },
                    y: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
                    scale: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
                    opacity: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                  }
            }
            className="ri-hanging-card-3d w-full h-full cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B49A70] rounded-[3px]"
          >
            {/* ================= FRONT: SCULPTED IVORY MUSEUM SHADOWBOX FRAME ================= */}
            <div
              aria-hidden={isFlipped}
              {...liquidGlassPointerProps}
              className={`ri-hanging-face ri-exhibition-frame-front ${
                isHero ? 'ri-exhibition-frame-hero' : ''
              } ${isRecessed ? 'ri-exhibition-frame-recessed' : ''} ${
                isFocused || isFlipped ? 'ri-exhibition-frame-focused' : ''
              } absolute inset-0 rounded-[2px] overflow-hidden flex flex-col justify-between transition-[filter] duration-350 ${
                isRecessed && !isFocused && !isFlipped ? 'brightness-[0.965]' : 'brightness-100'
              } ${
                isHero ? 'p-3.5' : isCompactFrame ? 'p-2' : 'p-2.5'
              } ${isFlipped ? 'pointer-events-none' : 'pointer-events-auto'}`}
            >
              {/* Crisp contact shadow cast by the champagne-brass clamp jaw onto the top ivory bevel */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-9 h-2 rounded-b-full bg-gradient-to-b from-[#241A12]/28 to-transparent blur-[1.2px]"
              />

              {/* Subtle upper-left grazing museum gallery highlight across the recessed ivory mat */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-0 h-[56%] transition-opacity duration-400 ${
                  isFocused
                    ? 'opacity-90'
                    : isHero
                      ? 'opacity-65'
                      : isRecessed
                        ? 'opacity-30'
                        : 'opacity-46'
                }`}
                style={{
                  background:
                    'radial-gradient(ellipse 84% 72% at 38% 0%, rgba(255,253,246,0.68) 0%, rgba(246,232,202,0.16) 52%, transparent 100%)',
                }}
              />

              {/* Recessed inner archival mat & ultra-thin champagne-brass inlay fillet */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute ${
                  isHero ? 'inset-[8px]' : 'inset-[5.5px]'
                } rounded-[1px] border transition-colors duration-350 ${
                  isFocused
                    ? 'border-[#B29564]/76 bg-[linear-gradient(180deg,rgba(248,243,234,0.62)_0%,rgba(253,250,244,0.30)_100%)] shadow-[inset_0_2px_7px_rgba(40,29,18,0.08)]'
                    : isHero
                      ? 'border-[#B89D70]/50 bg-[linear-gradient(180deg,rgba(244,237,225,0.50)_0%,rgba(251,247,239,0.20)_100%)] shadow-[inset_0_2px_6px_rgba(40,29,18,0.07)]'
                      : 'border-[#B89D70]/34 bg-[linear-gradient(180deg,rgba(243,236,223,0.36)_0%,rgba(250,246,238,0.14)_100%)] shadow-[inset_0_1px_4px_rgba(40,29,18,0.05)]'
                }`}
              />

              {/* Ultra-fine champagne-brass corner hairlines on the two prominent Hero museum frames */}
              {isHero && (
                <>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[12px] left-[12px] w-2.5 h-2.5 border-t border-l border-[#A38758]/58"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[12px] right-[12px] w-2.5 h-2.5 border-t border-r border-[#A38758]/58"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[12px] left-[12px] w-2.5 h-2.5 border-b border-l border-[#A38758]/58"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[12px] right-[12px] w-2.5 h-2.5 border-b border-r border-[#A38758]/58"
                  />
                </>
              )}

              {/* Top quiet museum catalogue index numeral & verified origin provenance */}
              {!isCompactFrame && (
                <div className="relative z-10 flex items-center justify-between px-1.5 pt-0.5">
                  <span className="font-mono text-[8px] tracking-[0.18em] text-[#846C46]/78 tabular-nums">
                    {isHero ? `FIG. ${indexLabel}` : indexLabel}
                  </span>
                  {(isHero || isFocused) && hasCountry && (
                    <span className="font-sans text-[8px] uppercase tracking-[0.2em] text-[#645A52]/82 transition-opacity duration-300">
                      {product.country}
                    </span>
                  )}
                </div>
              )}

              {/* Centered Authentic Product Cutout inside recessed mat well with generous breathing space */}
              <div
                ref={onImageWellRef}
                className={`relative z-10 flex-1 flex items-center justify-center min-h-0 ${
                  isHero ? 'px-3 pt-2 pb-1.5' : 'px-2 pt-1.5 pb-1'
                }`}
              >
                <div
                  ref={onSpecimenContentRef}
                  className="relative w-full h-full flex items-center justify-center will-change-opacity"
                >
                  {/* Realistic directional contact shadow grounded inside the ivory vitrine */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-1 left-1/2 -translate-x-[44%] h-2 rounded-full bg-[#241810]/18 blur-[4.5px] transition-all duration-340 ${shadowWidthClass} ${
                      isFocused ? 'opacity-95 scale-x-108' : 'opacity-68'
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
                      className="relative z-10 w-10 h-14 rounded-[2px] bg-[#E8DFCE]/55"
                    />
                  ) : (
                    <div className="relative z-10 flex flex-col items-center justify-center text-center px-2 py-2">
                      <span className="font-sans text-[9.5px] tracking-[0.06em] text-[#7A633E]">
                        {product.brandName}
                      </span>
                      <span className="mt-1 font-display text-[14px] font-medium text-[#28231F] leading-snug">
                        {product.name}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Smooth compositor-only curatorial info reveal on focus (zero layout shift) */}
              {!isHero && (
                <div
                  aria-hidden={!isFocused}
                  className={`pointer-events-none absolute inset-x-[6px] bottom-[26px] z-20 px-2 py-1.5 rounded-[1.5px] bg-[#FAF6ED]/94 backdrop-blur-[4px] border border-[#B49A70]/42 shadow-[0_6px_16px_-8px_rgba(32,22,14,0.24)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isFocused && !isFlipped
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-1.5'
                  }`}
                >
                  <span className="block font-display text-[11.5px] leading-[1.16] font-medium text-[#28231F] line-clamp-2">
                    {product.name}
                  </span>
                  {hasCountry && (
                    <span className="block mt-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-[#7A633E] truncate">
                      {product.country} · Inspect
                    </span>
                  )}
                </div>
              )}

              {/* Refined curatorial lower mat caption */}
              <div className="relative z-10 flex items-end justify-between gap-1.5 px-1.5 pt-1 border-t border-[#B49A70]/22">
                <div className="min-w-0">
                  <span
                    className={`block font-sans font-medium tracking-[0.06em] uppercase truncate transition-colors duration-250 ${
                      isHero ? 'text-[9.5px]' : 'text-[8.5px]'
                    } ${isFocused ? 'text-[#651F2D]' : 'text-[#28231F]/82'}`}
                  >
                    {product.brandName}
                  </span>
                  {isHero && (
                    <span className="block font-display text-[11.5px] xl:text-[13px] leading-[1.15] text-[#28231F]/92 truncate">
                      {product.name}
                    </span>
                  )}
                </div>
                <RotateCw
                  aria-hidden="true"
                  className={`w-2.5 h-2.5 shrink-0 mb-0.5 transition-all duration-250 ${
                    isFocused
                      ? 'opacity-95 text-[#651F2D] rotate-45'
                      : 'opacity-35 text-[#645A52]'
                  }`}
                  strokeWidth={1.65}
                />
              </div>
            </div>

            {/* ================= REVERSE: ARCHIVAL MUSEUM PROVENANCE PLAQUE ================= */}
            <div
              aria-hidden={!isFlipped}
              {...liquidGlassPointerProps}
              className={`ri-hanging-face ri-hanging-face-back ri-exhibition-frame-back absolute inset-0 rounded-[3px] overflow-hidden flex flex-col justify-between ${
                isCompactFrame ? 'p-2.5' : 'p-3.5'
              } ${isFlipped ? 'pointer-events-auto' : 'pointer-events-none'}`}
            >
              {/* Fine archival brass inner border */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[5px] rounded-[1.5px] border border-[#B49A70]/36"
              />

              {/* Top provenance line */}
              <div className="relative z-10 flex items-center justify-between gap-1.5 pb-1.5 border-b border-[#B49A70]/28">
                <span className="font-mono text-[8.5px] tracking-[0.14em] text-[#7A633E] tabular-nums">
                  NO. {indexLabel}
                </span>
                {hasCountry && (
                  <span className="font-sans text-[9px] uppercase tracking-[0.12em] text-[#645A52] truncate">
                    {product.country}
                  </span>
                )}
              </div>

              {/* Product identity & concise curatorial description */}
              <div className="relative z-10 my-auto py-1 space-y-1 text-left">
                <p className="font-sans text-[9.5px] font-medium uppercase tracking-[0.12em] text-[#651F2D] truncate">
                  {product.brandName}
                </p>

                <h3
                  className={`font-display font-medium leading-[1.12] tracking-[-0.015em] text-[#28231F] line-clamp-2 ${
                    isCompactFrame ? 'text-[13.5px]' : 'text-[16.5px]'
                  }`}
                >
                  {product.name}
                </h3>

                <div aria-hidden="true" className="w-6 h-[1px] bg-[#B49A70]/75" />

                {hasDescription && !isCompactFrame && (
                  <p className="font-sans text-[10px] leading-[1.48] text-[#645A52] line-clamp-3">
                    {product.description}
                  </p>
                )}
              </div>

              {/* Bottom actions */}
              <div className="relative z-10 pt-1.5 border-t border-[#B49A70]/28 flex items-center justify-between gap-1.5">
                <a
                  href={productPath}
                  tabIndex={isFlipped ? 0 : -1}
                  onClick={handleDiscoverClick}
                  className="inline-flex items-center gap-1 min-h-[28px] whitespace-nowrap shrink-0 font-sans text-[9.5px] font-medium uppercase tracking-[0.1em] text-[#28231F] hover:text-[#651F2D] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B49A70] rounded-[1px]"
                >
                  <span className="border-b border-[#B49A70]/85 pb-0.5">
                    Discover
                  </span>
                  <ArrowRight className="w-2.5 h-2.5 shrink-0" strokeWidth={1.75} />
                </a>

                <button
                  type="button"
                  tabIndex={isFlipped ? 0 : -1}
                  onClick={handleTurnBackClick}
                  aria-label={`Flip ${product.name} back to front`}
                  className="inline-flex items-center gap-1 min-h-[26px] px-2 border border-[#B49A70]/42 bg-[#FAF7F1]/85 text-[#28231F]/85 hover:text-[#651F2D] hover:border-[#651F2D]/45 font-sans text-[9px] uppercase tracking-[0.1em] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-2.5 h-2.5 shrink-0" strokeWidth={1.7} />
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

/**
 * Scroll-driven gentle vertical descent & subtle multi-plane depth parallax
 * when viewing the gallery standalone or exiting downward toward the brand grid.
 */
function DepthParallaxFrame({
  enterProgress,
  exitProgress,
  revealOrder,
  parallaxY,
  reducedMotion,
  handoverActive,
  children,
}: {
  enterProgress: MotionValue<number>;
  exitProgress: MotionValue<number>;
  revealOrder: number;
  parallaxY: number;
  reducedMotion: boolean;
  handoverActive: boolean;
  children: React.ReactNode;
}) {
  const slotStart = 0.1 + revealOrder * 0.055;
  const slotEnd = Math.min(0.95, slotStart + 0.38);

  const enterY = useTransform(
    enterProgress,
    [slotStart, slotEnd],
    [reducedMotion || handoverActive ? 0 : -26, 0],
  );
  const enterOpacity = useTransform(
    enterProgress,
    [slotStart, Math.min(1, slotStart + 0.24)],
    [reducedMotion || handoverActive ? 1 : 0, 1],
  );
  const exitY = useTransform(
    exitProgress,
    [0, 1],
    [0, reducedMotion ? 0 : parallaxY],
  );

  return (
    <motion.div
      style={
        reducedMotion
          ? undefined
          : handoverActive
            ? { y: exitY }
            : { y: enterY, opacity: enterOpacity }
      }
      className="will-change-transform"
    >
      {children}
    </motion.div>
  );
}

export function VintageHangingGallery({
  onNavigate,
  productIds = DEFAULT_HANGING_GALLERY_IDS,
  className = '',
  handoverBridge,
}: VintageHangingGalleryProps) {
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = Boolean(prefersReducedMotion);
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
  const [viewportHeight, setViewportHeight] = useState(() =>
    typeof window !== 'undefined' ? window.innerHeight : 900,
  );
  const [nearViewport, setNearViewport] = useState(() => handoverActive);
  const [sectionVisible, setSectionVisible] = useState(() => handoverActive);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden,
  );

  // Synced refs for zero-re-render 60fps animation loop access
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

  // Primary handover DOM refs (Copy 0 only — preserves 0.0px Hero -> Gallery docking)
  const cableRefs = useRef<(HTMLDivElement | null)[]>([]);
  const platePerspectiveRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frameShellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageWellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const specimenContentRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Per-instance live motion refs (Copy 0..N-1)
  const slotTrackRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const pendulumRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const kinematicsRef = useRef<Map<string, FrameKinematicsState>>(new Map());
  const edgeWingLeftRef = useRef<HTMLDivElement | null>(null);
  const edgeWingRightRef = useRef<HTMLDivElement | null>(null);

  // Handover stage refs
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

  // Continuous horizontal rail conveyor & physics clock
  const railOffsetRef = useRef(0);
  const motionRampRef = useRef(handoverActive ? 0 : 1);
  const physicsClockRef = useRef(0);

  // Mobile horizontal touch drag & glide state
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

  // Scroll-linked entrance (standalone) & restrained architectural exit
  const { scrollYProgress: enterProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.96', 'start 0.14'],
  });
  const { scrollYProgress: exitProgress } = useScroll({
    target: sectionRef,
    offset: ['end 0.95', 'end 0.08'],
  });

  const filamentScaleY = useTransform(
    enterProgress,
    [0, 0.45],
    [reducedMotion ? 1 : 0.12, 1],
  );
  const filamentOpacity = useTransform(
    enterProgress,
    [0, 0.3],
    [reducedMotion ? 1 : 0.15, 1],
  );
  const trackScaleX = useTransform(
    enterProgress,
    [0.14, 0.6],
    [reducedMotion ? 1 : 0.62, 1],
  );
  const trackOpacity = useTransform(
    enterProgress,
    [0.14, 0.48],
    [reducedMotion ? 1 : 0, 1],
  );
  const headerExitY = useTransform(
    exitProgress,
    [0, 1],
    [0, reducedMotion ? 0 : -28],
  );
  const headerExitOpacity = useTransform(
    exitProgress,
    [0.18, 1],
    [1, reducedMotion ? 1 : 0.34],
  );

  // Responsive architectural exhibition wall geometry
  const isMobile = stageWidth < 640;

  const wallMetrics = useMemo(() => {
    if (isMobile) {
      const stride = 224;
      return {
        isMobile: true as const,
        scale: 1,
        offsetX: 0,
        wallWidth: stageWidth,
        loopWidth: count * stride,
        copyCount: 1,
        stageHeight: 372,
        mobileStride: stride,
      };
    }

    const availableH = Math.max(360, Math.min(545, viewportHeight - 292));
    const scale = Math.min(stageWidth / CANONICAL_WALL_W, availableH / CANONICAL_WALL_H);
    const scaledW = CANONICAL_WALL_W * scale;
    const loopWidth = CANONICAL_LOOP_W * scale;
    const scaledH = Math.round(CANONICAL_WALL_H * scale);
    const offsetX = Math.max(0, (stageWidth - scaledW) * 0.5);
    const copyCount = reducedMotion
      ? 1
      : Math.max(2, Math.ceil((stageWidth + 440) / Math.max(520, loopWidth)) + 1);

    return {
      isMobile: false as const,
      scale,
      offsetX,
      wallWidth: scaledW,
      loopWidth,
      copyCount,
      stageHeight: scaledH,
      mobileStride: 224,
    };
  }, [isMobile, stageWidth, viewportHeight, reducedMotion, count]);

  const wallMetricsRef = useRef(wallMetrics);
  useEffect(() => {
    wallMetricsRef.current = wallMetrics;
  }, [wallMetrics]);

  // Flat list of rendered frame instances across seamless loop copies
  const renderedInstances = useMemo(() => {
    const copies = wallMetrics.copyCount;
    const list: Array<{
      copyIndex: number;
      index: number;
      product: HangingGalleryProduct;
      instanceKey: string;
      bp: ExhibitionSlotBlueprint;
      periodSec: number;
      phaseRad: number;
      maxSwayDeg: number;
    }> = [];

    for (let copyIndex = 0; copyIndex < copies; copyIndex++) {
      for (let index = 0; index < count; index++) {
        const product = products[index];
        const bp = EXHIBITION_BLUEPRINTS[product.id] ?? FALLBACK_BLUEPRINT;
        // Authentic pendulum period scales with sqrt(cable length)
        const periodSec =
          4.95 + Math.sqrt(bp.cableDrop / 312) * 2.55 + (index % 3) * 0.23 + copyIndex * 0.11;
        const phaseRad = index * 1.37 + copyIndex * 2.41;
        const maxSwayDeg =
          bp.tier === 'hero' ? 0.72 : bp.tier === 'featured' ? 0.86 : 1.04;

        list.push({
          copyIndex,
          index,
          product,
          instanceKey: makeInstanceKey(copyIndex, product.id),
          bp,
          periodSec,
          phaseRad,
          maxSwayDeg,
        });
      }
    }

    return list;
  }, [wallMetrics.copyCount, count, products]);

  const renderedInstancesRef = useRef(renderedInstances);
  useEffect(() => {
    renderedInstancesRef.current = renderedInstances;
  }, [renderedInstances]);

  // Observe stage width & viewport height for fluid proportional scaling
  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;

    const updateDimensions = () => {
      if (node.clientWidth > 0) setStageWidth(node.clientWidth);
      setViewportHeight(window.innerHeight);
      handoverBridge?.onGalleryLayoutChange?.();
    };
    updateDimensions();

    window.addEventListener('resize', updateDimensions, { passive: true });
    if (typeof ResizeObserver === 'undefined') {
      return () => window.removeEventListener('resize', updateDimensions);
    }

    const observer = new ResizeObserver(updateDimensions);
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateDimensions);
    };
  }, [handoverBridge]);

  // Pause animation cleanly whenever browser tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  /**
   * Apply compositor-only transforms for every suspended exhibition frame
   * (both continuous horizontal rail travel and natural independent pendulum sway).
   */
  const renderExhibitionFrame = useCallback(
    (dt: number, advanceClock: boolean) => {
      const metrics = wallMetricsRef.current;
      const instances = renderedInstancesRef.current;
      if (count === 0 || instances.length === 0) return;

      const stageW = stageRef.current?.clientWidth || stageWidth;
      const p = handoverProgressRef.current;
      const canRunLiveMotion = !reducedMotion && (!handoverActive || handoverSettledRef.current);

      // Smooth ramp-in after Hero -> Gallery handover settles (zero abrupt jolt)
      if (advanceClock) {
        const rampTarget = canRunLiveMotion ? 1 : 0;
        const rampRate = rampTarget > motionRampRef.current ? 1.55 : 7.5;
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

      // Fade soft side gallery-wing masks in gently only once continuous motion begins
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

      // ================= MOBILE CONTINUOUS RAIL =================
      if (metrics.isMobile) {
        const stride = metrics.mobileStride;
        const loopLength = count * stride;
        const halfWidth = stageW * 0.5;
        const cullBoundary = halfWidth + stride * 1.25;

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
            // Smooth residual swipe momentum decaying gently into continuous right-to-left glide
            if (Math.abs(mobileDragVelocityRef.current) > 2) {
              mobileOffsetRef.current += mobileDragVelocityRef.current * dt;
              mobileDragVelocityRef.current *= Math.exp(-3.8 * dt);
            } else {
              mobileDragVelocityRef.current = 0;
            }
            // Gently slow mobile rail glide only if a frame is flipped open to read provenance
            const speedFactor = flippedKeyRef.current ? 0.16 : 1;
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
            kin = { lingerX: 0, swayDamp: 1, liveCenterX: halfWidth };
            kinematicsRef.current.set(inst.instanceKey, kin);
          }

          const isFocusedInst =
            activeFocusKey === inst.instanceKey ||
            flippedKeyRef.current === inst.instanceKey;

          if (advanceClock) {
            const targetDamp = isFocusedInst ? 0.1 : 1;
            kin.swayDamp +=
              (targetDamp - kin.swayDamp) * (1 - Math.exp(-5.4 * dt));

            // Individual subtle linger when tapped/selected while remaining frames keep moving
            if (isFocusedInst && canRunLiveMotion && !mobileDragRef.current.active) {
              const maxLinger = flippedKeyRef.current === inst.instanceKey ? 72 : 42;
              const speedMult = flippedKeyRef.current === inst.instanceKey ? 0.82 : 0.72;
              kin.lingerX = Math.min(
                maxLinger,
                kin.lingerX + MOBILE_RAIL_SPEED_PX * speedMult * ramp * dt,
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
            if (flippedKeyRef.current === inst.instanceKey) {
              setFlippedKey(null);
            }
            if (selectedTouchKeyRef.current === inst.instanceKey) {
              setSelectedTouchKey(null);
            }
            continue;
          }

          const norm = Math.min(1, absDx / (stride * 1.25));
          const focusWeight = Math.pow(Math.cos(norm * Math.PI * 0.5), 1.25);
          const scale = 0.88 + focusWeight * 0.12;
          const centerX = halfWidth + dx;
          const x = centerX - inst.bp.mobile.w * 0.5;
          kin.liveCenterX = centerX;

          const baseZ = Math.round(12 + focusWeight * 18);
          const slotZ =
            flippedKeyRef.current === inst.instanceKey
              ? 52
              : isFocusedInst
                ? 44
                : baseZ;

          slotEl.style.visibility = 'visible';
          slotEl.style.pointerEvents = 'auto';
          slotEl.style.opacity = '1';
          slotEl.style.zIndex = String(slotZ);
          slotEl.style.transform = `translate3d(${x.toFixed(1)}px, 0px, 0px) scale(${scale.toFixed(4)})`;

          if (pendulumEl) {
            if (reducedMotion || ramp < 0.004) {
              pendulumEl.style.transform = 'rotate(0deg) translate3d(0px, 0px, 0px)';
            } else {
              const omega = (Math.PI * 2) / inst.periodSec;
              const wave =
                Math.sin(tSec * omega + inst.phaseRad) +
                0.14 * Math.sin(tSec * omega * 2.03 + inst.phaseRad * 1.7);
              const inertialTrail =
                0.18 * ramp * (isFocusedInst ? 0.15 : 1) * (mobileDragRef.current.active ? 0 : 1);
              const angleDeg = (wave * inst.maxSwayDeg * 0.9 * kin.swayDamp + inertialTrail) * ramp;
              const microLiftY =
                Math.abs(Math.sin(tSec * omega + inst.phaseRad)) * -0.8 * kin.swayDamp * ramp;
              pendulumEl.style.transform = `rotate(${angleDeg.toFixed(3)}deg) translate3d(0px, ${microLiftY.toFixed(2)}px, 0px)`;
            }
          }
        }

        if (!selectedTouchKeyRef.current && !flippedKeyRef.current) {
          setSelectedMobileIndex((prev) => (prev === closestIdx ? prev : closestIdx));
        }
        return;
      }

      // ================= DESKTOP CONTINUOUS EXHIBITION CONVEYOR =================
      const s = metrics.scale;
      const loopW = metrics.loopWidth;
      const totalTrackW = metrics.copyCount * loopW;
      const minLeftWrap = -Math.round(260 * s) - 68;
      const duplicateAlpha = handoverActive ? smootherStep(0.86, 0.95, p) : 1;

      if (advanceClock) {
        if (canRunLiveMotion) {
          railOffsetRef.current += DESKTOP_RAIL_SPEED_PX * ramp * dt;
          // Keep float precision bounded over multi-hour sessions without visual discontinuity
          if (railOffsetRef.current > totalTrackW * 16) {
            railOffsetRef.current -= totalTrackW * 16;
          }
        } else if (handoverActive && p < 0.86 && Math.abs(railOffsetRef.current) > 0.05) {
          // Smoothly recenter back to Copy 0 handover docking when user scrolls back up to Hero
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
            swayDamp: 1,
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
          // Smoothly damp individual suspended pendulum movement on focus, restore on exit
          const targetDamp = isFocusedInst ? 0.1 : 1;
          kin.swayDamp += (targetDamp - kin.swayDamp) * (1 - Math.exp(-5.4 * dt));

          // Temporarily slow THIS frame's horizontal glide along the rail while remaining frames keep moving
          if (isFocusedInst && canRunLiveMotion) {
            const maxLinger = isFlippedInst
              ? Math.min(138, frameW * 0.72)
              : Math.min(76, frameW * 0.42);
            const counterSpeed =
              DESKTOP_RAIL_SPEED_PX * (isFlippedInst ? 0.88 : 0.78) * ramp;
            // Soft asymptotic ease into maxLinger so there is never an abrupt stop
            const headroom = Math.max(0, 1 - kin.lingerX / Math.max(1, maxLinger));
            kin.lingerX += counterSpeed * (0.28 + 0.72 * headroom) * dt;
            if (kin.lingerX > maxLinger) kin.lingerX = maxLinger;
          } else {
            kin.lingerX *= Math.exp(-3.2 * dt);
            if (Math.abs(kin.lingerX) < 0.08) kin.lingerX = 0;
          }
        }

        const rawCenterX =
          metrics.offsetX + inst.bp.cx * s + inst.copyIndex * loopW - effectiveRailOffset;

        // Per-instance off-screen wrap guarantees zero hover drop and seamless infinite loop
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
          finalCenterX < -frameW * 0.78 || finalCenterX > stageW + frameW * 0.78;
        const hideDuplicateDuringHandover = inst.copyIndex > 0 && duplicateAlpha < 0.01;

        if ((isOffscreen && !(inst.copyIndex === 0 && handoverActive && p < 0.88)) || hideDuplicateDuringHandover) {
          slotEl.style.visibility = 'hidden';
          slotEl.style.pointerEvents = 'none';
          // Reset linger cleanly while deeply off-screen so re-entry from the right is pristine
          if (isOffscreen) {
            kin.lingerX = 0;
            if (isFlippedInst) setFlippedKey(null);
            if (isHoveredInst) setHoveredKey(null);
            if (isTouchSelInst) setSelectedTouchKey(null);
          }
          continue;
        }

        slotEl.style.visibility = 'visible';
        slotEl.style.pointerEvents = handoverActive && p < 0.88 ? 'none' : 'auto';
        slotEl.style.opacity = inst.copyIndex > 0 ? duplicateAlpha.toFixed(3) : '1';
        slotEl.style.transform = `translate3d(${leftPx.toFixed(2)}px, 0px, 0px)`;

        if (pendulumEl) {
          if (reducedMotion || ramp < 0.004) {
            pendulumEl.style.transform = 'rotate(0deg) translate3d(0px, 0px, 0px)';
          } else {
            const omega = (Math.PI * 2) / inst.periodSec;
            const wave =
              Math.sin(tSec * omega + inst.phaseRad) +
              0.14 * Math.sin(tSec * omega * 2.03 + inst.phaseRad * 1.7);
            // Whisper-light trailing lean opposite leftward glide direction
            const inertialTrail = 0.22 * ramp * (isFocusedInst ? 0.14 : 1);
            const angleDeg = (wave * inst.maxSwayDeg * kin.swayDamp + inertialTrail) * ramp;
            const microLiftY =
              Math.abs(Math.sin(tSec * omega + inst.phaseRad)) * -1.0 * kin.swayDamp * ramp;
            pendulumEl.style.transform = `rotate(${angleDeg.toFixed(3)}deg) translate3d(0px, ${microLiftY.toFixed(2)}px, 0px)`;
          }
        }
      }

      // Dynamically illuminate whichever stationary brass track spotlight sits closest above the focused frame
      let nearestSpotId: string | null = null;
      if (focusedLiveCenterX !== null) {
        let bestDist = Infinity;
        for (const spot of TRACK_SPOTLIGHTS) {
          const spotX = metrics.offsetX + spot.cx * s;
          const dist = Math.abs(spotX - focusedLiveCenterX);
          if (dist < bestDist) {
            bestDist = dist;
            nearestSpotId = spot.id;
          }
        }
        if (bestDist > 210 * s) {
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

  // Initial synchronous layout placement (prevents any first-frame layout jump)
  useLayoutEffect(() => {
    renderExhibitionFrame(0, false);
  }, [renderExhibitionFrame, wallMetrics, renderedInstances]);

  // Master compositor-only 60fps exhibition animation loop (pauses off-screen, tab-hidden, or reduced-motion)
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

      // Reset mobile offset cleanly whenever user scrolls back up into the hero handover
      if (wallMetricsRef.current.isMobile && p < 0.84 && Math.abs(mobileOffsetRef.current) > 0.5) {
        mobileOffsetRef.current = 0;
        mobileTargetOffsetRef.current = null;
      }

      // 1. Archival plaster texture & warm gallery showroom lighting bloom gently
      const wPaper = smootherStep(0.1, 0.56, p);
      if (handoverPaperRef.current) {
        handoverPaperRef.current.style.opacity = (wPaper * 0.06).toFixed(4);
      }
      const wSpotlight = smootherStep(0.18, 0.68, p);
      if (handoverSpotlightRef.current) {
        handoverSpotlightRef.current.style.opacity = wSpotlight.toFixed(3);
      }

      // 2. Vertical brass architectural datum filament
      const wFilament = smootherStep(0.18, 0.42, p);
      if (handoverFilamentRef.current) {
        handoverFilamentRef.current.style.opacity = wFilament.toFixed(3);
        handoverFilamentRef.current.style.transform = `translateX(-50%) scaleY(${(0.12 + 0.88 * wFilament).toFixed(4)})`;
      }

      // 3. Overhead brushed-brass architectural track draws outward across the gallery bay
      const wTrackDraw = smootherStep(0.22, 0.5, p);
      const wTrackAlpha = smootherStep(0.2, 0.36, p);
      if (handoverTrackBarRef.current) {
        handoverTrackBarRef.current.style.opacity = wTrackAlpha.toFixed(3);
        handoverTrackBarRef.current.style.transform = `scaleX(${wTrackDraw.toFixed(4)})`;
      }

      // 4. Brass wall brackets & ceiling track spotlights illuminate progressively
      const wMounts = smootherStep(0.4, 0.56, p);
      if (handoverMountLeftRef.current) handoverMountLeftRef.current.style.opacity = wMounts.toFixed(3);
      if (handoverMountRightRef.current) handoverMountRightRef.current.style.opacity = wMounts.toFixed(3);
      const wTrackSpots = smootherStep(0.36, 0.64, p);
      if (handoverSpotlightsWrapRef.current) {
        handoverSpotlightsWrapRef.current.style.opacity = wTrackSpots.toFixed(3);
      }

      // 5. Editorial exhibition heading & curatorial ledger unfold smoothly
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

      // 6. Curated scroll-driven descent on Primary Copy 0: brass cables unspool -> ivory frames descend -> products lock in
      const wSpecimenHero = smootherStep(0.76, 0.86, p);
      const wSpecimenExtra = smootherStep(0.68, 0.88, p);

      for (let i = 0; i < count; i++) {
        const prod = products[i];
        if (!prod) continue;
        const bp = EXHIBITION_BLUEPRINTS[prod.id] ?? FALLBACK_BLUEPRINT;
        const stagger = bp.revealOrder * 0.016;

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

      // Immediately sync Copy 0/1 positions on scroll handover progress updates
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
          const halfWidth = (stageEl.clientWidth || stageWidth) * 0.5;
          const dx0 = wrapSigned(i * stride, loopLength);
          const absDx = Math.abs(dx0);
          const norm = Math.min(1, absDx / (stride * 1.25));
          const focusWeight = Math.pow(Math.cos(norm * Math.PI * 0.5), 1.25);
          const slotScale = 0.88 + focusWeight * 0.12;
          const plateTop = platePerspectiveRefs.current[i]?.offsetTop ?? bp.mobile.cableDrop;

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
            isVisibleAtRest: absDx <= halfWidth + stride * 0.8,
          });
        } else {
          const s = metrics.scale;
          const cx = metrics.offsetX + bp.cx * s;
          const plateTop =
            platePerspectiveRefs.current[i]?.offsetTop ?? Math.round(bp.cableDrop * s);
          const depthScale = bp.depth === 'hero' ? 1 : bp.depth === 'mid' ? 0.992 : 0.98;
          const centerX = stageOriginX + cx;
          const centerY =
            stageOriginY + RAIL_AXIS_Y + plateTop + wellTopInsideFrame + innerH * 0.5;

          targets.set(prod.id, {
            galleryId: prod.id,
            galleryIndex: i,
            dx0: cx - (stageEl.clientWidth || stageWidth) * 0.5,
            centerX,
            centerY,
            imageWellWidth: innerW * depthScale,
            imageWellHeight: innerH * depthScale,
            slotScale: depthScale,
            restTiltDeg: 0,
            isVisibleAtRest: true,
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
  }, [handoverBridge, reducedMotion, count, products, stageWidth, viewportHeight, renderExhibitionFrame]);

  // Intersection observer for lazy image loading & pausing exhibition motion when outside viewport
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

  // Escape key cleanly restores any flipped or touch-selected frame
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

  // Mobile pointer swipe handlers layered smoothly over the continuous right-to-left rail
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

    // Clamp residual inertial velocity so it glides back gently into the exhibition pace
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
        // First tap focuses & brings the frame forward (revealing info & damping its motion);
        // second tap on the already-focused frame flips to the reverse provenance plaque.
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

      // Desktop pointer / keyboard click toggles the 3D provenance plaque cleanly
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

  const ledgerInner = (
    <>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 min-w-0">
        <span className="font-mono text-[10.5px] font-medium tracking-[0.18em] text-[#7D6540] tabular-nums shrink-0">
          FIG. {formatExhibitionIndex(activeIndex)} / {formatExhibitionIndex(count - 1)}
        </span>

        <span aria-hidden="true" className="w-[1px] h-3.5 bg-[#B49A70]/52 shrink-0" />

        <span className="font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#651F2D] shrink-0">
          {activeProduct.brandName}
        </span>

        <span aria-hidden="true" className="w-[1px] h-3.5 bg-[#B49A70]/42 shrink-0" />

        <span className="font-display text-[18px] sm:text-[20px] font-normal tracking-[-0.01em] text-[#28231F] truncate">
          {activeProduct.name}
        </span>

        {isCleanMetadata(activeProduct.country) && (
          <>
            <span
              aria-hidden="true"
              className="hidden sm:inline-block w-[1px] h-3.5 bg-[#B49A70]/42 shrink-0"
            />
            <span className="hidden sm:inline font-sans text-[10.5px] uppercase tracking-[0.16em] text-[#645A52]/90 shrink-0">
              {activeProduct.country}
            </span>
          </>
        )}
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
        {isMobile ? (
          <div className="flex items-center gap-3">
            <a
              href={activeProductPath}
              onClick={(e) => {
                e.preventDefault();
                handleDiscover(activeProductPath);
              }}
              className="inline-flex items-center gap-1.5 font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#651F2D] border-b border-[#651F2D]/45 pb-0.5 whitespace-nowrap"
            >
              <span>Discover</span>
              <ArrowRight className="w-3 h-3" strokeWidth={1.6} />
            </a>
            <span aria-hidden="true" className="text-[#B49A70]/60">·</span>
            <span className="font-sans text-[11px] text-[#645A52] whitespace-nowrap">
              {flippedKey
                ? 'Tap frame to return'
                : selectedTouchKey
                  ? 'Tap again for provenance'
                  : 'Tap frame to focus · Swipe rail'}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-5">
            {focusedProductId && (
              <a
                href={activeProductPath}
                onClick={(e) => {
                  e.preventDefault();
                  handleDiscover(activeProductPath);
                }}
                className="inline-flex items-center gap-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[#651F2D] hover:text-[#28231F] border-b border-[#651F2D]/45 pb-0.5 transition-colors whitespace-nowrap"
              >
                <span>View Specimen</span>
                <ArrowRight className="w-3 h-3" strokeWidth={1.6} />
              </a>
            )}
            <span className="font-sans text-[11px] tracking-[0.02em] text-[#645A52]/90 whitespace-nowrap">
              {flippedKey
                ? 'Provenance plate · Select frame or press Esc'
                : 'Hover to steady & inspect · Select for provenance'}
            </span>
          </div>
        )}
      </div>
    </>
  );

  return (
    <section
      ref={sectionRef}
      id="vintage-hanging-gallery"
      aria-label="The Hanging Tasting Gallery — Curated Confectionery Exhibition"
      className={`relative overflow-x-clip ${
        handoverActive
          ? 'min-h-[100svh] flex flex-col justify-center pt-[84px] sm:pt-[88px] pb-6 sm:pb-8 bg-transparent'
          : 'pt-20 sm:pt-24 lg:pt-28 pb-16 sm:pb-20 lg:pb-24 bg-[linear-gradient(180deg,#ECE3D3_0%,#E9DFCE_52%,#E5DAC7_100%)]'
      } text-[#28231F] ${className}`}
    >
      {/* Continuous antique-brass vertical datum filament anchoring the exhibition */}
      {handoverActive ? (
        <div
          ref={handoverFilamentRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 z-20 flex flex-col items-center origin-top will-change-transform"
        >
          <span className="w-[1.5px] h-8 sm:h-10 bg-gradient-to-b from-[#B49A70]/85 via-[#9A8058]/65 to-[#B49A70]/25" />
          <span className="w-1.5 h-1.5 -mt-0.5 rounded-full bg-[radial-gradient(circle_at_35%_35%,#E8DAC0_0%,#B49A70_58%,#5A482D_100%)] border border-[#544329]/45" />
        </div>
      ) : (
        <motion.div
          aria-hidden="true"
          style={
            reducedMotion
              ? { x: '-50%' }
              : {
                  x: '-50%',
                  scaleY: filamentScaleY,
                  opacity: filamentOpacity,
                  transformOrigin: '50% 0%',
                }
          }
          className="pointer-events-none absolute top-0 left-1/2 z-20 flex flex-col items-center will-change-transform"
        >
          <span className="w-[1.5px] h-10 bg-gradient-to-b from-[#B49A70]/85 via-[#9A8058]/65 to-[#B49A70]/25" />
          <span className="w-1.5 h-1.5 -mt-0.5 rounded-full bg-[radial-gradient(circle_at_35%_35%,#E8DAC0_0%,#B49A70_58%,#5A482D_100%)] border border-[#544329]/45" />
        </motion.div>
      )}

      {/* Subtle fine limestone surface tooth */}
      <div
        ref={handoverActive ? handoverPaperRef : undefined}
        aria-hidden="true"
        className={`ri-vintage-paper-grain pointer-events-none absolute inset-0 z-[1] mix-blend-multiply ${
          handoverActive ? '' : 'opacity-[0.045]'
        }`}
      />

      {/* Italian Roman Travertine Architectural Exhibition Wall & Restrained Museum Lighting */}
      <div
        ref={handoverActive ? handoverSpotlightRef : undefined}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden will-change-opacity"
      >
        {/* Honed warm ivory Roman travertine stone elevation with ashlar slab joints & ceiling cove */}
        <img
          src={exhibitionTravertineWallImg}
          alt=""
          loading="eager"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03] select-none"
        />

        {/* Subtle warm ivory-champagne architectural glaze harmonizing top & bottom stone transitions */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(238,230,216,0.52) 0%, rgba(238,230,216,0.16) 18%, rgba(236,228,212,0.14) 76%, rgba(229,218,200,0.64) 100%)',
          }}
        />

        {/* Controlled Italian palazzo architectural edge chiaroscuro */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 84% 78% at 50% 48%, rgba(236,228,214,0) 48%, rgba(62,45,28,0.08) 80%, rgba(38,26,16,0.19) 100%)',
          }}
        />

        {/* Subtle upper-left gallery daylight raking graze across the travertine slabs */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(124deg, rgba(255,250,236,0.24) 0%, rgba(246,232,202,0.10) 28%, rgba(234,225,209,0) 64%)',
          }}
        />

        {/* Quiet 2900K recessed ceiling soffit wash illuminating the upper travertine cove */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 76% 36% at 50% 4%, rgba(255,251,238,0.42) 0%, rgba(244,228,196,0.16) 46%, rgba(234,225,209,0) 82%)',
          }}
        />

        {/* Whisper-quiet sweeping directional gallery daylight across the travertine surface */}
        <div
          className={`ri-gallery-spotlight-beam absolute -inset-y-12 -inset-x-[24%] ${
            reducedMotion || !sectionVisible || !tabVisible ? 'ri-spotlight-paused' : ''
          }`}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 26% 74% at 50% 36%, rgba(255,252,242,0.28) 0%, rgba(245,230,198,0.12) 38%, rgba(234,225,209,0) 76%)',
            }}
          />
        </div>
      </div>

      {/* ====================================================================
          CURATORIAL EXHIBITION MASTHEAD — ITALIAN EDITORIAL TYPOGRAPHY
          ==================================================================== */}
      <motion.div
        style={
          reducedMotion
            ? undefined
            : { y: headerExitY, opacity: headerExitOpacity }
        }
        className="relative z-20 max-w-[1360px] mx-auto w-full px-5 sm:px-8 lg:px-10 mb-4 sm:mb-5 will-change-transform"
      >
        <div
          ref={handoverActive ? handoverHeaderRef : undefined}
          className="relative flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-10 pb-4 border-b border-[#A88D60]/42 shadow-[0_1px_0_rgba(255,252,244,0.48)] will-change-transform"
        >
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="w-7 h-px bg-[#A6895B] shrink-0" />
              <p className="font-sans text-[9.5px] sm:text-[10px] font-medium uppercase tracking-[0.28em] text-[#7D6540]">
                Curated Archive · Confectionery Exhibition
              </p>
            </div>

            <h2 className="font-display font-normal text-[clamp(2.05rem,3.75vw,3.3rem)] leading-[1.01] tracking-[-0.024em] text-[#26201C]">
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

          <div className="hidden md:flex flex-col items-end text-right space-y-1.5 max-w-[340px] shrink-0">
            <div className="flex items-center gap-2.5 font-mono text-[9.5px] uppercase tracking-[0.22em] text-[#7D6540] tabular-nums">
              <span>09 Exhibited Plates</span>
              <span aria-hidden="true" className="w-3 h-px bg-[#B49A70]/65" />
              <span>06 Origins</span>
            </div>
            <p className="font-sans text-[11.5px] leading-[1.6] tracking-[0.01em] text-[#5C524A]">
              International confectionery houses presented in suspended ivory vitrines along brushed champagne brass.
            </p>
          </div>
        </div>
      </motion.div>

      {/* ====================================================================
          ARCHITECTURAL BRUSHED-BRASS TRACK, SPOTLIGHTS & LIVING SUSPENDED FRAMES
          ==================================================================== */}
      <div className="relative z-10 w-full max-w-[1380px] mx-auto px-2 sm:px-6 lg:px-8">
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
          {/* Soft warm-travertine gallery wings below the brass rail so moving frames enter & depart seamlessly */}
          <div
            ref={edgeWingLeftRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 w-9 sm:w-16 z-30 will-change-opacity"
            style={{
              top: `${RAIL_AXIS_Y + 2}px`,
              opacity: isMobile ? 1 : 0,
              background:
                'linear-gradient(90deg, rgba(226,216,198,0.96) 0%, rgba(228,219,202,0.72) 42%, rgba(228,219,202,0) 100%)',
            }}
          />
          <div
            ref={edgeWingRightRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 w-9 sm:w-16 z-30 will-change-opacity"
            style={{
              top: `${RAIL_AXIS_Y + 2}px`,
              opacity: isMobile ? 1 : 0,
              background:
                'linear-gradient(270deg, rgba(226,216,198,0.96) 0%, rgba(228,219,202,0.72) 42%, rgba(228,219,202,0) 100%)',
            }}
          />

          {/* Stationary Overhead Machined Brushed Champagne-Brass Architectural Gallery Track & Spotlights */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 z-10 pointer-events-none"
            style={{ top: `${RAIL_AXIS_Y - 5}px` }}
          >
            {handoverActive ? (
              <>
                <div
                  ref={handoverTrackBarRef}
                  className="relative origin-center will-change-transform px-2"
                >
                  {/* Twin-channel machined brushed champagne-brass rail */}
                  <div className="ri-exhibition-brass-track w-full h-[7px] rounded-[1px]" />
                  {/* Architectural rail shadow cast onto the honed travertine wall below */}
                  <div className="ri-exhibition-brass-track-shadow w-full h-[9px]" />
                  <BrassRailStandoff leftPercent={33} />
                  <BrassRailStandoff leftPercent={67} />
                </div>
                <div ref={handoverMountLeftRef}>
                  <BrassTrackBracket side="left" />
                </div>
                <div ref={handoverMountRightRef}>
                  <BrassTrackBracket side="right" />
                </div>
              </>
            ) : (
              <motion.div
                style={
                  reducedMotion
                    ? undefined
                    : { scaleX: trackScaleX, opacity: trackOpacity, transformOrigin: '50% 50%' }
                }
                className="relative px-2 will-change-transform"
              >
                <div className="ri-exhibition-brass-track w-full h-[7px] rounded-[1px]" />
                <div className="ri-exhibition-brass-track-shadow w-full h-[9px]" />
                <BrassRailStandoff leftPercent={33} />
                <BrassRailStandoff leftPercent={67} />
                <BrassTrackBracket side="left" />
                <BrassTrackBracket side="right" />
              </motion.div>
            )}

            {/* Track-Mounted Directional Gallery Spotlights dynamically responding to focused specimens */}
            {!isMobile && (
              <div
                ref={handoverActive ? handoverSpotlightsWrapRef : undefined}
                className="relative w-full will-change-opacity"
              >
                {TRACK_SPOTLIGHTS.map((spot) => {
                  const spotLeftPx = wallMetrics.offsetX + spot.cx * wallMetrics.scale;
                  const isBoosted = boostedSpotlightId === spot.id;
                  return (
                    <TrackSpotlightFixture
                      key={spot.id}
                      leftPx={spotLeftPx}
                      aimDeg={spot.aimDeg}
                      intensity={spot.intensity}
                      isBoosted={isBoosted}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Continuously Gliding, Independently Suspended Ivory Specimen Frames */}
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

            const frameW = isMobile ? bp.mobile.w : Math.round(bp.w * wallMetrics.scale);
            const frameH = isMobile ? bp.mobile.h : Math.round(bp.h * wallMetrics.scale);
            const cableLen = isMobile
              ? bp.mobile.cableDrop
              : Math.round(bp.cableDrop * wallMetrics.scale);

            const baseZ = bp.depth === 'hero' ? 24 : bp.depth === 'mid' ? 18 : 14;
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
                className="absolute will-change-transform"
                style={{
                  left: 0,
                  top: `${RAIL_AXIS_Y}px`,
                  transformOrigin: '50% 0%',
                  zIndex: slotZ,
                }}
              >
                <DepthParallaxFrame
                  enterProgress={enterProgress}
                  exitProgress={exitProgress}
                  revealOrder={bp.revealOrder}
                  parallaxY={bp.parallaxY}
                  reducedMotion={reducedMotion || isMobile}
                  handoverActive={handoverActive}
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
                </DepthParallaxFrame>
              </div>
            );
          })}
        </div>

        {/* Mobile quiet architectural plate selector strip (touch-friendly, unboxed editorial indices) */}
        {isMobile && (
          <div
            role="tablist"
            aria-label="Select exhibition plate"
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
                  className={`min-h-[32px] px-1.5 font-mono text-[10px] tracking-[0.08em] tabular-nums transition-colors cursor-pointer ${
                    active
                      ? 'text-[#651F2D] font-semibold border-b border-[#651F2D]'
                      : 'text-[#7A633E]/65 hover:text-[#28231F]'
                  }`}
                >
                  {formatExhibitionIndex(idx)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ====================================================================
          CURATORIAL EXHIBITION LEDGER STRIP
          ==================================================================== */}
      <motion.div
        style={
          reducedMotion
            ? undefined
            : { y: headerExitY, opacity: headerExitOpacity }
        }
        className="relative z-20 max-w-[1360px] mx-auto w-full px-5 sm:px-8 lg:px-10 mt-3 sm:mt-4"
      >
        <div
          ref={handoverActive ? handoverLedgerRef : undefined}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3.5 border-t border-[#A88D60]/42 shadow-[inset_0_1px_0_rgba(255,252,244,0.45)] will-change-transform"
        >
          {ledgerInner}
        </div>
      </motion.div>
    </section>
  );
}
