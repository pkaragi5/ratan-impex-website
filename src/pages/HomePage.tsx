import { ArrowRight } from 'lucide-react';
import { RatanImpexHero } from '../components/RatanImpexHero';
import { ProductRevealShowcase } from '../components/ProductRevealShowcase';
import { WhyChooseUsSection } from '../components/WhyChooseUsSection';
import { IndiaDistributionMap } from '../components/IndiaDistributionMap';
import { FaqSection } from '../components/FaqSection';
import { trackQuoteRequestClick } from '../utils/analytics';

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

const OUR_BRAND_LOGOS = [
  {
    name: 'Coco Royal',
    slug: 'coco-royal',
    logoSrc: '/assets/aistudio/image_f9942d6f.png',
    sizeClass: 'max-h-[82px] sm:max-h-[104px] md:max-h-[112px] max-w-[78%]',
  },
  {
    name: 'Captain Dolphin',
    slug: 'captain-dolphin',
    logoSrc: '/assets/aistudio/image_4dc610a1.png',
    sizeClass: 'max-h-[84px] sm:max-h-[106px] md:max-h-[116px] max-w-[82%]',
  },
  {
    name: "Julie's",
    slug: 'julies',
    logoSrc: '/assets/aistudio/image_c83a62e3.png',
    sizeClass: 'max-h-[140px] sm:max-h-[175px] md:max-h-[190px] max-w-[96%]',
  },
  {
    name: 'Milami',
    slug: 'milami',
    logoSrc: '/assets/aistudio/image_3e6c7013.png',
    sizeClass: 'max-h-[105px] sm:max-h-[132px] md:max-h-[144px] max-w-[84%]',
  },
  {
    name: 'Roshen',
    slug: 'roshen',
    logoSrc: '/assets/aistudio/image_f45a8a9c.png',
    sizeClass: 'max-h-[44px] sm:max-h-[56px] md:max-h-[64px] max-w-[88%]',
  },
  {
    name: 'Chiko',
    slug: 'chiko',
    logoSrc: '/assets/aistudio/image_eb966933.png',
    sizeClass: 'max-h-[94px] sm:max-h-[118px] md:max-h-[130px] max-w-[82%]',
  },
] as const;

export function HomePage({
  onNavigate,
  shortlistedBrands,
  onToggleShortlist,
}: HomePageProps) {
  const scrollToBrands = () => {
    const target = document.getElementById('our-brands');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onNavigate('/our-products/');
    }
  };

  const navigateToContact = () => {
    onNavigate('/contact/');
  };

  return (
    <div className="relative bg-[#FAF7F2] text-[#260B13]">
      {/* SECTION 01 — EDITORIAL HERO + AUTOMATIC PRODUCT REVEAL STREAM */}
      <RatanImpexHero
        onExplorePortfolio={scrollToBrands}
        onGetInTouch={() => {
          trackQuoteRequestClick('hero_get_in_touch', shortlistedBrands);
          navigateToContact();
        }}
        onSelectBrand={(slug) => onNavigate(`/our-products/${slug}/`)}
      />

      <ProductRevealShowcase
        onNavigate={onNavigate}
        shortlistedBrands={shortlistedBrands}
        onToggleShortlist={onToggleShortlist}
      />

      {/* SECTION 02 — OUR BRANDS (MINIMALIST ORIGINAL LOGO SHOWCASE) */}
      <section
        id="our-brands"
        aria-label="Our Brands"
        className="py-24 sm:py-32 bg-[#FAF7F2] border-t border-[#E7DDD1]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto space-y-3 mb-16 sm:mb-20">
            <h2 className="font-display text-4xl sm:text-[48px] font-medium tracking-[-0.015em] text-[#260B13] leading-[1.08]">
              Our Brands
            </h2>
            <p className="font-sans text-[15px] sm:text-base text-[#260B13]/68 leading-[1.68]">
              The brands we proudly bring together.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 sm:gap-x-12 sm:gap-y-16 lg:gap-x-16 lg:gap-y-20 items-center">
            {OUR_BRAND_LOGOS.map((brand) => (
              <a
                key={brand.slug}
                href={`/our-products/${brand.slug}/`}
                aria-label={`${brand.name} — View product collection`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/our-products/${brand.slug}/`);
                }}
                className="group flex items-center justify-center w-full h-32 sm:h-40 md:h-44 px-3 sm:px-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A46A] rounded-sm"
              >
                <img
                  src={brand.logoSrc}
                  alt={`${brand.name} logo`}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className={`w-auto h-auto ${brand.sizeClass} object-contain select-none transition-transform duration-300 ease-out group-hover:scale-105`}
                />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 03 — WHY CHOOSE RATAN IMPEX? */}
      <WhyChooseUsSection />

      {/* SECTION 04 — DISTRIBUTION NETWORK ACROSS INDIA */}
      <section
        id="distribution-network"
        aria-label="Distribution Network Across India"
        className="py-20 sm:py-28 bg-[#FAF7F2] border-t border-[#E7DDD1]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
              Pan-India Distribution · Hyderabad Hub
            </p>
            <h2 className="font-display text-3xl sm:text-[46px] font-medium tracking-[-0.015em] text-[#260B13] leading-[1.08]">
              Connecting Brands with Businesses Across India.
            </h2>
            <div className="space-y-4 font-sans text-base text-[#260B13]/78 leading-[1.75] max-w-[54ch]">
              <p>
                From our warehouse and office in Goshamahal, Hyderabad, Ratan Impex Pvt. Ltd.
                supplies retailers, regional distributors and HORECA businesses nationwide.
              </p>
              <p>
                Every enquiry is handled directly by our trade team—so pack assortment, carton
                pricing and dispatch scheduling for your city are confirmed clearly upfront.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="border-t border-[#E7DDD1] pt-4 space-y-1">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#9C7B42]">
                  Dispatch Origin
                </p>
                <p className="font-display text-xl font-medium text-[#260B13]">
                  Goshamahal, Hyderabad
                </p>
                <p className="font-sans text-xs text-[#260B13]/68">
                  Telangana · Established 2005
                </p>
              </div>
              <div className="border-t border-[#E7DDD1] pt-4 space-y-1">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#9C7B42]">
                  Delivery Footprint
                </p>
                <p className="font-display text-xl font-medium text-[#260B13]">
                  Delivering Across India
                </p>
                <p className="font-sans text-xs text-[#260B13]/68">
                  Route options confirmed on enquiry
                </p>
              </div>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  trackQuoteRequestClick('distribution_section_cta', shortlistedBrands);
                  navigateToContact();
                }}
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#42121F] hover:bg-[#260B13] text-[#F5EBDD] font-sans text-sm font-medium tracking-[0.03em] transition-colors cursor-pointer"
              >
                <span>Discuss Distribution Opportunities</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.4} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white border border-[#E7DDD1] rounded-lg p-6 sm:p-10">
              <IndiaDistributionMap />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 05 — FREQUENTLY ASKED QUESTIONS */}
      <FaqSection
        id="faq"
        surface="white"
        onEnquire={() => {
          trackQuoteRequestClick('faq_get_in_touch', shortlistedBrands);
          navigateToContact();
        }}
        enquireLabel="Send an Enquiry"
      />
    </div>
  );
}
