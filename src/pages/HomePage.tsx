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
  ScrollScrubRule,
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
    title: 'Hyderabad Central Hub',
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
  const colDelay = (index % 4) * 0.028;
  const startThreshold = Number((0.98 - colDelay).toFixed(3));
  const endThreshold = Number((0.58 - colDelay).toFixed(3));

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: [`start ${startThreshold}`, `start ${endThreshold}`],
  });

  const y = useTransform(scrollYProgress, [0, 1], [42, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.93, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.35, 1], [0.08, 0.72, 1]);

  return (
    <div ref={cardRef} className="flex flex-col">
      <motion.div
        style={reducedMotion ? undefined : { y, scale, opacity }}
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
    <div className="relative bg-[#F6EFE4] text-[#2B1B15]">
      {/* SECTIONS 01 -> 02 — CONTINUOUS HERO RING TO HANGING TASTING GALLERY */}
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
          className="relative z-[6] h-[460svh] min-h-[3400px] sm:min-h-[3800px] lg:min-h-[4100px]"
        >
          <div
            ref={stickyStageRef}
            className="sticky top-0 w-full min-h-[100svh] overflow-x-clip bg-[linear-gradient(180deg,#FAF8F4_0%,#F8F5EE_74%,#F6EFE4_100%)]"
          >
            <div
              ref={galleryBackdropRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#F5EAD8_0%,#F2E6D5_48%,#ECE0CC_100%)] will-change-opacity"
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

      {/* CURVED GRADIENT BLEND 02 — HANGING GALLERY (#ECE0CC) -> BRAND PORTFOLIO (#F6EFE4) */}
      <CurvedSectionTransition variant="sand-to-ivory" direction="right" />

      {/* SECTION 03 — INTERNATIONAL BRAND HOUSES & SHOWROOM SELECTIONS */}
      <section
        ref={brandsSectionRef}
        id="our-brands"
        aria-label="Our Brand Portfolio"
        className="relative overflow-x-clip py-20 sm:py-26 lg:py-28 bg-[#F6EFE4]"
      >
        <motion.div
          style={
            reducedMotion
              ? undefined
              : { y: brandsExitY, scale: brandsExitScale, opacity: brandsExitOpacity }
          }
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20"
        >
          {/* Brand Portfolio Header & 12-House Grid */}
          <div className="space-y-10 sm:space-y-12">
            <div
              ref={brandsHeaderRef}
              className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#C49A52]/34"
            >
              <div className="space-y-2.5 max-w-2xl">
                <ScrollScrubItem
                  progress={brandsHeaderProgress}
                  range={[0.0, 0.42]}
                  yFrom={14}
                >
                  <p className="type-kicker text-[#7B1E2E] tabular-nums">
                    International Brand Houses · {BRAND_PORTFOLIO.length} Ranges ·{' '}
                    {TOTAL_CATALOGUE_SKU_COUNT} Products
                  </p>
                </ScrollScrubItem>
                <h2 className="type-section-title text-[#231510]">
                  <ScrollScrubMaskLine progress={brandsHeaderProgress} range={[0.1, 0.56]}>
                    Curated Global Food &amp;
                  </ScrollScrubMaskLine>
                  {' '}
                  <ScrollScrubMaskLine progress={brandsHeaderProgress} range={[0.24, 0.72]}>
                    Beverage Brands.
                  </ScrollScrubMaskLine>
                </h2>
              </div>

              <ScrollScrubItem
                progress={brandsHeaderProgress}
                range={[0.38, 0.88]}
                yFrom={18}
              >
                <div className="space-y-3 max-w-[40ch]">
                  <p className="type-body-sm text-[#5F5047]">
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

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
              {BRAND_PORTFOLIO.map((brand, index) => {
                const skuCount = brandSkuCounts.get(brand.slug) ?? 0;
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
                      className="flex-1 group flex flex-col items-center justify-between pt-7 pb-5 px-4 sm:px-5 bg-[#FFFDF9] border border-[#C49A52]/32 hover:border-[#C49A52]/85 rounded-[6px] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-22px_rgba(35,21,16,0.24)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52]"
                    >
                      <div className="h-24 sm:h-28 w-full flex items-center justify-center">
                        <BrandLogoImage
                          src={brand.logoSrc}
                          alt={`${brand.name} logo`}
                          framedSizeClass={brand.sizeClass}
                          imgClassName={`w-auto h-auto ${brand.sizeClass} object-contain select-none`}
                          interactionClass="transition-transform duration-200 ease-out group-hover:scale-[1.035]"
                        />
                      </div>

                      <div className="mt-5 pt-3.5 w-full border-t border-[#C49A52]/24 space-y-1 text-center">
                        <div className="flex items-center justify-center gap-1.5 text-[13.5px] font-sans font-semibold tracking-[0.01em] text-[#231510] group-hover:text-[#5A1522] transition-colors">
                          <span className="truncate">{brand.name}</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 text-[#C49A52] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-[opacity,transform] duration-200 shrink-0"
                            strokeWidth={1.8}
                          />
                        </div>
                        <p className="text-[11.5px] font-sans text-[#5F5047] tabular-nums truncate">
                          {brand.origin} ·{' '}
                          {skuCount > 0 ? (skuCount === 1 ? '1 Product' : `${skuCount} Products`) : 'On Request'}
                        </p>
                      </div>
                    </a>
                  </ScrollBrandCard>
                );
              })}
            </div>
          </div>
        </motion.div>
      </section>

      {/* CURVED GRADIENT BLEND 03 — BRAND PORTFOLIO (#F6EFE4) -> ABOUT RATAN IMPEX (#FFFDF9) */}
      <CurvedSectionTransition variant="ivory-to-white" direction="left" />

      {/* SECTION 04 — INTERNATIONAL TRADING HOUSE CREDIBILITY */}
      <section
        aria-label="About Ratan Impex distribution"
        className="relative overflow-x-clip py-20 sm:py-26 lg:py-28 bg-[#FFFDF9]"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20">
          <HomepageIntroShowcase onNavigate={onNavigate} />

          {/* Hairline-Separated Trade Capabilities */}
          <div
            ref={capabilitiesBlockRef}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 pt-2"
          >
            {TRADE_CAPABILITIES.map((cap, idx) => {
              const capStart = 0.04 + idx * 0.2;
              const capEnd = Math.min(0.94, capStart + 0.46);
              return (
                <ScrollScrubItem
                  key={cap.index}
                  progress={capabilitiesProgress}
                  range={[capStart, capEnd]}
                  yFrom={28}
                  scaleFrom={0.96}
                >
                  <div>
                    <ScrollScrubRule
                      progress={capabilitiesProgress}
                      range={[capStart, Math.min(0.96, capStart + 0.34)]}
                      className="h-px w-full bg-[#C49A52]/48 mb-6"
                    />
                    <div className="space-y-2.5">
                      <p className="type-mono-index text-[#7B1E2E]">{cap.index}</p>
                      <h3 className="font-display text-2xl font-semibold text-[#231510] leading-snug">
                        {cap.title}
                      </h3>
                      <p className="type-body-sm text-[#5F5047]">{cap.body}</p>
                    </div>
                  </div>
                </ScrollScrubItem>
              );
            })}
          </div>
        </div>
      </section>

      {/* CURVED GRADIENT BLEND 04 — ABOUT & CAPABILITIES (#FFFDF9) -> DEEP BURGUNDY TRADE DESK */}
      <CurvedSectionTransition variant="light-to-burgundy" direction="left" />

      {/* SECTION 05 — ARCHITECTURAL TRADE DESK INVITATION */}
      <section
        aria-label="Hyderabad Trade Desk"
        className="relative overflow-x-clip ri-page-header-dark py-16 sm:py-22 !border-t-0 !border-b-0"
      >
        <div
          ref={tradeDeskRef}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8 lg:gap-12"
        >
          <div className="space-y-3 max-w-2xl">
            <ScrollScrubItem
              progress={tradeDeskProgress}
              range={[0.02, 0.42]}
              yFrom={14}
            >
              <p className="type-kicker text-[#DFC28D]">
                Hyderabad Trade Desk · FSSAI Lic. {COMPANY_INFO.fssaiNumber}
              </p>
            </ScrollScrubItem>
            <h2 className="type-section-title text-[#FFF9F0]">
              <ScrollScrubMaskLine progress={tradeDeskProgress} range={[0.14, 0.56]}>
                Ready to source international
              </ScrollScrubMaskLine>
              {' '}
              <ScrollScrubMaskLine progress={tradeDeskProgress} range={[0.26, 0.68]}>
                brands for your business?
              </ScrollScrubMaskLine>
            </h2>
            <ScrollScrubItem
              progress={tradeDeskProgress}
              range={[0.38, 0.8]}
              yFrom={18}
            >
              <p className="type-lead text-[#F6EFE4]/80">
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
            className="shrink-0"
          >
            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  trackQuoteRequestClick('homepage_trade_enquiry', shortlistedBrands);
                  onNavigate('/contact/');
                }}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[4px] bg-[#C49A52] hover:bg-[#DFC28D] text-[#231510] font-sans text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Request Trade Price List</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.7} />
              </button>

              <a
                href={COMPANY_INFO.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppClick('homepage_footer_cta', 'trade_desk')}
                className="ri-btn-gold-outline"
              >
                <MessageCircle className="w-4 h-4 text-[#DFC28D]" strokeWidth={1.6} />
                <span>WhatsApp Trade Desk</span>
              </a>
            </div>
          </ScrollScrubItem>
        </div>
      </section>

      {/* CURVED GRADIENT BLEND 05 — TRADE DESK (#1D080D) -> FOOTER (#230A10) */}
      <CurvedSectionTransition variant="burgundy-to-footer" direction="right" />
    </div>
  );
}
