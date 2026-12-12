import { ArrowRight } from 'lucide-react';
import { RatanImpexHero } from '../components/RatanImpexHero';
import { VintageHangingGallery } from '../components/VintageHangingGallery';
import { trackQuoteRequestClick } from '../utils/analytics';
import {
  ALICAFE_LOGO_SRC,
  BIKA_LOGO_SRC,
  BrandLogoImage,
  KOKO_KRAFT_LOGO_SRC,
  MOMELTO_LOGO_SRC,
  NABIL_LOGO_SRC,
} from '../components/BrandLogoImage';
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
}

const BRAND_PORTFOLIO = [
  {
    name: 'Roshen',
    slug: 'roshen',
    origin: 'Ukraine',
    logoSrc: '/assets/brands/roshen.png',
    sizeClass: 'max-h-[40px] sm:max-h-[48px] max-w-[82%]',
  },
  {
    name: "Julie's",
    slug: 'julies',
    origin: 'Malaysia',
    logoSrc: '/assets/brands/julies.png',
    sizeClass: 'max-h-[52px] sm:max-h-[64px] max-w-[84%]',
  },
  {
    name: 'Koko Kraft',
    slug: 'koko-kraft',
    origin: 'Dubai (UAE)',
    logoSrc: KOKO_KRAFT_LOGO_SRC,
    sizeClass: 'max-h-[70px] sm:max-h-[82px] max-w-[80%]',
  },
  {
    name: 'Coco Royal',
    slug: 'coco-royal',
    origin: 'Thailand',
    logoSrc: '/assets/brands/coco-royal.png',
    sizeClass: 'max-h-[72px] sm:max-h-[84px] max-w-[80%]',
  },
  {
    name: 'Captain Dolphin',
    slug: 'captain-dolphin',
    origin: 'Malaysia',
    logoSrc: '/assets/brands/captain-dolphin.png',
    sizeClass: 'max-h-[76px] sm:max-h-[90px] max-w-[80%]',
  },
  {
    name: 'Nabil',
    slug: 'nabil',
    origin: 'Oman',
    logoSrc: NABIL_LOGO_SRC,
    sizeClass: 'max-h-[68px] sm:max-h-[80px] max-w-[80%]',
  },
  {
    name: 'Chiko',
    slug: 'chiko',
    origin: 'Poland',
    logoSrc: '/assets/aistudio/image_eb966933.png',
    sizeClass: 'max-h-[82px] sm:max-h-[98px] max-w-[80%]',
  },
  {
    name: 'Milami',
    slug: 'milami',
    origin: 'Thailand',
    logoSrc: '/assets/brands/milami.png',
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
    origin: 'International',
    logoSrc: ALICAFE_LOGO_SRC,
    sizeClass: 'max-h-[64px] sm:max-h-[76px] max-w-[80%]',
  },
  {
    name: 'Momelto',
    slug: 'momelto',
    origin: 'International',
    logoSrc: MOMELTO_LOGO_SRC,
    sizeClass: 'max-h-[78px] sm:max-h-[94px] max-w-[80%]',
  },
] as const;

const HERITAGE_METRICS = [
  { value: '2005', label: 'Year Established' },
  { value: '150+', label: 'Distribution Partners' },
  { value: '25+', label: 'States Served Across India' },
  { value: 'Hyderabad', label: 'National Headquarters' },
] as const;

export function HomePage({
  onNavigate,
  shortlistedBrands,
}: HomePageProps) {
  return (
    <div className="relative bg-[#F3E5D2] text-[#3C2522]">
      {/* SECTION 01 — FLOATING PRODUCT SHOWCASE HERO */}
      <RatanImpexHero
        onExplorePortfolio={() => onNavigate('/our-products/')}
        onGetInTouch={() => {
          trackQuoteRequestClick('hero_get_in_touch', shortlistedBrands);
          onNavigate('/contact/');
        }}
        onSelectProduct={(path) => onNavigate(path)}
      />

      {/* SECTION 02 — VINTAGE GLASS HANGING PRODUCT GALLERY */}
      <VintageHangingGallery onNavigate={onNavigate} />

      {/* SECTION 03 — EDITORIAL BRAND PORTFOLIO */}
      <section
        id="our-brands"
        aria-label="Our Brand Portfolio"
        className="py-20 sm:py-24 lg:py-28 bg-[#F3E5D2] border-t border-[#C49A52]/40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 sm:pb-10 mb-10 sm:mb-12 border-b border-[#C49A52]/38">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="w-7 h-[1px] bg-gradient-to-r from-[#C49A52] to-[#991F2D]/60"
                />
                <span className="font-sans text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.26em] text-[#991F2D]">
                  Brand Portfolio
                </span>
              </div>
              <h2 className="font-display font-semibold text-[clamp(2.05rem,4vw,3.25rem)] leading-[1.06] tracking-[-0.02em] text-[#65121F]">
                Our International Brands
              </h2>
            </div>
            <p className="font-sans text-[15px] sm:text-[15.5px] leading-[1.68] text-[#3C2522]/84 max-w-[40ch]">
              Select any house below to explore its imported product range and
              pack specifications.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 sm:gap-5 lg:gap-6">
            {BRAND_PORTFOLIO.map((brand) => (
              <a
                key={brand.slug}
                href={`/our-products/${brand.slug}/`}
                aria-label={`${brand.name} — Explore product collection`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/our-products/${brand.slug}/`);
                }}
                className="group w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-0.84rem)] lg:w-[calc(25%-1.125rem)] flex flex-col items-center justify-between pt-7 pb-5 px-4 sm:px-5 bg-[#FFF9F0]/86 hover:bg-[#FFF9F0] border border-[#C49A52]/32 hover:border-[#C49A52]/75 rounded-[14px] shadow-[0_10px_26px_-20px_rgba(60,37,34,0.22)] hover:shadow-[0_18px_36px_-20px_rgba(101,18,31,0.22)] transition-all duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52]"
              >
                <div className="h-24 sm:h-28 w-full flex items-center justify-center">
                  <BrandLogoImage
                    src={brand.logoSrc}
                    alt={`${brand.name} logo`}
                    framedSizeClass={brand.sizeClass}
                    imgClassName={`w-auto h-auto ${brand.sizeClass} object-contain select-none`}
                    interactionClass="transition-transform duration-300 ease-out group-hover:scale-[1.05]"
                  />
                </div>

                <div className="mt-5 pt-3.5 w-full border-t border-[#C49A52]/22 flex items-center justify-center gap-2 text-[10.5px] sm:text-[11px] font-sans font-medium uppercase tracking-[0.15em] text-[#3C2522]/76 group-hover:text-[#65121F] transition-colors duration-200">
                  <span className="truncate">{brand.name}</span>
                  <span aria-hidden="true" className="text-[#C49A52]">·</span>
                  <span className="truncate">{brand.origin}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 04 — EDITORIAL HERITAGE & TRADE PARTNERSHIP */}
      <section
        aria-label="About Ratan Impex distribution"
        className="py-20 sm:py-24 lg:py-28 bg-[#FFF9F0] border-t border-[#C49A52]/40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Editorial Story Lead */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-6">
              <div className="inline-flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="w-7 h-[1px] bg-gradient-to-r from-[#C49A52] to-[#991F2D]/60"
                />
                <span className="font-sans text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.26em] text-[#991F2D]">
                  Fine Food Import &amp; Distribution
                </span>
              </div>
              <h2 className="font-display font-semibold text-[clamp(2.05rem,3.9vw,3.2rem)] leading-[1.07] tracking-[-0.02em] text-[#65121F] max-w-[22ch]">
                Two decades of bringing global food brands to Indian shelves.
              </h2>
              <p className="font-sans text-[15.5px] sm:text-[16.5px] leading-[1.72] text-[#3C2522]/85 max-w-[54ch]">
                Headquartered in Hyderabad since 2005, Ratan Impex Pvt. Ltd.
                partners with established confectionery, biscuit, dessert and
                beverage producers from Europe, the Middle East and Southeast
                Asia to supply wholesalers, modern retail and hospitality
                businesses nationwide.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4 sm:gap-6">
                <button
                  type="button"
                  onClick={() => {
                    trackQuoteRequestClick('homepage_trade_enquiry', shortlistedBrands);
                    onNavigate('/contact/');
                  }}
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
                  className="inline-flex items-center gap-2 min-h-[44px] font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#65121F] hover:text-[#991F2D] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52] rounded-[2px]"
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
                  <p className="font-display text-3xl sm:text-4xl font-semibold text-[#65121F] tabular-nums leading-none">
                    {item.value}
                  </p>
                  <p className="font-sans text-[11px] font-medium uppercase tracking-[0.15em] text-[#3C2522]/72 leading-snug">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
