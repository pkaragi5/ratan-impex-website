import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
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
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import {
  HANGING_GALLERY_PRODUCTS,
  type HangingGalleryProduct,
} from '../data/hangingGalleryProducts';
import { getCleanProductCutout } from '../utils/transparentCutout';
import { liquidGlassPointerProps } from '../utils/liquidGlassPointer';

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
  'coco-royal__red-grape-basil-seed-drink',
  'captain-dolphin__konjac-jelly-cup-mango',
  'milami__juicy-crush-mango',
  'koko-kraft__choco-dunes-pistachio-kunafa-milk-chocolate',
  'nabil__nutgestive-almond-and-cashew-biscuits',
  'roshen__special-dark-chocolate-brut-56',
  'bika__mix-n-shake-cheesy-cheese-balls',
] as const;

const TRANSPARENT_ASSET_OVERRIDES: Readonly<Record<string, string>> = {
  'chiko__cream-fudge': '/assets/hero/milami_cream_fudge.webp',
};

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

interface HangingMotionProfile {
  restTiltDeg: number;
  dropPx: number;
  swayDurationSec: number;
  swayDelaySec: number;
  swayVariant: 'a' | 'b';
}

const HANGING_PROFILES: readonly HangingMotionProfile[] = [
  { restTiltDeg: -1.1, dropPx: 3, swayDurationSec: 6.4, swayDelaySec: -1.1, swayVariant: 'a' },
  { restTiltDeg: 0.9, dropPx: 9, swayDurationSec: 7.8, swayDelaySec: -3.5, swayVariant: 'b' },
  { restTiltDeg: -0.7, dropPx: 1, swayDurationSec: 6.1, swayDelaySec: -2.0, swayVariant: 'a' },
  { restTiltDeg: 1.2, dropPx: 8, swayDurationSec: 8.3, swayDelaySec: -4.9, swayVariant: 'b' },
  { restTiltDeg: -1.0, dropPx: 5, swayDurationSec: 7.0, swayDelaySec: -0.7, swayVariant: 'a' },
  { restTiltDeg: 0.8, dropPx: 2, swayDurationSec: 7.5, swayDelaySec: -4.1, swayVariant: 'b' },
  { restTiltDeg: -0.9, dropPx: 10, swayDurationSec: 6.5, swayDelaySec: -2.8, swayVariant: 'a' },
  { restTiltDeg: 1.05, dropPx: 4, swayDurationSec: 8.1, swayDelaySec: -1.6, swayVariant: 'b' },
  { restTiltDeg: -0.8, dropPx: 7, swayDurationSec: 6.9, swayDelaySec: -4.6, swayVariant: 'a' },
  { restTiltDeg: 0.95, dropPx: 3, swayDurationSec: 7.6, swayDelaySec: -2.3, swayVariant: 'b' },
];

const WIRE_AXIS_Y = 30;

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
 * Delicate antique-brass exhibition clip & hanging eyelet ring.
 * Proportionally scaled for lightweight glass frames, clamping directly onto
 * the continuous horizontal wire above and gripping the top glass edge below.
 */
function VintageBrassClip({ dropPx }: { dropPx: number }) {
  const uid = useId();
  const vertId = `riClipVert-${uid}`;
  const plateId = `riClipPlate-${uid}`;
  const stemHeight = Math.max(8, 10 + dropPx);

  return (
    <div
      aria-hidden="true"
      className="relative z-20 flex flex-col items-center pointer-events-none select-none"
      style={{ marginTop: '-6px', marginBottom: '-9px' }}
    >
      <svg
        width="36"
        height={stemHeight + 30}
        viewBox={`0 0 36 ${stemHeight + 30}`}
        fill="none"
        className="overflow-visible drop-shadow-[0_3px_4px_rgba(60,37,34,0.24)]"
      >
        <defs>
          <linearGradient id={vertId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6D4D1D" />
            <stop offset="28%" stopColor="#D8B36B" />
            <stop offset="52%" stopColor="#F6E2AC" />
            <stop offset="76%" stopColor="#B88E46" />
            <stop offset="100%" stopColor="#624417" />
          </linearGradient>
          <linearGradient id={plateId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E9CA86" />
            <stop offset="46%" stopColor="#BE9248" />
            <stop offset="100%" stopColor="#72511E" />
          </linearGradient>
        </defs>

        {/* Brass ring looping directly around the continuous horizontal wire */}
        <circle
          cx="18"
          cy="6.5"
          r="4.8"
          stroke={`url(#${vertId})`}
          strokeWidth="2.2"
          fill="#F5E9D6"
          fillOpacity="0.14"
        />

        {/* Fine antique-brass drop wire */}
        <rect
          x="16.9"
          y="10.5"
          width="2.2"
          height={stemHeight - 1}
          rx="1.1"
          fill={`url(#${vertId})`}
        />

        {/* Turned brass collar bead */}
        <ellipse
          cx="18"
          cy={10 + stemHeight}
          rx="3.5"
          ry="1.8"
          fill={`url(#${vertId})`}
        />

        {/* Vintage spring-clip shoulders */}
        <path
          d={`M12 ${11.5 + stemHeight} L24 ${11.5 + stemHeight} L26.8 ${21.8 + stemHeight} L9.2 ${21.8 + stemHeight} Z`}
          fill={`url(#${plateId})`}
          stroke="#5F4318"
          strokeWidth="0.65"
        />

        {/* Riveted brass hinge pin */}
        <circle cx="18" cy={17 + stemHeight} r="1.8" fill="#5F4318" />
        <circle cx="17.5" cy={16.6 + stemHeight} r="0.75" fill="#F6E3AD" />

        {/* Clamping jaw gripping the top edge of the frosted glass frame */}
        <rect
          x="8.2"
          y={21 + stemHeight}
          width="19.6"
          height="5.8"
          rx="1.3"
          fill={`url(#${vertId})`}
          stroke="#5F4318"
          strokeWidth="0.65"
        />
        <line
          x1="9.8"
          y1={23.1 + stemHeight}
          x2="26.2"
          y2={23.1 + stemHeight}
          stroke="#F8E7B5"
          strokeOpacity="0.82"
          strokeWidth="0.75"
        />
      </svg>
    </div>
  );
}

/**
 * Wall-mounted antique-brass wire tensioners fixed at left and right viewport edges.
 */
function BrassWallMount({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      aria-hidden="true"
      className={`absolute top-1/2 -translate-y-1/2 z-30 pointer-events-none flex items-center ${
        side === 'left' ? 'left-0' : 'right-0 flex-row-reverse'
      }`}
    >
      <span className="w-2 h-7 rounded-[1px] bg-gradient-to-b from-[#EBD094] via-[#B48A42] to-[#5F4318] border border-[#5F4318]/65 shadow-[0_2px_6px_rgba(60,37,34,0.3)]" />
      <span className="w-3.5 h-[4px] bg-gradient-to-b from-[#F2DBA1] via-[#C1964C] to-[#6B4D1E] shadow-[0_2px_4px_rgba(60,37,34,0.24)]" />
      <span className="w-2.5 h-2.5 -ml-1 rounded-full bg-[radial-gradient(circle_at_35%_35%,#F7E5B4_0%,#C49A52_54%,#65471A_100%)] border border-[#5F4318]/75 shadow-[0_2px_4px_rgba(60,37,34,0.28)]" />
    </div>
  );
}

interface HangingSpecimenPlateProps {
  product: HangingGalleryProduct;
  displayImageSrc: string;
  index: number;
  profile: HangingMotionProfile;
  frameWidth: number;
  frameHeight: number;
  isFlipped: boolean;
  isSpotlight: boolean;
  shouldLoadImage: boolean;
  isSectionVisible: boolean;
  reducedMotion: boolean;
  handoverActive: boolean;
  handoverSettled: boolean;
  onClipRef?: (node: HTMLDivElement | null) => void;
  onPlatePerspectiveRef?: (node: HTMLDivElement | null) => void;
  onGlassShellRef?: (node: HTMLDivElement | null) => void;
  onImageWellRef?: (node: HTMLDivElement | null) => void;
  onSpecimenContentRef?: (node: HTMLDivElement | null) => void;
  onHoverChange: (id: string | null) => void;
  onSelectFrame: (id: string, index: number) => void;
  onDiscover: (path: string) => void;
  onStep: (delta: -1 | 1) => void;
}

/**
 * Lightweight suspended beveled-glass specimen plate with true single-frame 3D flip.
 * Automatically removes opaque white rectangular backgrounds on load so every
 * authentic product silhouette floats cleanly inside its frosted-glass vitrine.
 */
function HangingSpecimenPlate({
  product,
  displayImageSrc,
  index,
  profile,
  frameWidth,
  frameHeight,
  isFlipped,
  isSpotlight,
  shouldLoadImage,
  isSectionVisible,
  reducedMotion,
  handoverActive,
  handoverSettled,
  onClipRef,
  onPlatePerspectiveRef,
  onGlassShellRef,
  onImageWellRef,
  onSpecimenContentRef,
  onHoverChange,
  onSelectFrame,
  onDiscover,
  onStep,
}: HangingSpecimenPlateProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [cleanSrc, setCleanSrc] = useState<string | null>(null);
  const [aspectShape, setAspectShape] = useState<'tall' | 'wide' | 'balanced'>('balanced');

  useEffect(() => {
    if (!shouldLoadImage) return;
    let active = true;
    setImgFailed(false);
    getCleanProductCutout(displayImageSrc).then((resolved) => {
      if (active) setCleanSrc(resolved);
    });
    return () => {
      active = false;
    };
  }, [displayImageSrc, shouldLoadImage]);

  const productPath = `/our-products/${product.brandSlug}/${product.slug}/`;
  const hasCountry = isCleanMetadata(product.country);
  const hasDescription = isCleanMetadata(product.description);
  const indexLabel = formatExhibitionIndex(index);

  const pausePendulum =
    reducedMotion ||
    isFlipped ||
    isHovered ||
    !isSectionVisible ||
    (handoverActive && !handoverSettled);
  const compact = frameWidth < 175;

  const pendulumStyle: CSSProperties = {
    '--rest-tilt': `${reducedMotion ? 0 : profile.restTiltDeg}deg`,
    animationDuration: `${profile.swayDurationSec}s`,
    animationDelay: `${profile.swayDelaySec}s`,
    transform: reducedMotion ? undefined : `rotate(${profile.restTiltDeg}deg)`,
  } as CSSProperties;

  const handleImageLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    if (!img.naturalWidth || !img.naturalHeight) return;
    const ratio = img.naturalWidth / img.naturalHeight;
    if (ratio < 0.65) setAspectShape('tall');
    else if (ratio > 1.32) setAspectShape('wide');
    else setAspectShape('balanced');
  };

  // Aspect-ratio-aware natural framing: preserves exact packaging proportions with zero clipping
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
        : 'w-[64%]';

  const handleMouseEnter = () => {
    setIsHovered(true);
    onHoverChange(product.id);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    onHoverChange(null);
  };

  const handleClick = () => {
    onSelectFrame(product.id, index);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelectFrame(product.id, index);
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
    onSelectFrame(product.id, index);
  };

  return (
    <div
      className={`ri-pendulum-hanger ${
        profile.swayVariant === 'a' ? 'ri-pendulum-a' : 'ri-pendulum-b'
      } ${pausePendulum ? 'ri-pendulum-paused' : ''} flex flex-col items-center`}
      style={pendulumStyle}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Delicate antique-brass clip clasping the overhead brass wire */}
      <div
        ref={onClipRef}
        className="origin-top will-change-transform"
      >
        <VintageBrassClip
          dropPx={compact ? Math.round(profile.dropPx * 0.6) : profile.dropPx}
        />
      </div>

      {/* True 3D perspective container for this single physical glass frame */}
      <div
        ref={onPlatePerspectiveRef}
        className="relative ri-hanging-perspective"
        style={{ width: `${frameWidth}px`, height: `${frameHeight}px` }}
      >
        <div
          ref={onGlassShellRef}
          className="relative w-full h-full will-change-transform"
        >
        {/* Soft showroom wall shadow cast behind the suspended glass frame */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-2.5 top-5 -bottom-2.5 rounded-[12px] bg-[#3C2522]/[0.14] blur-[16px] transition-all duration-300 ${
            isHovered || isSpotlight || isFlipped
              ? 'opacity-90 scale-[1.03]'
              : 'opacity-50 scale-100'
          }`}
        />

        <motion.div
          role="button"
          tabIndex={0}
          aria-pressed={isFlipped}
          aria-label={
            isFlipped
              ? `${product.brandName} ${product.name} — press to flip back to front`
              : `${product.brandName} ${product.name} — press to pause and inspect reverse glass panel`
          }
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          initial={false}
          animate={{
            rotateY: isFlipped ? 180 : 0,
            scale: !reducedMotion && isHovered && !isFlipped ? 1.032 : 1,
          }}
          transition={
            reducedMotion
              ? { duration: 0.2 }
              : {
                  rotateY: {
                    duration: 0.76,
                    ease: [0.22, 1, 0.36, 1],
                  },
                  scale: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
                }
          }
          className="ri-hanging-card-3d w-full h-full cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-5 focus-visible:outline-[#C49A52] rounded-[14px]"
        >
          {/* ================= FRONT: REFINED SUSPENDED LIQUID GLASS FRAME ================= */}
          <div
            aria-hidden={isFlipped}
            {...liquidGlassPointerProps}
            className={`ri-hanging-face ri-vintage-glass-front absolute inset-0 rounded-[14px] overflow-hidden flex flex-col justify-between p-2.5 transition-colors duration-300 ${
              isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
            }`}
          >
            {/* Subtle contact shadow cast by the brass clip jaw onto the top glass edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-9 h-2 rounded-b-full bg-gradient-to-b from-[#261913]/20 to-transparent blur-[1.5px]"
            />

            {/* Restrained antique glass edge catchlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-8 -top-10 h-24 -rotate-[16deg] bg-gradient-to-b from-[#FFFDF8]/22 via-[#FFFBF2]/5 to-transparent"
            />

            {/* Thin inner champagne-gold glass bevel hairline */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-[5px] rounded-[9px] border transition-colors duration-300 ${
                isSpotlight || isHovered
                  ? 'border-[#C49A52]/38'
                  : 'border-[#C49A52]/20'
              }`}
            />

            {/* Centered Authentic Product Cutout — tight framing, zero white rectangle */}
            <div
              ref={onImageWellRef}
              className="relative z-10 flex-1 flex items-center justify-center px-1.5 pt-2 pb-1 min-h-0"
            >
              <div
                ref={onSpecimenContentRef}
                className="relative w-full h-full flex items-center justify-center will-change-opacity"
              >
                {/* Subtle realistic directional contact shadow resting beneath the packaging */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-[46%] h-2 rounded-full bg-[#261913]/15 blur-[5px] ${shadowWidthClass}`}
                />

                {cleanSrc && !imgFailed ? (
                  <img
                    src={cleanSrc}
                    alt={`${product.brandName} ${product.name}`}
                    width={260}
                    height={260}
                    loading={handoverActive ? 'eager' : 'lazy'}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    draggable={false}
                    onLoad={handleImageLoad}
                    onError={() => setImgFailed(true)}
                    className={`relative z-10 ${imageConstraintClass} w-auto h-auto object-contain select-none [image-rendering:-webkit-optimize-contrast] drop-shadow-[2px_7px_10px_rgba(38,25,19,0.2)] transition-opacity duration-200`}
                  />
                ) : !imgFailed ? (
                  <div
                    aria-hidden="true"
                    className="relative z-10 w-12 h-16 rounded-[6px] bg-[#FFF9F0]/35"
                  />
                ) : (
                  <div className="relative z-10 flex flex-col items-center justify-center text-center px-2 py-3">
                    <span className="font-sans text-[10px] tracking-[0.06em] text-[#6D1825]/88">
                      {product.brandName}
                    </span>
                    <span className="mt-1 font-display text-[15px] font-semibold text-[#6D1825] leading-snug">
                      {product.name}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Quiet etched brand mark & micro-flip indicator inside the lower glass bevel */}
            <div className="relative z-10 flex items-center justify-between gap-1.5 px-1 pt-1">
              <span className="font-sans text-[10.5px] font-medium tracking-[0.03em] text-[#65121F]/82 truncate">
                {product.brandName}
              </span>
              <RotateCw
                aria-hidden="true"
                className={`w-2.5 h-2.5 shrink-0 transition-opacity duration-250 ${
                  isHovered || isSpotlight
                    ? 'opacity-80 text-[#65121F]'
                    : 'opacity-35 text-[#3C2522]'
                }`}
                strokeWidth={1.7}
              />
            </div>
          </div>

          {/* ================= REVERSE: CHAMPAGNE LIQUID GLASS PANEL ================= */}
          <div
            aria-hidden={!isFlipped}
            {...liquidGlassPointerProps}
            className={`ri-hanging-face ri-hanging-face-back ri-vintage-glass-back absolute inset-0 rounded-[14px] overflow-hidden flex flex-col justify-between p-3 sm:p-3.5 ${
              isFlipped ? 'ri-vintage-glass-back-active pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {/* Fine archival brass inner border */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[6px] rounded-[9px] border border-[#C49A52]/32"
            />

            {/* Top provenance line */}
            <div className="relative z-10 flex items-center justify-between gap-1.5 pb-1.5 border-b border-[#C49A52]/28">
              <span className="font-mono text-[9px] tracking-[0.1em] text-[#65121F]/66 tabular-nums">
                No. {indexLabel}
              </span>
              {hasCountry && (
                <span className="font-sans text-[10px] font-medium tracking-[0.02em] text-[#3C2522]/78 truncate">
                  {product.country}
                </span>
              )}
            </div>

            {/* Product identity & concise description */}
            <div className="relative z-10 my-auto py-1.5 space-y-1.5 text-left">
              <p className="font-sans text-[10.5px] font-medium tracking-[0.03em] text-[#8E1E2B] truncate">
                {product.brandName}
              </p>

              <h3 className="font-display font-semibold text-[16px] sm:text-[17px] leading-[1.14] tracking-[-0.015em] text-[#5F111E] line-clamp-2">
                {product.name}
              </h3>

              <div
                aria-hidden="true"
                className="w-7 h-[1px] bg-[#C49A52]/65"
              />

              {hasDescription && (
                <p className="font-sans text-[10.5px] sm:text-[11px] leading-[1.48] text-[#3C2522]/85 line-clamp-3">
                  {product.description}
                </p>
              )}
            </div>

            {/* Bottom actions */}
            <div className="relative z-10 pt-1.5 border-t border-[#C49A52]/28 flex items-center justify-between gap-1.5">
              <a
                href={productPath}
                tabIndex={isFlipped ? 0 : -1}
                onClick={handleDiscoverClick}
                className="inline-flex items-center gap-1 min-h-[34px] whitespace-nowrap shrink-0 font-sans text-[10.5px] font-medium tracking-[0.02em] text-[#5F111E] hover:text-[#8E1E2B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52] rounded-[2px]"
              >
                <span className="border-b border-[#C49A52]/80 pb-0.5">
                  Discover
                </span>
                <ArrowRight className="w-2.5 h-2.5 shrink-0" strokeWidth={1.75} />
              </a>

              <button
                type="button"
                tabIndex={isFlipped ? 0 : -1}
                onClick={handleTurnBackClick}
                {...liquidGlassPointerProps}
                aria-label={`Flip ${product.name} back to front`}
                className="ri-glass-control inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-full font-sans text-[10px] font-medium tracking-[0.02em] text-[#3C2522]/88 hover:text-[#6D1825] whitespace-nowrap shrink-0 cursor-pointer"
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

function ScrollSettlingFrame({
  index,
  progress,
  reducedMotion,
  children,
}: {
  index: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
  children: React.ReactNode;
}) {
  const slotStart = 0.2 + (index % 5) * 0.08;
  const slotEnd = Math.min(0.98, slotStart + 0.42);
  const settleTilt = index % 2 === 0 ? -2.2 : 2.2;

  const y = useTransform(progress, [slotStart, slotEnd], [reducedMotion ? 0 : 40, 0]);
  const rotate = useTransform(
    progress,
    [slotStart, slotEnd],
    [reducedMotion ? 0 : settleTilt, 0],
  );
  const opacity = useTransform(
    progress,
    [slotStart, Math.min(1, slotStart + 0.24)],
    [reducedMotion ? 1 : 0.12, 1],
  );

  return (
    <motion.div
      style={
        reducedMotion
          ? undefined
          : { y, rotate, opacity, transformOrigin: '50% 0%' }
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

  const [flippedId, setFlippedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [stageWidth, setStageWidth] = useState(1280);
  const [nearViewport, setNearViewport] = useState(() => handoverActive);
  const [sectionVisible, setSectionVisible] = useState(() => handoverActive);
  const [handoverSettled, setHandoverSettled] = useState(() => !handoverActive);

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const inertiaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const clipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const platePerspectiveRefs = useRef<(HTMLDivElement | null)[]>([]);
  const glassShellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imageWellRefs = useRef<(HTMLDivElement | null)[]>([]);
  const specimenContentRefs = useRef<(HTMLDivElement | null)[]>([]);

  const handoverFilamentRef = useRef<HTMLDivElement | null>(null);
  const handoverPaperRef = useRef<HTMLDivElement | null>(null);
  const handoverHeaderRef = useRef<HTMLDivElement | null>(null);
  const handoverHeadingMaskRef = useRef<HTMLSpanElement | null>(null);
  const handoverControlsRef = useRef<HTMLDivElement | null>(null);
  const handoverWireBarRef = useRef<HTMLDivElement | null>(null);
  const handoverVignetteLeftRef = useRef<HTMLDivElement | null>(null);
  const handoverVignetteRightRef = useRef<HTMLDivElement | null>(null);
  const handoverMountLeftRef = useRef<HTMLDivElement | null>(null);
  const handoverMountRightRef = useRef<HTMLDivElement | null>(null);
  const handoverLedgerRef = useRef<HTMLDivElement | null>(null);

  const handoverProgressRef = useRef<number>(handoverActive ? 0 : 1);
  const handoverSettledRef = useRef<boolean>(!handoverActive);

  // Continuous bidirectional scroll-linked entrance (Hero -> Gallery) and exit (Gallery -> Brands)
  const { scrollYProgress: enterProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.98', 'start 0.16'],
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
  const eyebrowY = useTransform(
    enterProgress,
    [0.04, 0.42],
    [reducedMotion ? 0 : 22, 0],
  );
  const eyebrowOpacity = useTransform(
    enterProgress,
    [0.04, 0.36],
    [reducedMotion ? 1 : 0, 1],
  );
  const headingMaskY = useTransform(
    enterProgress,
    [0.14, 0.56],
    [reducedMotion ? '0%' : '106%', '0%'],
  );
  const headingMaskOpacity = useTransform(
    enterProgress,
    [0.14, 0.34],
    [reducedMotion ? 1 : 0.05, 1],
  );
  const controlsY = useTransform(
    enterProgress,
    [0.26, 0.72],
    [reducedMotion ? 0 : 24, 0],
  );
  const controlsOpacity = useTransform(
    enterProgress,
    [0.26, 0.64],
    [reducedMotion ? 1 : 0, 1],
  );
  const wireScaleX = useTransform(
    enterProgress,
    [0.18, 0.66],
    [reducedMotion ? 1 : 0.64, 1],
  );
  const wireOpacity = useTransform(
    enterProgress,
    [0.18, 0.54],
    [reducedMotion ? 1 : 0, 1],
  );
  const wireEntranceY = useTransform(
    enterProgress,
    [0, 0.85],
    [reducedMotion ? 0 : 44, 0],
  );
  const wireEntranceOpacity = useTransform(
    enterProgress,
    [0, 0.72],
    [reducedMotion ? 1 : 0.35, 1],
  );
  const ledgerY = useTransform(
    enterProgress,
    [0.5, 0.94],
    [reducedMotion ? 0 : 20, 0],
  );
  const ledgerOpacity = useTransform(
    enterProgress,
    [0.5, 0.88],
    [reducedMotion ? 1 : 0, 1],
  );

  // Scroll-linked Gallery exit progression toward Curated Brand Portfolio
  const headerExitY = useTransform(
    exitProgress,
    [0, 1],
    [0, reducedMotion ? 0 : -32],
  );
  const headerExitOpacity = useTransform(
    exitProgress,
    [0.15, 1],
    [1, reducedMotion ? 1 : 0.32],
  );
  const stageExitY = useTransform(
    exitProgress,
    [0, 1],
    [0, reducedMotion ? 0 : -62],
  );
  const stageExitScale = useTransform(
    exitProgress,
    [0, 1],
    [1, reducedMotion ? 1 : 0.965],
  );
  const stageExitOpacity = useTransform(
    exitProgress,
    [0.18, 1],
    [1, reducedMotion ? 1 : 0.36],
  );

  // Live conveyor animation refs (60fps GPU-only updates, zero React re-renders per frame)
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const inertiaTiltRef = useRef(0);
  const scrollBoostRef = useRef(0);
  const targetOffsetRef = useRef<number | null>(null);
  const isVisibleRef = useRef(false);
  const lastSpotlightRef = useRef(0);

  const flippedIdRef = useRef<string | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const userPausedRef = useRef(false);
  const reducedMotionRef = useRef(reducedMotion);

  useEffect(() => {
    flippedIdRef.current = flippedId;
  }, [flippedId]);

  useEffect(() => {
    hoveredIdRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    userPausedRef.current = userPaused;
  }, [userPaused]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    lockedHorizontal: false,
    movedEnoughToCancelClick: false,
  });

  // Refined 20–25% smaller lightweight exhibition frames & restrained 10–15% depth scale
  const layout = useMemo(() => {
    if (stageWidth < 640) {
      return {
        slotStride: 202,
        frameWidth: 164,
        frameHeight: 216,
        stageHeight: 334,
        cruiseSpeed: 34,
        baseScale: 0.93,
        centerScaleBoost: 0.12, // 0.93 outer -> 1.05 center (~12.9% difference)
      };
    }
    if (stageWidth < 1024) {
      return {
        slotStride: 230,
        frameWidth: 180,
        frameHeight: 234,
        stageHeight: 360,
        cruiseSpeed: 42,
        baseScale: 0.93,
        centerScaleBoost: 0.13, // 0.93 outer -> 1.06 center (~14% difference)
      };
    }
    return {
      slotStride: 254,
      frameWidth: 196,
      frameHeight: 254,
      stageHeight: 390,
      cruiseSpeed: 48,
      baseScale: 0.93,
      centerScaleBoost: 0.14, // 0.93 outer -> 1.07 center (~15% max, ~11% vs immediate neighbors)
    };
  }, [stageWidth]);

  const layoutRef = useRef(layout);
  useEffect(() => {
    layoutRef.current = layout;
  }, [layout]);

  // Observe stage width
  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;

    const updateWidth = () => {
      if (node.clientWidth > 0) setStageWidth(node.clientWidth);
      handoverBridge?.onGalleryLayoutChange?.();
    };
    updateWidth();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }

    const observer = new ResizeObserver(updateWidth);
    observer.observe(node);
    return () => observer.disconnect();
  }, [handoverBridge]);

  useLayoutEffect(() => {
    if (!handoverBridge || reducedMotion) return;

    const setHandoverProgress = (rawP: number) => {
      const p = clamp01(rawP);
      handoverProgressRef.current = p;

      const settled = p >= 0.95;
      if (settled !== handoverSettledRef.current) {
        handoverSettledRef.current = settled;
        setHandoverSettled(settled);
        if (!settled && flippedIdRef.current) {
          setFlippedId(null);
          targetOffsetRef.current = null;
        }
      }

      const wPaper = smootherStep(0.50, 0.82, p);
      if (handoverPaperRef.current) {
        handoverPaperRef.current.style.opacity = (wPaper * 0.06).toFixed(4);
      }

      const wFilament = smootherStep(0.54, 0.72, p);
      if (handoverFilamentRef.current) {
        handoverFilamentRef.current.style.opacity = wFilament.toFixed(3);
        handoverFilamentRef.current.style.transform = `translateX(-50%) scaleY(${(0.12 + 0.88 * wFilament).toFixed(4)})`;
      }

      const wWireDraw = smootherStep(0.56, 0.76, p);
      const wWireAlpha = smootherStep(0.54, 0.64, p);
      if (handoverWireBarRef.current) {
        handoverWireBarRef.current.style.opacity = wWireAlpha.toFixed(3);
        handoverWireBarRef.current.style.transform = `scaleX(${wWireDraw.toFixed(4)})`;
      }

      const wMounts = smootherStep(0.70, 0.80, p);
      if (handoverMountLeftRef.current) handoverMountLeftRef.current.style.opacity = wMounts.toFixed(3);
      if (handoverMountRightRef.current) handoverMountRightRef.current.style.opacity = wMounts.toFixed(3);

      const wVignettes = smootherStep(0.72, 0.86, p);
      if (handoverVignetteLeftRef.current) handoverVignetteLeftRef.current.style.opacity = wVignettes.toFixed(3);
      if (handoverVignetteRightRef.current) handoverVignetteRightRef.current.style.opacity = wVignettes.toFixed(3);

      const wHeader = smootherStep(0.80, 0.96, p);
      if (handoverHeaderRef.current) {
        handoverHeaderRef.current.style.opacity = wHeader.toFixed(3);
        handoverHeaderRef.current.style.transform = `translate3d(0px, ${(22 * (1 - wHeader)).toFixed(2)}px, 0px)`;
      }
      const wHeadingMask = smootherStep(0.82, 0.97, p);
      if (handoverHeadingMaskRef.current) {
        handoverHeadingMaskRef.current.style.transform = `translate3d(0px, ${(104 * (1 - wHeadingMask)).toFixed(2)}%, 0px)`;
      }
      if (handoverControlsRef.current) {
        const wCtrl = smootherStep(0.84, 0.97, p);
        handoverControlsRef.current.style.opacity = wCtrl.toFixed(3);
        handoverControlsRef.current.style.transform = `translate3d(0px, ${(16 * (1 - wCtrl)).toFixed(2)}px, 0px)`;
        handoverControlsRef.current.style.pointerEvents = p >= 0.94 ? 'auto' : 'none';
      }

      const wLedger = smootherStep(0.84, 0.98, p);
      if (handoverLedgerRef.current) {
        handoverLedgerRef.current.style.opacity = wLedger.toFixed(3);
        handoverLedgerRef.current.style.transform = `translate3d(0px, ${(18 * (1 - wLedger)).toFixed(2)}px, 0px)`;
      }

      const isMobileStage = (stageRef.current?.clientWidth || window.innerWidth) < 640;
      const mappedSet = isMobileStage ? HERO_MOBILE_MAPPED_GALLERY_IDS : HERO_MAPPED_GALLERY_IDS;

      const wClip = smootherStep(0.60, 0.78, p);
      const wGlass = smootherStep(0.70, 0.84, p);
      const wSpecimenHero = smootherStep(0.80, 0.88, p);
      const wSpecimenExtra = smootherStep(0.76, 0.91, p);

      for (let i = 0; i < count; i++) {
        const prod = products[i];
        if (!prod) continue;
        const clipEl = clipRefs.current[i];
        if (clipEl) {
          clipEl.style.opacity = wClip.toFixed(3);
          clipEl.style.transform = `scaleY(${(0.28 + 0.72 * wClip).toFixed(4)})`;
        }
        const glassEl = glassShellRefs.current[i];
        if (glassEl) {
          glassEl.style.opacity = wGlass.toFixed(3);
          glassEl.style.transform = `scale(${(0.93 + 0.07 * wGlass).toFixed(4)})`;
        }
        const specimenEl = specimenContentRefs.current[i];
        if (specimenEl) {
          const isHeroMapped = mappedSet.has(prod.id);
          specimenEl.style.opacity = (isHeroMapped ? wSpecimenHero : wSpecimenExtra).toFixed(3);
        }
      }

      if (stageRef.current) {
        stageRef.current.style.pointerEvents = p >= 0.94 ? 'auto' : 'none';
      }
      if (sectionRef.current) {
        sectionRef.current.style.pointerEvents = p >= 0.94 ? 'auto' : 'none';
      }
    };

    const measureTargets = (containerEl: HTMLElement): Map<string, HangingSlotTarget> => {
      const targets = new Map<string, HangingSlotTarget>();
      const stageEl = stageRef.current;
      if (!stageEl || count === 0) return targets;

      const containerRect = containerEl.getBoundingClientRect();
      const stageRect = stageEl.getBoundingClientRect();
      const currentLayout = layoutRef.current;
      const width = stageEl.clientWidth || stageWidth;
      const halfWidth = width * 0.5;
      const loopLength = count * currentLayout.slotStride;
      const focusRadius = Math.max(240, width * 0.44);
      const cullBoundary = halfWidth + currentLayout.slotStride * 1.25;

      for (let i = 0; i < count; i++) {
        const prod = products[i];
        const plateEl = platePerspectiveRefs.current[i];
        const wellEl = imageWellRefs.current[i];
        if (!prod || !plateEl || !wellEl) continue;

        const dx0 = wrapSigned(i * currentLayout.slotStride, loopLength);
        const absDx = Math.abs(dx0);
        const norm = Math.min(1, absDx / focusRadius);
        const focus = Math.pow(Math.cos(norm * Math.PI * 0.5), 1.45);
        const slotScale = currentLayout.baseScale + focus * currentLayout.centerScaleBoost;
        const profile = HANGING_PROFILES[i % HANGING_PROFILES.length];

        const unscaledWellCenterY =
          plateEl.offsetTop + wellEl.offsetTop + wellEl.offsetHeight * 0.5;
        const centerX = stageRect.left - containerRect.left + halfWidth + dx0;
        const centerY = stageRect.top - containerRect.top + WIRE_AXIS_Y + unscaledWellCenterY * slotScale;

        targets.set(prod.id, {
          galleryId: prod.id,
          galleryIndex: i,
          dx0,
          centerX,
          centerY,
          imageWellWidth: wellEl.offsetWidth * slotScale,
          imageWellHeight: wellEl.offsetHeight * slotScale,
          slotScale,
          restTiltDeg: profile.restTiltDeg,
          isVisibleAtRest: absDx <= cullBoundary,
        });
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
  }, [handoverBridge, reducedMotion, count, products, stageWidth]);

  // Defer below-the-fold cutout decoding until approaching viewport, and pause animation when off-screen
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setNearViewport(true);
      isVisibleRef.current = true;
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
        const visible = Boolean(entries[0]?.isIntersecting);
        isVisibleRef.current = visible;
        setSectionVisible(visible);
      },
      { rootMargin: '120px 0px' },
    );
    visibilityObserver.observe(node);

    return () => {
      preloadObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  // Passive scroll listener gently nudges the brass-wire exhibition (zero scroll hijacking)
  useEffect(() => {
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      const nextY = window.scrollY;
      const deltaY = nextY - lastScrollY;
      lastScrollY = nextY;

      if (
        !isVisibleRef.current ||
        reducedMotionRef.current ||
        flippedIdRef.current ||
        dragRef.current.active
      ) {
        return;
      }

      const clampedDelta = Math.max(-60, Math.min(60, deltaY));
      scrollBoostRef.current = Math.max(
        -180,
        Math.min(180, scrollBoostRef.current + clampedDelta * 1.8)
      );
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape key returns any flipped frame cleanly to its front view
  useEffect(() => {
    if (!flippedId) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFlippedId(null);
        targetOffsetRef.current = null;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flippedId]);

  const glideToIndex = useCallback(
    (targetIdx: number) => {
      if (count === 0) return;
      const stride = layoutRef.current.slotStride;
      const loopLength = count * stride;
      const normalizedIdx = ((targetIdx % count) + count) % count;
      const current = offsetRef.current;
      const desiredMod = normalizedIdx * stride;
      const delta = wrapSigned(desiredMod - current, loopLength);
      targetOffsetRef.current = current + delta;
    },
    [count]
  );

  // Seamless 60fps continuous right-to-left loop — completely suspends rAF when off-screen or tab hidden
  useEffect(() => {
    if (count === 0) return;

    let rafId = 0;
    let running = false;
    let lastTimestamp = performance.now();

    const applyPositions = (now: number, advanceMotion: boolean) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const { slotStride, cruiseSpeed, baseScale, centerScaleBoost } =
        layoutRef.current;
      const width = stageRef.current?.clientWidth || stageWidth;
      const loopLength = count * slotStride;
      const halfWidth = width / 2;

      const isFlipped = Boolean(flippedIdRef.current);
      const isHovered = Boolean(hoveredIdRef.current);
      const isPaused = userPausedRef.current || reducedMotionRef.current;
      const isDragging =
        dragRef.current.active && dragRef.current.lockedHorizontal;

      let frameVelocityPxSec = 0;

      if (advanceMotion) {
        if (handoverActive && !handoverSettledRef.current) {
          // Smoothly return horizontal wire carousel to rest offset=0 whenever reversed back into handover
          scrollBoostRef.current = 0;
          targetOffsetRef.current = null;
          const recenterDiff = wrapSigned(-offsetRef.current, loopLength);
          if (Math.abs(recenterDiff) > 0.5) {
            const step = recenterDiff * Math.min(1, dt * 11);
            offsetRef.current += step;
            frameVelocityPxSec = step / dt;
            velocityRef.current = frameVelocityPxSec;
          } else {
            offsetRef.current = 0;
            velocityRef.current = 0;
            frameVelocityPxSec = 0;
          }
        } else if (isDragging) {
          frameVelocityPxSec = velocityRef.current;
        } else if (targetOffsetRef.current !== null) {
          const diff = targetOffsetRef.current - offsetRef.current;
          if (Math.abs(diff) < 0.6) {
            offsetRef.current = targetOffsetRef.current;
            targetOffsetRef.current = null;
            velocityRef.current = 0;
          } else {
            const step = diff * Math.min(1, dt * 8.5);
            offsetRef.current += step;
            frameVelocityPxSec = step / dt;
            velocityRef.current = frameVelocityPxSec;
          }
        } else {
          const baseTarget =
            isFlipped || isHovered || isPaused || !isVisibleRef.current
              ? 0
              : cruiseSpeed;

          const scrollContribution =
            isFlipped || isHovered ? 0 : scrollBoostRef.current;
          scrollBoostRef.current *= Math.pow(0.06, dt);
          if (Math.abs(scrollBoostRef.current) < 0.4) scrollBoostRef.current = 0;

          const targetVel = baseTarget + scrollContribution;
          velocityRef.current +=
            (targetVel - velocityRef.current) * Math.min(1, dt * 5.2);

          offsetRef.current += velocityRef.current * dt;
          frameVelocityPxSec = velocityRef.current;
        }
      }

      const desiredInertia = reducedMotionRef.current
        ? 0
        : Math.max(-3.6, Math.min(3.6, -frameVelocityPxSec * 0.015));
      inertiaTiltRef.current +=
        (desiredInertia - inertiaTiltRef.current) * Math.min(1, dt * 7);

      let closestIdx = 0;
      let closestDist = Number.POSITIVE_INFINITY;
      const focusRadius = Math.max(240, width * 0.44);
      const cullBoundary = halfWidth + slotStride * 1.25;

      for (let i = 0; i < count; i++) {
        const slotEl = slotRefs.current[i];
        if (!slotEl) continue;

        const dx = wrapSigned(i * slotStride - offsetRef.current, loopLength);
        const absDx = Math.abs(dx);

        if (absDx < closestDist) {
          closestDist = absDx;
          closestIdx = i;
        }

        const norm = Math.min(1, absDx / focusRadius);
        const focus = Math.pow(Math.cos(norm * Math.PI * 0.5), 1.45);
        const scale = baseScale + focus * centerScaleBoost;
        const opacity = absDx > cullBoundary ? 0 : 0.85 + focus * 0.15;

        const isThisFlipped = flippedIdRef.current === products[i]?.id;
        const isThisHovered = hoveredIdRef.current === products[i]?.id;
        const zIndex = isThisFlipped
          ? 70
          : isThisHovered
            ? 60
            : Math.round(10 + focus * 24);

        slotEl.style.transform = `translate3d(${(halfWidth + dx).toFixed(2)}px, 0, 0) translateX(-50%) scale(${scale.toFixed(4)})`;
        slotEl.style.opacity = opacity.toFixed(3);
        slotEl.style.zIndex = String(zIndex);
        slotEl.style.visibility =
          absDx > cullBoundary + 80 ? 'hidden' : 'visible';

        const inertiaEl = inertiaRefs.current[i];
        if (inertiaEl) {
          inertiaEl.style.transform = isThisFlipped
            ? 'rotate(0deg)'
            : `rotate(${inertiaTiltRef.current.toFixed(3)}deg)`;
        }
      }

      if (closestIdx !== lastSpotlightRef.current) {
        lastSpotlightRef.current = closestIdx;
        setSpotlightIndex(closestIdx);
      }
    };

    const tick = (now: number) => {
      if (!running) return;
      if (!isVisibleRef.current || document.hidden) {
        running = false;
        rafId = 0;
        return;
      }
      applyPositions(now, true);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (running || !isVisibleRef.current || document.hidden) return;
      running = true;
      lastTimestamp = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      running = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isVisibleRef.current) {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);

    // Synchronously place every specimen on the wire once before first paint
    applyPositions(lastTimestamp, false);
    if (sectionVisible && !document.hidden) {
      startLoop();
    }

    return () => {
      stopLoop();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [count, products, stageWidth, sectionVisible]);

  // Pointer & touch horizontal drag (vertical scroll passes through untouched)
  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const target = event.target as HTMLElement | null;
    if (target?.closest('a, button')) return;

    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: performance.now(),
      lockedHorizontal: false,
      movedEnoughToCancelClick: false,
    };
    targetOffsetRef.current = null;
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;

    const totalDx = event.clientX - drag.startX;
    const totalDy = event.clientY - drag.startY;

    if (!drag.lockedHorizontal) {
      if (Math.abs(totalDx) < 6 && Math.abs(totalDy) < 6) return;
      if (Math.abs(totalDy) > Math.abs(totalDx)) {
        drag.active = false;
        return;
      }
      drag.lockedHorizontal = true;
      drag.movedEnoughToCancelClick = true;
      if (flippedIdRef.current) {
        setFlippedId(null);
      }
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore capture errors
      }
    }

    const now = performance.now();
    const stepDx = event.clientX - drag.lastX;
    const dt = Math.max(0.008, (now - drag.lastTime) / 1000);

    offsetRef.current -= stepDx;
    velocityRef.current = Math.max(-680, Math.min(680, -stepDx / dt));

    drag.lastX = event.clientX;
    drag.lastTime = now;
  };

  const handlePointerUpOrCancel = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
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

    window.setTimeout(() => {
      dragRef.current.movedEnoughToCancelClick = false;
    }, 60);
  };

  const handleSelectFrame = useCallback(
    (id: string, index: number) => {
      if (dragRef.current.movedEnoughToCancelClick) return;
      setFlippedId((prev) => {
        if (prev === id) {
          targetOffsetRef.current = null;
          return null;
        }
        glideToIndex(index);
        return id;
      });
    },
    [glideToIndex]
  );

  const handleStep = useCallback(
    (delta: -1 | 1) => {
      setFlippedId(null);
      glideToIndex(lastSpotlightRef.current + delta);
    },
    [glideToIndex]
  );

  const handleTogglePlayPause = useCallback(() => {
    if (flippedIdRef.current) {
      setFlippedId(null);
      targetOffsetRef.current = null;
      setUserPaused(false);
      return;
    }
    targetOffsetRef.current = null;
    setUserPaused((prev) => !prev);
  }, []);

  const handleDiscover = useCallback(
    (path: string) => {
      onNavigate(path);
    },
    [onNavigate]
  );

  if (count === 0) return null;

  const activeProduct = products[spotlightIndex] ?? products[0];
  const isMotionPaused =
    userPaused || Boolean(flippedId) || reducedMotion || (handoverActive && !handoverSettled);

  const controlsInner = (
    <div className="flex items-center gap-2.5 shrink-0">
      <button
        type="button"
        onClick={() => handleStep(-1)}
        {...liquidGlassPointerProps}
        aria-label="Previous product on wire"
        className="ri-glass-control w-11 h-11 rounded-full text-[#6D1825] flex items-center justify-center cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.65} />
      </button>

      <button
        type="button"
        onClick={handleTogglePlayPause}
        {...liquidGlassPointerProps}
        aria-label={
          isMotionPaused
            ? 'Resume exhibition movement'
            : 'Pause exhibition movement'
        }
        aria-pressed={userPaused}
        className="ri-glass-control w-11 h-11 rounded-full text-[#6D1825] flex items-center justify-center cursor-pointer"
      >
        {isMotionPaused ? (
          <Play className="w-3.5 h-3.5 translate-x-[0.5px]" strokeWidth={1.7} />
        ) : (
          <Pause className="w-3.5 h-3.5" strokeWidth={1.7} />
        )}
      </button>

      <button
        type="button"
        onClick={() => handleStep(1)}
        {...liquidGlassPointerProps}
        aria-label="Next product on wire"
        className="ri-glass-control w-11 h-11 rounded-full text-[#6D1825] flex items-center justify-center cursor-pointer"
      >
        <ArrowRight className="w-4 h-4" strokeWidth={1.65} />
      </button>
    </div>
  );

  const ledgerInner = (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
        <span className="font-mono text-[11px] font-medium tracking-[0.12em] text-[#5F111E] tabular-nums shrink-0">
          {formatExhibitionIndex(spotlightIndex)} / {formatExhibitionIndex(count - 1)}
        </span>

        <span aria-hidden="true" className="w-[1px] h-3.5 bg-[#C49A52]/48 shrink-0" />

        <span className="font-sans text-[12px] font-medium tracking-[0.02em] text-[#8E1E2B] shrink-0">
          {activeProduct.brandName}
        </span>

        <span aria-hidden="true" className="w-[1px] h-3.5 bg-[#C49A52]/40 shrink-0" />

        <span className="font-display text-[17.5px] sm:text-[18.5px] font-semibold text-[#5F111E] truncate">
          {activeProduct.name}
        </span>

        {isCleanMetadata(activeProduct.country) && (
          <>
            <span
              aria-hidden="true"
              className="hidden sm:inline-block w-[1px] h-3.5 bg-[#C49A52]/40 shrink-0"
            />
            <span className="font-sans text-[12px] text-[#3C2522]/85 shrink-0">
              {activeProduct.country}
            </span>
          </>
        )}
      </div>

      <span className="font-sans text-[12px] text-[#3C2522]/82 shrink-0">
        {flippedId
          ? 'Reverse view · Select frame or press Esc to resume'
          : 'Drag wire · Select any glass frame to inspect'}
      </span>
    </>
  );

  return (
    <section
      ref={sectionRef}
      id="vintage-hanging-gallery"
      aria-label="Vintage Glass Hanging Product Gallery"
      className={`relative overflow-x-clip ${
        handoverActive
          ? 'min-h-[100svh] flex flex-col justify-center py-20 sm:py-22 lg:py-24 bg-transparent'
          : 'pt-20 sm:pt-24 lg:pt-28 pb-20 sm:pb-24 lg:pb-28 bg-[linear-gradient(180deg,#F5EAD8_0%,#F2E6D5_48%,#ECE0CC_100%)]'
      } text-[#3C2522] ${className}`}
    >
      {/* Continuous antique-brass vertical filament connecting the Hero directly into the Showroom */}
      {handoverActive ? (
        <div
          ref={handoverFilamentRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 z-20 flex flex-col items-center origin-top will-change-transform"
        >
          <span className="w-[1.5px] h-10 sm:h-12 lg:h-14 bg-gradient-to-b from-[#C49A52]/85 via-[#B48A42]/65 to-[#C49A52]/25" />
          <span className="w-2 h-2 -mt-0.5 rounded-full bg-[radial-gradient(circle_at_35%_35%,#F7E5B4_0%,#C49A52_58%,#6B4D1E_100%)] border border-[#5F4318]/45 shadow-[0_2px_4px_rgba(60,37,34,0.22)]" />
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
          <span className="w-[1.5px] h-10 sm:h-12 lg:h-14 bg-gradient-to-b from-[#C49A52]/85 via-[#B48A42]/65 to-[#C49A52]/25" />
          <span className="w-2 h-2 -mt-0.5 rounded-full bg-[radial-gradient(circle_at_35%_35%,#F7E5B4_0%,#C49A52_58%,#6B4D1E_100%)] border border-[#5F4318]/45 shadow-[0_2px_4px_rgba(60,37,34,0.22)]" />
        </motion.div>
      )}

      {/* Subtle archival cotton-paper wall texture */}
      <div
        ref={handoverActive ? handoverPaperRef : undefined}
        aria-hidden="true"
        className={`ri-vintage-paper-grain pointer-events-none absolute inset-0 mix-blend-multiply ${
          handoverActive ? '' : 'opacity-[0.06]'
        }`}
      />

      {/* Warm amber-champagne atelier daylight continuation flowing down from the Hero */}
      {!handoverActive && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_28%_at_50%_0%,rgba(208,154,82,0.12)_0%,rgba(245,234,216,0)_78%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(155deg,rgba(255,251,245,0.34)_0%,rgba(242,230,213,0)_64%)]"
          />
        </>
      )}

      {/* Editorial Exhibition Header — generous top clearance away from navbar & wire */}
      <motion.div
        style={
          reducedMotion
            ? undefined
            : { y: headerExitY, opacity: headerExitOpacity }
        }
        className={`relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 ${
          handoverActive ? 'mb-7 sm:mb-9 lg:mb-11' : 'mb-10 sm:mb-12 lg:mb-14'
        } will-change-transform`}
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#C49A52]/32">
          <div
            ref={handoverActive ? handoverHeaderRef : undefined}
            className="space-y-2 max-w-2xl will-change-transform"
          >
            {handoverActive ? (
              <p className="font-sans text-[12.5px] font-medium tracking-[0.04em] text-[#8E1E2B]">
                Confectionery Showroom
              </p>
            ) : (
              <motion.p
                style={
                  reducedMotion
                    ? undefined
                    : { y: eyebrowY, opacity: eyebrowOpacity }
                }
                className="font-sans text-[12.5px] font-medium tracking-[0.04em] text-[#8E1E2B]"
              >
                Confectionery Showroom
              </motion.p>
            )}

            <h2 className="font-display font-semibold text-[clamp(2rem,3.6vw,3rem)] leading-[1.06] tracking-[-0.02em] text-[#5F111E]">
              <span className="block overflow-hidden pb-[0.06em] -mb-[0.06em]">
                {handoverActive ? (
                  <span
                    ref={handoverHeadingMaskRef}
                    className="block will-change-transform"
                  >
                    The Hanging Tasting Gallery
                  </span>
                ) : (
                  <motion.span
                    style={
                      reducedMotion
                        ? { display: 'block' }
                        : {
                            display: 'block',
                            y: headingMaskY,
                            opacity: headingMaskOpacity,
                          }
                    }
                  >
                    The Hanging Tasting Gallery
                  </motion.span>
                )}
              </span>
            </h2>
          </div>

          {handoverActive ? (
            <div
              ref={handoverControlsRef}
              className="flex flex-wrap items-center justify-start md:justify-end gap-4 sm:gap-6 will-change-transform"
            >
              {controlsInner}
            </div>
          ) : (
            <motion.div
              style={
                reducedMotion
                  ? undefined
                  : { y: controlsY, opacity: controlsOpacity }
              }
              className="flex flex-wrap items-center justify-start md:justify-end gap-4 sm:gap-6"
            >
              {controlsInner}
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* ====================================================================
          ONE CONTINUOUS EDGE-TO-EDGE ANTIQUE-BRASS WIRE & MOVING EXHIBITION
          ==================================================================== */}
      <motion.div
        style={
          reducedMotion
            ? undefined
            : { y: stageExitY, scale: stageExitScale, opacity: stageExitOpacity }
        }
        className="relative z-10 w-full will-change-transform"
      >
        <motion.div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          className="relative w-full overflow-hidden select-none cursor-grab active:cursor-grabbing my-2 sm:my-4 will-change-transform"
          style={
            handoverActive
              ? {
                  height: `${layout.stageHeight}px`,
                  touchAction: 'pan-y',
                }
              : {
                  height: `${layout.stageHeight}px`,
                  touchAction: 'pan-y',
                  y: wireEntranceY,
                  opacity: wireEntranceOpacity,
                }
          }
        >
          {/* Subtle edge wall vignette so entering & exiting pieces emerge naturally */}
          <div
            ref={handoverActive ? handoverVignetteLeftRef : undefined}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 lg:w-24 z-40"
            style={{
              background:
                'linear-gradient(90deg, #F2E6D5 0%, rgba(242,230,213,0.72) 28%, rgba(242,230,213,0.34) 60%, rgba(242,230,213,0) 100%)',
            }}
          />
          <div
            ref={handoverActive ? handoverVignetteRightRef : undefined}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 lg:w-24 z-40"
            style={{
              background:
                'linear-gradient(270deg, #F2E6D5 0%, rgba(242,230,213,0.72) 28%, rgba(242,230,213,0.34) 60%, rgba(242,230,213,0) 100%)',
            }}
          />

          {/* ONE Continuous Horizontal Antique-Brass Wire stretching edge-to-edge */}
          {handoverActive ? (
            <div
              aria-hidden="true"
              className="absolute inset-x-0 z-10 pointer-events-none"
              style={{ top: `${WIRE_AXIS_Y}px` }}
            >
              <div
                ref={handoverWireBarRef}
                className="origin-center will-change-transform"
              >
                <div className="ri-brass-wire w-full" />
                <div className="ri-brass-wire-shadow w-full mt-2" />
              </div>
              <div ref={handoverMountLeftRef}>
                <BrassWallMount side="left" />
              </div>
              <div ref={handoverMountRightRef}>
                <BrassWallMount side="right" />
              </div>
            </div>
          ) : (
            <motion.div
              aria-hidden="true"
              className="absolute inset-x-0 z-10 pointer-events-none will-change-transform"
              style={{
                top: `${WIRE_AXIS_Y}px`,
                ...(reducedMotion
                  ? {}
                  : {
                      scaleX: wireScaleX,
                      opacity: wireOpacity,
                      transformOrigin: '50% 50%',
                    }),
              }}
            >
              <div className="ri-brass-wire w-full" />
              <div className="ri-brass-wire-shadow w-full mt-2" />
              <BrassWallMount side="left" />
              <BrassWallMount side="right" />
            </motion.div>
          )}

          {/* Continuous Moving Ring of Suspended Glass Photographs */}
          {products.map((product, index) => {
            const resolvedSrc =
              TRANSPARENT_ASSET_OVERRIDES[product.id] ?? product.image ?? '';

            return (
              <div
                key={product.id}
                ref={(el) => {
                  slotRefs.current[index] = el;
                }}
                className="absolute left-0 will-change-transform"
                style={{
                  top: `${WIRE_AXIS_Y}px`,
                  transformOrigin: '50% 0%',
                }}
              >
                <div
                  ref={(el) => {
                    inertiaRefs.current[index] = el;
                  }}
                  style={{ transformOrigin: '50% 0%' }}
                  className="will-change-transform"
                >
                  <ScrollSettlingFrame
                    index={index}
                    progress={enterProgress}
                    reducedMotion={reducedMotion || handoverActive}
                  >
                    <HangingSpecimenPlate
                      product={product}
                      displayImageSrc={resolvedSrc}
                      index={index}
                      profile={HANGING_PROFILES[index % HANGING_PROFILES.length]}
                      frameWidth={layout.frameWidth}
                      frameHeight={layout.frameHeight}
                      isFlipped={flippedId === product.id}
                      isSpotlight={spotlightIndex === index}
                      shouldLoadImage={nearViewport}
                      isSectionVisible={sectionVisible}
                      reducedMotion={reducedMotion}
                      handoverActive={handoverActive}
                      handoverSettled={handoverSettled}
                      onClipRef={(node) => {
                        clipRefs.current[index] = node;
                      }}
                      onPlatePerspectiveRef={(node) => {
                        platePerspectiveRefs.current[index] = node;
                      }}
                      onGlassShellRef={(node) => {
                        glassShellRefs.current[index] = node;
                      }}
                      onImageWellRef={(node) => {
                        imageWellRefs.current[index] = node;
                      }}
                      onSpecimenContentRef={(node) => {
                        specimenContentRefs.current[index] = node;
                      }}
                      onHoverChange={setHoveredId}
                      onSelectFrame={handleSelectFrame}
                      onDiscover={handleDiscover}
                      onStep={handleStep}
                    />
                  </ScrollSettlingFrame>
                </div>
              </div>
            );
          })}
        </motion.div>
      </motion.div>

      {/* Refined Archival Exhibition Ledger Strip */}
      <motion.div
        style={
          reducedMotion
            ? undefined
            : { y: headerExitY, opacity: headerExitOpacity }
        }
        className={`relative z-20 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 ${
          handoverActive ? 'mt-5 sm:mt-7' : 'mt-7 sm:mt-9'
        }`}
      >
        {handoverActive ? (
          <div
            ref={handoverLedgerRef}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#C49A52]/32 will-change-transform"
          >
            {ledgerInner}
          </div>
        ) : (
          <motion.div
            style={
              reducedMotion ? undefined : { y: ledgerY, opacity: ledgerOpacity }
            }
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#C49A52]/32"
          >
            {ledgerInner}
          </motion.div>
        )}
      </motion.div>
    </section>
  );
}
