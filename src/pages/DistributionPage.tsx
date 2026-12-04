import { useRef, useState } from 'react';
import { ArrowRight, Globe2, MapPin } from 'lucide-react';
import { DistributionGlobe } from '../components/DistributionGlobe';
import { BRAND_ORIGIN_GROUPS, HYDERABAD_DESTINATION } from '../data/distributionOrigins';
import type { CatalogueBrand } from '../data/catalogue';

interface DistributionPageProps {
  onNavigate: (path: string) => void;
}

function BrandLogoTile({ brand }: { brand: CatalogueBrand }) {
  if (brand.logo) {
    return (
      <img
        src={brand.logo}
        alt={`${brand.name} logo`}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="max-h-14 sm:max-h-16 max-w-[82%] w-auto h-auto object-contain select-none transition-transform duration-300 ease-out group-hover:scale-[1.04]"
      />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center text-center select-none px-2">
      <span className="font-display text-2xl sm:text-[26px] font-medium tracking-[-0.01em] text-[#260B13] leading-none">
        {brand.name}
      </span>
      <span className="mt-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[#9C7B42]">
        {brand.country}
      </span>
    </div>
  );
}

export function DistributionPage({ onNavigate }: DistributionPageProps) {
  const [selectedOriginId, setSelectedOriginId] = useState<string | null>(null);
  const globeSectionRef = useRef<HTMLElement | null>(null);

  const handleFocusOnGlobe = (originId: string) => {
    setSelectedOriginId((prev) => (prev === originId ? null : originId));
    globeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-[#FAF7F2] text-[#260B13]">
      {/* SECTION 01 — EDITORIAL GLOBE HERO */}
      <section
        ref={globeSectionRef}
        aria-label="Global Brand Origins 3D Globe"
        className="bg-[#18060D] text-[#F5EBDD] border-b border-[#C6A46A]/20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-6 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-sans text-xs text-[#D8CBC4]/75"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#F5EBDD] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#C6A46A]">Distribution</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-3 max-w-3xl">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
                Brand Origins · {HYDERABAD_DESTINATION.fullLabel}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.015em] leading-[1.08] text-[#F5EBDD]">
                Connecting Global Confectionery, Biscuits &amp; Beverages to India.
              </h1>
            </div>

            <div className="flex items-center gap-2.5 text-xs font-sans text-[#D8CBC4]/80 pb-1">
              <MapPin className="w-4 h-4 text-[#C6A46A] shrink-0" strokeWidth={1.5} />
              <span>Central Hub: {HYDERABAD_DESTINATION.fullLabel}</span>
            </div>
          </div>
        </div>

        {/* Full-Width Interactive 3D Globe */}
        <DistributionGlobe
          selectedOriginId={selectedOriginId}
          onSelectOrigin={setSelectedOriginId}
          onSelectBrand={(slug) => onNavigate(`/our-products/${slug}/`)}
        />

        {/* Quiet Geographic Visual Accuracy Disclosure */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 border-t border-[#F5EBDD]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-sans text-[#D8CBC4]/70">
          <p>
            Visual representation of our nine represented brands&apos; countries of origin and
            their association with Ratan Impex Pvt. Ltd. in Hyderabad, Telangana, India.
          </p>
          <span className="tabular-nums text-[#C6A46A]/85 shrink-0">
            6 Origin Markets · 9 Brands · 1 Destination
          </span>
        </div>
      </section>

      {/* SECTION 02 — GLOBAL BRANDS. ONE DESTINATION. */}
      <section
        id="global-brands-origins"
        aria-label="Global Brands Grouped by Origin Country"
        className="py-20 sm:py-28 bg-[#FAF7F2]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="max-w-2xl space-y-4">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
              Portfolio Origin Directory
            </p>
            <h2 className="font-display text-3xl sm:text-[46px] font-medium tracking-[-0.015em] leading-[1.08] text-[#260B13]">
              Global Brands. One Destination.
            </h2>
            <p className="font-sans text-base sm:text-lg text-[#260B13]/75 leading-[1.72]">
              Bringing recognised international brands closer to the Indian market through Ratan
              Impex, headquartered in Hyderabad.
            </p>
          </div>

          <div className="space-y-12">
            {BRAND_ORIGIN_GROUPS.map((group) => {
              const isFocused = selectedOriginId === group.id;
              return (
                <div
                  key={group.id}
                  className={`border-t border-[#E7DDD1] pt-8 sm:pt-10 transition-colors ${
                    isFocused ? 'border-[#C6A46A]' : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                    <div className="space-y-1">
                      <p className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#9C7B42]">
                        {group.regionLabel} · Origin Country
                      </p>
                      <h3 className="font-display text-2xl sm:text-[32px] font-medium tracking-[-0.01em] text-[#260B13]">
                        {group.countryLabel}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleFocusOnGlobe(group.id)}
                      className={`self-start sm:self-auto min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-sm font-sans text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        isFocused
                          ? 'bg-[#42121F] text-[#F5EBDD] border-[#42121F]'
                          : 'bg-white text-[#260B13]/85 border-[#E2D6C8] hover:border-[#C6A46A] hover:text-[#260B13]'
                      }`}
                    >
                      <Globe2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>{isFocused ? 'Focused on Globe' : 'View Origin on Globe'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {group.brands.map(({ brand, originLabel, productCount }) => (
                      <a
                        key={brand.slug}
                        href={`/our-products/${brand.slug}/`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/our-products/${brand.slug}/`);
                        }}
                        className="group bg-white border border-[#E7DDD1] hover:border-[#C6A46A] rounded-md p-6 flex flex-col justify-between gap-5 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A46A]"
                      >
                        <div className="h-24 flex items-center justify-center border-b border-[#E7DDD1]/70 pb-4">
                          <BrandLogoTile brand={brand} />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-baseline justify-between gap-3">
                            <h4 className="font-display text-2xl font-medium text-[#260B13] group-hover:text-[#42121F] transition-colors">
                              {brand.name}
                            </h4>
                            <span className="font-sans text-xs text-[#260B13]/55 tabular-nums whitespace-nowrap">
                              {productCount} {productCount === 1 ? 'product' : 'products'}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-xs text-[#260B13]/72">
                            <span>Origin: {originLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>{brand.categoryLabel}</span>
                          </div>

                          <p className="font-sans text-sm text-[#260B13]/68 leading-[1.6] line-clamp-2 pt-1">
                            {brand.tagline}
                          </p>
                        </div>

                        <div className="pt-2 flex items-center gap-1.5 font-sans text-xs font-medium text-[#42121F] group-hover:text-[#260B13]">
                          <span>View Brand Collection</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                            strokeWidth={1.5}
                          />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 03 — TRADE ENQUIRY & PORTFOLIO BRIDGE */}
      <section className="py-16 sm:py-20 bg-white border-t border-[#E7DDD1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
              Hyderabad Headquarters · Established 2005
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-medium tracking-[-0.015em] text-[#260B13]">
              Partner With Ratan Impex Across India
            </h2>
            <p className="font-sans text-sm sm:text-base text-[#260B13]/72 leading-[1.68]">
              Explore individual brand product lines or speak directly with our Goshamahal,
              Hyderabad trade desk regarding wholesale stock availability and pricing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <a
              href="/our-products/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/our-products/');
              }}
              className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-sm border border-[#42121F]/35 hover:border-[#42121F] text-[#260B13] font-sans text-sm font-medium transition-colors"
            >
              <span>Browse Our Products</span>
            </a>
            <a
              href="/contact/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact/');
              }}
              className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#42121F] hover:bg-[#260B13] text-[#F5EBDD] font-sans text-sm font-medium transition-colors"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
