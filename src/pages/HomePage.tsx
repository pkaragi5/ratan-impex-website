import { ArrowRight } from 'lucide-react';
import { RatanImpexHero } from '../components/RatanImpexHero';
import { ProductRevealShowcase } from '../components/ProductRevealShowcase';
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
  onToggleShortlist,
}: HomePageProps) {
  return (
    <div className="relative bg-[#FAF7F2] text-[#260B13]">
      {/* SECTION 01 — IMMERSIVE OVERHEAD PHOTOGRAPHIC HERO */}
      <RatanImpexHero
        onExplorePortfolio={() => onNavigate('/our-products/')}
        onGetInTouch={() => {
          trackQuoteRequestClick('hero_get_in_touch', shortlistedBrands);
          onNavigate('/contact/');
        }}
      />

      {/* SECTION 02 — AUTOMATIC PRODUCT REVEAL VIDEO SHOWCASE */}
      <ProductRevealShowcase
        onNavigate={onNavigate}
        shortlistedBrands={shortlistedBrands}
        onToggleShortlist={onToggleShortlist}
      />

      {/* SECTION 03 — EDITORIAL BRAND PORTFOLIO */}
      <section
        id="our-brands"
        aria-label="Our Brand Portfolio"
        className="py-24 sm:py-32 bg-[#FAF7F2] border-t border-[#E7DDD1]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 sm:mb-18">
            <div className="space-y-3 max-w-xl">
              <p className="type-kicker text-[#9C7B42]">Brand Portfolio</p>
              <h2 className="type-section-title text-[#260B13]">
                Our International Brands
              </h2>
            </div>
            <p className="type-body text-[#260B13]/72 max-w-md">
              Select any house below to explore its imported product range and
              pack specifications.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-10 sm:gap-x-10 sm:gap-y-12 lg:gap-x-12 lg:gap-y-14">
            {BRAND_PORTFOLIO.map((brand) => (
              <a
                key={brand.slug}
                href={`/our-products/${brand.slug}/`}
                aria-label={`${brand.name} — Explore product collection`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/our-products/${brand.slug}/`);
                }}
                className="group w-[calc(50%-0.75rem)] sm:w-[calc(33.333%-1.7rem)] lg:w-[calc(25%-2.25rem)] flex flex-col items-center justify-between pt-8 pb-6 px-4 bg-white/65 hover:bg-white border-b border-[#E7DDD1] hover:border-[#C6A46A] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A46A]"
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

                <div className="mt-5 flex items-center gap-2 text-[11px] font-sans uppercase tracking-[0.14em] text-[#260B13]/55 group-hover:text-[#42121F] transition-colors duration-200">
                  <span>{brand.name}</span>
                  <span aria-hidden="true">·</span>
                  <span>{brand.origin}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 04 — EDITORIAL HERITAGE & TRADE PARTNERSHIP */}
      <section
        aria-label="About Ratan Impex distribution"
        className="py-24 sm:py-32 bg-white border-t border-[#E7DDD1]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Editorial Story Lead */}
            <div className="lg:col-span-7 space-y-6">
              <p className="type-kicker text-[#9C7B42]">
                Fine Food Import &amp; Distribution
              </p>
              <h2 className="type-section-title text-[#260B13] max-w-[22ch]">
                Two decades of bringing global food brands to Indian shelves.
              </h2>
              <p className="type-lead text-[#260B13]/75 max-w-[54ch]">
                Headquartered in Hyderabad since 2005, Ratan Impex Pvt. Ltd.
                partners with established confectionery, biscuit, dessert and
                beverage producers from Europe, the Middle East and Southeast
                Asia to supply wholesalers, modern retail and hospitality
                businesses nationwide.
              </p>

              <div className="pt-3 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => {
                    trackQuoteRequestClick('homepage_trade_enquiry', shortlistedBrands);
                    onNavigate('/contact/');
                  }}
                  className="inline-flex items-center gap-2.5 min-h-[46px] px-7 py-3 rounded-[2px] bg-[#42121F] hover:bg-[#260B13] text-[#FAF7F2] font-sans text-xs font-medium uppercase tracking-[0.16em] transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A46A]"
                >
                  <span>Request Trade Price List</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>

                <a
                  href="/about-us/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/about-us/');
                  }}
                  className="inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-[#260B13]/78 hover:text-[#42121F] border-b border-[#260B13]/25 hover:border-[#42121F] pb-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A46A]"
                >
                  <span>About Ratan Impex</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </a>
              </div>
            </div>

            {/* Quiet Hairline-Separated Distribution Figures */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-x-8 gap-y-8 lg:pt-2">
              {HERITAGE_METRICS.map((item) => (
                <div
                  key={item.label}
                  className="border-t border-[#E7DDD1] pt-5 space-y-1.5"
                >
                  <p className="font-display text-3xl sm:text-4xl font-medium text-[#42121F] tabular-nums leading-none">
                    {item.value}
                  </p>
                  <p className="font-sans text-xs uppercase tracking-[0.14em] text-[#260B13]/65">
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
