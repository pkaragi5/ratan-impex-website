import { useCallback, useEffect, useRef, useState } from 'react';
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
import { getCleanProductCutout } from '../utils/transparentCutout';
import { liquidGlassPointerProps } from '../utils/liquidGlassPointer';
import {
  ShowroomStage,
  type ShowroomPhase,
  type ShowroomPlinthMetrics,
} from './ShowroomStage';

interface RatanImpexHeroProps {
  onExplorePortfolio?: () => void;
  onGetInTouch?: () => void;
  onSelectProduct?: (productPath: string) => void;
  /** Coordinated entrance phase driven by ShowroomEntrance (0–6.5s). Defaults to 'settled'. */
  entrancePhase?: ShowroomPhase;
  /** True when the intro is bypassed (returning session, Skip Intro, or reduced motion). */
  isIntroSkipped?: boolean;
}

interface ShowroomProductItem {
  id: string;
  brand: string;
  name: string;
  origin: string;
  alt: string;
  src: string;
  productPath: string;
  /** Horizontal center slot along the marble display plinth (0..100%) on desktop */
  desktopSlotPct: number;
  /** Horizontal center slot along the marble display plinth (0..100%) on mobile */
  mobileSlotPct?: number;
  /** Curated subset for vertical mobile plinth (4 hero items) vs desktop (all 6) */
  showOnMobile: boolean;
  /** Physical packaging display height across breakpoints (base sits flush on marble surface) */
  heightClass: string;
  /** Subtle z-depth plane along the marble plinth */
  zIndex: number;
  /** Stagger order during product entrance (inner -> mid -> outer wings from left & right) */
  revealOrder: number;
  /** Controlled horizontal entrance glide from left or right side on desktop (px) */
  enterX: number;
  enterY: number;
  /** Tailored mobile entrance glide from side / lower edges so products never cross company name */
  mobileEnterX?: number;
  mobileEnterY?: number;
  /** Subtle parallax multiplier (foreground items move very subtly for architectural depth) */
  depth: number;
  /** Gentle scroll drift (px) when leaving the showroom */
  scrollShiftY: number;
}

/**
 * Curated 6-brand international exhibition arrangement physically placed on the
 * warm ivory-champagne marble display plinth using verified existing transparent PNG assets.
 */
const SHOWROOM_PRODUCTS: readonly ShowroomProductItem[] = [
  {
    id: 'roshen-dark-56',
    brand: 'Roshen',
    name: 'Special 56% Dark Chocolate',
    origin: 'Ukraine',
    alt: 'Roshen Special 56% True Dark Chocolate Bar',
    src: '/products/roshen/special-dark-chocolate-brut-56.png',
    productPath: '/our-products/roshen/special-dark-chocolate-brut-56/',
    desktopSlotPct: 11,
    mobileSlotPct: 14,
    showOnMobile: true,
    heightClass:
      'h-[108px] min-[390px]:h-[118px] sm:h-[132px] md:h-[138px] lg:h-[168px] xl:h-[192px]',
    zIndex: 22,
    revealOrder: 4,
    enterX: -140,
    enterY: 10,
    mobileEnterX: -84,
    mobileEnterY: 16,
    depth: 1.0,
    scrollShiftY: -34,
  },
  {
    id: 'julies-oat-25',
    brand: "Julie's",
    name: 'Oat 25 Chocolate Hazelnut',
    origin: 'Malaysia',
    alt: "Julie's Oat 25 Chocolate Hazelnut Biscuits",
    src: '/products/julies/oat-25-chocolate-hazelnut.png',
    productPath: '/our-products/julies/oat-25-chocolate-hazelnut/',
    desktopSlotPct: 27,
    showOnMobile: false,
    heightClass: 'md:h-[106px] lg:h-[126px] xl:h-[144px]',
    zIndex: 20,
    revealOrder: 2,
    enterX: -150,
    enterY: 12,
    depth: 0.85,
    scrollShiftY: -26,
  },
  {
    id: 'chiko-cream-fudge',
    brand: 'Chiko',
    name: 'Traditional Cream Fudge',
    origin: 'Poland',
    alt: 'Chiko Cream Fudge Made in Poland',
    src: '/assets/hero/milami_cream_fudge.png',
    productPath: '/our-products/chiko/cream-fudge/',
    desktopSlotPct: 43,
    mobileSlotPct: 38,
    showOnMobile: true,
    heightClass:
      'h-[94px] min-[390px]:h-[100px] sm:h-[112px] md:h-[106px] lg:h-[120px] xl:h-[138px]',
    zIndex: 24,
    revealOrder: 0,
    enterX: -125,
    enterY: 16,
    mobileEnterX: -54,
    mobileEnterY: 36,
    depth: 1.1,
    scrollShiftY: -40,
  },
  {
    id: 'koko-kraft-choco-dunes',
    brand: 'Koko Kraft',
    name: 'Choco Dunes Pistachio Kunafa',
    origin: 'Dubai (UAE)',
    alt: 'Koko Kraft Choco Dunes Pistachio Kunafa Milk Chocolate',
    src: '/products/koko-kraft/choco-dunes-pistachio-kunafa-milk-chocolate.png',
    productPath: '/our-products/koko-kraft/choco-dunes-pistachio-kunafa-milk-chocolate/',
    desktopSlotPct: 58,
    mobileSlotPct: 63,
    showOnMobile: true,
    heightClass:
      'h-[80px] min-[390px]:h-[86px] sm:h-[96px] md:h-[92px] lg:h-[102px] xl:h-[118px]',
    zIndex: 24,
    revealOrder: 1,
    enterX: 125,
    enterY: 16,
    mobileEnterX: 54,
    mobileEnterY: 36,
    depth: 1.1,
    scrollShiftY: -40,
  },
  {
    id: 'captain-dolphin-konjac',
    brand: 'Captain Dolphin',
    name: 'Konjac Jelly Mango',
    origin: 'Malaysia',
    alt: 'Captain Dolphin Konjac Jelly Mango Pack',
    src: '/products/captain-dolphin/konjac-jelly-cup-mango.png',
    productPath: '/our-products/captain-dolphin/konjac-jelly-cup-mango/',
    desktopSlotPct: 74,
    showOnMobile: false,
    heightClass: 'md:h-[116px] lg:h-[140px] xl:h-[156px]',
    zIndex: 20,
    revealOrder: 3,
    enterX: 150,
    enterY: 12,
    depth: 0.85,
    scrollShiftY: -26,
  },
  {
    id: 'coco-royal-red-grape',
    brand: 'Coco Royal',
    name: 'Red Grape Basil Seed Drink',
    origin: 'Thailand',
    alt: 'Coco Royal Red Grape Basil Seed Drink Glass Bottle',
    src: '/products/coco-royal/red-grape-basil-seed-drink.png',
    productPath: '/our-products/coco-royal/red-grape-basil-seed-drink/',
    desktopSlotPct: 89,
    mobileSlotPct: 86,
    showOnMobile: true,
    heightClass:
      'h-[118px] min-[390px]:h-[126px] sm:h-[142px] md:h-[152px] lg:h-[182px] xl:h-[208px]',
    zIndex: 22,
    revealOrder: 5,
    enterX: 140,
    enterY: 10,
    mobileEnterX: 84,
    mobileEnterY: 16,
    depth: 1.0,
    scrollShiftY: -34,
  },
] as const;

const MOBILE_SHOWROOM_PRODUCTS = SHOWROOM_PRODUCTS.filter((p) => p.showOnMobile);
export const SHOWROOM_HERO_PRODUCT_SRCS: readonly string[] = SHOWROOM_PRODUCTS.map((p) => p.src);
const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface ShowroomPlinthProductProps {
  item: ShowroomProductItem;
  isMobileLayout: boolean;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  scrollProgress: MotionValue<number>;
  productsRevealed: boolean;
  skipIntro: boolean;
  highlightedItem: ShowroomProductItem | null;
  isTouchActive: boolean;
  onHoverStart: (item: ShowroomProductItem) => void;
  onHoverEnd: (id: string) => void;
  onToggleTouch: (item: ShowroomProductItem) => void;
  onNavigateProduct: (path: string) => void;
  prefersReducedMotion: boolean;
}

function ShowroomPlinthProduct({
  item,
  isMobileLayout,
  mouseX,
  mouseY,
  scrollProgress,
  productsRevealed,
  skipIntro,
  highlightedItem,
  isTouchActive,
  onHoverStart,
  onHoverEnd,
  onToggleTouch,
  onNavigateProduct,
  prefersReducedMotion,
}: ShowroomPlinthProductProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [refinedSrc, setRefinedSrc] = useState<string>(item.src);
  const lastPointerTypeRef = useRef<string>('mouse');

  useEffect(() => {
    let cancelled = false;
    setRefinedSrc(item.src);
    getCleanProductCutout(item.src).then((cleanUrl) => {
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
  const instantReveal = prefersReducedMotion || skipIntro;

  // Scene 5 — Restrained architectural foreground parallax (keeps products physically grounded on the marble ledge)
  const parallaxX = useTransform(
    mouseX,
    [-0.5, 0.5],
    prefersReducedMotion || isMobileLayout ? [0, 0] : [-6 * item.depth, 6 * item.depth],
  );
  const parallaxY = useTransform(
    mouseY,
    [-0.5, 0.5],
    prefersReducedMotion || isMobileLayout ? [0, 0] : [-2.5 * item.depth, 2.5 * item.depth],
  );

  // Subtle upward departure on scroll into the Vintage Hanging Gallery
  const scrollY = useTransform(
    scrollProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : item.scrollShiftY],
  );
  const scrollOpacity = useTransform(
    scrollProgress,
    [0, 0.68, 1],
    [1, 0.9, prefersReducedMotion ? 1 : 0.35],
  );

  // Overhead warm showroom spotlight directional shadow (clean cutout, zero halo)
  const restingFilter =
    'contrast(1.035) brightness(1.01) drop-shadow(0 3px 5px rgba(18, 8, 4, 0.42)) drop-shadow(0 12px 18px rgba(18, 8, 4, 0.32))';
  const hoveredFilter =
    'contrast(1.05) brightness(1.04) drop-shadow(0 8px 12px rgba(18, 8, 4, 0.45)) drop-shadow(0 20px 28px rgba(18, 8, 4, 0.38))';

  const slotPct = isMobileLayout ? (item.mobileSlotPct ?? item.desktopSlotPct) : item.desktopSlotPct;

  // Keep desktop hover plaque comfortably inside the viewport edges on outer items
  const plaqueAlignClass =
    slotPct <= 18
      ? 'left-0 translate-x-0 text-left'
      : slotPct >= 82
        ? 'right-0 translate-x-0 text-right'
        : 'left-1/2 -translate-x-1/2 text-center';

  const handleProductClick = () => {
    if (lastPointerTypeRef.current === 'touch' || lastPointerTypeRef.current === 'pen') {
      onToggleTouch(item);
      return;
    }
    onNavigateProduct(item.productPath);
  };

  return (
    <motion.div
      data-studio-product-card="true"
      style={{
        left: `${slotPct}%`,
        zIndex: isActive ? 48 : item.zIndex,
        y: scrollY,
        opacity: scrollOpacity,
      }}
      className={`absolute bottom-0 -translate-x-1/2 ${
        productsRevealed || instantReveal ? 'pointer-events-auto' : 'pointer-events-none'
      } will-change-transform`}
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
      {/* Product Entrance from Left & Right Sides with Natural Deceleration onto the Ivory Marble Slab */}
      <motion.div
        initial={
          instantReveal
            ? { opacity: 1, x: 0, y: 0, scale: 1 }
            : {
                opacity: 0,
                x: isMobileLayout ? (item.mobileEnterX ?? item.enterX * 0.55) : item.enterX,
                y: isMobileLayout ? (item.mobileEnterY ?? item.enterY) : item.enterY,
                scale: 0.94,
              }
        }
        animate={
          productsRevealed || instantReveal
            ? { opacity: 1, x: 0, y: 0, scale: 1 }
            : {
                opacity: 0,
                x: isMobileLayout ? (item.mobileEnterX ?? item.enterX * 0.55) : item.enterX,
                y: isMobileLayout ? (item.mobileEnterY ?? item.enterY) : item.enterY,
                scale: 0.94,
              }
        }
        transition={{
          duration: instantReveal ? 0 : 0.94,
          delay: instantReveal || !productsRevealed ? 0 : item.revealOrder * 0.11,
          ease: EDITORIAL_EASE,
        }}
        className="will-change-transform"
      >
        <motion.div
          style={{ x: parallaxX, y: parallaxY }}
          className="relative flex flex-col items-center will-change-transform"
        >
          {/* Subtle Inverted Honed Ivory-Marble Surface Reflection directly beneath the product base */}
          {!imgFailed && (
            <motion.div
              aria-hidden="true"
              animate={{
                opacity: isActive ? 0.08 : isOtherActive ? 0.1 : 0.17,
                y: isActive && !prefersReducedMotion ? 5 : 0,
              }}
              transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
              className={`pointer-events-none absolute top-full -mt-[2px] ${item.heightClass} flex items-start justify-center overflow-hidden select-none`}
              style={{
                maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 34%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 34%)',
              }}
            >
              <img
                src={refinedSrc}
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="h-full w-auto max-w-none object-contain object-bottom scale-y-[-1] blur-[1.4px]"
              />
            </motion.div>
          )}

          {/* Dual-Layer Physical Contact & Gallery Spotlight Shadow glued to the Marble Top Surface */}
          <motion.div
            aria-hidden="true"
            animate={{
              scaleX: isActive && !prefersReducedMotion ? 1.1 : 1,
              opacity: isActive ? 0.62 : isOtherActive ? 0.72 : 1,
            }}
            transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
            className="pointer-events-none absolute -bottom-[5px] inset-x-[6%] h-[13px] flex items-center justify-center"
          >
            {/* Broad overhead architectural downlight cast shadow */}
            <div
              className="absolute inset-0 rounded-full blur-[5px]"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(22, 10, 5, 0.56) 0%, rgba(28, 13, 7, 0.24) 55%, rgba(28, 13, 7, 0) 80%)',
              }}
            />
            {/* Razor-tight ambient occlusion line directly where package meets honed ivory marble */}
            <div
              className="absolute inset-x-[10%] top-[3px] h-[5px] rounded-full blur-[1.5px]"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(14, 6, 3, 0.82) 0%, rgba(18, 8, 4, 0.35) 64%, rgba(18, 8, 4, 0) 90%)',
              }}
            />
          </motion.div>

          {/* Interactive Authentic Product Packaging Cutout */}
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
                    y: prefersReducedMotion ? 0 : -6,
                    scale: prefersReducedMotion ? 1 : 1.045,
                    opacity: 1,
                  }
                : isOtherActive
                  ? {
                      y: 0,
                      scale: prefersReducedMotion ? 1 : 0.99,
                      opacity: 0.86,
                    }
                  : {
                      y: 0,
                      scale: 1,
                      opacity: 1,
                    }
            }
            transition={{ duration: prefersReducedMotion ? 0.14 : 0.32, ease: EDITORIAL_EASE }}
            className="group relative block bg-transparent border-0 p-0 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52] rounded-[4px] select-none"
          >
            {imgFailed ? (
              <div className="py-5 px-3 bg-[#EFE4D4]/92 border border-[#C49A52]/55 text-center rounded-[4px] shadow-md">
                <span className="font-display text-sm text-[#65121F] whitespace-nowrap">
                  {item.brand}
                </span>
              </div>
            ) : (
              <div className={`${item.heightClass} flex items-end justify-center`}>
                <img
                  src={refinedSrc}
                  alt={item.alt}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  style={{
                    filter: isActive ? hoveredFilter : restingFilter,
                    transition: 'filter 320ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className="h-full w-auto max-w-none block object-contain object-bottom pointer-events-none select-none [image-rendering:-webkit-optimize-contrast]"
                />
              </div>
            )}
          </motion.button>

          {/* Desktop Restrained Liquid Glass Specimen Plaque (Positioned cleanly above the hovered product) */}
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
                  isTouchActive ? '-top-[5.4rem]' : '-top-14'
                } ${plaqueAlignClass} z-50 whitespace-nowrap`}
              >
                <div
                  {...liquidGlassPointerProps}
                  className="ri-glass-plaque relative inline-flex flex-col px-4 py-2 rounded-[14px] overflow-hidden"
                >
                  <span className="font-sans text-[11px] font-medium tracking-[0.04em] text-[#8E1E2B] leading-tight">
                    {item.brand} · {item.origin}
                  </span>
                  <span className="font-display text-[15px] font-semibold text-[#6D1825] leading-snug">
                    {item.name}
                  </span>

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
    </motion.div>
  );
}

export function RatanImpexHero({
  onExplorePortfolio,
  onGetInTouch,
  onSelectProduct,
  entrancePhase = 'settled',
  isIntroSkipped = true,
}: RatanImpexHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hoveredItem, setHoveredItem] = useState<ShowroomProductItem | null>(null);
  const [activeTouchItem, setActiveTouchItem] = useState<ShowroomProductItem | null>(null);
  const [plinthMetrics, setPlinthMetrics] = useState<ShowroomPlinthMetrics | null>(null);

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

  // Dismiss active touch inspection plaque on outside tap or Escape key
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

  // Prevent sticky active states when scrolling away from the hero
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

  // Scroll-linked transition into Section 02 Vintage Hanging Gallery
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const centerScrollY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, prefersReducedMotion ? 0 : -36],
  );
  const centerScrollOpacity = useTransform(
    scrollYProgress,
    [0, 0.72, 1],
    [1, 0.9, prefersReducedMotion ? 1 : 0.35],
  );
  const scrollCueOpacity = useTransform(scrollYProgress, [0, 0.16], [1, 0]);

  // Smooth spring mouse parallax across showroom depth planes (zero React re-renders)
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothMouseX = useSpring(rawMouseX, { stiffness: 46, damping: 24, mass: 0.95 });
  const smoothMouseY = useSpring(rawMouseY, { stiffness: 46, damping: 24, mass: 0.95 });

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

  const handleHoverStart = useCallback((item: ShowroomProductItem) => {
    setHoveredItem(item);
  }, []);

  const handleHoverEnd = useCallback((id: string) => {
    setHoveredItem((prev) => (prev?.id === id ? null : prev));
  }, []);

  const handleToggleTouch = useCallback((item: ShowroomProductItem) => {
    setHoveredItem(null);
    setActiveTouchItem((prev) => (prev?.id === item.id ? null : item));
  }, []);

  const isMobileLayout =
    plinthMetrics?.isMobile ??
    (typeof window !== 'undefined' ? window.innerWidth < 768 : false);
  const visibleProducts = isMobileLayout ? MOBILE_SHOWROOM_PRODUCTS : SHOWROOM_PRODUCTS;

  const handleStepTouchItem = useCallback(
    (direction: -1 | 1) => {
      setHoveredItem(null);
      setActiveTouchItem((prev) => {
        const list = isMobileLayout ? MOBILE_SHOWROOM_PRODUCTS : SHOWROOM_PRODUCTS;
        if (!prev) return list[0];
        const currentIdx = list.findIndex((p) => p.id === prev.id);
        const safeIdx = currentIdx < 0 ? 0 : currentIdx;
        const nextIdx = (safeIdx + direction + list.length) % list.length;
        return list[nextIdx];
      });
    },
    [isMobileLayout],
  );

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

  const skipIntro = isIntroSkipped;
  const stagePhase: ShowroomPhase = skipIntro ? 'settled' : entrancePhase;
  const productsRevealed =
    stagePhase === 'products' || stagePhase === 'brand' || stagePhase === 'settled' || skipIntro;
  const brandRevealed = stagePhase === 'brand' || stagePhase === 'settled' || skipIntro;
  const introSettled = stagePhase === 'settled' || skipIntro;

  // Place products flush onto the honed ivory-champagne marble top plane (with safe fallback before ResizeObserver)
  const plinthBottomStyle = plinthMetrics
    ? `${Math.max(44, plinthMetrics.plinthBottomPx - 4)}px`
    : '34%';
  const plinthWidthStyle = plinthMetrics ? `${plinthMetrics.plinthWidthPx}px` : undefined;

  return (
    <section
      ref={sectionRef}
      data-showroom-phase={stagePhase}
      aria-label="Ratan Impex Pvt. Ltd. — International Gourmet Showroom"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full overflow-hidden bg-[#0E0705] text-[#3C2522] pt-[68px] sm:pt-[76px] lg:pt-[82px]"
    >
      {/* LAYER 1 — APPROVED EXISTING DARK WALNUT & IVORY MARBLE ARCHITECTURAL SHOWROOM STAGE */}
      <ShowroomStage
        phase={stagePhase}
        skipIntro={skipIntro}
        mouseX={smoothMouseX}
        mouseY={smoothMouseY}
        scrollProgress={scrollYProgress}
        prefersReducedMotion={prefersReducedMotion}
        onPlinthMetrics={setPlinthMetrics}
      />

      {/* STAGE CONTAINER — Upper Walnut Gallery Brand Wall + Lower Ivory Marble Product Display Plinth */}
      <div className="relative mx-auto w-full max-w-[1620px] min-h-[670px] min-[390px]:min-h-[700px] min-[430px]:min-h-[725px] sm:min-h-[740px] md:min-h-[720px] lg:min-h-[710px] xl:min-h-[760px] h-[calc(100svh-68px)] sm:h-[calc(100svh-76px)] lg:h-[calc(100svh-82px)] max-h-[850px] lg:max-h-[890px] flex flex-col justify-start">
        {/* BRAND REVEAL ON THE UPPER DARK WALNUT ARCHITECTURAL GALLERY WALL (5.5–6.5s) */}
        <motion.div
          style={{ y: centerScrollY, opacity: centerScrollOpacity }}
          className="relative z-30 mx-auto w-full max-w-[356px] min-[390px]:max-w-[392px] sm:max-w-[560px] md:max-w-[660px] lg:max-w-[780px] xl:max-w-[860px] px-4 sm:px-6 lg:px-8 pt-4 min-[390px]:pt-5 sm:pt-7 md:pt-5 lg:pt-6 xl:pt-8 text-center pointer-events-none will-change-transform"
        >
          <div
            className={`${
              brandRevealed ? 'pointer-events-auto' : 'pointer-events-none'
            } flex flex-col items-center`}
          >
            {/* Quiet Architectural Provenance */}
            <motion.div
              initial={skipIntro ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              animate={brandRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{
                duration: skipIntro ? 0 : 0.56,
                delay: brandRevealed && !skipIntro ? 0.02 : 0,
                ease: EDITORIAL_EASE,
              }}
              className="flex items-center justify-center gap-2.5 font-sans text-[11px] sm:text-[12px] lg:text-[12.5px] font-medium tracking-[0.14em] uppercase text-[#E6C584] antialiased"
              style={{
                textShadow: '0 1px 10px rgba(12, 5, 3, 0.85)',
              }}
            >
              <span>Hyderabad</span>
              <span aria-hidden="true" className="text-[#C49A52]">
                ·
              </span>
              <span>Established 2009</span>
            </motion.div>

            {/* Monumental Serif Company Lockup: RATAN IMPEX / PVT. LTD. */}
            <motion.h1
              initial={skipIntro ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              animate={brandRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{
                duration: skipIntro ? 0 : 0.66,
                delay: brandRevealed && !skipIntro ? 0.1 : 0,
                ease: EDITORIAL_EASE,
              }}
              className="mt-2 sm:mt-2.5 lg:mt-3 flex flex-col items-center text-center"
            >
              <span
                className="block font-display font-bold text-[clamp(2.25rem,9.8vw,3.7rem)] md:text-[clamp(3.05rem,5.8vw,4.35rem)] lg:text-[clamp(3.1rem,5.4vw,5.25rem)] leading-[0.92] tracking-[0.05em] whitespace-nowrap text-[#FFF8EE] select-text antialiased"
                style={{
                  textRendering: 'geometricPrecision',
                  textShadow:
                    '0 4px 28px rgba(12, 5, 3, 0.82), 0 1px 2px rgba(12, 5, 3, 0.92)',
                }}
              >
                RATAN IMPEX
              </span>

              <span className="mt-1.5 sm:mt-2 lg:mt-2.5 inline-flex items-center justify-center gap-3 sm:gap-4 lg:gap-5">
                <span
                  aria-hidden="true"
                  className="w-7 sm:w-10 lg:w-14 h-[1px] bg-gradient-to-r from-transparent via-[#C49A52]/85 to-[#C49A52]"
                />
                <span
                  className="font-display font-semibold text-[clamp(0.84rem,3vw,1.16rem)] md:text-[1.12rem] lg:text-[clamp(1.02rem,1.6vw,1.42rem)] leading-none tracking-[0.35em] pl-[0.35em] text-[#E6C584] antialiased"
                  style={{
                    textRendering: 'geometricPrecision',
                    textShadow: '0 2px 12px rgba(12, 5, 3, 0.88)',
                  }}
                >
                  PVT. LTD.
                </span>
                <span
                  aria-hidden="true"
                  className="w-7 sm:w-10 lg:w-14 h-[1px] bg-gradient-to-l from-transparent via-[#C49A52]/85 to-[#C49A52]"
                />
              </span>
            </motion.h1>

            {/* Brand Tagline */}
            <motion.p
              initial={skipIntro ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              animate={brandRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{
                duration: skipIntro ? 0 : 0.6,
                delay: brandRevealed && !skipIntro ? 0.24 : 0,
                ease: EDITORIAL_EASE,
              }}
              className="mt-2.5 sm:mt-3.5 lg:mt-4 font-sans text-[13px] min-[390px]:text-[13.5px] sm:text-[14.5px] lg:text-[15.5px] font-normal tracking-[0.01em] leading-[1.54] sm:leading-[1.58] text-[#F5E9D9]/92 max-w-[30ch] sm:max-w-[40ch] lg:max-w-[46ch] mx-auto text-balance antialiased"
              style={{
                textShadow: '0 1px 12px rgba(12, 5, 3, 0.85)',
              }}
            >
              Bringing the world&apos;s finest food brands to Indian shelves and homes.
            </motion.p>

            {/* Primary (Deep Burgundy Liquid Glass) & Secondary (Champagne Showroom Liquid Glass) Actions */}
            <motion.div
              initial={skipIntro ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              animate={brandRevealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{
                duration: skipIntro ? 0 : 0.58,
                delay: brandRevealed && !skipIntro ? 0.38 : 0,
                ease: EDITORIAL_EASE,
              }}
              className="mt-4 sm:mt-5 lg:mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5 lg:gap-4"
            >
              <button
                type="button"
                onClick={onExplorePortfolio}
                {...liquidGlassPointerProps}
                className="ri-glass-btn-primary max-sm:!min-h-[42px] max-sm:!px-5 max-sm:!py-2 max-sm:!text-[12.5px]"
              >
                <span>Explore Our Products</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
              </button>

              <button
                type="button"
                onClick={onGetInTouch}
                {...liquidGlassPointerProps}
                className="ri-glass-btn-secondary-atelier max-sm:!min-h-[42px] max-sm:!px-5 max-sm:!py-2 max-sm:!text-[12.5px]"
              >
                <span>Partner With Us</span>
              </button>
            </motion.div>
          </div>
        </motion.div>

        {/* SCENE 3 — CURATED INTERNATIONAL PRODUCTS PHYSICALLY PLACED ON THE IVORY MARBLE DISPLAY PLINTH */}
        <div
          aria-label="Curated international product showroom display"
          style={{
            bottom: plinthBottomStyle,
            width: plinthWidthStyle ?? '88%',
          }}
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 h-0 z-20"
        >
          {visibleProducts.map((item) => (
            <ShowroomPlinthProduct
              key={item.id}
              item={item}
              isMobileLayout={isMobileLayout}
              mouseX={smoothMouseX}
              mouseY={smoothMouseY}
              scrollProgress={scrollYProgress}
              productsRevealed={productsRevealed}
              skipIntro={skipIntro}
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

        {/* Connected Antique-Brass Scroll Bridge descending into the Vintage Hanging Gallery */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: scrollCueOpacity }}
          className="absolute bottom-0 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
        >
          <motion.div
            initial={skipIntro ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: introSettled ? 1 : 0 }}
            transition={{ duration: skipIntro ? 0 : 0.7, ease: EDITORIAL_EASE }}
            className="flex flex-col items-center gap-1"
          >
            <span
              className="hidden md:inline font-sans text-[11px] tracking-[0.08em] text-[#3C2522]/78"
              style={{ textShadow: '0 1px 6px rgba(245, 234, 216, 0.75)' }}
            >
              Scroll to gallery
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[radial-gradient(circle_at_35%_35%,#F7E5B4_0%,#C49A52_58%,#6B4D1E_100%)] shadow-[0_1px_3px_rgba(32,16,8,0.45)]" />
            <span className="w-[1.5px] h-5 sm:h-6 lg:h-7 bg-gradient-to-b from-[#C49A52] via-[#B48A42]/80 to-[#C49A52]/90" />
          </motion.div>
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
                        aria-label="Inspect previous showroom product"
                        className="ri-glass-control inline-flex items-center justify-center w-8 h-8 rounded-full text-[#6D1825] cursor-pointer touch-manipulation"
                      >
                        <ChevronLeft className="w-4 h-4" strokeWidth={1.7} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStepTouchItem(1)}
                        aria-label="Inspect next showroom product"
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
