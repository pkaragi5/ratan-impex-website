import { useCallback, useMemo } from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { RatanImpexHero } from '../components/RatanImpexHero';
import { VintageHangingGallery } from '../components/VintageHangingGallery';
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
  CATALOGUE_PRODUCTS,
  getProductsByBrandSlug,
  type CatalogueProduct,
  type EnquiryCartItem,
} from '../data/catalogue';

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
    <div className="relative bg-[#F6EFE4] text-[#2B1B15]">
      {/* SECTION 01 — HOMEPAGE HERO */}
      <RatanImpexHero
        onExplorePortfolio={handleExplorePortfolio}
        onGetInTouch={handleGetInTouch}
        onSelectProduct={handleSelectProduct}
      />

      {/* PROTECTED: SECTION 02 — APPROVED HANGING TASTING GALLERY */}
      <VintageHangingGallery onNavigate={onNavigate} />

      {/* SECTION 03 — INTERNATIONAL BRAND HOUSES & SHOWROOM SELECTIONS */}
      <section
        id="our-brands"
        aria-label="Our Brand Portfolio"
        className="py-20 sm:py-26 lg:py-28 bg-[#F6EFE4] border-t border-[#C49A52]/36"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {/* Brand Portfolio Header & 12-House Grid */}
          <div className="space-y-10 sm:space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#C49A52]/34">
              <div className="space-y-2.5 max-w-2xl">
                <p className="type-kicker text-[#7B1E2E] tabular-nums">
                  International Brand Houses · {BRAND_PORTFOLIO.length} Ranges ·{' '}
                  {CATALOGUE_PRODUCTS.length} SKUs
                </p>
                <h2 className="type-section-title text-[#231510]">
                  Curated Global Food &amp; Beverage Brands.
                </h2>
              </div>

              <div className="space-y-3 max-w-[40ch]">
                <p className="type-body-sm text-[#5F5047]">
                  Select any brand house to inspect its imported trade range, or explore all{' '}
                  {CATALOGUE_PRODUCTS.length} SKUs in one filterable showroom.
                </p>
                <a
                  href="/our-products/?view=all"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/our-products/?view=all');
                  }}
                  className="ri-link-editorial"
                >
                  <span>Browse All {CATALOGUE_PRODUCTS.length} Trade SKUs</span>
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
                    className="group flex flex-col items-center justify-between pt-7 pb-5 px-4 sm:px-5 bg-[#FFFDF9] border border-[#C49A52]/32 hover:border-[#C49A52]/85 rounded-[6px] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-22px_rgba(35,21,16,0.24)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52]"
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
                          className="w-3.5 h-3.5 text-[#C49A52] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 shrink-0"
                          strokeWidth={1.8}
                        />
                      </div>
                      <p className="text-[11.5px] font-sans text-[#5F5047] tabular-nums truncate">
                        {brand.origin} ·{' '}
                        {skuCount > 0 ? (skuCount === 1 ? '1 SKU' : `${skuCount} SKUs`) : 'On Request'}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 04 — INTERNATIONAL TRADING HOUSE CREDIBILITY */}
      <section
        aria-label="About Ratan Impex distribution"
        className="py-20 sm:py-26 lg:py-28 bg-[#FFFDF9] border-t border-[#C49A52]/34"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Editorial Story Lead */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              <p className="type-kicker text-[#7B1E2E]">
                International Import &amp; National Distribution
              </p>
              <h2 className="type-section-title text-[#231510] max-w-[22ch]">
                Bringing global food brands to Indian shelves since {COMPANY_INFO.foundedYear}.
              </h2>
              <p className="type-body text-[#2B1B15]/84 max-w-[56ch]">
                Headquartered in Hyderabad since {COMPANY_INFO.foundedYear}, {COMPANY_INFO.legalName}{' '}
                specialises in the marketing, brand development, and distribution of established
                confectionery, biscuit, dessert, and beverage brands sourced across Europe, the
                Middle East, and Southeast Asia.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/our-network/')}
                  className="ri-btn-primary"
                >
                  <span>Explore Our Network</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/about-us/')}
                  className="ri-btn-secondary"
                >
                  <span>About Ratan Impex</span>
                </button>
              </div>
            </div>

            {/* Verified Commercial Figures */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-x-6 sm:gap-x-8 gap-y-8 lg:pt-6">
              {HERITAGE_METRICS.map((item) => (
                <div
                  key={item.label}
                  className="border-t border-[#C49A52]/55 pt-5 space-y-1.5"
                >
                  <p className="font-display text-3xl sm:text-4xl font-semibold text-[#5A1522] tabular-nums leading-none">
                    {item.value}
                  </p>
                  <p className="font-sans text-[13px] font-normal text-[#5F5047] leading-snug">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Hairline-Separated Trade Capabilities */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10 pt-2">
            {TRADE_CAPABILITIES.map((cap) => (
              <div
                key={cap.index}
                className="border-t border-[#C49A52]/40 pt-6 space-y-2.5"
              >
                <p className="type-mono-index text-[#7B1E2E]">{cap.index}</p>
                <h3 className="font-display text-2xl font-semibold text-[#231510] leading-snug">
                  {cap.title}
                </h3>
                <p className="type-body-sm text-[#5F5047]">{cap.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 05 — ARCHITECTURAL TRADE DESK INVITATION */}
      <section
        aria-label="Hyderabad Trade Desk"
        className="ri-page-header-dark py-16 sm:py-22 border-t border-[#C49A52]/38"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8 lg:gap-12">
          <div className="space-y-3 max-w-2xl">
            <p className="type-kicker text-[#DFC28D]">
              Hyderabad Trade Desk · FSSAI Lic. {COMPANY_INFO.fssaiNumber}
            </p>
            <h2 className="type-section-title text-[#FFF9F0]">
              Ready to source international brands for your business?
            </h2>
            <p className="type-lead text-[#F6EFE4]/80">
              Speak directly with our Goshamahal, Hyderabad team for wholesale case rates,
              brand portfolios, and nationwide dispatch schedules.
            </p>
          </div>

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
        </div>
      </section>

    </div>
  );
}
