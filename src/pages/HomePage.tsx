import { useState } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import {
  BRANDS,
  COMPANY_INFO,
  EDITORIAL_IMAGES,
  type BrandCategory,
} from '../data/brands';
import { RatanImpexHero } from '../components/RatanImpexHero';
import { ProductRevealShowcase } from '../components/ProductRevealShowcase';
import { PackagingVisual } from '../components/PackagingVisual';
import {
  trackEmailClick,
  trackPhoneClick,
  trackQuoteRequestClick,
} from '../utils/analytics';

interface HomePageProps {
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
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
      'Businesses can order seven international brands through one Hyderabad desk instead of coordinating with separate suppliers.',
  },
  {
    index: '04',
    title: 'Showing up dependably',
    detail:
      'Regular dispatch schedules and a reachable trade desk Monday to Saturday help keep partner shelves stocked without guesswork.',
  },
];

export function HomePage({
  onNavigate,
  shortlistedBrands,
  onToggleShortlist,
}: HomePageProps) {
  const [filter, setFilter] = useState<'all' | BrandCategory>('all');

  const scrollToShowcase = () => {
    const target = document.getElementById('product-showcase');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onNavigate('/brands');
    }
  };

  const filteredBrands =
    filter === 'all'
      ? BRANDS
      : BRANDS.filter((brand) => brand.category === filter);

  return (
    <div className="relative bg-[#FAF7F2] text-[#260B13]">
      {/* 1. FIRST SCREEN — RATAN IMPEX LUXURY EDITORIAL HERO */}
      <RatanImpexHero
        onExplorePortfolio={scrollToShowcase}
        onGetInTouch={() => {
          trackQuoteRequestClick('hero_get_in_touch', shortlistedBrands);
          onNavigate('/enquire');
        }}
        onSelectBrand={(slug) => onNavigate(`/brands/${slug}`)}
      />

      {/* 2. SCROLL-DRIVEN PRODUCT REVEAL */}
      <ProductRevealShowcase
        onNavigate={onNavigate}
        shortlistedBrands={shortlistedBrands}
        onToggleShortlist={onToggleShortlist}
      />

      {/* 3. COMPANY INTRODUCTION, HISTORY, VISION & MISSION */}
      <section
        id="company-introduction"
        aria-label="Welcome to the World of Ratan Impex"
        className="py-20 sm:py-28 bg-[#FAF7F2] border-y border-[#E7DDD1]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          {/* Editorial Company Introduction */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
                Ratan Impex Pvt. Ltd. · Hyderabad
              </p>
              <h2 className="font-display text-4xl sm:text-[50px] font-medium tracking-[-0.015em] text-[#260B13] leading-[1.08]">
                A Little About Us.
              </h2>
              <div className="space-y-4 font-sans text-base sm:text-[17px] text-[#260B13]/80 leading-[1.75]">
                <p>
                  Every business has a beginning. Ours started in Hyderabad in 2015, with a simple
                  idea: bring good food and beverage brands closer to the people who want them.
                </p>
                <p>
                  Over the years, Ratan Impex has grown into an importer and distributor working
                  with international brands across confectionery, biscuits and beverages.
                </p>
                <p>
                  Today, we continue to focus on what matters most: finding products worth bringing
                  to India, building dependable business relationships and making distribution
                  easier for our partners.
                </p>
              </div>
              <div className="pt-2 flex flex-wrap items-center gap-5 font-sans text-sm text-[#42121F]/80">
                <span>Est. {COMPANY_INFO.foundedYear}</span>
                <span aria-hidden="true" className="text-[#C6A46A]">·</span>
                <span>{COMPANY_INFO.city}, {COMPANY_INFO.state}</span>
                <span aria-hidden="true" className="text-[#C6A46A]">·</span>
                <span>{COMPANY_INFO.distributionReach}</span>
              </div>
            </div>

            <div className="lg:col-span-6 overflow-hidden rounded-lg border border-[#E2D6C8] bg-white">
              <img
                src={EDITORIAL_IMAGES.retailAisle}
                alt="International confectionery and beverage shelves supplied across India"
                referrerPolicy="no-referrer"
                className="w-full aspect-[16/10] object-cover"
              />
            </div>
          </div>

          {/* Our History + Our Vision Editorial Pair */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* OUR HISTORY */}
            <article className="lg:col-span-6 bg-white border border-[#E7DDD1] rounded-lg p-8 sm:p-10 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
                  01. Where We Started
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.015em] text-[#260B13]">
                  Our Journey
                </h3>
                <p className="font-sans text-base text-[#260B13]/75 leading-[1.75]">
                  Since opening our doors in Hyderabad in 2015, we&apos;ve grown step by step
                  alongside the supermarkets, wholesalers and hospitality buyers who stock our
                  products every week.
                </p>
              </div>

              <div className="pt-5 border-t border-[#EFE7DC]">
                <button
                  type="button"
                  onClick={() => onNavigate('/about-us/')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#42121F] hover:bg-[#260B13] text-[#F5EBDD] font-sans text-sm font-medium tracking-[0.03em] transition-colors duration-200 cursor-pointer whitespace-nowrap"
                >
                  <span>Read More About Us</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.4} />
                </button>
              </div>
            </article>

            {/* OUR VISION */}
            <article className="lg:col-span-6 bg-[#260B13] text-[#F5EBDD] border border-[#C6A46A]/20 rounded-lg p-8 sm:p-10 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
                  02. Looking Ahead
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.015em] text-[#F5EBDD]">
                  Our Vision
                </h3>
                <p className="font-sans text-base sm:text-[17px] text-[#D8CBC4] leading-[1.75]">
                  To make great international food and beverage brands more accessible to businesses
                  and consumers across India.
                </p>
              </div>

              <div className="pt-5 border-t border-[#F5EBDD]/12 flex items-center justify-between font-sans text-xs text-[#C6A46A]/85 tracking-[0.03em]">
                <span>International Sourcing</span>
                <span aria-hidden="true">·</span>
                <span>Available Across India</span>
              </div>
            </article>
          </div>

          {/* OUR MISSION */}
          <div className="bg-white border border-[#E7DDD1] rounded-lg p-8 sm:p-12 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-8 border-b border-[#EFE7DC]">
              <div className="lg:col-span-5 space-y-3">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
                  03. How We Work
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.015em] text-[#260B13]">
                  Our Mission
                </h3>
              </div>
              <p className="lg:col-span-7 font-sans text-base text-[#260B13]/75 leading-[1.75]">
                To build lasting partnerships, bring quality products into the Indian market and
                make distribution a dependable experience for everyone we work with.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
              {MISSION_PILLARS.map((pillar) => (
                <div key={pillar.index} className="space-y-2">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-medium text-[#9C7B42] tabular-nums">
                      {pillar.index}.
                    </span>
                    <h4 className="font-display text-[24px] font-medium tracking-[-0.01em] text-[#260B13]">
                      {pillar.title}
                    </h4>
                  </div>
                  <p className="font-sans text-sm sm:text-[15px] text-[#260B13]/75 leading-[1.7] pl-7">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. COMPLETE 7-BRAND PORTFOLIO DIRECTORY */}
      <section id="brand-portfolio" className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#E7DDD1]">
            <div className="space-y-3 max-w-2xl">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
                Our Brand Portfolio
              </p>
              <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.015em] text-[#260B13] leading-[1.1]">
                Meet the Brands We Bring to You.
              </h2>
              <p className="font-sans text-base text-[#260B13]/75 leading-[1.72]">
                From something sweet to enjoy with your tea to a refreshing drink on a warm
                afternoon, our portfolio brings together products for different tastes and
                occasions. Take a look around and discover the brands we work with.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter brands by category"
              className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#FAF7F2] border border-[#E7DDD1] rounded-sm self-start"
            >
              {(
                [
                  { id: 'all', label: 'All Brands' },
                  { id: 'confectionery', label: 'Confectionery & Biscuits' },
                  { id: 'beverages', label: 'Beverages' },
                  { id: 'pending', label: 'Details Pending' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-2 text-xs font-medium tracking-[0.02em] rounded-sm transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    filter === tab.id
                      ? 'bg-[#42121F] text-[#F5EBDD]'
                      : 'text-[#260B13]/70 hover:text-[#260B13]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredBrands.map((brand) => {
              const isShortlisted = shortlistedBrands.includes(brand.name);
              return (
                <article
                  key={brand.slug}
                  className="group flex flex-col justify-between bg-[#FAF7F2]/45 border border-[#E7DDD1] rounded-lg p-5 hover:border-[#C6A46A]/65 transition-colors duration-200"
                >
                  <div className="space-y-4">
                    <a
                      href={`/brands/${brand.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/brands/${brand.slug}`);
                      }}
                      className="block rounded-md overflow-hidden"
                    >
                      <PackagingVisual
                        brand={brand}
                        src={brand.heroKeyframeSrc}
                        atmosphericSrc={brand.world.atmosphericSrc}
                        alt={`${brand.name} product packaging`}
                      />
                    </a>

                    <div className="space-y-2">
                      <p className="font-sans text-xs text-[#260B13]/60">
                        {brand.categoryLabel} · {brand.variants.length} item
                        {brand.variants.length > 1 ? 's' : ''}
                      </p>

                      <h3 className="font-display text-2xl sm:text-[26px] font-medium text-[#260B13] tracking-[-0.01em]">
                        <a
                          href={`/brands/${brand.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/brands/${brand.slug}`);
                          }}
                          className="hover:text-[#42121F] transition-colors"
                        >
                          {brand.name}
                        </a>
                      </h3>

                      <p className="font-sans text-sm text-[#260B13]/75 leading-[1.68]">
                        {brand.summary}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E7DDD1] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate(`/brands/${brand.slug}`)}
                      className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[#42121F] hover:text-[#260B13] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>See Products</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.4} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleShortlist(brand.name)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-sans text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isShortlisted
                          ? 'bg-[#260B13] text-[#F5EBDD]'
                          : 'bg-white border border-[#E2D6C8] text-[#260B13] hover:border-[#C6A46A]'
                      }`}
                    >
                      {isShortlisted ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#C6A46A]" strokeWidth={1.5} />
                          <span>Shortlisted</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Add to Enquiry</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. DISTRIBUTION & PARTNER CONVERSION */}
      <section className="py-16 sm:py-24 bg-[#FAF7F2] border-t border-[#E7DDD1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 overflow-hidden rounded-lg border border-[#E7DDD1] bg-white">
              <img
                src={EDITORIAL_IMAGES.warehouseHero}
                alt="Ratan Impex warehousing and dispatch operations in Hyderabad"
                referrerPolicy="no-referrer"
                className="w-full h-full min-h-[320px] object-cover"
              />
            </div>

            <div className="lg:col-span-5 bg-[#260B13] text-[#F5EBDD] border border-[#C6A46A]/20 rounded-lg p-8 sm:p-10 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
                  Distribution
                </p>
                <h2 className="font-display text-3xl sm:text-[36px] font-medium tracking-[-0.015em] leading-[1.15]">
                  Getting Good Products to the Right Places.
                </h2>
                <div className="space-y-3 font-sans text-sm sm:text-[15px] text-[#D8CBC4] leading-[1.72]">
                  <p>
                    Behind every product on a store shelf is a network of people making it happen.
                  </p>
                  <p>
                    We work with retailers, distributors and businesses to help bring our products
                    closer to their customers. Whether you&apos;re looking to stock a particular
                    brand or explore a distribution partnership, we&apos;d be happy to hear from
                    you.
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#F5EBDD]/12 text-sm font-sans">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#D8CBC4]/70">Phone</span>
                  <a
                    href={COMPANY_INFO.phoneHref}
                    onClick={() => trackPhoneClick('home_cta_card')}
                    className="font-medium text-[#F5EBDD] hover:text-[#C6A46A] tabular-nums transition-colors"
                  >
                    {COMPANY_INFO.phoneDisplay}
                  </a>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#D8CBC4]/70">Email</span>
                  <a
                    href={COMPANY_INFO.emailHref}
                    onClick={() => trackEmailClick('home_cta_card')}
                    className="font-medium text-[#F5EBDD] hover:text-[#C6A46A] break-all transition-colors"
                  >
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    trackQuoteRequestClick('home_cta_card', shortlistedBrands);
                    onNavigate('/enquire');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] font-sans text-sm font-medium tracking-[0.03em] transition-colors duration-200 cursor-pointer"
                >
                  <span>Interested in stocking our products? Let&apos;s talk.</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.4} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/distribution')}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 font-sans text-xs font-normal text-[#D8CBC4] hover:text-[#F5EBDD] transition-colors cursor-pointer"
                >
                  <span>See how our distribution works</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.4} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
