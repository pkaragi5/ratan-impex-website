import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  Check,
  ClipboardList,
  Package,
  Plus,
} from 'lucide-react';
import {
  CinematicOpeningHero,
  type HeroExhibitionBridge,
} from '../components/CinematicOpeningHero';
import { CurvedSectionTransition } from '../components/CurvedSectionTransition';
import { HomepageIntroShowcase } from '../components/HomepageIntroShowcase';
import { RetailReachExhibition } from '../components/RetailReachExhibition';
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
import { trackQuoteRequestClick } from '../utils/analytics';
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
  BRAND_HOUSE_SUMMARIES,
  TOTAL_CATALOGUE_SKU_COUNT,
  getBrandSkuCount,
} from '../data/catalogueSummary';
import type { CatalogueProduct, EnquiryCartItem } from '../data/catalogue';
import editorialCacaoStillLifeImg from '../assets/images/editorial_cacao_stilllife_1798637625596.jpg';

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
    sizeClass: 'max-h-[70px] sm:max-h-[82px] max-w-[80%]',
  },
  {
    name: 'Momelto',
    slug: 'momelto',
    origin: 'India',
    logoSrc: MOMELTO_LOGO_SRC,
    sizeClass: 'max-h-[68px] sm:max-h-[78px] max-w-[80%]',
  },
  {
    name: 'Roshen',
    slug: 'roshen',
    origin: 'Ukraine',
    logoSrc: '/assets/brands/roshen.webp',
    sizeClass: 'max-h-[36px] sm:max-h-[44px] max-w-[82%]',
  },
  {
    name: "Julie's",
    slug: 'julies',
    origin: 'Malaysia',
    logoSrc: '/assets/brands/julies.webp',
    sizeClass: 'max-h-[48px] sm:max-h-[58px] max-w-[84%]',
  },
  {
    name: 'Nabil',
    slug: 'nabil',
    origin: 'Oman',
    logoSrc: NABIL_LOGO_SRC,
    sizeClass: 'max-h-[60px] sm:max-h-[70px] max-w-[80%]',
  },
  {
    name: 'Koko Kraft',
    slug: 'koko-kraft',
    origin: 'Dubai (UAE)',
    logoSrc: KOKO_KRAFT_LOGO_SRC,
    sizeClass: 'max-h-[62px] sm:max-h-[72px] max-w-[80%]',
  },
  {
    name: 'Captain Dolphin',
    slug: 'captain-dolphin',
    origin: 'Malaysia',
    logoSrc: '/assets/brands/captain-dolphin.webp',
    sizeClass: 'max-h-[66px] sm:max-h-[76px] max-w-[80%]',
  },
  {
    name: 'Milami Fudge',
    slug: 'milami-fudge',
    origin: 'PRC',
    logoSrc: '/assets/brands/milami.webp',
    sizeClass: 'max-h-[62px] sm:max-h-[72px] max-w-[80%]',
  },
  {
    name: 'Bika',
    slug: 'bika',
    origin: 'Malaysia',
    logoSrc: BIKA_LOGO_SRC,
    sizeClass: 'max-h-[62px] sm:max-h-[72px] max-w-[82%]',
  },
  {
    name: 'Alicafé',
    slug: 'alicafe',
    origin: 'Malaysia',
    logoSrc: ALICAFE_LOGO_SRC,
    sizeClass: 'max-h-[56px] sm:max-h-[66px] max-w-[80%]',
  },
  {
    name: 'Coco Royal',
    slug: 'coco-royal',
    origin: 'Thailand',
    logoSrc: '/assets/brands/coco-royal.webp',
    sizeClass: 'max-h-[62px] sm:max-h-[72px] max-w-[80%]',
  },
  {
    name: 'Milami Jelly Drink',
    slug: 'milami-jelly-drink',
    origin: 'Thailand',
    logoSrc: '/assets/brands/milami.webp',
    sizeClass: 'max-h-[62px] sm:max-h-[72px] max-w-[80%]',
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
  const colDelay = (index % 3) * 0.024;
  const startThreshold = Number((0.98 - colDelay).toFixed(3));
  const endThreshold = Number((0.7 - colDelay).toFixed(3));

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: [`start ${startThreshold}`, `start ${endThreshold}`],
  });

  const y = useTransform(scrollYProgress, [0, 1], [12, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.4, 1], [0.28, 0.82, 1]);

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
  enquiryItems = [],
  onAddToEnquiry,
  onOpenShortlist,
  skipOpeningCurtain = false,
  onIntroNavbarVisibilityChange,
}: HomePageProps) {
  const shortlistedBrandsRef = useRef(shortlistedBrands);
  shortlistedBrandsRef.current = shortlistedBrands;
  const reducedMotion = usePrefersReducedMotion();

  const [activeBrandSlug, setActiveBrandSlug] = useState<string>(BRAND_PORTFOLIO[0].slug);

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
        galleryCallbacksRef.current?.measureTargets(containerEl) ??
        new Map<string, HangingSlotTarget>(),
      galleryLayoutTick,
    }),
    [galleryLayoutTick],
  );

  const brandsSectionRef = useRef<HTMLElement | null>(null);
  const brandsHeaderRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress: brandsHeaderProgress } = useScroll({
    target: brandsHeaderRef,
    offset: ['start 0.96', 'start 0.22'],
  });
  const { scrollYProgress: brandsExitProgress } = useScroll({
    target: brandsSectionRef,
    offset: ['end 0.9', 'end 0.14'],
  });
  const brandsExitY = useTransform(brandsExitProgress, [0, 1], [0, -28]);
  const brandsExitScale = useTransform(brandsExitProgress, [0, 1], [1, 0.972]);
  const brandsExitOpacity = useTransform(brandsExitProgress, [0, 1], [1, 0.42]);

  const brandSkuCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const brand of BRAND_PORTFOLIO) {
      map.set(brand.slug, getBrandSkuCount(brand.slug));
    }
    return map;
  }, []);

  const activeBrandIndex = useMemo(() => {
    const idx = BRAND_PORTFOLIO.findIndex((b) => b.slug === activeBrandSlug);
    return idx >= 0 ? idx : 0;
  }, [activeBrandSlug]);

  const activeBrand = BRAND_PORTFOLIO[activeBrandIndex];
  const activeSummary = BRAND_HOUSE_SUMMARIES[activeBrand.slug];
  const activeBrandSkuCount = brandSkuCounts.get(activeBrand.slug) ?? 0;

  const isBrandInShortlist = useMemo(() => {
    if (!activeSummary) return false;
    return enquiryItems.some(
      (item) =>
        item.productId === activeSummary.representativeProduct.id ||
        item.brandSlug === activeBrand.slug,
    );
  }, [activeBrand.slug, activeSummary, enquiryItems]);

  const handleQuickShortlistBrand = useCallback(() => {
    if (!activeSummary || !onAddToEnquiry) return;
    onAddToEnquiry(activeSummary.representativeProduct, 1);
  }, [activeSummary, onAddToEnquiry]);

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

      {/* SECTION 03 — MILANESE BRAND HOUSE DOSSIER & PORTFOLIO LEDGER */}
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
                    {TOTAL_CATALOGUE_SKU_COUNT} Authentic SKUs
                  </p>
                </ScrollScrubItem>
                <h2 className="font-display font-normal text-[#28231F] text-[clamp(2.2rem,3.9vw,3.55rem)] leading-[0.98] tracking-[-0.025em]">
                  <ScrollScrubMaskLine progress={brandsHeaderProgress} range={[0.1, 0.56]}>
                    Curated Global Food &amp;
                  </ScrollScrubMaskLine>
                  {' '}
                  <ScrollScrubMaskLine progress={brandsHeaderProgress} range={[0.24, 0.72]}>
                    Beverage Houses.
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
                  Inspect any brand house dossier for origin, pack configurations, and quick trade
                  shortlisting, or browse all {TOTAL_CATALOGUE_SKU_COUNT} SKUs together.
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

          {/* Asymmetric 12-Column Brand Dossier Salon (5-col Dark Focal Plate + 7-col Architectural Matrix) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-9 items-start">
            {/* Left 5 Columns: Deep Espresso Focal Brand House Dossier Plate */}
            <aside
              aria-label={`${activeBrand.name} Brand House Dossier`}
              className="lg:col-span-5 lg:sticky lg:top-[100px] bg-[#1D1916] text-[#F4EFE5] border border-[#28231F]/24 shadow-[0_24px_56px_-36px_rgba(24,18,14,0.52)]"
            >
              {/* Top Champagne Brass Index Bar */}
              <div className="px-6 py-4 border-b border-[#B49A70]/25 flex items-center justify-between gap-3">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#CDB994] tabular-nums">
                  House {String(activeBrandIndex + 1).padStart(2, '0')} / {BRAND_PORTFOLIO.length}
                </span>
                <span className="font-sans text-[10.5px] uppercase tracking-[0.16em] text-[#F4EFE5]/72">
                  Origin · {activeBrand.origin}
                </span>
              </div>

              {/* Sunlit Ivory Plinth + Authentic Packaging Showcase */}
              <div className="p-6 pb-5 border-b border-[#B49A70]/18">
                <div className="grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-7 relative aspect-[4/3] bg-[radial-gradient(circle_at_50%_42%,#FAF7F1_0%,#EFE7DA_72%,#E3D7C4_100%)] border border-[#B49A70]/35 flex items-center justify-center p-4 overflow-hidden">
                    {activeSummary?.heroImage && (
                      <img
                        key={activeBrand.slug}
                        src={activeSummary.heroImage}
                        alt={`${activeBrand.name} — ${activeSummary.representativeProduct.name}`}
                        loading="lazy"
                        decoding="async"
                        className="max-h-full max-w-full w-auto h-auto object-contain drop-shadow-[0_14px_18px_rgba(29,25,22,0.22)] transition-opacity duration-300"
                      />
                    )}
                  </div>

                  <div className="col-span-5 flex flex-col justify-between h-full space-y-3">
                    <div className="bg-[#FAF7F1] px-3 py-3.5 border border-[#B49A70]/30 flex items-center justify-center min-h-[72px]">
                      <BrandLogoImage
                        src={activeBrand.logoSrc}
                        alt={`${activeBrand.name} crest`}
                        framedSizeClass="max-h-[42px] max-w-[88%]"
                        imgClassName="w-auto h-auto max-h-[42px] max-w-[88%] object-contain select-none"
                      />
                    </div>
                    <div className="border-t border-[#B49A70]/22 pt-2.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#CDB994]">
                        Portfolio Depth
                      </p>
                      <p className="mt-0.5 font-display text-[26px] leading-none text-[#FAF7F1] tabular-nums">
                        {String(activeBrandSkuCount).padStart(2, '0')}{' '}
                        <span className="text-[13px] font-sans uppercase tracking-[0.12em] text-[#F4EFE5]/65">
                          {activeBrandSkuCount === 1 ? 'SKU' : 'SKUs'}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dossier Copy & Verified Pack Configurations */}
              <div className="p-6 space-y-5">
                <div className="space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#CDB994]">
                    {activeSummary?.categoryLabel}
                  </p>
                  <h3 className="font-display text-[30px] sm:text-[34px] font-normal leading-[1.02] text-[#FAF7F1]">
                    {activeBrand.name}
                  </h3>
                  <p className="text-[14px] leading-[1.6] text-[#F4EFE5]/78">
                    {activeSummary?.tagline}
                  </p>
                </div>

                {/* Pack Format & Carton Ledger */}
                {activeSummary && (
                  <div className="border-y border-[#B49A70]/22 py-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[12px]">
                    <div className="space-y-1">
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#CDB994] flex items-center gap-1.5">
                        <Package className="w-3 h-3" strokeWidth={1.6} />
                        <span>Pack Formats</span>
                      </p>
                      <p className="text-[#FAF7F1]/90 leading-snug">
                        {activeSummary.packHighlights}
                      </p>
                    </div>
                    <div className="space-y-1 sm:border-l sm:border-[#B49A70]/20 sm:pl-3.5">
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#CDB994]">
                        Trade Packing
                      </p>
                      <p className="text-[#FAF7F1]/90 leading-snug">
                        {activeSummary.cartonNote}
                      </p>
                    </div>
                  </div>
                )}

                {/* Commercial Dossier CTAs */}
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate(`/our-products/${activeBrand.slug}/`)}
                    className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#651F2D] hover:bg-[#7A2738] text-[#FAF7F1] font-sans text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
                  >
                    <span>Explore {activeBrand.name}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
                  </button>

                  {onAddToEnquiry && activeSummary && (
                    <button
                      type="button"
                      onClick={handleQuickShortlistBrand}
                      className={`min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-3 border font-sans text-[11px] font-medium uppercase tracking-[0.15em] transition-colors cursor-pointer whitespace-nowrap ${
                        isBrandInShortlist
                          ? 'border-[#B49A70] bg-[#B49A70]/16 text-[#E4D5BA]'
                          : 'border-[#F4EFE5]/32 hover:border-[#CDB994] text-[#FAF7F1]'
                      }`}
                    >
                      {isBrandInShortlist ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#CDB994]" strokeWidth={2} />
                          <span>Shortlisted</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5 text-[#CDB994]" strokeWidth={1.8} />
                          <span>Quick Shortlist</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {enquiryItems.length > 0 && onOpenShortlist && (
                  <button
                    type="button"
                    onClick={onOpenShortlist}
                    className="w-full pt-2 border-t border-[#B49A70]/18 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.15em] text-[#CDB994] hover:text-[#FAF7F1] transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <ClipboardList className="w-3.5 h-3.5" strokeWidth={1.6} />
                      <span>
                        Trade Shortlist ({enquiryItems.length}{' '}
                        {enquiryItems.length === 1 ? 'SKU' : 'SKUs'})
                      </span>
                    </span>
                    <span>Dispatch Quote →</span>
                  </button>
                )}
              </div>
            </aside>

            {/* Right 7 Columns: Seamless Architectural Hairline Brand House Matrix */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 border-t border-l border-[#28231F]/16 bg-[#FAF7F1]">
              {BRAND_PORTFOLIO.map((brand, index) => {
                const skuCount = brandSkuCounts.get(brand.slug) ?? 0;
                const plateNumber = String(index + 1).padStart(2, '0');
                const isSelected = brand.slug === activeBrand.slug;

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
                      onMouseEnter={() => setActiveBrandSlug(brand.slug)}
                      onFocus={() => setActiveBrandSlug(brand.slug)}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/our-products/${brand.slug}/`);
                      }}
                      className={`relative flex-1 group flex flex-col justify-between p-4 sm:p-5 lg:p-6 transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#B49A70] ${
                        isSelected
                          ? 'bg-[#EFE8DB]'
                          : 'bg-[#FAF7F1] hover:bg-[#EFE8DB]'
                      }`}
                    >
                      {/* Active Burgundy Editorial Edge Marker */}
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-0 bottom-0 w-[3px] transition-opacity duration-250 ${
                          isSelected
                            ? 'bg-[#651F2D] opacity-100'
                            : 'bg-[#651F2D] opacity-0 group-hover:opacity-60'
                        }`}
                      />

                      {/* Plate Index + Country Metadata Rail */}
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#28231F]/10">
                        <span className="font-mono text-[10px] tracking-[0.14em] text-[#7A633E] tabular-nums">
                          {plateNumber}
                        </span>
                        <span className="font-sans text-[9.5px] uppercase tracking-[0.15em] text-[#645A52] truncate">
                          {brand.origin}
                        </span>
                      </div>

                      {/* Centered Heritage Logo Stage */}
                      <div className="h-20 sm:h-24 w-full flex items-center justify-center my-3 sm:my-4">
                        <BrandLogoImage
                          src={brand.logoSrc}
                          alt={`${brand.name} logo`}
                          framedSizeClass={brand.sizeClass}
                          imgClassName={`w-auto h-auto ${brand.sizeClass} object-contain select-none`}
                          interactionClass="transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                        />
                      </div>

                      {/* Editorial Brand Signature Footer */}
                      <div className="pt-3 border-t border-[#28231F]/10 flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <p
                            className={`font-display text-[18px] sm:text-[20px] font-medium leading-tight transition-colors truncate ${
                              isSelected
                                ? 'text-[#651F2D]'
                                : 'text-[#28231F] group-hover:text-[#651F2D]'
                            }`}
                          >
                            {brand.name}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] tracking-[0.08em] text-[#645A52] tabular-nums">
                            {skuCount > 0
                              ? skuCount === 1
                                ? '01 SKU'
                                : `${String(skuCount).padStart(2, '0')} SKUs`
                              : 'On Request'}
                          </p>
                        </div>
                        <ArrowRight
                          className={`w-3.5 h-3.5 transition-all duration-250 shrink-0 mb-0.5 ${
                            isSelected
                              ? 'text-[#651F2D] translate-x-0.5'
                              : 'text-[#7A633E] group-hover:text-[#651F2D] group-hover:translate-x-1'
                          }`}
                          strokeWidth={1.6}
                        />
                      </div>
                    </a>
                  </ScrollBrandCard>
                );
              })}
            </div>
          </div>
        </motion.div>
      </section>

      {/* CURVED GRADIENT BLEND 03 — BRAND PORTFOLIO (#F4EFE5) -> ABOUT RATAN IMPEX (#FAF7F1) */}
      <CurvedSectionTransition variant="ivory-to-white" direction="left" />

      {/* SECTION 04 — ASYMMETRIC EDITORIAL HERITAGE SPREAD (7-COL MONOGRAPH + 5-COL STILL LIFE) */}
      <section
        aria-label="About Ratan Impex distribution"
        className="relative overflow-x-clip py-20 sm:py-28 lg:py-32 bg-[#FAF7F1]"
      >
        <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left 7 Columns: Editorial Narrative Monograph */}
            <div className="lg:col-span-7">
              <HomepageIntroShowcase onNavigate={onNavigate} />
            </div>

            {/* Right 5 Columns: Art-Directed Vertical Chiaroscuro Still-Life Plate */}
            <div className="lg:col-span-5">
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

      {/* SECTION 04B — FROM OUR CARTONS TO INDIA'S CARTS (SCROLL-DRIVEN MINIATURE RETAIL EXHIBITION) */}
      <RetailReachExhibition />
    </div>
  );
}

