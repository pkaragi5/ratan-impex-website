import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  type PanInfo,
} from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { trackQuoteRequestClick } from '../utils/analytics';

interface ProductRevealShowcaseProps {
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
}

interface SpotlightCollection {
  id: string;
  brandName: string;
  brandSlug: string;
  origin: string;
  category: string;
  title: string;
  subtitle: string;
  editorialNote: string;
  packHighlight: string;
  /** Strictly ONE primary visual per product spotlight (no duplicate cutouts or companion packs) */
  primaryImageSrc: string;
  primaryImageAlt: string;
  /** 'cinematic' renders full-bleed ingredient-rich product photography; 'studio' frames a single isolated packshot */
  presentationMode: 'cinematic' | 'studio';
  productPath: string;
  brandPath: string;
  ctaLabel: string;
  studioTint: string;
}

type CarouselRole = 'spotlight' | 'next' | 'previous';

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const AUTO_ADVANCE_MS = 5000;
const INTERACTION_RESUME_MS = 6500;

/**
 * 8 curated international product collections using existing uploaded photography
 * and verified product packaging assets across Ratan Impex's portfolio.
 * Enforces strictly ONE primary packaging visual per spotlight (zero duplicate cutouts).
 */
const SPOTLIGHT_COLLECTIONS: readonly SpotlightCollection[] = [
  {
    id: 'roshen-konafetto',
    brandName: 'Roshen',
    brandSlug: 'roshen',
    origin: 'Ukraine',
    category: 'European Confectionery',
    title: 'Konafetto Hazelnut Rolled Wafers',
    subtitle: 'Delicate spiral-baked wafer tubes filled with velvety roasted hazelnut cream.',
    editorialNote:
      'A flagship European confectionery line crafted for modern retail aisles, gourmet gifting assortments and strong repeat counter demand.',
    packHighlight: '156g Sealed Flowpack · Roasted Hazelnut Core',
    primaryImageSrc: '/assets/aistudio/ezgif-frame-250_e96e860b.jpg',
    primaryImageAlt: 'Roshen Konafetto Hazelnut Rolled Wafers surrounded by hazelnuts and wafer rolls',
    presentationMode: 'cinematic',
    productPath: '/our-products/roshen/konafetto-hazelnut/',
    brandPath: '/our-products/roshen/',
    ctaLabel: 'Discover Products',
    studioTint:
      'radial-gradient(ellipse 80% 70% at 28% 24%, rgba(196, 154, 82, 0.24) 0%, rgba(101, 18, 31, 0.14) 55%, rgba(60, 37, 34, 0.28) 100%)',
  },
  {
    id: 'coco-royal-red-grape',
    brandName: 'Coco Royal',
    brandSlug: 'coco-royal',
    origin: 'Thailand',
    category: 'Botanical Refreshment',
    title: 'Red Grape Basil Seed Drink',
    subtitle: 'Plump hydrated basil seeds suspended in jewel-toned red grape refreshment.',
    editorialNote:
      'Bottled in clear glass for immediate visual presence across café chillers, gourmet grocers and hospitality tables.',
    packHighlight: 'Clear Glass Bottle · 14 Fruit Variants',
    primaryImageSrc: '/assets/aistudio/ezgif-frame-198_b0377d01.jpg',
    primaryImageAlt: 'Coco Royal Red Grape Basil Seed Drink glass bottle with fresh red grapes',
    presentationMode: 'cinematic',
    productPath: '/our-products/coco-royal/red-grape-basil-seed-drink/',
    brandPath: '/our-products/coco-royal/',
    ctaLabel: 'Explore Collection',
    studioTint:
      'radial-gradient(ellipse 78% 68% at 32% 28%, rgba(153, 31, 45, 0.24) 0%, rgba(101, 18, 31, 0.28) 58%, rgba(45, 11, 24, 0.34) 100%)',
  },
  {
    id: 'julies-lemond-cheddar',
    brandName: "Julie's",
    brandSlug: 'julies',
    origin: 'Malaysia',
    category: 'Baked Puff Sandwiches',
    title: 'Le-mond Cheddar Cheese Puff Sandwich',
    subtitle: 'Airy oven-baked golden crackers layered with savoury real cheddar cream.',
    editorialNote:
      'Ten portion-sealed convenience packs inside every 180g pouch keep every cracker crisp for supermarkets and office pantries.',
    packHighlight: '180g Multipack · 10 Sealed Inner Packs',
    primaryImageSrc: '/assets/aistudio/ezgif-frame-198_798efe88.jpg',
    primaryImageAlt: "Julie's Le-mond Cheddar Cheese Puff Sandwich with golden crackers and cheddar cubes",
    presentationMode: 'cinematic',
    productPath: '/our-products/julies/le-mond-cheddar-cheese-puff-sandwich/',
    brandPath: '/our-products/julies/',
    ctaLabel: 'Discover Products',
    studioTint:
      'radial-gradient(ellipse 78% 70% at 32% 30%, rgba(196, 154, 82, 0.28) 0%, rgba(101, 18, 31, 0.16) 58%, rgba(60, 37, 34, 0.28) 100%)',
  },
  {
    id: 'chiko-cream-fudge',
    brandName: 'Chiko',
    brandSlug: 'chiko',
    origin: 'Poland',
    category: 'Artisan Confectionery',
    title: 'Traditional Polish Cream Fudge',
    subtitle: 'Slow-cooked dairy caramel cubes, individually wrapped in a clear-window pouch.',
    editorialNote:
      'Made to Poland’s heritage fudge recipe with warm golden shelf appeal for festive displays and everyday treats.',
    packHighlight: 'Made in Poland · Clear-Window Stand-Up Pouch',
    primaryImageSrc: '/assets/aistudio/ezgif-frame-149_46b3fc0d.jpg',
    primaryImageAlt: 'Chiko Traditional Polish Cream Fudge pouch surrounded by golden caramel and fudge cubes',
    presentationMode: 'cinematic',
    productPath: '/our-products/chiko/cream-fudge/',
    brandPath: '/our-products/chiko/',
    ctaLabel: 'Explore Collection',
    studioTint:
      'radial-gradient(ellipse 75% 65% at 70% 28%, rgba(196, 154, 82, 0.26) 0%, rgba(101, 18, 31, 0.16) 62%, rgba(60, 37, 34, 0.24) 100%)',
  },
  {
    id: 'koko-kraft-kunafa',
    brandName: 'Koko Kraft',
    brandSlug: 'koko-kraft',
    origin: 'Dubai (UAE)',
    category: 'Luxury Chocolate',
    title: 'Choco Dunes Pistachio Kunafa Chocolate',
    subtitle: 'Crispy toasted kunafa pastry folded into pistachio praline and smooth milk chocolate.',
    editorialNote:
      'Dubai-crafted luxury confectionery spanning Choco Dunes bars, nutty wafer Royal Treats and chocolate-enrobed dates.',
    packHighlight: 'Dubai Craft · 12 × 80g Display Box',
    primaryImageSrc: '/products/koko-kraft/choco-dunes-pistachio-kunafa-milk-chocolate.png',
    primaryImageAlt: 'Koko Kraft Choco Dunes Pistachio Kunafa Milk Chocolate packaging',
    presentationMode: 'studio',
    productPath: '/our-products/koko-kraft/',
    brandPath: '/our-products/koko-kraft/',
    ctaLabel: 'Explore Collection',
    studioTint:
      'radial-gradient(ellipse 75% 75% at 50% 45%, rgba(255, 249, 240, 0.96) 0%, rgba(243, 229, 210, 0.88) 58%, rgba(196, 154, 82, 0.2) 100%)',
  },
  {
    id: 'captain-dolphin-jelly',
    brandName: 'Captain Dolphin',
    brandSlug: 'captain-dolphin',
    origin: 'Malaysia',
    category: 'Fruit Jellies & Desserts',
    title: 'Assorted Nata de Coco & Konjac Jellies',
    subtitle: 'Bright tropical fruit cups with chewy coconut gel and individual spoons.',
    editorialNote:
      'High-visibility retail display trays and konjac pouches built for family aisles and checkout counters.',
    packHighlight: '5 Fruit Flavours · Ready-to-Serve Cups',
    primaryImageSrc: '/assets/aistudio/ezgif-frame-149_7bdaa5b1.jpg',
    primaryImageAlt: 'Captain Dolphin Assorted Jelly with Nata de Coco display tray and tropical fruits',
    presentationMode: 'cinematic',
    productPath: '/our-products/captain-dolphin/assorted-jelly-with-nata-de-coco/',
    brandPath: '/our-products/captain-dolphin/',
    ctaLabel: 'Discover Products',
    studioTint:
      'radial-gradient(ellipse 75% 65% at 68% 30%, rgba(196, 154, 82, 0.22) 0%, rgba(101, 18, 31, 0.18) 62%, rgba(36, 20, 28, 0.28) 100%)',
  },
  {
    id: 'milami-juicy-crush',
    brandName: 'Milami',
    brandSlug: 'milami',
    origin: 'Thailand',
    category: 'Tropical Fruit Drinks',
    title: 'Juicy Crush Mango Fruit Drink',
    subtitle: 'Bright Thai mango fruit drink with chewy nata de coco, crafted for chilled retail displays.',
    editorialNote:
      'Available in six crowd-pleasing tropical flavours with vibrant bottle clarity and strong impulse velocity.',
    packHighlight: '6 Tropical Flavours · Ready-to-Chill Format',
    primaryImageSrc: '/products/milami/juicy-crush-mango.png',
    primaryImageAlt: 'Milami Juicy Crush Mango fruit drink bottle',
    presentationMode: 'studio',
    productPath: '/our-products/milami/juicy-crush-mango/',
    brandPath: '/our-products/milami/',
    ctaLabel: 'Explore Collection',
    studioTint:
      'radial-gradient(ellipse 75% 75% at 50% 42%, rgba(255, 249, 240, 0.96) 0%, rgba(243, 229, 210, 0.86) 62%, rgba(196, 154, 82, 0.22) 100%)',
  },
  {
    id: 'nabil-relish-cookies',
    brandName: 'Nabil',
    brandSlug: 'nabil',
    origin: 'Oman',
    category: 'Omani Bakery',
    title: 'Relish Chocolate Chip & Oats Cookies',
    subtitle: 'Hearty toasted rolled oats baked with dark chocolate chips and crisp golden edges.',
    editorialNote:
      'Distinctive Omani bakery craft spanning Digestive, Nutgestive Almond & Cashew and five Relish Oat cookie flavours.',
    packHighlight: 'Imported from Oman · Sealed Bakery Crispness',
    primaryImageSrc: '/assets/aistudio/ezgif-frame-250_a21feebc.jpg',
    primaryImageAlt: 'Nabil Relish Chocolate Chip and Oats Cookies surrounded by oats and chocolate chips',
    presentationMode: 'cinematic',
    productPath: '/our-products/nabil/relish-oat-cookies-chocolate-chips-and-oats/',
    brandPath: '/our-products/nabil/',
    ctaLabel: 'Discover Products',
    studioTint:
      'radial-gradient(ellipse 75% 68% at 40% 35%, rgba(196, 154, 82, 0.22) 0%, rgba(101, 18, 31, 0.18) 60%, rgba(60, 37, 34, 0.28) 100%)',
  },
];

interface SlotGeometry {
  left: string;
  top: string;
  width: string;
  height: string;
  scale: number;
  opacity: number;
  zIndex: number;
}

/**
 * Computes physical spatial slot geometry for the 3-card asymmetrical spotlight stage.
 * - Desktop / Tablet (md+): Active Spotlight owns 63.5% left stage; Next Preview owns upper right
 *   (34% × 48.5%); Previous Spotlight scales down and settles into lower right (34% × 47.5%).
 * - Mobile (< md): Active Spotlight is symmetrically centred (left 6%, width 88%) while Previous
 *   and Next previews peek evenly on the left and right edges ready for swipe or tap.
 */
function getSlotGeometry(role: CarouselRole, isDesktopStage: boolean): SlotGeometry {
  if (isDesktopStage) {
    switch (role) {
      case 'spotlight':
        return {
          left: '0%',
          top: '0%',
          width: '63.5%',
          height: '100%',
          scale: 1,
          opacity: 1,
          zIndex: 30,
        };
      case 'next':
        return {
          left: '66%',
          top: '0%',
          width: '34%',
          height: '48.5%',
          scale: 0.995,
          opacity: 0.96,
          zIndex: 20,
        };
      case 'previous':
        return {
          left: '66%',
          top: '52.5%',
          width: '34%',
          height: '47.5%',
          scale: 0.985,
          opacity: 0.88,
          zIndex: 15,
        };
    }
  }

  // Symmetrically centred mobile spotlight stage (< 768px)
  switch (role) {
    case 'spotlight':
      return {
        left: '6%',
        top: '0%',
        width: '88%',
        height: '100%',
        scale: 1,
        opacity: 1,
        zIndex: 30,
      };
    case 'next':
      return {
        left: '97%',
        top: '6%',
        width: '58%',
        height: '88%',
        scale: 0.94,
        opacity: 0.84,
        zIndex: 20,
      };
    case 'previous':
      return {
        left: '-55%',
        top: '6%',
        width: '58%',
        height: '88%',
        scale: 0.94,
        opacity: 0.72,
        zIndex: 15,
      };
  }
}

export function ProductRevealShowcase({
  onNavigate,
  shortlistedBrands,
  onToggleShortlist,
}: ProductRevealShowcaseProps) {
  const total = SPOTLIGHT_COLLECTIONS.length;
  const sectionRef = useRef<HTMLElement | null>(null);
  const resumeTimerRef = useRef<number | null>(null);
  const wasSwipingRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isInViewport, setIsInViewport] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [isInteractionPaused, setIsInteractionPaused] = useState(false);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [isDesktopStage, setIsDesktopStage] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  // Sync viewport breakpoint, reduced-motion preference & tab visibility
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const onResize = () => setIsDesktopStage(window.innerWidth >= 768);
    onResize();
    window.addEventListener('resize', onResize, { passive: true });

    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => setPrefersReducedMotion(mql.matches);
    onMotionChange();
    mql.addEventListener?.('change', onMotionChange);

    const onVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('resize', onResize);
      mql.removeEventListener?.('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Only run auto-rotation while section is visible on screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setIsInViewport(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.18 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Clean up resume timeout on unmount
  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  const scheduleInteractionResume = useCallback(() => {
    setIsInteractionPaused(true);
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      setIsInteractionPaused(false);
      resumeTimerRef.current = null;
    }, INTERACTION_RESUME_MS);
  }, []);

  const goToIndex = useCallback(
    (nextIndex: number, dir: 1 | -1, fromUser = true) => {
      setDirection(dir);
      setActiveIndex((nextIndex + total) % total);
      if (fromUser) {
        scheduleInteractionResume();
      }
    },
    [scheduleInteractionResume, total],
  );

  const stepCarousel = useCallback(
    (step: 1 | -1, fromUser = true) => {
      setDirection(step);
      setActiveIndex((prev) => (prev + step + total) % total);
      if (fromUser) {
        scheduleInteractionResume();
      }
    },
    [scheduleInteractionResume, total],
  );

  const isAutoPlaying =
    isInViewport &&
    !isTabHidden &&
    !isHoverPaused &&
    !isInteractionPaused &&
    !prefersReducedMotion;

  // Continuous 5-second spotlight rotation
  useEffect(() => {
    if (!isAutoPlaying) return;
    const id = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [isAutoPlaying, total]);

  const handleStagePanStart = useCallback(() => {
    wasSwipingRef.current = false;
  }, []);

  const handleStagePanEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const swipeThreshold = 36;
      const velocityThreshold = 260;
      if (info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold) {
        wasSwipingRef.current = true;
        stepCarousel(1, true);
        window.setTimeout(() => {
          wasSwipingRef.current = false;
        }, 160);
      } else if (info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold) {
        wasSwipingRef.current = true;
        stepCarousel(-1, true);
        window.setTimeout(() => {
          wasSwipingRef.current = false;
        }, 160);
      }
    },
    [stepCarousel],
  );

  const prevIndex = (activeIndex - 1 + total) % total;
  const nextIndex = (activeIndex + 1) % total;

  // The three visible physical slots — React keeps each item's DOM node by key={item.id}
  // so Framer Motion smoothly glides and scales cards between Spotlight and Secondary slots.
  const visibleSlots: { item: SpotlightCollection; index: number; role: CarouselRole }[] = [
    { item: SPOTLIGHT_COLLECTIONS[prevIndex], index: prevIndex, role: 'previous' },
    { item: SPOTLIGHT_COLLECTIONS[nextIndex], index: nextIndex, role: 'next' },
    { item: SPOTLIGHT_COLLECTIONS[activeIndex], index: activeIndex, role: 'spotlight' },
  ];

  const activeCollection = SPOTLIGHT_COLLECTIONS[activeIndex];

  return (
    <section
      id="product-showcase"
      ref={sectionRef}
      aria-label="Our Collection — Good Products. Worth Discovering."
      className="relative w-full overflow-x-clip py-20 sm:py-24 lg:py-28 text-[#3C2522]"
      style={{
        background:
          'linear-gradient(180deg, #E8D4B8 0%, #F3E5D2 18%, #F8EFE2 56%, #F3E5D2 100%)',
      }}
    >
      {/* Subtle warm champagne-ivory studio lighting & burgundy edge depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[6%] w-[44vw] max-w-[600px] h-[440px] rounded-full blur-3xl opacity-65"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(255, 249, 240, 0.85) 0%, rgba(196, 154, 82, 0.14) 55%, rgba(243, 229, 210, 0) 80%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-12 -left-24 w-[36vw] max-w-[460px] h-[420px] rounded-full blur-3xl opacity-70"
        style={{
          background:
            'radial-gradient(circle at 40% 50%, rgba(101, 18, 31, 0.08) 0%, rgba(196, 154, 82, 0.1) 52%, rgba(243, 229, 210, 0) 80%)',
        }}
      />
      {/* Delicate cotton-paper background texture matching the hero studio */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.028] mix-blend-multiply"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='showroomPaper'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23showroomPaper)'/%3E%3C/svg%3E")`,
          backgroundSize: '220px 220px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 1. CLEAN EDITORIAL SECTION HEADER (Category Navigation Removed) */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.72, ease: EDITORIAL_EASE }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 sm:pb-10 border-b border-[#C49A52]/40"
        >
          <div className="max-w-2xl space-y-3.5">
            <div className="inline-flex items-center gap-3">
              <span
                aria-hidden="true"
                className="w-7 h-[1px] bg-gradient-to-r from-[#C49A52] to-[#991F2D]/60"
              />
              <span className="font-sans text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.26em] text-[#991F2D]">
                Our Collection
              </span>
            </div>

            <h2 className="font-display font-semibold text-[clamp(2.15rem,4.4vw,3.45rem)] leading-[1.04] tracking-[-0.02em] text-[#65121F]">
              Good Products. Worth Discovering.
            </h2>

            <p className="font-sans text-[15px] sm:text-[16px] leading-[1.68] text-[#3C2522]/84 max-w-[54ch]">
              From everyday favourites to something a little different, explore the brands and
              products we bring to businesses across India.
            </p>
          </div>

          {/* Subtle Editorial Counter + Prev/Next Controls */}
          <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
            <div className="flex items-center gap-2.5 font-mono text-[11px] tracking-[0.16em] text-[#3C2522]/75 tabular-nums">
              <span className="text-[#65121F] font-medium">
                {String(activeIndex + 1).padStart(2, '0')}
              </span>
              <span aria-hidden="true" className="w-5 h-[1px] bg-[#C49A52]/70" />
              <span>{String(total).padStart(2, '0')}</span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => stepCarousel(-1, true)}
                aria-label="Show previous product collection"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#FFF9F0]/75 hover:bg-[#FFF9F0] border border-[#C49A52]/45 hover:border-[#65121F]/45 text-[#65121F] shadow-[0_8px_20px_-12px_rgba(60,37,34,0.3)] transition-all duration-200 active:scale-95 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52]"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" strokeWidth={1.7} />
              </button>

              <button
                type="button"
                onClick={() => stepCarousel(1, true)}
                aria-label="Show next product collection"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#FFF9F0]/75 hover:bg-[#FFF9F0] border border-[#C49A52]/45 hover:border-[#65121F]/45 text-[#65121F] shadow-[0_8px_20px_-12px_rgba(60,37,34,0.3)] transition-all duration-200 active:scale-95 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52]"
              >
                <ChevronRight className="w-4 h-4 shrink-0" strokeWidth={1.7} />
              </button>
            </div>
          </div>
        </motion.div>

        {/* 2. CONTINUOUSLY ROTATING ASYMMETRICAL PRODUCT SPOTLIGHT CAROUSEL */}
        <motion.div
          role="region"
          aria-roledescription="carousel"
          aria-label="Featured international product collections spotlight"
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') setIsHoverPaused(true);
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === 'mouse') {
              setIsHoverPaused(false);
              setHoveredCardId(null);
            }
          }}
          onPanStart={handleStagePanStart}
          onPanEnd={handleStagePanEnd}
          className="relative mt-8 sm:mt-10 -mx-4 sm:-mx-6 md:mx-0 w-[calc(100%+2rem)] sm:w-[calc(100%+3rem)] md:w-full h-[490px] sm:h-[520px] md:h-[520px] lg:h-[580px] overflow-hidden md:overflow-visible touch-pan-y select-none"
        >
          <AnimatePresence initial={false}>
            {visibleSlots.map(({ item, index, role }) => {
              const geom = getSlotGeometry(role, isDesktopStage);
              const isSpotlight = role === 'spotlight';
              const isHovered = hoveredCardId === item.id;
              const isCinematicPhoto = item.presentationMode === 'cinematic';
              const isShortlisted = shortlistedBrands.includes(item.brandName);

              // Subtle entry/exit vector aligned with rotation direction so incoming & outgoing
              // previews glide seamlessly into the 3-slot asymmetrical showcase.
              const entryInitial = prefersReducedMotion
                ? { opacity: 0 }
                : isDesktopStage
                  ? role === 'next'
                    ? {
                        left: '66%',
                        top: '-10%',
                        width: '34%',
                        height: '46%',
                        scale: 0.9,
                        opacity: 0,
                        zIndex: 12,
                      }
                    : {
                        left: '66%',
                        top: '68%',
                        width: '34%',
                        height: '44%',
                        scale: 0.88,
                        opacity: 0,
                        zIndex: 10,
                      }
                  : {
                      left: direction > 0 ? '115%' : '-78%',
                      top: '6%',
                      width: '58%',
                      height: '86%',
                      scale: 0.88,
                      opacity: 0,
                      zIndex: 10,
                    };

              const exitTarget = prefersReducedMotion
                ? { opacity: 0 }
                : isDesktopStage
                  ? direction > 0
                    ? {
                        left: '66%',
                        top: '68%',
                        width: '34%',
                        height: '42%',
                        scale: 0.86,
                        opacity: 0,
                        zIndex: 5,
                      }
                    : {
                        left: '66%',
                        top: '-12%',
                        width: '34%',
                        height: '44%',
                        scale: 0.86,
                        opacity: 0,
                        zIndex: 5,
                      }
                  : {
                      left: direction > 0 ? '-78%' : '115%',
                      top: '6%',
                      width: '58%',
                      height: '86%',
                      scale: 0.86,
                      opacity: 0,
                      zIndex: 5,
                    };

              const handleCardClick = () => {
                if (wasSwipingRef.current) return;
                if (!isSpotlight) {
                  // Clicking any secondary preview brings it smoothly into the main spotlight
                  goToIndex(index, role === 'next' ? 1 : -1, true);
                  return;
                }
                onNavigate(item.productPath);
              };

              return (
                <motion.article
                  key={item.id}
                  initial={entryInitial}
                  animate={{
                    left: geom.left,
                    top: geom.top,
                    width: geom.width,
                    height: geom.height,
                    scale: !isSpotlight && isHovered && !prefersReducedMotion ? geom.scale + 0.015 : geom.scale,
                    opacity: !isSpotlight && isHovered ? 1 : geom.opacity,
                    zIndex: geom.zIndex,
                  }}
                  exit={exitTarget}
                  transition={{
                    duration: prefersReducedMotion ? 0.2 : 0.82,
                    ease: EDITORIAL_EASE,
                  }}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') setHoveredCardId(item.id);
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType === 'mouse') {
                      setHoveredCardId((prev) => (prev === item.id ? null : prev));
                    }
                  }}
                  onClick={handleCardClick}
                  role="button"
                  tabIndex={0}
                  aria-label={
                    isSpotlight
                      ? `${item.brandName} ${item.title} — ${item.ctaLabel}`
                      : `Bring ${item.brandName} ${item.title} into the spotlight`
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleCardClick();
                    }
                  }}
                  className={`group absolute overflow-hidden rounded-[22px] sm:rounded-[26px] cursor-pointer will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52] ${
                    isCinematicPhoto
                      ? 'bg-[#2C1615] text-[#FFF9F0]'
                      : 'bg-[#FFF9F0] text-[#3C2522]'
                  }`}
                  style={{
                    boxShadow: isSpotlight
                      ? '0 34px 72px -26px rgba(60, 37, 34, 0.36), 0 10px 26px -10px rgba(101, 18, 31, 0.2)'
                      : '0 18px 40px -24px rgba(60, 37, 34, 0.22), 0 4px 12px -6px rgba(101, 18, 31, 0.08)',
                  }}
                >
                  {/* Architectural antique-gold border */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 z-30 rounded-[22px] sm:rounded-[26px] border transition-colors duration-400 ${
                      isSpotlight
                        ? isCinematicPhoto
                          ? 'border-[#C49A52]/55'
                          : 'border-[#C49A52]/58'
                        : isHovered
                          ? 'border-[#C49A52]/65'
                          : isCinematicPhoto
                            ? 'border-[#FFF9F0]/18'
                            : 'border-[#C49A52]/30'
                    }`}
                  />

                  {/* Top specular champagne highlight edge */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-10 top-0 z-30 h-[1px]"
                    style={{
                      background: isCinematicPhoto
                        ? 'linear-gradient(90deg, rgba(255,249,240,0) 0%, rgba(255,249,240,0.48) 50%, rgba(255,249,240,0) 100%)'
                        : 'linear-gradient(90deg, rgba(255,249,240,0) 0%, rgba(255,249,240,0.98) 50%, rgba(255,249,240,0) 100%)',
                    }}
                  />

                  {/* VISUAL STAGE: Strictly ONE Primary Product Visual (Zero Duplicate Cutouts) */}
                  {isCinematicPhoto ? (
                    <>
                      <img
                        key={item.primaryImageSrc}
                        src={item.primaryImageSrc}
                        alt={item.primaryImageAlt}
                        loading="eager"
                        decoding="async"
                        draggable={false}
                        referrerPolicy="no-referrer"
                        className={`absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out select-none ${
                          isSpotlight && isHovered && !prefersReducedMotion
                            ? 'scale-[1.06]'
                            : isSpotlight
                              ? 'scale-[1.015]'
                              : 'scale-[1.04]'
                        }`}
                      />

                      {/* Warm burgundy & espresso editorial scrim preserving central cinematic product clarity */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-10"
                        style={{
                          background: isSpotlight
                            ? 'linear-gradient(180deg, rgba(44, 18, 22, 0.24) 0%, rgba(44, 18, 22, 0.1) 36%, rgba(42, 14, 19, 0.68) 72%, rgba(34, 10, 15, 0.93) 100%)'
                            : 'linear-gradient(180deg, rgba(44, 18, 22, 0.26) 0%, rgba(44, 18, 22, 0.3) 44%, rgba(38, 12, 17, 0.84) 82%, rgba(32, 10, 14, 0.94) 100%)',
                        }}
                      />

                      {/* Ambient champagne-gold studio wash */}
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-500 ${
                          isSpotlight ? 'opacity-80' : 'opacity-45'
                        }`}
                        style={{ background: item.studioTint }}
                      />
                    </>
                  ) : (
                    /* Pure Warm Champagne-Ivory Product Studio Stage (Single Primary Packshot) */
                    <>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{ background: item.studioTint }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-12 -right-12 w-72 h-72 rounded-full blur-3xl opacity-70"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(196, 154, 82, 0.26) 0%, rgba(101, 18, 31, 0.08) 55%, rgba(255, 249, 240, 0) 80%)',
                        }}
                      />

                      {/* Single Primary Product Packaging on Warm Studio Surface */}
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute z-20 flex items-center justify-center ${
                          isSpotlight
                            ? 'inset-x-5 top-14 h-[38%] sm:inset-x-auto sm:right-6 lg:right-8 sm:top-1/2 sm:-translate-y-1/2 sm:w-[44%] sm:h-[76%]'
                            : 'right-3 lg:right-4 top-1/2 -translate-y-1/2 w-[38%] h-[74%]'
                        }`}
                      >
                        <div
                          className="absolute bottom-0 sm:bottom-2 left-1/2 -translate-x-1/2 w-[72%] h-5 rounded-full blur-lg opacity-30"
                          style={{
                            background:
                              'radial-gradient(ellipse at center, rgba(60, 37, 34, 0.48) 0%, rgba(101, 18, 31, 0.16) 55%, transparent 80%)',
                          }}
                        />

                        <motion.img
                          key={item.primaryImageSrc}
                          src={item.primaryImageSrc}
                          alt={item.primaryImageAlt}
                          loading="eager"
                          decoding="async"
                          draggable={false}
                          referrerPolicy="no-referrer"
                          animate={
                            isSpotlight && isHovered && !prefersReducedMotion
                              ? { y: -8, scale: 1.05, rotate: 1 }
                              : { y: 0, scale: 1, rotate: 2.5 }
                          }
                          transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
                          style={{
                            filter: isSpotlight
                              ? 'drop-shadow(0 28px 32px rgba(60, 37, 34, 0.3)) drop-shadow(0 8px 16px rgba(101, 18, 31, 0.14))'
                              : 'drop-shadow(0 18px 20px rgba(60, 37, 34, 0.22))',
                          }}
                          className={`relative z-10 w-auto object-contain select-none ${
                            isSpotlight
                              ? 'max-h-[164px] sm:max-h-[280px] lg:max-h-[320px] max-w-[190px] sm:max-w-[260px] lg:max-w-[300px]'
                              : 'max-h-[116px] lg:max-h-[150px] max-w-[98px] lg:max-w-[132px]'
                          }`}
                        />
                      </div>
                    </>
                  )}

                  {/* FOREGROUND EDITORIAL COPY — Smoothly Adapts Between Dominant Spotlight & Secondary Preview */}
                  <div
                    className={`relative z-20 flex flex-col justify-between h-full ${
                      isSpotlight
                        ? isCinematicPhoto
                          ? 'p-5 sm:p-7 lg:p-9'
                          : 'p-5 sm:p-7 lg:p-9 sm:pr-[47%]'
                        : isCinematicPhoto
                          ? 'p-4 lg:p-6'
                          : 'p-4 lg:p-6 pr-[41%]'
                    }`}
                  >
                    {/* Top Metadata Line */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <p
                          className={`font-sans text-[9.5px] sm:text-[10px] font-medium uppercase tracking-[0.22em] truncate ${
                            isCinematicPhoto ? 'text-[#DFC28D]' : 'text-[#991F2D]'
                          }`}
                        >
                          {item.brandName} · {item.origin}
                        </p>
                        <p
                          className={`font-sans text-[10px] sm:text-[10.5px] tracking-[0.08em] truncate ${
                            isCinematicPhoto ? 'text-[#FFF9F0]/72' : 'text-[#3C2522]/68'
                          }`}
                        >
                          {isSpotlight
                            ? item.category
                            : role === 'next'
                              ? 'Up Next'
                              : 'In Collection'}
                        </p>
                      </div>
                    </div>

                    {/* Lower Title, Description & Discovery CTA */}
                    <div className="mt-auto pt-4 space-y-2.5 sm:space-y-3">
                      <h3
                        className={`font-display font-semibold tracking-[-0.015em] leading-[1.08] transition-all duration-500 ${
                          isSpotlight
                            ? 'text-[clamp(1.55rem,2.6vw,2.6rem)] max-w-[18ch]'
                            : 'text-[clamp(1.12rem,1.5vw,1.48rem)] max-w-[16ch] line-clamp-2'
                        } ${isCinematicPhoto ? 'text-[#FFF9F0]' : 'text-[#65121F]'}`}
                      >
                        {item.title}
                      </h3>

                      {isSpotlight ? (
                        <motion.div
                          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: prefersReducedMotion ? 0.14 : 0.45,
                            delay: prefersReducedMotion ? 0 : 0.14,
                            ease: EDITORIAL_EASE,
                          }}
                          className="space-y-3"
                        >
                          <p
                            className={`font-sans text-[13px] sm:text-[14.5px] leading-[1.6] max-w-[44ch] line-clamp-2 sm:line-clamp-none ${
                              isCinematicPhoto ? 'text-[#FFF9F0]/86' : 'text-[#3C2522]/84'
                            }`}
                          >
                            {item.subtitle}
                          </p>

                          <p
                            className={`hidden sm:block font-sans text-[10.5px] uppercase tracking-[0.16em] pt-2.5 border-t max-w-[44ch] ${
                              isCinematicPhoto
                                ? 'text-[#DFC28D] border-[#C49A52]/35'
                                : 'text-[#991F2D] border-[#C49A52]/38'
                            }`}
                          >
                            {item.packHighlight}
                          </p>

                          <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2.5">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                onNavigate(item.productPath);
                              }}
                              className={`inline-flex items-center gap-2 min-h-[36px] font-sans text-[11px] font-medium uppercase tracking-[0.18em] transition-colors duration-200 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52] rounded-[2px] ${
                                isCinematicPhoto
                                  ? 'text-[#FFF9F0] hover:text-[#DFC28D]'
                                  : 'text-[#65121F] hover:text-[#991F2D]'
                              }`}
                            >
                              <span className="border-b border-[#C49A52]/80 pb-0.5">
                                {item.ctaLabel}
                              </span>
                              <ArrowRight
                                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-300 ${
                                  isHovered && !prefersReducedMotion ? 'translate-x-1' : ''
                                }`}
                                strokeWidth={1.7}
                              />
                            </button>

                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                onNavigate(item.brandPath);
                              }}
                              className={`inline-flex items-center gap-1 min-h-[36px] font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] transition-colors duration-200 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52] rounded-[2px] ${
                                isCinematicPhoto
                                  ? 'text-[#FFF9F0]/74 hover:text-[#DFC28D]'
                                  : 'text-[#3C2522]/70 hover:text-[#65121F]'
                              }`}
                            >
                              <span>All {item.brandName}</span>
                              <ArrowUpRight className="w-3 h-3 shrink-0" strokeWidth={1.6} />
                            </button>

                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                trackQuoteRequestClick('spotlight_carousel_shortlist', [
                                  item.brandName,
                                ]);
                                onToggleShortlist(item.brandName);
                              }}
                              aria-label={
                                isShortlisted
                                  ? `Remove ${item.brandName} from enquiry shortlist`
                                  : `Shortlist ${item.brandName} for enquiry`
                              }
                              className={`inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-[8px] border font-sans text-[10px] font-medium uppercase tracking-[0.14em] transition-colors duration-200 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52] ${
                                isShortlisted
                                  ? 'bg-[#65121F] border-[#C49A52]/75 text-[#FFF9F0]'
                                  : isCinematicPhoto
                                    ? 'bg-[#FFF9F0]/12 border-[#FFF9F0]/28 text-[#FFF9F0]/90 hover:bg-[#FFF9F0]/22 hover:border-[#DFC28D]/60'
                                    : 'bg-[#FFF9F0]/80 border-[#C49A52]/48 text-[#65121F] hover:bg-[#65121F] hover:text-[#FFF9F0]'
                              }`}
                            >
                              {isShortlisted ? (
                                <Check className="w-3 h-3 shrink-0" strokeWidth={1.9} />
                              ) : (
                                <Plus className="w-3 h-3 shrink-0" strokeWidth={1.9} />
                              )}
                              <span>{isShortlisted ? 'Shortlisted' : 'Shortlist'}</span>
                            </button>
                          </div>
                        </motion.div>
                      ) : (
                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <span
                            className={`font-sans text-[10px] font-medium uppercase tracking-[0.18em] inline-flex items-center gap-1.5 ${
                              isCinematicPhoto ? 'text-[#DFC28D]/90' : 'text-[#991F2D]'
                            }`}
                          >
                            <span>Spotlight</span>
                            <ArrowRight
                              className={`w-3 h-3 shrink-0 transition-transform duration-300 ${
                                isHovered && !prefersReducedMotion ? 'translate-x-1' : ''
                              }`}
                              strokeWidth={1.7}
                            />
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {/* 3. SUBTLE PROGRESS INDICATORS & FULL COLLECTION DISCOVERY FOOTER */}
        <div className="mt-7 sm:mt-9 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          {/* Interactive Progress Indicators with Smooth 5s Spotlight Fill */}
          <div
            role="tablist"
            aria-label="Select featured product collection"
            className="flex items-center gap-2 sm:gap-2.5 flex-wrap"
          >
            {SPOTLIGHT_COLLECTIONS.map((col, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={col.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Spotlight ${col.brandName} — ${col.title}`}
                  onClick={() => goToIndex(idx, idx > activeIndex ? 1 : -1, true)}
                  className="py-2 px-0.5 cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52] rounded-[2px]"
                >
                  <span
                    className={`relative block h-[2.5px] rounded-full overflow-hidden transition-all duration-400 ${
                      isCurrent
                        ? 'w-11 sm:w-14 bg-[#C49A52]/35'
                        : 'w-4 sm:w-5 bg-[#C49A52]/40 hover:bg-[#65121F]/55'
                    }`}
                  >
                    {isCurrent && (
                      <motion.span
                        key={`${activeIndex}-${isAutoPlaying ? 'play' : 'pause'}`}
                        initial={{ scaleX: isAutoPlaying ? 0 : 1 }}
                        animate={{ scaleX: 1 }}
                        transition={
                          isAutoPlaying
                            ? { duration: AUTO_ADVANCE_MS / 1000, ease: 'linear' }
                            : { duration: 0.25 }
                        }
                        style={{ transformOrigin: 'left center' }}
                        className="absolute inset-0 bg-[#65121F] rounded-full"
                      />
                    )}
                  </span>
                </button>
              );
            })}

            <span className="ml-2 font-sans text-[10px] uppercase tracking-[0.18em] text-[#3C2522]/62 hidden sm:inline">
              {activeCollection.brandName} · {activeCollection.origin}
            </span>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4">
            <span
              aria-hidden="true"
              className="md:hidden font-sans text-[10px] uppercase tracking-[0.18em] text-[#65121F]/65"
            >
              Swipe or tap preview
            </span>

            <button
              type="button"
              onClick={() => onNavigate('/our-products/')}
              className="inline-flex items-center gap-2 min-h-[40px] font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#65121F] hover:text-[#991F2D] transition-colors duration-200 cursor-pointer touch-manipulation whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52] rounded-[2px]"
            >
              <span className="border-b border-[#C49A52]/75 pb-0.5">
                Explore Full Collection
              </span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
