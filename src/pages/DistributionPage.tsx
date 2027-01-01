import { ArrowRight, Compass, Globe2, MapPin, Ship, Truck } from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { GlobalToIndiaJourney } from '../components/network/GlobalToIndiaJourney';
import { VERIFIED_INDIA_HUBS } from '../components/network/indiaGeoData';
import { GsapReveal } from '../utils/gsapMotion';

interface DistributionPageProps {
  onNavigate: (path: string) => void;
}

const JOURNEY_CHAPTERS = [
  {
    index: '01',
    title: 'Global Origins',
    detail: 'Europe, Middle East & Southeast Asia',
    icon: Globe2,
  },
  {
    index: '02',
    title: 'Maritime Transit',
    detail: 'Direct import & FSSAI clearance',
    icon: Ship,
  },
  {
    index: '03',
    title: 'Hyderabad HQ',
    detail: 'National warehousing & dispatch',
    icon: MapPin,
  },
  {
    index: '04',
    title: 'Regional Offices',
    detail: 'Ahmedabad, Mumbai & Bangalore',
    icon: Truck,
  },
] as const;

export function DistributionPage({ onNavigate }: DistributionPageProps) {
  const hqHub = VERIFIED_INDIA_HUBS.find((h) => h.isHq) ?? VERIFIED_INDIA_HUBS[0];
  const regionalHubs = VERIFIED_INDIA_HUBS.filter((h) => !h.isHq);

  return (
    <div className="ri-page bg-[#F4EFE5] text-[#28231F] overflow-x-clip">
      {/* CONTINUOUS SCROLL-DRIVEN 3D JOURNEY: THE WORLD -> OCEAN TRANSIT -> INDIA 3D RELIEF -> DOMESTIC ROUTES */}
      <GlobalToIndiaJourney onNavigate={onNavigate} />

      {/* 4-CHAPTER ARCHITECTURAL WAYFINDING RIBBON (DEEP ESPRESSO ANCHOR) */}
      <section
        aria-label="Global to India Supply Chain Chapters"
        className="bg-[#1D1916] text-[#FAF7F1] border-y border-[#B49A70]/34"
      >
        <div className="ri-container">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 divide-y sm:divide-y-0 border-b border-[#B49A70]/16 sm:border-b-0">
            {JOURNEY_CHAPTERS.map((chapter, idx) => {
              const Icon = chapter.icon;
              return (
                <GsapReveal
                  key={chapter.index}
                  y={16}
                  duration={0.55}
                  delay={idx * 0.06}
                  className={`py-6 flex items-start gap-4 ${
                    idx < 2 ? 'sm:border-b sm:border-[#B49A70]/22' : ''
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl border border-[#B49A70]/40 bg-[#28231F] flex items-center justify-center shrink-0 shadow-xs">
                    <Icon className="w-4 h-4 text-[#CDB994]" strokeWidth={1.6} />
                  </div>
                  <div className="min-w-0">
                    <p className="type-card-title text-[#FAF7F1]">
                      {chapter.title}
                    </p>
                    <p className="type-meta text-[#E7DDCC] mt-1">
                      {chapter.detail}
                    </p>
                  </div>
                </GsapReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ARCHITECTURAL MERIDIAN TRANSITION INTO VERIFIED NATIONAL NETWORK LEDGER */}
      <div
        data-morph-id="network-meridian"
        aria-hidden="true"
        className="relative h-16 w-full bg-[#F4EFE5]"
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="w-px flex-1 bg-gradient-to-b from-[#B49A70]/20 via-[#B49A70]/70 to-[#B49A70]/35" />
          <span className="w-2.5 h-2.5 rotate-45 border border-[#B49A70] bg-[#28231F] shrink-0" />
          <span className="w-px flex-1 bg-gradient-to-b from-[#B49A70]/35 to-transparent" />
        </div>
      </div>

      {/* ASYMMETRIC NATIONAL TRADE DIRECTORY (HYDERABAD HQ FOLIO + REGIONAL OFFICE LEDGER) */}
      <section
        id="nationwide-distribution"
        aria-label="Pan-India Distribution Network"
        className="bg-[#F4EFE5] text-[#28231F] ri-section-compact"
      >
        <div className="ri-container space-y-12 sm:space-y-16">
          {/* Broadsheet 12-Column Header */}
          <GsapReveal y={20} duration={0.65}>
            <header className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end pb-8 border-b border-[#28231F]/18">
              <div className="lg:col-span-7">
                <h2 className="type-section-title text-[#28231F]">
                  One Origin.{' '}
                  <span className="italic text-[#651F2D]">Nationwide Reach.</span>
                </h2>
              </div>

              <div className="lg:col-span-5 lg:border-l lg:border-[#28231F]/14 lg:pl-8">
                <p className="type-lead text-[#574C45]">
                  From our headquarters in Hyderabad, Ratan Impex connects international FMCG brands
                  with businesses across India through its distribution network.
                </p>
              </div>
            </header>
          </GsapReveal>

          {/* Asymmetric 12-Column Directory: National HQ Folio (Left 5) + Regional Ledger (Right 7) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* National Headquarters Monograph Folio */}
            <GsapReveal
              y={22}
              duration={0.65}
              className="lg:col-span-5 flex"
            >
              <div className="w-full bg-[linear-gradient(165deg,#241F1B_0%,#1D1916_62%,#161311_100%)] text-[#FAF7F1] border border-[#B49A70]/42 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-8 relative overflow-hidden shadow-[0_26px_58px_-28px_rgba(22,19,17,0.62)]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#651F2D] via-[#B49A70] to-[#651F2D]"
                />

                <div className="space-y-6">
                  <div className="flex items-center gap-2 pb-4 border-b border-[#B49A70]/24">
                    <MapPin className="w-4 h-4 text-[#CDB994] shrink-0" strokeWidth={1.6} />
                    <span className="type-kicker-sm font-semibold text-[#CDB994]">
                      National HQ
                    </span>
                  </div>

                  <div>
                    <h3 className="type-hero-page-title text-[#FAF7F1]">
                      {hqHub.city}
                    </h3>
                    <p className="mt-2 type-kicker-sm text-[#CDB994]">
                      {hqHub.state}
                    </p>
                  </div>

                  <p className="type-body-sm text-[#F4EFE5]/86">
                    {hqHub.detail}
                  </p>
                </div>

                <div className="pt-6 border-t border-[#B49A70]/22 space-y-2 type-meta text-[#E7DDCC]">
                  <p>{COMPANY_INFO.addressLines[0]}</p>
                  <p>{COMPANY_INFO.addressLines[1]}</p>
                  <p className="type-mono-index uppercase text-[#CDB994] pt-2">
                    FSSAI Lic. {COMPANY_INFO.fssaiNumber}
                  </p>
                </div>
              </div>
            </GsapReveal>

            {/* Regional Offices Architectural Hairline Ledger */}
            <GsapReveal
              y={22}
              duration={0.65}
              delay={0.08}
              className="lg:col-span-7 flex flex-col justify-between"
            >
              <div className="border-t border-b border-[#28231F]/18 divide-y divide-[#28231F]/14">
                {regionalHubs.map((hub) => (
                  <div
                    key={hub.id}
                    className="py-6 sm:py-8 grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6 items-baseline hover:bg-[#FAF7F1]/75 px-4 rounded-xl transition-colors"
                  >
                    <div className="sm:col-span-5">
                      <div>
                        <p className="type-kicker-sm text-[#6B5330] mb-1">
                          Regional Office
                        </p>
                        <h3 className="type-subsection-title text-[#28231F]">
                          {hub.city}
                          {hub.alternateName ? (
                            <span className="type-body italic text-[#574C45]">
                              {' '}({hub.alternateName})
                            </span>
                          ) : null}
                        </h3>
                        <p className="mt-1 type-meta font-medium text-[#574C45]">
                          {hub.state}
                        </p>
                      </div>
                    </div>

                    <p className="sm:col-span-7 type-body-sm text-[#574C45] leading-relaxed">
                      {hub.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* Direct Catalogue & Trade Navigation Links */}
              <div className="flex flex-wrap items-center gap-4 pt-8">
                <a
                  href="/our-products/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/our-products/');
                  }}
                  className="ri-btn-primary"
                >
                  <span>Explore Imported Brands</span>
                  <ArrowRight className="w-4 h-4 text-[#CDB994]" strokeWidth={1.7} />
                </a>
                <a
                  href="/contact/?buyerType=distributor"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact/?buyerType=distributor');
                  }}
                  className="ri-btn-secondary"
                >
                  <span>Regional Distribution Enquiry</span>
                </a>
              </div>
            </GsapReveal>
          </div>

          {/* Quiet Verified Corporate Grounding Line */}
          <div className="pt-8 border-t border-[#28231F]/14 flex flex-col sm:flex-row sm:items-center justify-between gap-2 type-meta text-[#574C45]">
            <p>{COMPANY_INFO.legalName}</p>
            <p className="type-mono-index">
              {COMPANY_INFO.addressLines.join(', ')} · FSSAI Lic. {COMPANY_INFO.fssaiNumber}
            </p>
          </div>
        </div>
      </section>

      {/* MUTED BURGUNDY NETWORK PARTNERSHIP BRIDGE (DISTRIBUTORS + GLOBAL PRINCIPALS) */}
      <section
        aria-label="Distribution and International Brand Partnerships"
        className="bg-[#651F2D] text-[#FAF7F1] border-t border-[#4E1622] ri-section-compact"
      >
        <GsapReveal y={18} duration={0.6} className="ri-container grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-4 text-[#E4D5BA]">
              <Compass className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <p className="type-meta font-medium">
                150+ Distributors Across 25+ States
              </p>
            </div>
            <h2 className="type-section-title text-[#FAF7F1]">
              Join Our Indian Distribution Network — Or{' '}
              <span className="italic text-[#E4D5BA]">Bring Your Brand to India.</span>
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/contact/?buyerType=distributor')}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-2 rounded-xl bg-[linear-gradient(180deg,#FFFFFF_0%,#F6F0E6_100%)] hover:brightness-105 text-[#1D1916] border border-[#FAF7F1]/80 type-btn font-semibold whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_28px_-14px_rgba(78,22,34,0.52)] hover:-translate-y-0.5 transition-[transform,filter] cursor-pointer active:scale-[0.985]"
            >
              <span>Become a Distributor</span>
              <ArrowRight className="w-4 h-4 text-[#651F2D]" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contact/?buyerType=brand-partner')}
              className="ri-btn-gold-outline"
            >
              <span>Global Brand Inquiry</span>
            </button>
          </div>
        </GsapReveal>
      </section>
    </div>
  );
}
