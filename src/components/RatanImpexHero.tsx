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
import { liquidGlassPointerProps } from '../utils/liquidGlassPointer';

interface RatanImpexHeroProps {
  onExplorePortfolio?: () => void;
  onGetInTouch?: () => void;
  onSelectProduct?: (productPath: string) => void;
}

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
    floatDuration: 7.4,
    floatDelay: -1.4,
    scrollShiftY: -84,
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
    floatDuration: 9.2,
    floatDelay: -3.4,
    scrollShiftY: -42,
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
    floatDuration: 6.8,
    floatDelay: -2.9,
    scrollShiftY: -62,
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
    floatDuration: 8.4,
    floatDelay: -4.1,
    scrollShiftY: -106,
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
    floatDuration: 7.9,
    floatDelay: -2.6,
    scrollShiftY: -82,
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
    floatDuration: 8.8,
    floatDelay: -4.8,
    scrollShiftY: -40,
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
    floatDuration: 7.2,
    floatDelay: -1.0,
    scrollShiftY: -64,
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
    floatDuration: 9.6,
    floatDelay: -5.4,
    scrollShiftY: -98,
  },
] as const;

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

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

  // Compute quiet radial yield away from whichever product is highlighted
  let repelX = 0;
  let repelY = 0;
  if (isOtherActive && highlightedItem && !prefersReducedMotion) {
    const dx = item.anchorX - highlightedItem.anchorX;
    const dy = item.anchorY - highlightedItem.anchorY;
    const dist = Math.hypot(dx, dy) || 1;
    const strength = Math.max(3, Math.min(9, 4.2 / dist));
    repelX = (dx / dist) * strength;
    repelY = (dy / dist) * strength;
  }

  // Restrained depth-differentiated parallax: subtle spatial poise without distraction
  const depthFactor = Math.pow(item.depth, 1.3);
  const parallaxRangeX = prefersReducedMotion ? 0 : 18 * depthFactor;
  const parallaxRangeY = prefersReducedMotion ? 0 : 12 * depthFactor;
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

  // Calibrated directional studio photography lighting (upper-left key light -> lower-right cast shadow)
  // Foreground items sit further off the backdrop (broader cast), background items sit closer (tighter shadow).
  const restingDropShadow =
    item.depth >= 0.95
      ? 'contrast(1.025) drop-shadow(2px 4px 3px rgba(38, 25, 19, 0.22)) drop-shadow(11px 22px 20px rgba(38, 25, 19, 0.14))'
      : item.depth >= 0.75
        ? 'contrast(1.015) drop-shadow(2px 3.5px 2.5px rgba(38, 25, 19, 0.2)) drop-shadow(8px 16px 14px rgba(38, 25, 19, 0.13))'
        : 'contrast(1.005) drop-shadow(1.5px 3px 2.5px rgba(38, 25, 19, 0.16)) drop-shadow(5px 11px 10px rgba(38, 25, 19, 0.1))';

  const hoveredDropShadow =
    'contrast(1.03) drop-shadow(3px 7px 5px rgba(38, 25, 19, 0.22)) drop-shadow(15px 30px 26px rgba(38, 25, 19, 0.18))';

  // Grounded neutral-umber contact shadow opacity calibrated by depth plane
  const ambientShadowLow = item.depth >= 0.95 ? 0.24 : item.depth >= 0.75 ? 0.19 : 0.14;
  const ambientShadowHigh = item.depth >= 0.95 ? 0.12 : item.depth >= 0.75 ? 0.1 : 0.07;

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
            scale: isActive && !prefersReducedMotion ? 1.06 : isOtherActive ? 0.94 : 1,
            opacity: isActive ? 0.32 : isOtherActive ? 0.45 : 1,
          }}
          transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
          className="pointer-events-none absolute -bottom-2 inset-x-[18%] translate-x-[5%] h-3.5"
        >
          <div
            className={`w-full h-full rounded-full blur-[8px] ${
              !prefersReducedMotion ? 'ri-float-shadow' : ''
            } ${pauseAutonomousFloat ? 'ri-float-paused' : ''}`}
            style={
              {
                background:
                  'radial-gradient(ellipse at center, rgba(38, 25, 19, 0.28) 0%, rgba(38, 25, 19, 0.1) 52%, rgba(243, 229, 210, 0) 78%)',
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
                  y: prefersReducedMotion ? 0 : -7,
                  scale: prefersReducedMotion ? 1 : isTouchActive ? 1.05 : 1.055,
                  rotate: prefersReducedMotion ? item.rotate : item.rotate * 0.35,
                  opacity: 1,
                }
              : isOtherActive
                ? {
                    x: repelX,
                    y: repelY,
                    scale: prefersReducedMotion ? 1 : 0.985,
                    rotate: item.rotate,
                    opacity: 0.84,
                  }
                : {
                    x: 0,
                    y: 0,
                    scale: 1,
                    rotate: item.rotate,
                    opacity: item.depth < 0.65 ? 0.96 : 1,
                  }
          }
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.34, ease: EDITORIAL_EASE }}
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
              <div
                {...liquidGlassPointerProps}
                className="ri-glass-plaque relative inline-flex flex-col px-4 py-2.5 rounded-[14px] overflow-hidden"
              >
                <span className="font-sans text-[11px] font-medium tracking-[0.04em] text-[#8E1E2B] leading-tight">
                  {item.brand} · {item.origin}
                </span>
                <span className="font-display text-[15.5px] font-semibold text-[#6D1825] leading-snug">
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
                    className="mt-1.5 pt-1.5 border-t border-[#C49A52]/38 inline-flex items-center justify-center gap-1.5 font-sans text-[11px] font-medium tracking-[0.04em] text-[#6D1825] hover:text-[#8E1E2B] transition-colors cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52] rounded-[4px]"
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
      {/* LAYER 1 — Authentic Matte Champagne-Ivory Commercial Studio Cyclorama & Fine Archival Paper Grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(154deg, #F8EFE2 0%, #F3E6D3 46%, #ECE0CE 80%, #E7D6BE 100%)',
        }}
      />
      {/* Natural, broad upper-left studio window-light falloff (no bullseye gradients or fog) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(128deg, rgba(255, 251, 245, 0.52) 0%, rgba(255, 250, 243, 0.16) 38%, rgba(236, 220, 198, 0) 70%, rgba(62, 41, 32, 0.035) 100%)',
        }}
      />
      {/* Gentle studio perimeter shadow framing the central composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 88% 84% at 50% 45%, rgba(255, 250, 243, 0) 62%, rgba(38, 25, 19, 0.04) 88%, rgba(38, 25, 19, 0.075) 100%)',
        }}
      />
      {/* Tactile fine archival cotton-paper studio backdrop texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.048] mix-blend-multiply"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='studioPaper'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.94' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23studioPaper)'/%3E%3C/svg%3E")`,
          backgroundSize: '190px 190px',
        }}
      />
      {/* Subtle low-frequency warm paper-stock tonal tooth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.022] mix-blend-multiply"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 320 320' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='paperTooth'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.18' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23paperTooth)'/%3E%3C/svg%3E")`,
          backgroundSize: '360px 360px',
        }}
      />
      {/* Seamless quiet tonal handoff into Section 02 (#F5EAD8) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-[#F5EAD8]/85"
      />

      {/* STAGE CONTAINER — Unified Editorial Floating Studio Across Mobile, Tablet & Desktop */}
      <div className="relative mx-auto w-full max-w-[1620px] min-h-[670px] min-[390px]:min-h-[700px] min-[430px]:min-h-[725px] sm:min-h-[730px] md:min-h-[720px] lg:min-h-[680px] xl:min-h-[750px] h-[calc(100svh-68px)] sm:h-[calc(100svh-76px)] lg:h-[calc(100svh-82px)] max-h-[840px] lg:max-h-[880px] flex flex-col justify-center">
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
          className="relative z-30 mx-auto w-full max-w-[348px] min-[390px]:max-w-[380px] sm:max-w-[530px] md:max-w-[460px] lg:max-w-[820px] xl:max-w-[900px] px-3 sm:px-6 lg:px-8 -mt-5 sm:-mt-4 md:mt-0 py-4 md:py-10 lg:py-14 text-center pointer-events-none will-change-transform"
        >
          <div className="pointer-events-auto flex flex-col items-center">
            {/* Quiet Editorial Provenance Line */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.6,
                delay: 0.04,
                ease: EDITORIAL_EASE,
              }}
              className="flex items-center justify-center gap-2.5 font-sans text-[11.5px] sm:text-[12px] lg:text-[12.5px] font-normal tracking-[0.11em] text-[#65121F]/76 antialiased"
            >
              <span>Hyderabad</span>
              <span aria-hidden="true" className="text-[#C49A52]">
                ·
              </span>
              <span>Established 2009</span>
            </motion.div>

            {/* Monumental Dominant Company Name: RATAN IMPEX / PVT. LTD. */}
            <motion.h1
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.78,
                delay: 0.1,
                ease: EDITORIAL_EASE,
              }}
              className="mt-2.5 sm:mt-3.5 lg:mt-4 flex flex-col items-center text-center"
            >
              <span
                className="block font-display font-bold text-[clamp(2.35rem,10.4vw,3.95rem)] md:text-[clamp(3.15rem,6.6vw,4.35rem)] lg:text-[clamp(2.9rem,6.8vw,6.45rem)] leading-[0.9] lg:leading-[0.92] tracking-[0.045em] lg:tracking-[0.05em] whitespace-nowrap text-[#5F111E] select-text antialiased"
                style={{
                  textRendering: 'geometricPrecision',
                }}
              >
                RATAN IMPEX
              </span>

              <span className="mt-2 sm:mt-2.5 lg:mt-3.5 inline-flex items-center justify-center gap-3 sm:gap-4 lg:gap-5">
                <span
                  aria-hidden="true"
                  className="w-7 sm:w-10 lg:w-14 h-[1px] bg-[#C49A52]/75"
                />
                <span
                  className="font-display font-semibold text-[clamp(0.88rem,3.2vw,1.25rem)] md:text-[1.2rem] lg:text-[clamp(1.08rem,1.9vw,1.68rem)] leading-none tracking-[0.34em] lg:tracking-[0.36em] pl-[0.34em] lg:pl-[0.36em] text-[#65121F] antialiased"
                  style={{
                    textRendering: 'geometricPrecision',
                  }}
                >
                  PVT. LTD.
                </span>
                <span
                  aria-hidden="true"
                  className="w-7 sm:w-10 lg:w-14 h-[1px] bg-[#C49A52]/75"
                />
              </span>
            </motion.h1>

            {/* Brand Tagline — Refined Sentence Case for Clear Typographic Hierarchy */}
            <motion.p
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.68,
                delay: 0.2,
                ease: EDITORIAL_EASE,
              }}
              className="mt-3.5 sm:mt-5 lg:mt-6 font-sans text-[13px] min-[390px]:text-[13.5px] sm:text-[15px] lg:text-[16px] font-normal tracking-[0.01em] leading-[1.58] sm:leading-[1.64] text-[#3C2522]/86 max-w-[30ch] sm:max-w-[39ch] lg:max-w-[44ch] mx-auto text-balance antialiased"
            >
              Bringing the world&apos;s finest food brands to Indian shelves and homes.
            </motion.p>

            {/* Tailored Primary & Secondary Actions */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.66,
                delay: 0.28,
                ease: EDITORIAL_EASE,
              }}
              className="mt-5 sm:mt-6 lg:mt-8 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 lg:gap-4"
            >
              <button
                type="button"
                onClick={onExplorePortfolio}
                {...liquidGlassPointerProps}
                className="ri-glass-btn-primary max-sm:!min-h-[44px] max-sm:!px-5 max-sm:!py-2.5 max-sm:!text-[12.5px]"
              >
                <span>Explore Our Products</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
              </button>

              <button
                type="button"
                onClick={onGetInTouch}
                {...liquidGlassPointerProps}
                className="ri-glass-btn-secondary max-sm:!min-h-[44px] max-sm:!px-5 max-sm:!py-2.5 max-sm:!text-[12.5px]"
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
          <span className="font-sans text-[11px] tracking-[0.08em] text-[#3C2522]/64">
            Scroll to explore
          </span>
          <span className="w-[1px] h-5 lg:h-6 bg-gradient-to-b from-[#C49A52]/80 to-transparent" />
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
              <div
                {...liquidGlassPointerProps}
                className="ri-glass-plaque relative rounded-[18px] px-3.5 py-2.5 overflow-hidden"
              >
                <div className="flex items-center justify-between gap-2.5">
                  {activeTouchItem && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStepTouchItem(-1)}
                        aria-label="Inspect previous floating product"
                        className="ri-glass-control inline-flex items-center justify-center w-8 h-8 rounded-full text-[#6D1825] cursor-pointer touch-manipulation"
                      >
                        <ChevronLeft className="w-4 h-4" strokeWidth={1.7} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepTouchItem(1)}
                        aria-label="Inspect next floating product"
                        className="ri-glass-control inline-flex items-center justify-center w-8 h-8 rounded-full text-[#6D1825] cursor-pointer touch-manipulation"
                      >
                        <ChevronRight className="w-4 h-4" strokeWidth={1.7} />
                      </button>
                    </div>
                  )}

                  <div className={`min-w-0 flex-1 ${activeTouchItem ? 'text-left' : 'text-center'}`}>
                    <p className="font-sans text-[11px] font-medium tracking-[0.04em] text-[#8E1E2B] truncate">
                      {highlightedItem.brand} · {highlightedItem.origin}
                    </p>
                    <p className="font-display text-[16px] font-semibold text-[#6D1825] leading-snug truncate">
                      {highlightedItem.name}
                    </p>
                  </div>

                  {activeTouchItem && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleNavigateProduct(highlightedItem.productPath)}
                        className="ri-glass-btn-primary !min-h-[34px] !px-3.5 !py-1.5 !text-[11.5px] !tracking-[0.03em] !gap-1 touch-manipulation"
                      >
                        <span>View</span>
                        <ArrowRight className="w-3 h-3" strokeWidth={1.7} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTouchItem(null)}
                        aria-label="Close product preview"
                        className="ri-glass-control inline-flex items-center justify-center w-8 h-8 rounded-full text-[#3C2522]/80 hover:text-[#6D1825] cursor-pointer touch-manipulation"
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
