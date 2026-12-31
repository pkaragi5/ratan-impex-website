import { ArrowRight, Compass, Globe2, MapPin, Ship, Truck } from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { GlobalToIndiaJourney } from '../components/network/GlobalToIndiaJourney';
import { VERIFIED_INDIA_HUBS } from '../components/network/indiaGeoData';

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
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#B49A70]/22">
            {JOURNEY_CHAPTERS.map((chapter) => {
              const Icon = chapter.icon;
              return (
                <div key={chapter.index} className="py-5 sm:py-6 sm:px-5 first:sm:pl-0 last:sm:pr-0 flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-[1px] border border-[#B49A70]/40 bg-[#28231F] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 text-[#CDB994]" strokeWidth={1.6} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#CDB994] tabular-nums">
                      Stage {chapter.index}
                    </p>
                    <p className="font-display text-[20px] leading-snug text-[#FAF7F1]">
                      {chapter.title}
                    </p>
                    <p className="text-[12px] text-[#F4EFE5]/72 leading-snug mt-0.5">
                      {chapter.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ARCHITECTURAL MERIDIAN TRANSITION INTO VERIFIED NATIONAL NETWORK LEDGER */}
      <div
        data-morph-id="network-meridian"
        aria-hidden="true"
        className="relative h-14 sm:h-16 w-full bg-[#F4EFE5]"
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
        className="bg-[#F4EFE5] text-[#28231F] pt-8 sm:pt-12 pb-20 sm:pb-24"
      >
        <div className="max-w-[1440px] mx-auto w-full px-5 sm:px-8 lg:px-12 space-y-12 sm:space-y-16">
          {/* Broadsheet 12-Column Header */}
          <header className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end pb-9 border-b border-[#28231F]/18">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3.5">
                <span aria-hidden="true" className="w-7 h-px bg-[#B49A70]" />
                <p className="type-kicker text-[#7A633E]">
                  India · Pan-India Distribution
                </p>
              </div>
              <h2 className="font-display font-normal text-[#28231F] text-[clamp(2.4rem,4.4vw,4rem)] leading-[0.95] tracking-[-0.026em]">
                One Origin.{' '}
                <span className="italic text-[#651F2D]">Nationwide Reach.</span>
              </h2>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-[#28231F]/14 lg:pl-8">
              <p className="type-lead text-[#645A52]">
                From our headquarters in Hyderabad, Ratan Impex connects international FMCG brands
                with businesses across India through its distribution network.
              </p>
            </div>
          </header>

          {/* Asymmetric 12-Column Directory: National HQ Folio (Left 5) + Regional Ledger (Right 7) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* National Headquarters Monograph Folio */}
            <div className="lg:col-span-5 bg-[#1D1916] text-[#FAF7F1] border border-[#B49A70]/42 p-8 sm:p-10 flex flex-col justify-between gap-8 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#651F2D] via-[#B49A70] to-[#651F2D]"
              />

              <div className="space-y-5">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#B49A70]/24">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-[#CDB994] shrink-0" strokeWidth={1.6} />
                    <span className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#CDB994]">
                      National HQ
                    </span>
                  </div>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#F4EFE5]/60">
                    Hub 00
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-[2.45rem] sm:text-[2.85rem] font-normal leading-[0.98] text-[#FAF7F1]">
                    {hqHub.city}
                  </h3>
                  <p className="mt-1.5 font-sans text-[11.5px] uppercase tracking-[0.16em] text-[#CDB994]">
                    {hqHub.state}
                  </p>
                </div>

                <p className="type-body-sm text-[#F4EFE5]/84 leading-relaxed">
                  {hqHub.detail}
                </p>
              </div>

              <div className="pt-6 border-t border-[#B49A70]/22 space-y-2 text-[12px] text-[#F4EFE5]/74">
                <p>{COMPANY_INFO.addressLines[0]}</p>
                <p>{COMPANY_INFO.addressLines[1]}</p>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#CDB994] pt-1 tabular-nums">
                  FSSAI Lic. {COMPANY_INFO.fssaiNumber}
                </p>
              </div>
            </div>

            {/* Regional Offices Architectural Hairline Ledger */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div className="border-t border-b border-[#28231F]/18 divide-y divide-[#28231F]/14">
                {regionalHubs.map((hub, idx) => (
                  <div
                    key={hub.id}
                    className="py-7 sm:py-8 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline hover:bg-[#FAF7F1]/75 px-3 sm:px-4 -mx-3 sm:-mx-4 transition-colors"
                  >
                    <div className="sm:col-span-5 flex items-baseline gap-4">
                      <span className="font-mono text-[11px] tracking-[0.16em] text-[#7A633E] tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <p className="font-sans text-[10px] uppercase tracking-[0.18em] text-[#7A633E] mb-1">
                          Regional Office
                        </p>
                        <h3 className="font-display text-[26px] sm:text-[30px] font-normal text-[#28231F] leading-[1.06]">
                          {hub.city}
                          {hub.alternateName ? (
                            <span className="text-[18px] italic text-[#645A52]">
                              {' '}({hub.alternateName})
                            </span>
                          ) : null}
                        </h3>
                        <p className="mt-1 font-sans text-[11.5px] font-medium text-[#645A52]">
                          {hub.state}
                        </p>
                      </div>
                    </div>

                    <p className="sm:col-span-7 type-body-sm text-[#645A52] leading-relaxed">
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
            </div>
          </div>

          {/* Quiet Verified Corporate Grounding Line */}
          <div className="pt-8 border-t border-[#28231F]/14 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-[#645A52]">
            <p>{COMPANY_INFO.legalName}</p>
            <p className="font-mono text-[11px] tracking-[0.06em] tabular-nums">
              {COMPANY_INFO.addressLines.join(', ')} · FSSAI Lic. {COMPANY_INFO.fssaiNumber}
            </p>
          </div>
        </div>
      </section>

      {/* MUTED BURGUNDY NETWORK PARTNERSHIP BRIDGE (DISTRIBUTORS + GLOBAL PRINCIPALS) */}
      <section
        aria-label="Distribution and International Brand Partnerships"
        className="bg-[#651F2D] text-[#FAF7F1] border-t border-[#4E1622] py-16 sm:py-22"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-3.5">
            <div className="flex items-center gap-3 text-[#E4D5BA]">
              <Compass className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em]">
                Pan-India Reach · 150+ Distributors · 25+ States
              </p>
            </div>
            <h2 className="font-display font-normal text-[clamp(2rem,3.6vw,3.15rem)] leading-[1.02] text-[#FAF7F1]">
              Join Our Indian Distribution Network — Or{' '}
              <span className="italic text-[#E4D5BA]">Bring Your Brand to India.</span>
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/contact/?buyerType=distributor')}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FAF7F1] hover:bg-[#EFE7DA] text-[#1D1916] font-sans text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Become a Distributor</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/contact/?buyerType=brand-partner')}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 border border-[#FAF7F1]/45 hover:border-[#E4D5BA] text-[#FAF7F1] font-sans text-[11px] font-medium uppercase tracking-[0.16em] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Global Brand Inquiry</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
