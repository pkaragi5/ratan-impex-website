import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import {
  BUYER_CHANNELS,
  COMPANY_INFO,
  EDITORIAL_IMAGES,
} from '../data/brands';
import { RatanImpexHero } from '../components/RatanImpexHero';
import { ProductRevealShowcase } from '../components/ProductRevealShowcase';
import { ExploreProductsSection } from '../components/ExploreProductsSection';
import { WhyChooseUsSection } from '../components/WhyChooseUsSection';
import { IndiaDistributionMap } from '../components/IndiaDistributionMap';
import { FaqSection } from '../components/FaqSection';
import { TradeEnquiryForm } from '../components/TradeEnquiryForm';
import {
  trackEmailClick,
  trackPhoneClick,
  trackQuoteRequestClick,
} from '../utils/analytics';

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

const MISSION_PILLARS = [
  {
    index: '01',
    title: 'Building lasting relationships',
    detail:
      'We work closely with store buyers, regional distributors and hospitality teams so orders and restocks stay straightforward.',
  },
  {
    index: '02',
    title: 'Choosing products worth bringing to India',
    detail:
      'Every confectionery, biscuit and beverage line we carry is picked because customers genuinely enjoy it and come back for more.',
  },
  {
    index: '03',
    title: 'Making sourcing simpler for partners',
    detail:
      'Businesses can order nine international brands through one Hyderabad desk instead of coordinating with separate suppliers.',
  },
  {
    index: '04',
    title: 'Showing up dependably',
    detail:
      'Regular dispatch schedules and a reachable trade desk Monday to Saturday help keep partner shelves stocked without guesswork.',
  },
];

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
  onClearShortlist,
  enquiryItems = [],
  onAddToEnquiry,
  onUpdateEnquiryQty,
  onRemoveEnquiryItem,
}: HomePageProps) {
  const scrollToBrands = () => {
    const target = document.getElementById('our-brands');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onNavigate('/our-products/');
    }
  };

  const scrollToEnquiry = () => {
    const target = document.getElementById('homepage-enquiry');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onNavigate('/enquire');
    }
  };

  return (
    <div className="relative bg-[#FAF7F2] text-[#260B13]">
      {/* SECTION 01 — EDITORIAL HERO + AUTOMATIC PRODUCT REVEAL STREAM */}
      <RatanImpexHero
        onExplorePortfolio={scrollToBrands}
        onGetInTouch={() => {
          trackQuoteRequestClick('hero_get_in_touch', shortlistedBrands);
          scrollToEnquiry();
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
        className="py-24 sm:py-32 bg-white border-t border-[#E7DDD1]"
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

      {/* SECTION 03 — EXPLORE OUR PRODUCTS (CATEGORY DISCOVERY) */}
      <ExploreProductsSection
        onNavigate={onNavigate}
        shortlistedBrands={shortlistedBrands}
        onToggleShortlist={onToggleShortlist}
      />

      {/* SECTION 04 — WHY CHOOSE RATAN IMPEX? */}
      <WhyChooseUsSection />

      {/* SECTION 05 — WHO WE SERVE */}
      <section
        id="who-we-serve"
        aria-label="Who We Serve"
        className="py-20 sm:py-28 bg-[#FAF7F2] border-t border-[#E7DDD1]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E7DDD1]">
            <div className="space-y-3 max-w-2xl">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
                Who We Serve
              </p>
              <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.015em] text-[#260B13] leading-[1.08]">
                Supply Partners Across Retail, Wholesale &amp; Hospitality
              </h2>
              <p className="font-sans text-base text-[#260B13]/75 leading-[1.72]">
                Whether you manage modern retail aisles, regional wholesale territories or café and
                hotel counters, we keep trade ordering direct and uncomplicated.
              </p>
            </div>

            <button
              type="button"
              onClick={scrollToEnquiry}
              className="inline-flex items-center gap-2 font-sans text-xs sm:text-sm font-medium text-[#42121F] hover:text-[#260B13] transition-colors cursor-pointer self-start md:self-auto whitespace-nowrap"
            >
              <span>Enquire About Trade Supply</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.4} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
            {BUYER_CHANNELS.map((channel) => (
              <article
                key={channel.id}
                className="group bg-white border border-[#E7DDD1] hover:border-[#C6A46A]/70 rounded-lg overflow-hidden flex flex-col transition-colors duration-300"
              >
                <div className="aspect-[16/10] bg-[#EFE7DC] overflow-hidden">
                  <img
                    src={channel.image}
                    alt={channel.title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-6 space-y-2.5 flex-1 flex flex-col">
                  <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#9C7B42] tabular-nums">
                    {channel.number}
                  </span>
                  <h3 className="font-display text-2xl font-medium tracking-[-0.01em] text-[#260B13] leading-[1.2]">
                    {channel.title}
                  </h3>
                  <p className="font-sans text-sm text-[#260B13]/74 leading-[1.7]">
                    {channel.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 06 — DISTRIBUTION NETWORK ACROSS INDIA */}
      <section
        id="distribution-network"
        aria-label="Distribution Network Across India"
        className="py-20 sm:py-28 bg-white border-t border-[#E7DDD1]"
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
                  scrollToEnquiry();
                }}
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#42121F] hover:bg-[#260B13] text-[#F5EBDD] font-sans text-sm font-medium tracking-[0.03em] transition-colors cursor-pointer"
              >
                <span>Discuss Distribution Opportunities</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.4} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-[#FAF7F2] border border-[#E7DDD1] rounded-lg p-6 sm:p-10">
              <IndiaDistributionMap />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 07 — ABOUT RATAN IMPEX (COMPANY STORY + VISION & MISSION) */}
      <section
        id="company-introduction"
        aria-label="About Ratan Impex"
        className="py-20 sm:py-28 bg-[#FAF7F2] border-t border-[#E7DDD1]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
                About Ratan Impex · Hyderabad
              </p>
              <h2 className="font-display text-4xl sm:text-[48px] font-medium tracking-[-0.015em] text-[#260B13] leading-[1.08] text-balance">
                Bringing Global Brands Closer to India.
              </h2>
              <div className="space-y-4 font-sans text-base sm:text-[17px] text-[#260B13]/80 leading-[1.75]">
                <p>
                  Founded in 2005, Ratan Impex Private Limited (RI) has built its business around
                  bringing recognised international FMCG brands to the Indian market.
                </p>
                <p>
                  Headquartered in Hyderabad, we specialise in the marketing, brand development and
                  distribution of global confectionery, biscuits and beverages. Over the years, we
                  have continued to strengthen our distribution capabilities and build lasting
                  relationships with the brands and businesses we work with.
                </p>
                <p>
                  Behind our operations is an experienced team working across sales, marketing,
                  supply chain and logistics, ensuring that our products reach businesses across
                  India.
                </p>
                <p>
                  We believe that good products deserve the right market, the right distribution
                  and the right partnerships. That&apos;s what drives us forward.
                </p>
                <p className="font-display text-xl sm:text-2xl font-medium tracking-[-0.01em] text-[#42121F] pt-1">
                  Ratan Impex — Good Products. Good Partnerships. That&apos;s How We Grow.
                </p>
              </div>
              <div className="pt-2 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => onNavigate('/about-us/')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#42121F] hover:bg-[#260B13] text-[#F5EBDD] font-sans text-sm font-medium tracking-[0.03em] transition-colors cursor-pointer"
                >
                  <span>Read More About Us</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.4} />
                </button>

                <span className="font-sans text-xs text-[#260B13]/65">
                  Est. {COMPANY_INFO.foundedYear} · {COMPANY_INFO.city}, {COMPANY_INFO.state}
                </span>
              </div>
            </div>

            <div className="lg:col-span-6 overflow-hidden rounded-lg border border-[#E2D6C8] bg-white">
              <img
                src={EDITORIAL_IMAGES.warehouseHero}
                alt="Ratan Impex Pvt. Ltd. import and distribution operations in Hyderabad"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
          </div>

          {/* Separate Vision & Mission Blocks */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <article className="lg:col-span-5 bg-[#260B13] text-[#F5EBDD] border border-[#C6A46A]/20 rounded-lg p-8 sm:p-10 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
                  Our Vision
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.015em] text-[#F5EBDD]">
                  Accessibility Without Compromise
                </h3>
                <p className="font-sans text-base sm:text-[17px] text-[#D8CBC4] leading-[1.75]">
                  To make great international food and beverage brands more accessible to businesses
                  and consumers across India.
                </p>
              </div>
              <div className="pt-5 border-t border-[#F5EBDD]/12 flex items-center justify-between font-sans text-xs text-[#C6A46A]/90 tracking-[0.03em]">
                <span>International Sourcing</span>
                <span aria-hidden="true">·</span>
                <span>Nationwide Trade</span>
              </div>
            </article>

            <article className="lg:col-span-7 bg-white border border-[#E7DDD1] rounded-lg p-8 sm:p-10 space-y-8">
              <div className="space-y-3 pb-6 border-b border-[#EFE7DC]">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
                  Our Mission
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.015em] text-[#260B13]">
                  How We Work With Every Partner
                </h3>
                <p className="font-sans text-base text-[#260B13]/75 leading-[1.72]">
                  To build lasting partnerships, bring quality products into the Indian market and
                  make distribution a dependable experience for everyone we work with.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                {MISSION_PILLARS.map((pillar) => (
                  <div key={pillar.index} className="space-y-1.5">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs font-medium text-[#9C7B42] tabular-nums">
                        {pillar.index}.
                      </span>
                      <h4 className="font-display text-xl font-medium tracking-[-0.01em] text-[#260B13]">
                        {pillar.title}
                      </h4>
                    </div>
                    <p className="font-sans text-sm text-[#260B13]/72 leading-[1.68] pl-6">
                      {pillar.detail}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* SECTION 08 — FREQUENTLY ASKED QUESTIONS */}
      <FaqSection
        id="faq"
        surface="white"
        onEnquire={() => {
          trackQuoteRequestClick('faq_get_in_touch', shortlistedBrands);
          scrollToEnquiry();
        }}
        enquireLabel="Send an Enquiry"
      />

      {/* SECTION 09 — EMBEDDED BUSINESS ENQUIRY */}
      <section
        id="homepage-enquiry"
        aria-label="Business Enquiry"
        className="py-20 sm:py-28 bg-[#FAF7F2] border-t border-[#E7DDD1]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Editorial Contact Desk Intro */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-4">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
                Business Enquiry
              </p>
              <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.015em] text-[#260B13] leading-[1.08]">
                Let&apos;s Build a Good Business Relationship.
              </h2>
              <p className="font-sans text-base text-[#260B13]/75 leading-[1.72]">
                Looking to stock any of our brands, request wholesale pricing or explore a
                distribution partnership in your city? Send a quick note here and our Hyderabad team
                will follow up directly.
              </p>
            </div>

            <div className="bg-[#260B13] text-[#F5EBDD] rounded-lg p-7 sm:p-8 space-y-5 border border-[#C6A46A]/20">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#C6A46A]">
                Direct Hyderabad Desk
              </p>

              <div className="space-y-4 text-sm font-sans">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-[#D8CBC4]/70 text-xs">Telephone</p>
                    <a
                      href={COMPANY_INFO.phoneHref}
                      onClick={() => trackPhoneClick('home_enquiry_desk')}
                      className="font-medium text-[#F5EBDD] hover:text-[#C6A46A] tabular-nums transition-colors"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-[#D8CBC4]/70 text-xs">Email</p>
                    <a
                      href={COMPANY_INFO.emailHref}
                      onClick={() => trackEmailClick('home_enquiry_desk')}
                      className="font-medium text-[#F5EBDD] hover:text-[#C6A46A] break-all transition-colors"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-[#D8CBC4]/70 text-xs">Head Office</p>
                    <p className="text-[#D8CBC4]">{COMPANY_INFO.addressLines[0]}</p>
                    <p className="text-[#D8CBC4]">{COMPANY_INFO.addressLines[1]}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-[#D8CBC4]/70 text-xs">Business Hours</p>
                    <p className="text-[#D8CBC4]">{COMPANY_INFO.businessHours}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Trade Enquiry Form */}
          <div className="lg:col-span-7">
            <TradeEnquiryForm
              shortlistedBrands={shortlistedBrands}
              onClearShortlist={onClearShortlist || (() => {})}
              enquiryItems={enquiryItems}
              onAddToEnquiry={onAddToEnquiry}
              onUpdateEnquiryQty={onUpdateEnquiryQty}
              onRemoveEnquiryItem={onRemoveEnquiryItem}
              sourceLabel="homepage_enquiry"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
