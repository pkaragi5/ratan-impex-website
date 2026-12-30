import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import {
  CinematicOpeningHero,
  type HeroExhibitionBridge,
} from '../components/CinematicOpeningHero';
import { CurvedSectionTransition } from '../components/CurvedSectionTransition';
import { HomepageIntroShowcase } from '../components/HomepageIntroShowcase';
import {
  VintageHangingGallery,
  type HangingGalleryHandoverBridge,
  type HangingSlotTarget,
} from '../components/VintageHangingGallery';
import {
  ScrollScrubItem,
  ScrollScrubMaskLine,
  usePrefersReducedMotion,
} from '../components/ScrollReveal';
import { trackQuoteRequestClick, trackWhatsAppClick } from '../utils/analytics';
import {
  ALICAFE_LOGO_SRC,
  BIKA_LOGO_SRC,
  BrandLogoImage,
  KOKO_KRAFT_LOGO_SRC,
  MOMELTO_LOGO_SRC,
  NABIL_LOGO_SRC,
} from '../components/BrandLogoImage';
import { COMPANY_INFO } from '../data/company';
import {
  TOTAL_CATALOGUE_SKU_COUNT,
  getBrandSkuCount,
} from '../data/catalogueSummary';
import type { CatalogueProduct, EnquiryCartItem } from '../data/catalogue';
import editorialCacaoStillLifeImg from '../assets/images/editorial_cacao_stilllife_1798637625596.jpg';
import editorialMilanPantryImg from '../assets/images/editorial_milan_pantry_1798637622899.jpg';

interface HomePageProps {
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
  onClearShortlist?: () => void;
  enquiryItems?: EnquiryCartItem[];
  onAddToEnquiry?: (product: CatalogueProduct, quantity?: number) => void;
  onUpdateEnquiryQty?: (productId: string, quantity: number) => void;
  onRemoveEnquiryItem?: (productId: string) => void;
  onOpenShortlist?: () => void;
  skipOpeningCurtain?: boolean;
  onIntroNavbarVisibilityChange?: (visible: boolean) => void;
}

const BRAND_PORTFOLIO = [
  {
    name: 'Chiko',
    slug: 'chiko',
    origin: 'Poland',
    logoSrc: '/assets/aistudio/image_eb966933.webp',
    sizeClass: 'max-h-[82px] sm:max-h-[96px] max-w-[80%]',
  },
  {
    name: 'Momelto',
    slug: 'momelto',
    origin: 'India',
    logoSrc: MOMELTO_LOGO_SRC,
    sizeClass: 'max-h-[78px] sm:max-h-[92px] max-w-[80%]',
  },
  {
    name: 'Roshen',
    slug: 'roshen',
    origin: 'Ukraine',
    logoSrc: '/assets/brands/roshen.webp',
    sizeClass: 'max-h-[40px] sm:max-h-[48px] max-w-[82%]',
  },
  {
    name: "Julie's",
    slug: 'julies',
    origin: 'Malaysia',
    logoSrc: '/assets/brands/julies.webp',
    sizeClass: 'max-h-[52px] sm:max-h-[64px] max-w-[84%]',
  },
  {
    name: 'Nabil',
    slug: 'nabil',
    origin: 'Oman',
    logoSrc: NABIL_LOGO_SRC,
    sizeClass: 'max-h-[68px] sm:max-h-[80px] max-w-[80%]',
  },
  {
    name: 'Koko Kraft',
    slug: 'koko-kraft',
    origin: 'Dubai (UAE)',
    logoSrc: KOKO_KRAFT_LOGO_SRC,
    sizeClass: 'max-h-[70px] sm:max-h-[82px] max-w-[80%]',
  },
  {
    name: 'Captain Dolphin',
    slug: 'captain-dolphin',
    origin: 'Malaysia',
    logoSrc: '/assets/brands/captain-dolphin.webp',
    sizeClass: 'max-h-[76px] sm:max-h-[88px] max-w-[80%]',
  },
  {
    name: 'Milami Fudge',
    slug: 'milami-fudge',
    origin: 'PRC',
    logoSrc: '/assets/brands/milami.webp',
    sizeClass: 'max-h-[72px] sm:max-h-[84px] max-w-[80%]',
  },
  {
    name: 'Bika',
    slug: 'bika',
    origin: 'Malaysia',
    logoSrc: BIKA_LOGO_SRC,
    sizeClass: 'max-h-[70px] sm:max-h-[82px] max-w-[82%]',
  },
  {
    name: 'Alicafé',
    slug: 'alicafe',
    origin: 'Malaysia',
    logoSrc: ALICAFE_LOGO_SRC,
    sizeClass: 'max-h-[64px] sm:max-h-[76px] max-w-[80%]',
  },
  {
    name: 'Coco Royal',
    slug: 'coco-royal',
    origin: 'Thailand',
    logoSrc: '/assets/brands/coco-royal.webp',
    sizeClass: 'max-h-[72px] sm:max-h-[84px] max-w-[80%]',
  },
  {
    name: 'Milami Jelly Drink',
    slug: 'milami-jelly-drink',
    origin: 'Thailand',
    logoSrc: '/assets/brands/milami.webp',
    sizeClass: 'max-h-[72px] sm:max-h-[84px] max-w-[80%]',
  },
] as const;


const TRADE_CAPABILITIES = [
  {
    index: '01',
    title: 'Direct International Sourcing',
    body: 'Import partnerships spanning Europe, the Middle East, and Southeast Asia bringing established confectionery, biscuit, dessert, and beverage ranges to India.',
  },
  {
    index: '02',
    title: 'India',
    body: 'Managed warehousing, FSSAI-compliant import governance, and dependable nationwide dispatch schedules coordinated directly from Goshamahal, Hyderabad.',
  },
  {
    index: '03',
    title: 'Multi-Channel B2B Supply',
    body: 'Structured trade assortments tailored for regional distributors, modern retail supermarkets, gourmet stores, and HORECA buyers nationwide.',
  },
] as const;

function ScrollBrandCard({
  index,
  reducedMotion,
  children,
}: {
  index: number;
  reducedMotion: boolean;
  children: ReactNode;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const colDelay = (index % 4) * 0.022;
  const startThreshold = Number((0.98 - colDelay).toFixed(3));
  const endThreshold = Number((0.68 - colDelay).toFixed(3));

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: [`start ${startThreshold}`, `start ${endThreshold}`],
  });

  const y = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.4, 1], [0.22, 0.78, 1]);

  return (
    <div
      ref={cardRef}
      className="flex flex-col border-r border-b border-[#28231F]/16 bg-[#FAF7F1]"
    >
      <motion.div
        style={reducedMotion ? undefined : { y, opacity }}
        className="flex-1 flex flex-col"
      >
        {children}
      </motion.div>
    </div>
  );
}

export function HomePage({
  onNavigate,
  shortlistedBrands,
  skipOpeningCurtain = false,
  onIntroNavbarVisibilityChange,
}: HomePageProps) {
  const shortlistedBrandsRef = useRef(shortlistedBrands);
  shortlistedBrandsRef.current = shortlistedBrands;
  const reducedMotion = usePrefersReducedMotion();

  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const stickyStageRef = useRef<HTMLDivElement | null>(null);
  const galleryBackdropRef = useRef<HTMLDivElement | null>(null);
  const galleryCallbacksRef = useRef<{
    setHandoverProgress: (p: number) => void;
    measureTargets: (el: HTMLElement) => Map<string, HangingSlotTarget>;
  } | null>(null);
  const [galleryLayoutTick, setGalleryLayoutTick] = useState(0);

  const handoverBridge = useMemo<HangingGalleryHandoverBridge>(
    () => ({
      registerGalleryCallbacks: (callbacks) => {
        galleryCallbacksRef.current = callbacks;
        setGalleryLayoutTick((t) => t + 1);
        return () => {
          if (galleryCallbacksRef.current === callbacks) {
            galleryCallbacksRef.current = null;
          }
        };
      },
      onGalleryLayoutChange: () => {
        setGalleryLayoutTick((t) => t + 1);
      },
    }),
    [],
  );

  const exhibitionBridge = useMemo<HeroExhibitionBridge>(
    () => ({
      scrollTrackRef,
      stickyStageRef,
      galleryBackdropRef,
      setGalleryProgress: (p: number) => {
        galleryCallbacksRef.current?.setHandoverProgress(p);
      },
      measureGalleryTargets: (containerEl: HTMLElement) =>
        galleryCallbacksRef.current?.measureTargets(containerEl) ?? new Map<string, HangingSlotTarget>(),
      galleryLayoutTick,
    }),
    [galleryLayoutTick],
  );

  const brandsSectionRef = useRef<HTMLElement | null>(null);
  const brandsHeaderRef = useRef<HTMLDivElement | null>(null);
  const capabilitiesBlockRef = useRef<HTMLDivElement | null>(null);
  const tradeDeskRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress: brandsHeaderProgress } = useScroll({
    target: brandsHeaderRef,
    offset: ['start 0.96', 'start 0.22'],
  });
  const { scrollYProgress: brandsExitProgress } = useScroll({
    target: brandsSectionRef,
    offset: ['end 0.88', 'end 0.14'],
  });
  const brandsExitY = useTransform(brandsExitProgress, [0, 1], [0, -34]);
  const brandsExitScale = useTransform(brandsExitProgress, [0, 1], [1, 0.965]);
  const brandsExitOpacity = useTransform(brandsExitProgress, [0, 1], [1, 0.36]);

  const { scrollYProgress: capabilitiesProgress } = useScroll({
    target: capabilitiesBlockRef,
    offset: ['start 0.94', 'start 0.24'],
  });
  const { scrollYProgress: tradeDeskProgress } = useScroll({
    target: tradeDeskRef,
    offset: ['start 0.96', 'start 0.16'],
  });

  const brandSkuCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const brand of BRAND_PORTFOLIO) {
      map.set(brand.slug, getBrandSkuCount(brand.slug));
    }
    return map;
  }, []);

  const handleExplorePortfolio = useCallback(() => {
    onNavigate('/our-products/');
  }, [onNavigate]);

  const handleGetInTouch = useCallback(() => {
    trackQuoteRequestClick('hero_get_in_touch', shortlistedBrandsRef.current);
    onNavigate('/contact/');
  }, [onNavigate]);

  const handleSelectProduct = useCallback(
    (path: string) => {
      onNavigate(path);
    },
    [onNavigate],
  );

  return (
    <div className="relative bg-[#F4EFE5] text-[#28231F]">
      {/* SECTIONS 01 -> 02 — DIRECT SCROLL TRANSITION FROM HERO TO HANGING TASTING GALLERY */}
      {reducedMotion ? (
        <>
          <CinematicOpeningHero
            onExplorePortfolio={handleExplorePortfolio}
            onGetInTouch={handleGetInTouch}
            onSelectProduct={handleSelectProduct}
            skipOpeningCurtain={skipOpeningCurtain}
            onIntroNavbarVisibilityChange={onIntroNavbarVisibilityChange}
          />
          <CurvedSectionTransition variant="ivory-to-parchment" direction="left" fadeUpperEdge />
          <VintageHangingGallery onNavigate={onNavigate} />
        </>
      ) : (
        <div
          ref={scrollTrackRef}
          className="relative z-[6] h-[250svh] min-h-[1950px] sm:min-h-[2150px] lg:min-h-[2300px]"
        >
          <div
            ref={stickyStageRef}
            className="sticky top-0 w-full min-h-[100svh] overflow-x-clip bg-[linear-gradient(180deg,#F9F5EE_0%,#F6F1E8_74%,#F4EFE5_100%)]"
          >
            <div
              ref={galleryBackdropRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#EAE1D1_0%,#EAE0CF_48%,#E7DDCC_100%)] will-change-opacity"
            />
            <VintageHangingGallery
              onNavigate={onNavigate}
              handoverBridge={handoverBridge}
            />
            <CinematicOpeningHero
              onExplorePortfolio={handleExplorePortfolio}
              onGetInTouch={handleGetInTouch}
              onSelectProduct={handleSelectProduct}
              exhibitionBridge={exhibitionBridge}
              skipOpeningCurtain={skipOpeningCurtain}
              onIntroNavbarVisibilityChange={onIntroNavbarVisibilityChange}
            />
          </div>
        </div>
      )}

      {/* CURVED GRADIENT BLEND 02 — HANGING GALLERY (#E7DDCC) -> BRAND PORTFOLIO (#F4EFE5) */}
      <CurvedSectionTransition variant="sand-to-ivory" direction="right" />

      {/* SECTION 03 — ARCHITECTURAL BRAND HOUSE MATRIX */}
      <section
        ref={brandsSectionRef}
        id="our-brands"
        aria-label="Our Brand Portfolio"
        className="relative overflow-x-clip py-24 sm:py-32 lg:py-36 bg-[#F4EFE5]"
      >
        <motion.div
          style={
            reducedMotion
              ? undefined
              : { y: brandsExitY, scale: brandsExitScale, opacity: brandsExitOpacity }
          }
          className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12 sm:space-y-14"
        >
          {/* Broadsheet Asymmetric Header */}
          <div
            ref={brandsHeaderRef}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end pb-9 border-b border-[#28231F]/22"
          >
            <div className="lg:col-span-8 flex flex-col sm:flex-row sm:items-end gap-5 sm:gap-8">
              <ScrollScrubItem
                progress={brandsHeaderProgress}
                range={[0.0, 0.4]}
                yFrom={18}
                className="shrink-0"
              >
                <span
                  aria-hidden="true"
                  className="block font-display font-light text-[clamp(4.4rem,7.2vw,6.8rem)] leading-[0.78] tracking-[-0.04em] text-[#651F2D]/90 tabular-nums select-none"
                >
                  {BRAND_PORTFOLIO.length}
                </span>
              </ScrollScrubItem>

              <div className="space-y-2.5">
                <ScrollScrubItem
                  progress={brandsHeaderProgress}
                  range={[0.04, 0.44]}
                  yFrom={14}
                >
                  <p className="type-kicker text-[#7A633E] tabular-nums">
                    International Brand Houses · {BRAND_PORTFOLIO.length} Ranges ·{' '}
                    {TOTAL_CATALOGUE_SKU_COUNT} Products
                  </p>
                </ScrollScrubItem>
                <h2 className="font-display font-normal text-[#28231F] text-[clamp(2.2rem,3.9vw,3.55rem)] leading-[0.98] tracking-[-0.025em]">
                  <ScrollScrubMaskLine progress={brandsHeaderProgress} range={[0.1, 0.56]}>
                    Curated Global Food &amp;
                  </ScrollScrubMaskLine>
                  {' '}
                  <ScrollScrubMaskLine progress={brandsHeaderProgress} range={[0.24, 0.72]}>
                    Beverage Brands.
                  </ScrollScrubMaskLine>
                </h2>
              </div>
            </div>

            <ScrollScrubItem
              progress={brandsHeaderProgress}
              range={[0.38, 0.88]}
              yFrom={18}
              className="lg:col-span-4 lg:flex lg:justify-end"
            >
              <div className="space-y-3.5 max-w-[38ch]">
                <p className="type-body-sm text-[#645A52]">
                  Select any brand house to inspect its imported trade range, or explore all{' '}
                  {TOTAL_CATALOGUE_SKU_COUNT} products in one filterable showroom.
                </p>
                <a
                  href="/our-products/?view=all"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/our-products/?view=all');
                  }}
                  className="ri-link-editorial"
                >
                  <span>Browse All {TOTAL_CATALOGUE_SKU_COUNT} Products</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                </a>
              </div>
            </ScrollScrubItem>
          </div>

          {/* Seamless Architectural Hairline Grid (Zero Floating Gaps / Museum Catalogue Matrix) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 border-t border-l border-[#28231F]/16 bg-[#FAF7F1]">
            {BRAND_PORTFOLIO.map((brand, index) => {
              const skuCount = brandSkuCounts.get(brand.slug) ?? 0;
              const plateNumber = String(index + 1).padStart(2, '0');
              return (
                <ScrollBrandCard
                  key={brand.slug}
                  index={index}
                  reducedMotion={reducedMotion}
                >
                  <a
                    data-morph-id={index < 8 ? `home-brand-card-${index}` : undefined}
                    href={`/our-products/${brand.slug}/`}
                    aria-label={`${brand.name} — Explore product collection`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/our-products/${brand.slug}/`);
                    }}
                    className="flex-1 group flex flex-col justify-between p-5 sm:p-6 lg:p-7 bg-[#FAF7F1] hover:bg-[#EFE8DB] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#B49A70]"
                  >
                    {/* Plate Index + Country Metadata Rail */}
                    <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#28231F]/10">
                      <span className="font-mono text-[10.5px] tracking-[0.14em] text-[#7A633E] tabular-nums">
                        {plateNumber}
                      </span>
                      <span className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#645A52] truncate">
                        {brand.origin}
                      </span>
                    </div>

                    {/* Centered Heritage Logo Stage */}
                    <div className="h-24 sm:h-28 lg:h-32 w-full flex items-center justify-center my-4 sm:my-5">
                      <BrandLogoImage
                        src={brand.logoSrc}
                        alt={`${brand.name} logo`}
                        framedSizeClass={brand.sizeClass}
                        imgClassName={`w-auto h-auto ${brand.sizeClass} object-contain select-none`}
                        interactionClass="transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                      />
                    </div>

                    {/* Editorial Brand Signature Footer */}
                    <div className="pt-3.5 border-t border-[#28231F]/10 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-display text-[19px] sm:text-[22px] font-medium leading-tight text-[#28231F] group-hover:text-[#651F2D] transition-colors truncate">
                          {brand.name}
                        </p>
                        <p className="mt-0.5 font-mono text-[10.5px] tracking-[0.08em] text-[#645A52] tabular-nums">
                          {skuCount > 0
                            ? skuCount === 1
                              ? '01 SKU'
                              : `${String(skuCount).padStart(2, '0')} SKUs`
                            : 'On Request'}
                        </p>
                      </div>
                      <ArrowRight
                        className="w-4 h-4 text-[#7A633E] group-hover:text-[#651F2D] group-hover:translate-x-1 transition-all duration-250 shrink-0 mb-0.5"
                        strokeWidth={1.5}
                      />
                    </div>
                  </a>
                </ScrollBrandCard>
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* CURVED GRADIENT BLEND 03 — BRAND PORTFOLIO (#F4EFE5) -> ABOUT RATAN IMPEX (#FAF7F1) */}
      <CurvedSectionTransition variant="ivory-to-white" direction="left" />

      {/* SECTION 04 — ASYMMETRIC EDITORIAL HERITAGE SPREAD (7-COL MONOGRAPH + 5-COL STILL LIFE) */}
      <section
        aria-label="About Ratan Impex distribution"
        className="relative overflow-x-clip py-24 sm:py-32 lg:py-36 bg-[#FAF7F1]"
      >
        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left 7 Columns: Editorial Narrative + Ruled Capability Ledger */}
            <div className="lg:col-span-7 space-y-14 sm:space-y-16">
              <HomepageIntroShowcase onNavigate={onNavigate} />

              {/* Hairline-Ruled Architectural Capabilities Ledger */}
              <div
                ref={capabilitiesBlockRef}
                className="border-t border-[#28231F]/18"
              >
                {TRADE_CAPABILITIES.map((cap, idx) => {
                  const capStart = 0.04 + idx * 0.18;
                  const capEnd = Math.min(0.94, capStart + 0.44);
                  return (
                    <ScrollScrubItem
                      key={cap.index}
                      progress={capabilitiesProgress}
                      range={[capStart, capEnd]}
                      yFrom={24}
                      scaleFrom={0.98}
                    >
                      <div className="py-7 sm:py-8 border-b border-[#28231F]/14 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline">
                        <div className="sm:col-span-5 flex items-baseline gap-4">
                          <span className="font-mono text-[11px] tracking-[0.16em] text-[#7A633E] tabular-nums shrink-0">
                            {cap.index}
                          </span>
                          <h3 className="font-display text-[23px] sm:text-[26px] font-normal text-[#28231F] leading-[1.15]">
                            {cap.title}
                          </h3>
                        </div>
                        <p className="sm:col-span-7 type-body-sm text-[#645A52]">
                          {cap.body}
                        </p>
                      </div>
                    </ScrollScrubItem>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Columns: Art-Directed Vertical Chiaroscuro Still-Life Plate */}
            <div className="lg:col-span-5 lg:sticky lg:top-[104px]">
              <figure className="space-y-3.5">
                <div className="p-2.5 sm:p-3.5 bg-[#F4EFE5] border border-[#28231F]/14">
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#1D1916]">
                    <img
                      src={editorialCacaoStillLifeImg}
                      alt="Artisanal dark chocolate, roasted cacao, and almonds styled on Italian travertine stone"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>
                <figcaption className="flex items-center justify-between gap-4 pt-1 border-t border-[#28231F]/12 text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#7A633E]">
                  <span>Plate II · Curated Pantry</span>
                  <span>Est. {COMPANY_INFO.foundedYear} · Hyderabad</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 05 — FULL-BLEED PHOTOGRAPHIC MILANESE PANTRY TRADE DESK SALON */}
      <section
        aria-label="Hyderabad Trade Desk"
        className="relative overflow-hidden bg-[#1D1916] text-[#F4EFE5] py-24 sm:py-32 lg:py-36 border-t border-[#28231F]/18"
      >
        {/* Full-Bleed Art-Directed Culinary Still-Life Backdrop */}
        <div aria-hidden="true" className="absolute inset-0 z-0">
          <img
            src={editorialMilanPantryImg}
            alt=""
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center scale-[1.01]"
          />
          <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(22,17,15,0.88)_0%,rgba(29,23,20,0.74)_50%,rgba(58,20,28,0.62)_100%)]" />
        </div>

        <div
          ref={tradeDeskRef}
          className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12"
        >
          <div className="border-y border-[#B49A70]/40 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            <div className="lg:col-span-7 space-y-5">
              <ScrollScrubItem
                progress={tradeDeskProgress}
                range={[0.02, 0.42]}
                yFrom={14}
              >
                <div className="flex items-center gap-3.5">
                  <span aria-hidden="true" className="w-7 h-px bg-[#B49A70]" />
                  <p className="type-kicker text-[#CDB994]">
                    Hyderabad Trade Desk · FSSAI Lic. {COMPANY_INFO.fssaiNumber}
                  </p>
                </div>
              </ScrollScrubItem>
              <h2 className="font-display font-normal text-[#FAF7F1] text-[clamp(2.35rem,4.4vw,4.1rem)] leading-[0.96] tracking-[-0.024em]">
                <ScrollScrubMaskLine progress={tradeDeskProgress} range={[0.14, 0.56]}>
                  Ready to source international
                </ScrollScrubMaskLine>
                {' '}
                <ScrollScrubMaskLine progress={tradeDeskProgress} range={[0.26, 0.68]}>
                  <span className="italic text-[#E4D5BA]">brands</span> for your business?
                </ScrollScrubMaskLine>
              </h2>
              <ScrollScrubItem
                progress={tradeDeskProgress}
                range={[0.38, 0.8]}
                yFrom={18}
              >
                <p className="type-lead text-[#F4EFE5]/86 max-w-[54ch]">
                  Speak directly with our Goshamahal, Hyderabad team for wholesale case rates,
                  brand portfolios, and nationwide dispatch schedules.
                </p>
              </ScrollScrubItem>
            </div>

            <ScrollScrubItem
              progress={tradeDeskProgress}
              range={[0.52, 0.94]}
              yFrom={20}
              scaleFrom={0.97}
              className="lg:col-span-5 lg:flex lg:justify-end"
            >
              <div className="flex flex-wrap lg:flex-col xl:flex-row items-stretch sm:items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => {
                    trackQuoteRequestClick('homepage_trade_enquiry', shortlistedBrands);
                    onNavigate('/contact/');
                  }}
                  className="min-h-[50px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-[1px] bg-[#B49A70] hover:bg-[#CDB994] text-[#1D1916] font-sans text-[11.5px] font-semibold uppercase tracking-[0.17em] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Request Trade Price List</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.7} />
                </button>

                <a
                  href={COMPANY_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick('homepage_footer_cta', 'trade_desk')}
                  className="min-h-[50px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-[1px] border border-[#F4EFE5]/48 hover:border-[#CDB994] bg-[#1D1916]/52 hover:bg-[#1D1916]/78 text-[#FAF7F1] font-sans text-[11.5px] font-medium uppercase tracking-[0.17em] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#CDB994]" strokeWidth={1.6} />
                  <span>WhatsApp Trade Desk</span>
                </a>
              </div>
            </ScrollScrubItem>
          </div>
        </div>
      </section>
    </div>
  );
}
