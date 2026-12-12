import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type PanInfo,
} from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { refineCutoutEdges } from '../utils/transparentCutout';

interface RatanImpexHeroProps {
  onExplorePortfolio?: () => void;
  onGetInTouch?: () => void;
  onSelectProduct?: (productPath: string) => void;
}

interface AmbientGoldMote {
  id: string;
  top: string;
  left: string;
  size: number;
  peakOpacity: number;
  duration: string;
  delay: string;
  driftClass: 'ri-gold-mote-a' | 'ri-gold-mote-b' | 'ri-gold-mote-c';
  tone: string;
  desktopOnly?: boolean;
}

/**
 * Curated, barely-perceptible matte champagne-gold dust motes drifting organically
 * through studio light. Strictly low count & restrained opacity — never bright or noisy.
 */
const AMBIENT_GOLD_MOTES: readonly AmbientGoldMote[] = [
  { id: 'm1', top: '18%', left: '14%', size: 2.5, peakOpacity: 0.32, duration: '23s', delay: '-4s', driftClass: 'ri-gold-mote-a', tone: '#C49A52' },
  { id: 'm2', top: '26%', left: '78%', size: 3, peakOpacity: 0.28, duration: '27s', delay: '-11s', driftClass: 'ri-gold-mote-b', tone: '#D4B070' },
  { id: 'm3', top: '42%', left: '28%', size: 2, peakOpacity: 0.24, duration: '21s', delay: '-16s', driftClass: 'ri-gold-mote-c', tone: '#C49A52', desktopOnly: true },
  { id: 'm4', top: '34%', left: '64%', size: 2.5, peakOpacity: 0.3, duration: '29s', delay: '-7s', driftClass: 'ri-gold-mote-a', tone: '#DFC28D' },
  { id: 'm5', top: '62%', left: '19%', size: 3, peakOpacity: 0.26, duration: '25s', delay: '-19s', driftClass: 'ri-gold-mote-b', tone: '#C49A52' },
  { id: 'm6', top: '56%', left: '84%', size: 2.5, peakOpacity: 0.34, duration: '24s', delay: '-3s', driftClass: 'ri-gold-mote-a', tone: '#D4B070' },
  { id: 'm7', top: '74%', left: '38%', size: 2, peakOpacity: 0.24, duration: '31s', delay: '-14s', driftClass: 'ri-gold-mote-c', tone: '#C49A52' },
  { id: 'm8', top: '14%', left: '52%', size: 2.5, peakOpacity: 0.28, duration: '26s', delay: '-21s', driftClass: 'ri-gold-mote-b', tone: '#DFC28D' },
  { id: 'm9', top: '78%', left: '71%', size: 3.5, peakOpacity: 0.22, duration: '28s', delay: '-9s', driftClass: 'ri-gold-mote-a', tone: '#C49A52' },
  { id: 'm10', top: '48%', left: '46%', size: 2, peakOpacity: 0.2, duration: '19s', delay: '-12s', driftClass: 'ri-gold-mote-c', tone: '#D4B070', desktopOnly: true },
];

interface StudioProductCutout {
  id: string;
  brand: string;
  name: string;
  origin: string;
  alt: string;
  src: string;
  productPath: string;
  /** Normalized approximate anchor center (0..1) for radial sibling repulsion */
  anchorX: number;
  anchorY: number;
  /** Unified responsive positioning & sizing across 360px mobile, 768px tablet, and 1024px–1920px desktop */
  positionClass: string;
  /** Resting organic studio rotation in degrees */
  rotate: number;
  /** Visual depth plane: 0.5 = background layer, 0.85 = mid layer, 1.12 = foreground */
  depth: number;
  /** Stacking order (background behind subtle accents, never obstructing headline z-30) */
  zIndex: number;
  /** Entrance slide vector */
  enterX: number;
  enterY: number;
  /** Individual GPU-accelerated CSS floating choreography class */
  floatClass: string;
  /** Unique float cycle duration in seconds (4–8s range) */
  floatDuration: number;
  /** Negative starting phase offset in seconds so products float organically out of sync */
  floatDelay: number;
  /** Scroll parallax drift (px) as visitor scrolls into the next section */
  scrollShiftY: number;
  /** Keep compact lg (1024px) desktop airy while displaying on mobile/tablet & xl+ desktop */
  hideOnCompactDesktop?: boolean;
}

/**
 * 8 verified, 100% transparent PNG product cutouts from Ratan Impex's existing catalogue.
 * Floating freely around the central RATAN IMPEX editorial headline on desktop, tablet, and mobile.
 */
const STUDIO_PRODUCTS: readonly StudioProductCutout[] = [
  // LEFT STUDIO ARC
  {
    id: 'roshen-dark-56',
    brand: 'Roshen',
    name: 'Special 56% Dark Chocolate',
    origin: 'Ukraine',
    alt: 'Roshen Special 56% True Dark Chocolate Bar',
    src: '/products/roshen/special-dark-chocolate-brut-56.png',
    productPath: '/our-products/roshen/special-dark-chocolate-brut-56/',
    anchorX: 0.08,
    anchorY: 0.2,
    positionClass:
      'top-[3.5%] left-[3%] w-[58px] min-[390px]:w-[64px] min-[430px]:w-[70px] sm:top-[4%] sm:left-[5%] sm:w-[86px] md:top-[5.5%] md:left-[3%] md:w-[88px] lg:top-[7%] lg:left-[3%] xl:left-[4.2%] lg:w-[108px] xl:w-[132px] 2xl:w-[148px]',
    rotate: -11,
    depth: 1.04,
    zIndex: 22,
    enterX: -36,
    enterY: -24,
    floatClass: 'ri-float-roshen',
    floatDuration: 5.8,
    floatDelay: -1.2,
    scrollShiftY: -90,
  },
  {
    id: 'julies-oat-25',
    brand: "Julie's",
    name: 'Oat 25 Chocolate Hazelnut',
    origin: 'Malaysia',
    alt: "Julie's Oat 25 Chocolate Hazelnut Biscuits",
    src: '/products/julies/oat-25-chocolate-hazelnut.png',
    productPath: '/our-products/julies/oat-25-chocolate-hazelnut/',
    anchorX: 0.22,
    anchorY: 0.16,
    positionClass:
      'top-[2%] left-[23.5%] w-[90px] min-[390px]:w-[98px] min-[430px]:w-[108px] sm:top-[2.5%] sm:left-[24%] sm:w-[126px] md:top-[3.5%] md:left-[22%] md:w-[122px] xl:top-[9%] xl:left-[15.5%] 2xl:left-[17%] xl:w-[166px] 2xl:w-[194px]',
    rotate: 7,
    depth: 0.56,
    zIndex: 14,
    enterX: -24,
    enterY: -30,
    floatClass: 'ri-float-julies',
    floatDuration: 7.4,
    floatDelay: -3.1,
    scrollShiftY: -45,
    hideOnCompactDesktop: true,
  },
  {
    id: 'chiko-cream-fudge',
    brand: 'Chiko',
    name: 'Traditional Cream Fudge',
    origin: 'Poland',
    alt: 'Chiko Cream Fudge Made in Poland',
    src: '/assets/hero/milami_cream_fudge.png',
    productPath: '/our-products/chiko/cream-fudge/',
    anchorX: 0.08,
    anchorY: 0.53,
    positionClass:
      'bottom-[15%] left-[2.5%] w-[72px] min-[390px]:w-[78px] min-[430px]:w-[86px] sm:bottom-[15%] sm:left-[4%] sm:w-[106px] md:bottom-auto md:top-[42%] md:left-[2%] md:w-[104px] lg:top-[41%] lg:left-[1.8%] xl:left-[3%] lg:w-[132px] xl:w-[162px] 2xl:w-[182px]',
    rotate: -7,
    depth: 0.88,
    zIndex: 19,
    enterX: -40,
    enterY: 12,
    floatClass: 'ri-float-chiko',
    floatDuration: 4.9,
    floatDelay: -2.9,
    scrollShiftY: -65,
  },
  {
    id: 'roshen-konafetto',
    brand: 'Roshen',
    name: 'Konafetto Hazelnut Wafers',
    origin: 'Ukraine',
    alt: 'Roshen Konafetto Hazelnut Rolled Wafers',
    src: '/products/roshen/konafetto-hazelnut.png',
    productPath: '/our-products/roshen/konafetto-hazelnut/',
    anchorX: 0.19,
    anchorY: 0.82,
    positionClass:
      'bottom-[2.5%] left-[21%] w-[108px] min-[390px]:w-[118px] min-[430px]:w-[130px] sm:bottom-[3%] sm:left-[23%] sm:w-[152px] md:bottom-[4%] md:left-[5%] md:w-[148px] lg:bottom-[4.5%] lg:left-[6.5%] xl:left-[10.5%] lg:w-[176px] xl:w-[224px] 2xl:w-[252px]',
    rotate: -5,
    depth: 1.12,
    zIndex: 24,
    enterX: -32,
    enterY: 30,
    floatClass: 'ri-float-konafetto',
    floatDuration: 6.5,
    floatDelay: -3.8,
    scrollShiftY: -115,
  },

  // RIGHT STUDIO ARC
  {
    id: 'coco-royal-red-grape',
    brand: 'Coco Royal',
    name: 'Red Grape Basil Seed Drink',
    origin: 'Thailand',
    alt: 'Coco Royal Red Grape Basil Seed Drink Glass Bottle',
    src: '/products/coco-royal/red-grape-basil-seed-drink.png',
    productPath: '/our-products/coco-royal/red-grape-basil-seed-drink/',
    anchorX: 0.92,
    anchorY: 0.2,
    positionClass:
      'top-[2.5%] right-[3.5%] w-[50px] min-[390px]:w-[55px] min-[430px]:w-[60px] sm:top-[3.5%] sm:right-[5.5%] sm:w-[74px] md:top-[5%] md:right-[3.5%] md:w-[76px] lg:top-[5.5%] lg:right-[4%] xl:right-[5%] lg:w-[94px] xl:w-[114px] 2xl:w-[128px]',
    rotate: 10,
    depth: 1.02,
    zIndex: 22,
    enterX: 36,
    enterY: -24,
    floatClass: 'ri-float-cocoroyal',
    floatDuration: 6.2,
    floatDelay: -2.4,
    scrollShiftY: -88,
  },
  {
    id: 'nabil-nutgestive',
    brand: 'Nabil',
    name: 'Nutgestive Almond & Cashew',
    origin: 'Oman',
    alt: 'Nabil Nutgestive Almond and Cashew Biscuits',
    src: '/products/nahil/nutgestive-almond-and-cashew-biscuits.png',
    productPath: '/our-products/nabil/nutgestive-almond-and-cashew-biscuits/',
    anchorX: 0.78,
    anchorY: 0.16,
    positionClass:
      'top-[2.5%] right-[21%] w-[90px] min-[390px]:w-[98px] min-[430px]:w-[108px] sm:top-[3%] sm:right-[22%] sm:w-[126px] md:top-[4%] md:right-[21%] md:w-[124px] xl:top-[10%] xl:right-[15%] 2xl:right-[16.5%] xl:w-[174px] 2xl:w-[206px]',
    rotate: -6,
    depth: 0.54,
    zIndex: 14,
    enterX: 24,
    enterY: -30,
    floatClass: 'ri-float-nutgestive',
    floatDuration: 6.9,
    floatDelay: -4.6,
    scrollShiftY: -42,
    hideOnCompactDesktop: true,
  },
  {
    id: 'captain-dolphin-konjac',
    brand: 'Captain Dolphin',
    name: 'Konjac Jelly Mango',
    origin: 'Malaysia',
    alt: 'Captain Dolphin Konjac Jelly Mango Pack',
    src: '/products/captain-dolphin/konjac-jelly-cup-mango.png',
    productPath: '/our-products/captain-dolphin/konjac-jelly-cup-mango/',
    anchorX: 0.91,
    anchorY: 0.54,
    positionClass:
      'bottom-[14.5%] right-[2.5%] w-[74px] min-[390px]:w-[82px] min-[430px]:w-[90px] sm:bottom-[15%] sm:right-[4%] sm:w-[110px] md:bottom-auto md:top-[42%] md:right-[2%] md:w-[108px] lg:top-[41%] lg:right-[1.8%] xl:right-[3%] lg:w-[138px] xl:w-[168px] 2xl:w-[188px]',
    rotate: 8,
    depth: 0.9,
    zIndex: 19,
    enterX: 40,
    enterY: 12,
    floatClass: 'ri-float-dolphin',
    floatDuration: 5.3,
    floatDelay: -0.8,
    scrollShiftY: -68,
  },
  {
    id: 'milami-juicy-crush',
    brand: 'Milami',
    name: 'Juicy Crush Mango',
    origin: 'Thailand',
    alt: 'Milami Juicy Crush Mango Fruit Drink Bottle',
    src: '/products/milami/juicy-crush-mango.png',
    productPath: '/our-products/milami/juicy-crush-mango/',
    anchorX: 0.82,
    anchorY: 0.82,
    positionClass:
      'bottom-[2.5%] right-[24%] w-[54px] min-[390px]:w-[59px] min-[430px]:w-[65px] sm:bottom-[3%] sm:right-[26%] sm:w-[76px] md:bottom-[4%] md:right-[7%] md:w-[78px] lg:bottom-[4.5%] lg:right-[9.5%] xl:right-[13.5%] lg:w-[94px] xl:w-[112px] 2xl:w-[126px]',
    rotate: -9,
    depth: 1.08,
    zIndex: 24,
    enterX: 32,
    enterY: 30,
    floatClass: 'ri-float-milami',
    floatDuration: 7.8,
    floatDelay: -5.2,
    scrollShiftY: -108,
  },
] as const;

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface LiquidGlassPlaneProps {
  className: string;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  scrollProgress: MotionValue<number>;
  depth: number;
  rotate: number;
  scrollShiftY: number;
  lit: boolean;
  prefersReducedMotion: boolean;
  highlightSide: 'left' | 'right' | 'top';
  delay?: number;
}

/**
 * Physical champagne-crystal architectural glass plate floating behind product cutouts.
 * Uses compositor-only parallax and cursor-reactive specular sheen (zero React re-renders).
 */
function LiquidGlassArchitecturalPlane({
  className,
  mouseX,
  mouseY,
  scrollProgress,
  depth,
  rotate,
  scrollShiftY,
  lit,
  prefersReducedMotion,
  highlightSide,
  delay = 0.14,
}: LiquidGlassPlaneProps) {
  const parallaxRangeX = prefersReducedMotion ? 0 : 18 * depth;
  const parallaxRangeY = prefersReducedMotion ? 0 : 12 * depth;
  const paneX = useTransform(mouseX, [-0.5, 0.5], [-parallaxRangeX, parallaxRangeX]);
  const paneY = useTransform(mouseY, [-0.5, 0.5], [-parallaxRangeY, parallaxRangeY]);

  // Optical specular highlight glides subtly across the glass bevel as cursor moves
  const sheenX = useTransform(mouseX, [-0.5, 0.5], prefersReducedMotion ? [0, 0] : [-38, 38]);
  const sheenY = useTransform(mouseY, [-0.5, 0.5], prefersReducedMotion ? [0, 0] : [-28, 28]);

  const scrollY = useTransform(
    scrollProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : scrollShiftY],
  );
  const scrollOpacity = useTransform(
    scrollProgress,
    [0, 0.72, 1],
    [1, 0.86, prefersReducedMotion ? 1 : 0.22],
  );

  return (
    <motion.div
      aria-hidden="true"
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 1.05,
        delay: prefersReducedMotion ? 0 : delay,
        ease: EDITORIAL_EASE,
      }}
      style={{ y: scrollY, opacity: scrollOpacity }}
      className={`pointer-events-none absolute ${className} will-change-transform`}
    >
      <motion.div
        data-lit={lit ? 'true' : 'false'}
        style={{ x: paneX, y: paneY, rotate }}
        className="ri-glass-panel w-full h-full rounded-[28px] will-change-transform"
      >
        {/* Restrained cursor-tracked studio specular refraction inside the glass */}
        <motion.div
          style={{ x: sheenX, y: sheenY }}
          className={`pointer-events-none absolute -inset-10 will-change-transform transition-opacity duration-500 ${
            lit ? 'opacity-65' : 'opacity-40'
          }`}
        >
          <div
            className="w-full h-full"
            style={{
              background:
                highlightSide === 'left'
                  ? 'radial-gradient(ellipse 64% 54% at 30% 22%, rgba(255, 250, 243, 0.36) 0%, rgba(196, 154, 82, 0.09) 44%, rgba(255, 249, 240, 0) 72%)'
                  : highlightSide === 'right'
                    ? 'radial-gradient(ellipse 64% 54% at 70% 22%, rgba(255, 250, 243, 0.36) 0%, rgba(196, 154, 82, 0.09) 44%, rgba(255, 249, 240, 0) 72%)'
                    : 'radial-gradient(ellipse 56% 78% at 50% 18%, rgba(255, 250, 243, 0.32) 0%, rgba(196, 154, 82, 0.08) 46%, rgba(255, 249, 240, 0) 76%)',
            }}
          />
        </motion.div>

        {/* Crisp specular bevel hairline along selected upper edge */}
        <div
          className="pointer-events-none absolute inset-x-8 top-0 h-[1px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(255,249,240,0) 0%, rgba(255,250,243,0.88) 48%, rgba(255,249,240,0) 100%)',
          }}
        />

        {/* Delicate vertical bevel reflection along outer architectural edge */}
        {highlightSide === 'left' && (
          <div
            className="pointer-events-none absolute left-0 inset-y-10 w-[1px]"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,249,240,0) 0%, rgba(255,249,240,0.78) 40%, rgba(196,154,82,0.3) 100%)',
            }}
          />
        )}
        {highlightSide === 'right' && (
          <div
            className="pointer-events-none absolute right-0 inset-y-10 w-[1px]"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,249,240,0) 0%, rgba(255,249,240,0.78) 40%, rgba(196,154,82,0.3) 100%)',
            }}
          />
        )}

        {/* Restrained antique-gold lower refraction edge */}
        <div
          className="pointer-events-none absolute inset-x-10 bottom-0 h-[1px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(196,154,82,0) 0%, rgba(196,154,82,0.52) 50%, rgba(196,154,82,0) 100%)',
          }}
        />
      </motion.div>
    </motion.div>
  );
}

interface StudioFloatingProductProps {
  item: StudioProductCutout;
  index: number;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  scrollProgress: MotionValue<number>;
  highlightedItem: StudioProductCutout | null;
  isTouchActive: boolean;
  onHoverStart: (item: StudioProductCutout) => void;
  onHoverEnd: (id: string) => void;
  onToggleTouch: (item: StudioProductCutout) => void;
  onNavigateProduct: (path: string) => void;
  prefersReducedMotion: boolean;
}

function StudioFloatingProduct({
  item,
  index,
  mouseX,
  mouseY,
  scrollProgress,
  highlightedItem,
  isTouchActive,
  onHoverStart,
  onHoverEnd,
  onToggleTouch,
  onNavigateProduct,
  prefersReducedMotion,
}: StudioFloatingProductProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [refinedSrc, setRefinedSrc] = useState<string>(item.src);
  const lastPointerTypeRef = useRef<string>('mouse');

  useEffect(() => {
    let cancelled = false;
    setRefinedSrc(item.src);
    refineCutoutEdges(item.src).then((cleanUrl) => {
      if (!cancelled) {
        setRefinedSrc(cleanUrl);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [item.src]);

  const isActive = highlightedItem?.id === item.id;
  const isOtherActive = highlightedItem !== null && !isActive;

  // Compute subtle radial drift away from whichever product is highlighted
  let repelX = 0;
  let repelY = 0;
  if (isOtherActive && highlightedItem && !prefersReducedMotion) {
    const dx = item.anchorX - highlightedItem.anchorX;
    const dy = item.anchorY - highlightedItem.anchorY;
    const dist = Math.hypot(dx, dy) || 1;
    const strength = Math.max(6, Math.min(18, 8 / dist));
    repelX = (dx / dist) * strength;
    repelY = (dy / dist) * strength;
  }

  // Depth-differentiated mouse parallax: foreground items shift smoothly more than background items
  const depthFactor = Math.pow(item.depth, 1.35);
  const parallaxRangeX = prefersReducedMotion ? 0 : 27 * depthFactor;
  const parallaxRangeY = prefersReducedMotion ? 0 : 18 * depthFactor;
  const parallaxX = useTransform(mouseX, [-0.5, 0.5], [-parallaxRangeX, parallaxRangeX]);
  const parallaxY = useTransform(mouseY, [-0.5, 0.5], [-parallaxRangeY, parallaxRangeY]);

  // Smooth scroll handoff into the next section
  const scrollY = useTransform(
    scrollProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : item.scrollShiftY],
  );
  const scrollOpacity = useTransform(
    scrollProgress,
    [0, 0.65, 1],
    [1, 0.88, prefersReducedMotion ? 1 : 0.28],
  );

  // Directional upper-left studio key light -> lower-right neutral-warm contact & falloff shadows
  const restingDropShadow =
    item.depth >= 0.95
      ? 'drop-shadow(2px 5px 4px rgba(42, 28, 22, 0.2)) drop-shadow(10px 20px 18px rgba(42, 28, 22, 0.16))'
      : item.depth >= 0.75
        ? 'drop-shadow(2px 4px 3.5px rgba(42, 28, 22, 0.18)) drop-shadow(8px 16px 14px rgba(42, 28, 22, 0.14))'
        : 'drop-shadow(1.5px 3px 3px rgba(42, 28, 22, 0.15)) drop-shadow(6px 12px 11px rgba(42, 28, 22, 0.11))';

  const hoveredDropShadow =
    'drop-shadow(3px 8px 6px rgba(42, 28, 22, 0.22)) drop-shadow(14px 28px 24px rgba(42, 28, 22, 0.2))';

  // Grounded neutral-umber contact shadow opacity calibrated by depth plane
  const ambientShadowLow = item.depth >= 0.95 ? 0.28 : item.depth >= 0.75 ? 0.22 : 0.16;
  const ambientShadowHigh = item.depth >= 0.95 ? 0.14 : item.depth >= 0.75 ? 0.11 : 0.08;

  // Position tooltip neatly inward on extreme left/right items so it never clips viewport edge
  const labelAlignClass =
    item.anchorX < 0.14
      ? 'left-0 translate-x-0 text-left'
      : item.anchorX > 0.86
        ? 'right-0 translate-x-0 text-right'
        : 'left-1/2 -translate-x-1/2 text-center';

  const pauseAutonomousFloat = isActive || isOtherActive;

  const handleProductClick = () => {
    if (lastPointerTypeRef.current === 'touch' || lastPointerTypeRef.current === 'pen') {
      // Touchscreens toggle tactile preview first so users never trigger accidental navigation
      onToggleTouch(item);
      return;
    }
    onNavigateProduct(item.productPath);
  };

  return (
    <motion.div
      data-studio-product-card="true"
      initial={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 0, x: item.enterX, y: item.enterY, scale: 0.9 }
      }
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.9,
        delay: prefersReducedMotion ? 0 : 0.26 + index * 0.07,
        ease: EDITORIAL_EASE,
      }}
      style={{
        zIndex: isActive ? 48 : item.zIndex,
        y: scrollY,
        opacity: scrollOpacity,
      }}
      className={`absolute ${item.positionClass} ${
        item.hideOnCompactDesktop ? 'block lg:hidden xl:block' : 'block'
      } pointer-events-auto will-change-transform`}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') {
          onHoverStart(item);
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') {
          onHoverEnd(item.id);
        }
      }}
      onFocus={(event) => {
        if (lastPointerTypeRef.current !== 'touch') {
          onHoverStart(item);
        }
        event.stopPropagation();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          onHoverEnd(item.id);
        }
      }}
    >
      <motion.div
        style={{ x: parallaxX, y: parallaxY }}
        className="relative w-full will-change-transform"
      >
        {/* Directional studio contact shadow aligned with upper-left key lighting */}
        <motion.div
          aria-hidden="true"
          animate={{
            scale: isActive && !prefersReducedMotion ? 1.08 : isOtherActive ? 0.92 : 1,
            opacity: isActive ? 0.36 : isOtherActive ? 0.42 : 1,
          }}
          transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
          className="pointer-events-none absolute -bottom-2.5 inset-x-[16%] translate-x-[5%] h-4"
        >
          <div
            className={`w-full h-full rounded-full blur-[9px] ${
              !prefersReducedMotion ? 'ri-float-shadow' : ''
            } ${pauseAutonomousFloat ? 'ri-float-paused' : ''}`}
            style={
              {
                background:
                  'radial-gradient(ellipse at center, rgba(42, 28, 22, 0.34) 0%, rgba(42, 28, 22, 0.12) 52%, rgba(243, 229, 210, 0) 78%)',
                opacity: prefersReducedMotion ? ambientShadowLow : undefined,
                animationDuration: `${item.floatDuration}s`,
                animationDelay: `${item.floatDelay}s`,
                '--shadow-low': ambientShadowLow,
                '--shadow-high': ambientShadowHigh,
              } as CSSProperties
            }
          />
        </motion.div>

        <motion.button
          type="button"
          onPointerDown={(event) => {
            lastPointerTypeRef.current = event.pointerType;
          }}
          onClick={handleProductClick}
          aria-pressed={isTouchActive ? true : undefined}
          aria-label={`Explore ${item.brand} ${item.name}`}
          animate={
            isActive
              ? {
                  x: 0,
                  y: prefersReducedMotion ? 0 : -12,
                  scale: prefersReducedMotion ? 1 : isTouchActive ? 1.09 : 1.11,
                  rotate: prefersReducedMotion ? item.rotate : item.rotate * 0.22,
                  opacity: 1,
                }
              : isOtherActive
                ? {
                    x: repelX,
                    y: repelY,
                    scale: prefersReducedMotion ? 1 : 0.96,
                    rotate: item.rotate,
                    opacity: 0.68,
                  }
                : {
                    x: 0,
                    y: 0,
                    scale: 1,
                    rotate: item.rotate,
                    opacity: item.depth < 0.65 ? 0.94 : 1,
                  }
          }
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.4, ease: EDITORIAL_EASE }}
          className="group relative block w-full bg-transparent border-0 p-1 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-[#C49A52] rounded-[4px] select-none"
        >
          {imgFailed ? (
            <div className="w-full py-8 px-4 bg-[#E8D4B8]/80 border border-[#C49A52]/45 text-center rounded-[4px]">
              <span className="font-display text-lg text-[#65121F]">{item.brand}</span>
            </div>
          ) : (
            <div
              className={`w-full ${
                !prefersReducedMotion ? `ri-product-float ${item.floatClass}` : ''
              } ${pauseAutonomousFloat ? 'ri-float-paused' : ''}`}
              style={
                !prefersReducedMotion
                  ? {
                      animationDuration: `${item.floatDuration}s`,
                      animationDelay: `${item.floatDelay}s`,
                    }
                  : undefined
              }
            >
              <img
                src={refinedSrc}
                alt={item.alt}
                loading="eager"
                decoding="async"
                draggable={false}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                style={{
                  filter: isActive ? hoveredDropShadow : restingDropShadow,
                  transition: 'filter 360ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="w-full h-auto block object-contain pointer-events-none select-none [image-rendering:-webkit-optimize-contrast]"
              />
            </div>
          )}
        </motion.button>

        {/* Desktop Restrained Liquid Glass Editorial Hover / Touch Specimen Plaque (lg+) */}
        <AnimatePresence>
          {isActive && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.22, ease: EDITORIAL_EASE }}
              className={`hidden lg:block ${
                isTouchActive ? 'pointer-events-auto' : 'pointer-events-none'
              } absolute ${
                item.anchorY > 0.72
                  ? isTouchActive
                    ? '-top-[4.8rem]'
                    : '-top-12'
                  : isTouchActive
                    ? '-bottom-[4.8rem]'
                    : '-bottom-12'
              } ${labelAlignClass} z-50 whitespace-nowrap`}
            >
              <div className="ri-glass-plaque relative inline-flex flex-col px-3.5 py-2 rounded-[10px] overflow-hidden">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#FFF9F0]/95 to-transparent"
                />
                <span className="font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[#991F2D] leading-tight">
                  {item.brand} · {item.origin}
                </span>
                <span className="font-display text-[15px] font-semibold text-[#65121F] leading-snug">
                  {item.name}
                </span>

                {/* Separate intentional navigation link when activated via touch/pen */}
                {isTouchActive && (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onNavigateProduct(item.productPath);
                    }}
                    className="mt-1.5 pt-1.5 border-t border-[#C49A52]/35 inline-flex items-center justify-center gap-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[#65121F] hover:text-[#991F2D] transition-colors cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52] rounded-[4px]"
                  >
                    <span>View Product</span>
                    <ArrowRight className="w-3 h-3" strokeWidth={1.7} />
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

export function RatanImpexHero({
  onExplorePortfolio,
  onGetInTouch,
  onSelectProduct,
}: RatanImpexHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hoveredItem, setHoveredItem] = useState<StudioProductCutout | null>(null);
  const [activeTouchItem, setActiveTouchItem] = useState<StudioProductCutout | null>(null);

  const highlightedItem = activeTouchItem ?? hoveredItem;

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    setPrefersReducedMotion(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  // Dismiss active touch card on outside tap or Escape key
  useEffect(() => {
    if (!activeTouchItem) return;

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target?.closest('[data-studio-product-card="true"]')) {
        setActiveTouchItem(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveTouchItem(null);
        setHoveredItem(null);
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeTouchItem]);

  // Prevent sticky active states when user scrolls or navigates away from the hero section
  useEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setActiveTouchItem(null);
        setHoveredItem(null);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (typeof IntersectionObserver === 'undefined') {
      return () => {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && (!entry.isIntersecting || entry.intersectionRatio < 0.08)) {
          setActiveTouchItem(null);
          setHoveredItem(null);
        }
      },
      { threshold: [0, 0.08] },
    );

    observer.observe(sectionRef.current);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Scroll-linked transition into the next homepage section
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const centerScrollY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : -40],
  );
  const centerScrollOpacity = useTransform(
    scrollYProgress,
    [0, 0.72, 1],
    [1, 0.9, prefersReducedMotion ? 1 : 0.35],
  );
  const scrollCueOpacity = useTransform(scrollYProgress, [0, 0.16], [1, 0]);

  // Smooth spring mouse parallax across depth layers (zero React re-renders)
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothMouseX = useSpring(rawMouseX, { stiffness: 48, damping: 24, mass: 0.9 });
  const smoothMouseY = useSpring(rawMouseY, { stiffness: 48, damping: 24, mass: 0.9 });

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType !== 'mouse' || prefersReducedMotion || !sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      rawMouseX.set(nx);
      rawMouseY.set(ny);
    },
    [prefersReducedMotion, rawMouseX, rawMouseY],
  );

  const handlePointerLeave = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType !== 'mouse') return;
      rawMouseX.set(0);
      rawMouseY.set(0);
      setHoveredItem(null);
    },
    [rawMouseX, rawMouseY],
  );

  const handleHoverStart = useCallback((item: StudioProductCutout) => {
    setHoveredItem(item);
  }, []);

  const handleHoverEnd = useCallback((id: string) => {
    setHoveredItem((prev) => (prev?.id === id ? null : prev));
  }, []);

  const handleToggleTouch = useCallback((item: StudioProductCutout) => {
    setHoveredItem(null);
    setActiveTouchItem((prev) => (prev?.id === item.id ? null : item));
  }, []);

  const handleStepTouchItem = useCallback((direction: -1 | 1) => {
    setHoveredItem(null);
    setActiveTouchItem((prev) => {
      if (!prev) return STUDIO_PRODUCTS[0];
      const currentIdx = STUDIO_PRODUCTS.findIndex((p) => p.id === prev.id);
      const nextIdx = (currentIdx + direction + STUDIO_PRODUCTS.length) % STUDIO_PRODUCTS.length;
      return STUDIO_PRODUCTS[nextIdx];
    });
  }, []);

  const handleMobilePlaquePanEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (info.offset.x < -34 || info.velocity.x < -260) {
        handleStepTouchItem(1);
      } else if (info.offset.x > 34 || info.velocity.x > 260) {
        handleStepTouchItem(-1);
      }
    },
    [handleStepTouchItem],
  );

  const handleNavigateProduct = useCallback(
    (path: string) => {
      setActiveTouchItem(null);
      setHoveredItem(null);
      onSelectProduct?.(path);
    },
    [onSelectProduct],
  );

  return (
    <section
      ref={sectionRef}
      aria-label="Ratan Impex Pvt. Ltd. — Bringing the world's finest food brands to Indian shelves and homes"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full overflow-hidden bg-[#F3E5D2] text-[#3C2522] pt-[68px] sm:pt-[76px] lg:pt-[82px]"
    >
      {/* LAYER 1 — Directional Champagne-Ivory Commercial Studio Cyclorama, Natural Tonal Falloff & Fine Matte Paper Grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 64% 58% at 26% 20%, rgba(255, 250, 243, 0.72) 0%, rgba(255, 249, 240, 0) 70%), linear-gradient(142deg, #FBF4E9 0%, #F5E8D6 38%, #EFE0CA 72%, #E8D5BC 100%)',
        }}
      />
      {/* Controlled upper-left studio key-light falloff (no heavy fog or bloom) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -left-16 w-[44vw] max-w-[620px] h-[50vh] max-h-[500px] rounded-full opacity-30 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 38% 38%, rgba(255, 251, 245, 0.68) 0%, rgba(223, 194, 141, 0.12) 52%, rgba(243, 229, 210, 0) 76%)',
        }}
      />

      {/* AMBIENT LAYER A — Subtle Warm Champagne Studio Breathing Falloff */}
      <div
        aria-hidden="true"
        className="ri-ambient-atmosphere pointer-events-none absolute -inset-[12%] opacity-45"
        style={{
          background:
            'radial-gradient(ellipse 58% 50% at 30% 34%, rgba(255, 250, 243, 0.54) 0%, rgba(243, 229, 210, 0.24) 48%, rgba(236, 216, 190, 0) 82%), radial-gradient(ellipse 52% 46% at 76% 70%, rgba(232, 212, 184, 0.34) 0%, rgba(196, 154, 82, 0.06) 44%, rgba(255, 249, 240, 0) 76%)',
        }}
      />

      {/* AMBIENT LAYER B — Restrained Studio Light Reflections */}
      <div
        aria-hidden="true"
        className="ri-ambient-ribbon-a pointer-events-none absolute -top-[14%] left-[4%] w-[62vw] max-w-[840px] h-[46vh] max-h-[420px] opacity-35 blur-[56px] sm:blur-[72px]"
        style={{
          borderRadius: '58% 42% 64% 36% / 44% 56% 44% 56%',
          background:
            'linear-gradient(122deg, rgba(255, 250, 243, 0.42) 0%, rgba(223, 194, 141, 0.11) 46%, rgba(243, 229, 210, 0) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="ri-ambient-ribbon-b pointer-events-none absolute -bottom-[12%] right-[2%] w-[58vw] max-w-[800px] h-[44vh] max-h-[410px] opacity-35 blur-[58px] sm:blur-[74px]"
        style={{
          borderRadius: '44% 56% 38% 62% / 58% 42% 58% 42%',
          background:
            'linear-gradient(304deg, rgba(255, 250, 243, 0.36) 0%, rgba(196, 154, 82, 0.09) 42%, rgba(243, 229, 210, 0) 100%)',
        }}
      />

      {/* AMBIENT LAYER C — Quiet Diagonal Studio Key-Light Sweep */}
      <div
        aria-hidden="true"
        className="ri-ambient-sweep pointer-events-none absolute -inset-y-[26%] left-0 w-[78vw] sm:w-[62vw] max-w-[960px] opacity-42 blur-[38px] sm:blur-[52px]"
        style={{
          background:
            'linear-gradient(96deg, rgba(255, 249, 240, 0) 0%, rgba(255, 250, 243, 0.26) 34%, rgba(223, 194, 141, 0.14) 52%, rgba(255, 249, 240, 0) 100%)',
        }}
      />

      {/* AMBIENT LAYER D — Matte Champagne-Gold Studio Dust Motes (No Glow Halos) */}
      {!prefersReducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {AMBIENT_GOLD_MOTES.map((mote) => (
            <span
              key={mote.id}
              className={`${mote.driftClass} ${mote.desktopOnly ? 'hidden sm:block' : 'block'} absolute rounded-full`}
              style={
                {
                  top: mote.top,
                  left: mote.left,
                  width: `${mote.size}px`,
                  height: `${mote.size}px`,
                  backgroundColor: mote.tone,
                  animationDuration: mote.duration,
                  animationDelay: mote.delay,
                  '--mote-peak': mote.peakOpacity * 0.72,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* Whisper-subtle warm studio side tonal grounding */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[18%] -left-24 w-[28vw] max-w-[400px] h-[58vh] max-h-[520px] rounded-full opacity-30 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 30% 50%, rgba(101, 18, 31, 0.08) 0%, rgba(196, 154, 82, 0.05) 48%, rgba(243, 229, 210, 0) 76%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -right-24 w-[30vw] max-w-[440px] h-[60vh] max-h-[540px] rounded-full opacity-30 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 70% 54%, rgba(101, 18, 31, 0.08) 0%, rgba(196, 154, 82, 0.06) 52%, rgba(243, 229, 210, 0) 80%)',
        }}
      />
      {/* Natural directional studio perimeter falloff */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 84% 80% at 48% 44%, rgba(255, 249, 240, 0) 58%, rgba(42, 28, 22, 0.045) 88%, rgba(42, 28, 22, 0.08) 100%)',
        }}
      />
      {/* Tactile fine archival matte studio-paper texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.052] mix-blend-multiply"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='studioPaper'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.92' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23studioPaper)'/%3E%3C/svg%3E")`,
          backgroundSize: '200px 200px',
        }}
      />
      {/* Seamless soft gradient handoff into Section 02 (#E8D4B8 Soft Sand) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#E8D4B8]/60"
      />

      {/* STAGE CONTAINER — Unified Editorial Floating Studio Across Mobile, Tablet & Desktop */}
      <div className="relative mx-auto w-full max-w-[1620px] min-h-[670px] min-[390px]:min-h-[700px] min-[430px]:min-h-[725px] sm:min-h-[730px] md:min-h-[720px] lg:min-h-[680px] xl:min-h-[750px] h-[calc(100svh-68px)] sm:h-[calc(100svh-76px)] lg:h-[calc(100svh-82px)] max-h-[840px] lg:max-h-[880px] flex flex-col justify-center">
        {/* LAYER 1.5 — FLOATING LIQUID GLASS ARCHITECTURAL PANELS (Unified Depth Planes Behind Products) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
        >
          {/* Mobile Upper & Lower Sculptural Champagne Glass Planes (< 768px) */}
          <LiquidGlassArchitecturalPlane
            className="md:hidden top-[1.8%] inset-x-[3.5%] h-[19.5%] z-10"
            mouseX={smoothMouseX}
            mouseY={smoothMouseY}
            scrollProgress={scrollYProgress}
            depth={0.26}
            rotate={-0.6}
            scrollShiftY={-18}
            lit={highlightedItem !== null && highlightedItem.anchorY < 0.45}
            prefersReducedMotion={prefersReducedMotion}
            highlightSide="top"
            delay={0.12}
          />
          <LiquidGlassArchitecturalPlane
            className="md:hidden bottom-[2%] inset-x-[3.5%] h-[26.5%] z-10"
            mouseX={smoothMouseX}
            mouseY={smoothMouseY}
            scrollProgress={scrollYProgress}
            depth={0.3}
            rotate={0.6}
            scrollShiftY={-24}
            lit={highlightedItem !== null && highlightedItem.anchorY >= 0.45}
            prefersReducedMotion={prefersReducedMotion}
            highlightSide="top"
            delay={0.18}
          />

          {/* Tablet & Desktop Flanking Sculptural Champagne Glass Planes (768px+) */}
          <LiquidGlassArchitecturalPlane
            className="hidden md:block top-[10%] md:left-[2%] lg:top-[11%] lg:left-[2.2%] xl:left-[3.2%] w-[21%] max-w-[330px] h-[78%] lg:h-[75%] z-10"
            mouseX={smoothMouseX}
            mouseY={smoothMouseY}
            scrollProgress={scrollYProgress}
            depth={0.36}
            rotate={-1.6}
            scrollShiftY={-32}
            lit={highlightedItem !== null && highlightedItem.anchorX < 0.5}
            prefersReducedMotion={prefersReducedMotion}
            highlightSide="left"
            delay={0.12}
          />

          <LiquidGlassArchitecturalPlane
            className="hidden md:block top-[12%] md:right-[2%] lg:top-[13.5%] lg:right-[2.2%] xl:right-[3.2%] w-[21%] max-w-[330px] h-[76%] lg:h-[73%] z-10"
            mouseX={smoothMouseX}
            mouseY={smoothMouseY}
            scrollProgress={scrollYProgress}
            depth={0.4}
            rotate={1.5}
            scrollShiftY={-38}
            lit={highlightedItem !== null && highlightedItem.anchorX >= 0.5}
            prefersReducedMotion={prefersReducedMotion}
            highlightSide="right"
            delay={0.18}
          />

          {/* Upper Horizon Translucent Glass Ribbon (Tablet & XL+ Desktop) */}
          <LiquidGlassArchitecturalPlane
            className="hidden md:block lg:hidden xl:block top-[3.5%] xl:top-[6.5%] left-[19.5%] right-[19.5%] h-[14%] xl:h-[15%] z-[11]"
            mouseX={smoothMouseX}
            mouseY={smoothMouseY}
            scrollProgress={scrollYProgress}
            depth={0.28}
            rotate={0}
            scrollShiftY={-22}
            lit={highlightedItem !== null && highlightedItem.anchorY < 0.25}
            prefersReducedMotion={prefersReducedMotion}
            highlightSide="top"
            delay={0.22}
          />
        </div>

        {/* LAYER 2 — UNIFIED FLOATING STUDIO CUTOUTS (Surrounding the Headline on Mobile, Tablet & Desktop) */}
        <div
          aria-label="Featured international product showcase"
          className="absolute inset-0 pointer-events-none"
        >
          {STUDIO_PRODUCTS.map((item, index) => (
            <StudioFloatingProduct
              key={item.id}
              item={item}
              index={index}
              mouseX={smoothMouseX}
              mouseY={smoothMouseY}
              scrollProgress={scrollYProgress}
              highlightedItem={highlightedItem}
              isTouchActive={activeTouchItem?.id === item.id}
              onHoverStart={handleHoverStart}
              onHoverEnd={handleHoverEnd}
              onToggleTouch={handleToggleTouch}
              onNavigateProduct={handleNavigateProduct}
              prefersReducedMotion={prefersReducedMotion}
            />
          ))}
        </div>

        {/* LAYER 3 — CENTRAL RATAN IMPEX EDITORIAL ANCHOR (Identical Monument Across All Viewports) */}
        <motion.div
          style={{ y: centerScrollY, opacity: centerScrollOpacity }}
          className="relative z-30 mx-auto w-full max-w-[356px] min-[390px]:max-w-[384px] sm:max-w-[540px] md:max-w-[460px] lg:max-w-[920px] xl:max-w-[980px] px-3 sm:px-6 lg:px-8 -mt-5 sm:-mt-4 md:mt-0 py-4 md:py-10 lg:py-16 text-center pointer-events-none will-change-transform"
        >
          {/* Clean unblurred studio tonal lift keeping central typography sharp and authoritative */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-6 -inset-y-6 sm:-inset-x-10 sm:-inset-y-10 -z-10 rounded-full opacity-55"
            style={{
              background:
                'radial-gradient(ellipse 68% 62% at 50% 48%, rgba(255, 250, 243, 0.78) 0%, rgba(248, 238, 224, 0.34) 56%, rgba(243, 229, 210, 0) 86%)',
            }}
          />

          <div className="pointer-events-auto flex flex-col items-center">
            {/* Quiet Editorial Provenance Kicker */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.65,
                delay: 0.04,
                ease: EDITORIAL_EASE,
              }}
              className="flex items-center justify-center gap-2 lg:gap-2.5 font-sans text-[10px] sm:text-[10.5px] lg:text-[11px] font-medium uppercase tracking-[0.22em] lg:tracking-[0.26em] text-[#65121F]/85 antialiased"
            >
              <span>Hyderabad</span>
              <span aria-hidden="true" className="text-[#C49A52]">
                ·
              </span>
              <span>Est. 2005</span>
            </motion.div>

            {/* Monumental Dominant Company Name: RATAN IMPEX / PVT. LTD. */}
            <motion.h1
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.8,
                delay: 0.12,
                ease: EDITORIAL_EASE,
              }}
              className="mt-2 sm:mt-3.5 lg:mt-5 flex flex-col items-center text-center"
            >
              <span
                className="block font-display font-bold text-[clamp(2.35rem,10.6vw,3.95rem)] md:text-[clamp(3.15rem,6.6vw,4.35rem)] lg:text-[clamp(2.85rem,7vw,6.65rem)] leading-[0.9] lg:leading-[0.92] tracking-[0.04em] lg:tracking-[0.045em] whitespace-nowrap bg-clip-text text-transparent select-text antialiased"
                style={{
                  backgroundImage:
                    'linear-gradient(176deg, #8F1B29 0%, #65121F 52%, #470B15 100%)',
                  textRendering: 'geometricPrecision',
                }}
              >
                RATAN IMPEX
              </span>

              <span className="mt-1.5 sm:mt-2.5 lg:mt-3.5 inline-flex items-center justify-center gap-3 sm:gap-4 lg:gap-5">
                <span
                  aria-hidden="true"
                  className="w-7 sm:w-10 lg:w-14 h-[1px] bg-gradient-to-r from-transparent to-[#C49A52]"
                />
                <span
                  className="font-display font-semibold text-[clamp(0.9rem,3.3vw,1.3rem)] md:text-[1.25rem] lg:text-[clamp(1.1rem,2vw,1.8rem)] leading-none tracking-[0.32em] lg:tracking-[0.34em] pl-[0.32em] lg:pl-[0.34em] bg-clip-text text-transparent antialiased"
                  style={{
                    backgroundImage:
                      'linear-gradient(180deg, #8B1B29 0%, #65121F 100%)',
                    textRendering: 'geometricPrecision',
                  }}
                >
                  PVT. LTD.
                </span>
                <span
                  aria-hidden="true"
                  className="w-7 sm:w-10 lg:w-14 h-[1px] bg-gradient-to-l from-transparent to-[#C49A52]"
                />
              </span>
            </motion.h1>

            {/* Exact Brand Tagline */}
            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.72,
                delay: 0.24,
                ease: EDITORIAL_EASE,
              }}
              className="mt-3 sm:mt-5 lg:mt-7 font-sans text-[10px] min-[390px]:text-[10.5px] sm:text-[12px] lg:text-[13px] font-medium uppercase tracking-[0.15em] sm:tracking-[0.21em] lg:tracking-[0.24em] leading-[1.6] sm:leading-[1.78] lg:leading-[1.85] text-[#3C2522]/92 max-w-[34ch] sm:max-w-[44ch] lg:max-w-[46ch] mx-auto text-balance antialiased"
            >
              BRINGING THE WORLD&apos;S FINEST FOOD BRANDS TO INDIAN SHELVES AND HOMES
            </motion.p>

            {/* Glass-Inspired Primary & Secondary Actions (Consistent Liquid Glass Finish) */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.7,
                delay: 0.32,
                ease: EDITORIAL_EASE,
              }}
              className="mt-4 sm:mt-6 lg:mt-8 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 lg:gap-4"
            >
              <button
                type="button"
                onClick={onExplorePortfolio}
                className="ri-glass-btn-primary max-sm:!min-h-[44px] max-sm:!px-4 max-sm:!py-2.5 max-sm:!text-[10.5px] max-sm:!tracking-[0.12em]"
              >
                <span>Explore Our Products</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
              </button>

              <button
                type="button"
                onClick={onGetInTouch}
                className="ri-glass-btn-secondary max-sm:!min-h-[44px] max-sm:!px-4 max-sm:!py-2.5 max-sm:!text-[10.5px] max-sm:!tracking-[0.12em]"
              >
                <span>Partner With Us</span>
              </button>
            </motion.div>
          </div>
        </motion.div>

        {/* Quiet Scroll Handoff Cue (Tablet & Desktop) */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: scrollCueOpacity }}
          className="hidden md:flex flex-col items-center gap-2 absolute bottom-4 lg:bottom-5 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
        >
          <span className="font-sans text-[10px] uppercase tracking-[0.22em] text-[#3C2522]/75">
            Scroll to explore
          </span>
          <span className="w-[1px] h-5 lg:h-6 bg-gradient-to-b from-[#C49A52] to-transparent" />
        </motion.div>

        {/* Mobile & Tablet Floating Liquid Glass Specimen Plaque (Zero-Clip Tap, Hover & Swipe Inspection) */}
        <AnimatePresence>
          {highlightedItem && (
            <motion.div
              data-studio-product-card="true"
              key={highlightedItem.id}
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
              transition={{ duration: prefersReducedMotion ? 0.14 : 0.26, ease: EDITORIAL_EASE }}
              onPanEnd={activeTouchItem ? handleMobilePlaquePanEnd : undefined}
              className={`lg:hidden absolute bottom-3 inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[400px] z-50 touch-pan-y ${
                activeTouchItem ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div className="ri-glass-plaque relative rounded-[14px] px-3.5 py-2.5 overflow-hidden">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-5 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#FFF9F0]/95 to-transparent"
                />
                <div className="flex items-center justify-between gap-2.5">
                  {activeTouchItem && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStepTouchItem(-1)}
                        aria-label="Inspect previous floating product"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] text-[#65121F]/80 hover:text-[#65121F] hover:bg-[#FFF9F0]/60 transition-colors cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52]"
                      >
                        <ChevronLeft className="w-4 h-4" strokeWidth={1.7} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepTouchItem(1)}
                        aria-label="Inspect next floating product"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] text-[#65121F]/80 hover:text-[#65121F] hover:bg-[#FFF9F0]/60 transition-colors cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52]"
                      >
                        <ChevronRight className="w-4 h-4" strokeWidth={1.7} />
                      </button>
                    </div>
                  )}

                  <div className={`min-w-0 flex-1 ${activeTouchItem ? 'text-left' : 'text-center'}`}>
                    <p className="font-sans text-[9.5px] font-medium uppercase tracking-[0.17em] text-[#991F2D] truncate">
                      {highlightedItem.brand} · {highlightedItem.origin}
                    </p>
                    <p className="font-display text-[15.5px] font-semibold text-[#65121F] leading-snug truncate">
                      {highlightedItem.name}
                    </p>
                  </div>

                  {activeTouchItem && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleNavigateProduct(highlightedItem.productPath)}
                        className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1.5 rounded-[8px] bg-[#65121F] text-[#FFF9F0] border border-[#C49A52]/50 font-sans text-[10px] font-medium uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52]"
                      >
                        <span>View</span>
                        <ArrowRight className="w-3 h-3" strokeWidth={1.7} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTouchItem(null)}
                        aria-label="Close product preview"
                        className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] text-[#3C2522]/70 hover:text-[#65121F] hover:bg-[#FFF9F0]/60 transition-colors cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52]"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.7} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
