import { Suspense, lazy, useCallback, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { RatanImpexHero, SHOWROOM_HERO_PRODUCT_SRCS } from '../components/RatanImpexHero';
import { hasSeenShowroomEntrance } from '../utils/showroomEntranceSession';
import type { ShowroomPhase } from '../components/ShowroomStage';
import { trackQuoteRequestClick } from '../utils/analytics';
import { liquidGlassPointerProps } from '../utils/liquidGlassPointer';
import {
  ALICAFE_LOGO_SRC,
  BIKA_LOGO_SRC,
  BrandLogoImage,
  KOKO_KRAFT_LOGO_SRC,
  MOMELTO_LOGO_SRC,
  NABIL_LOGO_SRC,
} from '../components/BrandLogoImage';
import {
  CATALOGUE_PRODUCTS,
  getProductsByBrandSlug,
  type CatalogueProduct,
  type EnquiryCartItem,
} from '../data/catalogue';

const LazyShowroomEntrance = lazy(() =>
  import('../components/ShowroomEntrance').then((m) => ({
    default: m.ShowroomEntrance,
  })),
);

const LazyVintageHangingGallery = lazy(() =>
  import('../components/VintageHangingGallery').then((m) => ({
    default: m.VintageHangingGallery,
  })),
);

interface HomePageProps {
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
  onClearShortlist?: () => void;
  enquiryItems?: EnquiryCartItem[];
  onAddToEnquiry?: (product: CatalogueProduct, quantity?: number) => void;
  onUpdateEnquiryQty?: (productId: string, quantity: number) => void;
  onRemoveEnquiryItem?: (productId: string) => void;
}

const BRAND_PORTFOLIO = [
  {
    name: 'Chiko',
    slug: 'chiko',
    origin: 'Poland',
    logoSrc: '/assets/aistudio/image_eb966933.webp',
    sizeClass: 'max-h-[82px] sm:max-h-[98px] max-w-[80%]',
  },
  {
    name: 'Momelto',
    slug: 'momelto',
    origin: 'India',
    logoSrc: MOMELTO_LOGO_SRC,
    sizeClass: 'max-h-[78px] sm:max-h-[94px] max-w-[80%]',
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
    sizeClass: 'max-h-[76px] sm:max-h-[90px] max-w-[80%]',
  },
  {
    name: 'Milami Fudge',
    slug: 'milami-fudge',
    origin: 'PRC',
    logoSrc: '/assets/brands/milami.webp',
    sizeClass: 'max-h-[72px] sm:max-h-[86px] max-w-[80%]',
  },
  {
    name: 'Bika',
    slug: 'bika',
    origin: 'Malaysia',
    logoSrc: BIKA_LOGO_SRC,
    sizeClass: 'max-h-[70px] sm:max-h-[84px] max-w-[82%]',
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
    sizeClass: 'max-h-[72px] sm:max-h-[86px] max-w-[80%]',
  },
] as const;

const HERITAGE_METRICS = [
  { value: '2009', label: 'Year Established' },
  { value: '150+', label: 'Distribution Partners' },
  { value: '25+', label: 'States Served Across India' },
  { value: 'Hyderabad', label: 'National Headquarters' },
] as const;

const TRADE_CAPABILITIES = [
  {
    index: '01',
    title: 'Direct International Sourcing',
    body: 'Authorized import partnerships with established European, Middle Eastern and Southeast Asian food manufacturers.',
  },
  {
    index: '02',
    title: 'Hyderabad Central Warehousing',
    body: 'Climate-managed inventory, FSSAI-compliant import labelling and dependable carton replenishment across India.',
  },
  {
    index: '03',
    title: 'Multi-Channel B2B Supply',
    body: 'Tailored wholesale assortments for regional distributors, modern retail supermarkets, gourmet stores and HORECA buyers.',
  },
] as const;

export function HomePage({
  onNavigate,
  shortlistedBrands,
}: HomePageProps) {
  const brandSkuCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const brand of BRAND_PORTFOLIO) {
      map.set(brand.slug, getProductsByBrandSlug(brand.slug).length);
    }
    return map;
  }, []);
  const [alreadySeen] = useState<boolean>(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return reduced || hasSeenShowroomEntrance();
  });
  const [showEntrance, setShowEntrance] = useState<boolean>(() => !alreadySeen);
  const [entrancePhase, setEntrancePhase] = useState<ShowroomPhase>(() =>
    alreadySeen ? 'settled' : 'closed',
  );
  const [introSkipped, setIntroSkipped] = useState<boolean>(() => alreadySeen);

  const handleEntrancePhaseChange = useCallback((phase: ShowroomPhase) => {
    setEntrancePhase(phase);
  }, []);

  const handleEntranceComplete = useCallback(({ skipped }: { skipped: boolean }) => {
    if (skipped) {
      setIntroSkipped(true);
    }
    setEntrancePhase('settled');
    setShowEntrance(false);
  }, []);

  const handleExplorePortfolio = useCallback(() => {
    onNavigate('/our-products/');
  }, [onNavigate]);

  const handleGetInTouch = useCallback(() => {
    trackQuoteRequestClick('hero_get_in_touch', shortlistedBrands);
    onNavigate('/contact/');
  }, [onNavigate, shortlistedBrands]);

  const handleSelectProduct = useCallback(
    (path: string) => {
      onNavigate(path);
    },
    [onNavigate],
  );

  return (
    <div className="relative bg-[#F3E5D2] text-[#3C2522]">
      {/* FULL-VIEWPORT 3D SHOWROOM ENTRANCE LAYER (Lazy-loaded only on first visit per session) */}
      {showEntrance && (
        <Suspense
          fallback={<div aria-hidden="true" className="fixed inset-0 z-[100] bg-[#140A06]" />}
        >
          <LazyShowroomEntrance
            productImageSrcs={SHOWROOM_HERO_PRODUCT_SRCS}
            onPhaseChange={handleEntrancePhaseChange}
            onComplete={handleEntranceComplete}
          />
        </Suspense>
      )}

      {/* SECTION 01 — EXISTING APPROVED DARK WALNUT & MARBLE SHOWROOM HERO (Revealed underneath) */}
      <RatanImpexHero
        entrancePhase={entrancePhase}
        isIntroSkipped={introSkipped}
        onExplorePortfolio={handleExplorePortfolio}
        onGetInTouch={handleGetInTouch}
        onSelectProduct={handleSelectProduct}
      />

      {/* SECTION 02 — VINTAGE GLASS HANGING PRODUCT GALLERY */}
      <Suspense
        fallback={<section aria-hidden="true" className="min-h-[580px] sm:min-h-[640px] bg-[#F2E6D5]" />}
      >
        <LazyVintageHangingGallery onNavigate={onNavigate} />
      </Suspense>

      {/* SECTION 03 — EDITORIAL BRAND PORTFOLIO */}
      <section
        id="our-brands"
        aria-label="Our Brand Portfolio"
        className="py-20 sm:py-24 lg:py-28 bg-[#F3E5D2] border-t border-[#C49A52]/40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 sm:pb-10 mb-10 sm:mb-12 border-b border-[#C49A52]/36">
            <div className="space-y-2.5 max-w-2xl">
              <p className="font-sans text-[12.5px] font-medium tracking-[0.04em] text-[#8E1E2B] tabular-nums">
                Brand Portfolio · {BRAND_PORTFOLIO.length} Houses · {CATALOGUE_PRODUCTS.length} SKUs
              </p>
              <h2 className="font-display font-semibold text-[clamp(2.05rem,4vw,3.25rem)] leading-[1.06] tracking-[-0.02em] text-[#5F111E] text-balance">
                Our International Brands
              </h2>
            </div>
            <div className="space-y-3 max-w-[40ch]">
              <p className="font-sans text-[15px] sm:text-[15.5px] leading-[1.66] text-[#3C2522]/85">
                Select any house below to inspect its imported range, or browse all{' '}
                {CATALOGUE_PRODUCTS.length} trade SKUs in one filterable catalogue.
              </p>
              <a
                href="/our-products/?view=all"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/our-products/?view=all');
                }}
                className="inline-flex items-center gap-2 font-sans text-[13px] font-medium tracking-[0.02em] text-[#65121F] hover:text-[#8E1E2B] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52] rounded-[2px]"
              >
                <span className="border-b border-[#C49A52]/80 pb-0.5">
                  Browse All {CATALOGUE_PRODUCTS.length} Trade SKUs
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
            {BRAND_PORTFOLIO.map((brand) => {
              const skuCount = brandSkuCounts.get(brand.slug) ?? 0;
              return (
                <a
                  key={brand.slug}
                  href={`/our-products/${brand.slug}/`}
                  aria-label={`${brand.name} — Explore product collection`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/our-products/${brand.slug}/`);
                  }}
                  className="group flex flex-col items-center justify-between pt-7 pb-5 px-4 sm:px-5 bg-[#FFFBF5]/94 hover:bg-[#FFFBF5] border border-[#C49A52]/32 hover:border-[#C49A52]/75 rounded-[8px] shadow-[0_10px_24px_-20px_rgba(38,25,19,0.2)] hover:shadow-[0_16px_32px_-18px_rgba(38,25,19,0.24)] transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52]"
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
                    <div className="flex items-center justify-center gap-1.5 text-[13px] font-sans font-semibold tracking-[0.01em] text-[#54251F] group-hover:text-[#65121F] transition-colors duration-200">
                      <span className="truncate">{brand.name}</span>
                      <ArrowRight
                        className="w-3 h-3 text-[#C49A52] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shrink-0"
                        strokeWidth={1.8}
                      />
                    </div>
                    <p className="text-[11.5px] font-sans text-[#5C5149] tabular-nums truncate">
                      {brand.origin} ·{' '}
                      {skuCount > 0 ? (skuCount === 1 ? '1 SKU' : `${skuCount} SKUs`) : 'On Request'}
                    </p>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 04 — EDITORIAL HERITAGE & TRADE PARTNERSHIP */}
      <section
        aria-label="About Ratan Impex distribution"
        className="py-20 sm:py-24 lg:py-28 bg-[#FFF9F0] border-t border-[#C49A52]/40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Editorial Story Lead */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              <p className="font-sans text-[12.5px] font-medium tracking-[0.04em] text-[#8E1E2B]">
                Fine Food Import &amp; Distribution
              </p>
              <h2 className="font-display font-semibold text-[clamp(2.05rem,3.9vw,3.2rem)] leading-[1.07] tracking-[-0.02em] text-[#5F111E] max-w-[22ch] text-balance">
                Bringing global food brands to Indian shelves since 2009.
              </h2>
              <p className="font-sans text-[15.5px] sm:text-[16.5px] leading-[1.72] text-[#3C2522]/85 max-w-[54ch]">
                Headquartered in Hyderabad since 2009, Ratan Impex Pvt. Ltd.
                partners with established confectionery, biscuit, dessert and
                beverage producers from Europe, the Middle East and Southeast
                Asia to supply wholesalers, modern retail and hospitality
                businesses nationwide.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5 sm:gap-5">
                <button
                  type="button"
                  onClick={() => {
                    trackQuoteRequestClick('homepage_trade_enquiry', shortlistedBrands);
                    onNavigate('/contact/');
                  }}
                  {...liquidGlassPointerProps}
                  className="ri-glass-btn-primary"
                >
                  <span>Request Trade Price List</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                </button>

                <a
                  href="/about-us/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/about-us/');
                  }}
                  className="inline-flex items-center gap-2 min-h-[44px] font-sans text-[13px] font-medium tracking-[0.02em] text-[#5F111E] hover:text-[#8E1E2B] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52] rounded-[2px]"
                >
                  <span className="border-b border-[#C49A52]/75 pb-0.5">
                    About Ratan Impex
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                </a>
              </div>
            </div>

            {/* Quiet Hairline-Separated Distribution Figures */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-x-6 sm:gap-x-8 gap-y-8 lg:pt-8">
              {HERITAGE_METRICS.map((item) => (
                <div
                  key={item.label}
                  className="border-t border-[#C49A52]/55 pt-5 space-y-1.5"
                >
                  <p className="font-display text-3xl sm:text-4xl font-semibold text-[#5F111E] tabular-nums leading-none">
                    {item.value}
                  </p>
                  <p className="font-sans text-[13px] font-normal text-[#3C2522]/78 leading-snug">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Hairline-Separated B2B Trade Capabilities Ledger */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 pt-2">
            {TRADE_CAPABILITIES.map((cap) => (
              <div
                key={cap.index}
                className="border-t border-[#C49A52]/42 pt-6 space-y-2.5"
              >
                <p className="font-mono text-[11.5px] tracking-[0.08em] text-[#8E1E2B] tabular-nums">
                  {cap.index}
                </p>
                <h3 className="font-display text-xl sm:text-[22px] font-semibold text-[#54251F] leading-snug">
                  {cap.title}
                </h3>
                <p className="font-sans text-[14.5px] leading-[1.66] text-[#3C2522]/82">
                  {cap.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
