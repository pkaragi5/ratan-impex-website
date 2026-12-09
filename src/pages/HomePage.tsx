import { RatanImpexHero } from '../components/RatanImpexHero';
import { ProductRevealShowcase } from '../components/ProductRevealShowcase';
import { WhyChooseUsSection } from '../components/WhyChooseUsSection';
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

const OUR_BRAND_LOGOS = [
  {
    name: 'Coco Royal',
    slug: 'coco-royal',
    logoSrc: '/assets/brands/coco-royal.png',
    sizeClass: 'max-h-[76px] sm:max-h-[96px] md:max-h-[104px] max-w-[82%]',
  },
  {
    name: 'Captain Dolphin',
    slug: 'captain-dolphin',
    logoSrc: '/assets/brands/captain-dolphin.png',
    sizeClass: 'max-h-[84px] sm:max-h-[106px] md:max-h-[116px] max-w-[82%]',
  },
  {
    name: "Julie's",
    slug: 'julies',
    logoSrc: '/assets/brands/julies.png',
    sizeClass: 'max-h-[56px] sm:max-h-[70px] md:max-h-[76px] max-w-[88%]',
  },
  {
    name: 'Milami',
    slug: 'milami',
    logoSrc: '/assets/brands/milami.png',
    sizeClass: 'max-h-[82px] sm:max-h-[104px] md:max-h-[112px] max-w-[82%]',
  },
  {
    name: 'Roshen',
    slug: 'roshen',
    logoSrc: '/assets/brands/roshen.png',
    sizeClass: 'max-h-[42px] sm:max-h-[52px] md:max-h-[58px] max-w-[88%]',
  },
  {
    name: 'Chiko',
    slug: 'chiko',
    logoSrc: '/assets/aistudio/image_eb966933.png',
    sizeClass: 'max-h-[94px] sm:max-h-[118px] md:max-h-[130px] max-w-[82%]',
  },
  {
    name: 'Nabil',
    slug: 'nabil',
    logoSrc: NABIL_LOGO_SRC,
    sizeClass: 'max-h-[74px] sm:max-h-[92px] md:max-h-[102px] max-w-[82%]',
  },
  {
    name: 'Bika',
    slug: 'bika',
    logoSrc: BIKA_LOGO_SRC,
    sizeClass: 'max-h-[78px] sm:max-h-[96px] md:max-h-[108px] max-w-[84%]',
  },
  {
    name: 'Alicafé',
    slug: 'alicafe',
    logoSrc: ALICAFE_LOGO_SRC,
    sizeClass: 'max-h-[72px] sm:max-h-[88px] md:max-h-[98px] max-w-[82%]',
  },
  {
    name: 'Momelto',
    slug: 'momelto',
    logoSrc: MOMELTO_LOGO_SRC,
    sizeClass: 'max-h-[92px] sm:max-h-[114px] md:max-h-[126px] max-w-[82%]',
  },
  {
    name: 'Koko Kraft',
    slug: 'koko-kraft',
    logoSrc: KOKO_KRAFT_LOGO_SRC,
    sizeClass: 'max-h-[78px] sm:max-h-[96px] md:max-h-[106px] max-w-[82%]',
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
            <h2 className="type-section-title text-[#260B13]">
              Our Brands
            </h2>
            <p className="type-lead text-[#260B13]/68">
              The brands we proudly bring together.
            </p>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-x-8 gap-y-12 sm:gap-x-12 sm:gap-y-16 lg:gap-x-16 lg:gap-y-20">
            {OUR_BRAND_LOGOS.map((brand) => (
              <a
                key={brand.slug}
                href={`/our-products/${brand.slug}/`}
                aria-label={`${brand.name} — View product collection`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/our-products/${brand.slug}/`);
                }}
                className="group flex items-center justify-center w-[calc(50%-1rem)] sm:w-[calc(50%-1.5rem)] lg:w-[calc(33.333%-2.7rem)] h-32 sm:h-40 md:h-44 px-3 sm:px-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A46A] rounded-sm"
              >
                <BrandLogoImage
                  src={brand.logoSrc}
                  alt={`${brand.name} logo`}
                  framedSizeClass={brand.sizeClass}
                  imgClassName={`w-auto h-auto ${brand.sizeClass} object-contain select-none`}
                  interactionClass="transition-transform duration-300 ease-out group-hover:scale-105"
                />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 03 — WHY CHOOSE RATAN IMPEX? */}
      <WhyChooseUsSection />
    </div>
  );
}
