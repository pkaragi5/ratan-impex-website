import { ArrowRight, MapPin } from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { GlobalToIndiaJourney } from '../components/network/GlobalToIndiaJourney';
import { VERIFIED_INDIA_HUBS } from '../components/network/indiaGeoData';

interface DistributionPageProps {
  onNavigate: (path: string) => void;
}

export function DistributionPage({ onNavigate }: DistributionPageProps) {
  return (
    <div className="ri-page bg-[#F4EBDD] text-[#231510] overflow-x-clip">
      {/* CONTINUOUS SCROLL-DRIVEN 3D JOURNEY: THE WORLD -> OCEAN TRANSIT -> INDIA 3D RELIEF -> DOMESTIC ROUTES */}
      <GlobalToIndiaJourney onNavigate={onNavigate} />

      {/* ARCHITECTURAL MERIDIAN TRANSITION INTO VERIFIED NATIONAL NETWORK LEDGER */}
      <div
        data-morph-id="network-meridian"
        aria-hidden="true"
        className="relative h-14 sm:h-16 w-full bg-[#F4EBDD]"
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="w-px flex-1 bg-gradient-to-b from-[#C49A52]/20 via-[#C49A52]/70 to-[#C49A52]/35" />
          <span className="w-2.5 h-2.5 rotate-45 border border-[#C49A52] bg-[#4B101D] shrink-0" />
          <span className="w-px flex-1 bg-gradient-to-b from-[#C49A52]/35 to-transparent" />
        </div>
      </div>

      {/* PRESERVED VERIFIED INDIAN HUBS & CORPORATE DISTRIBUTION LEDGER */}
      <section
        id="nationwide-distribution"
        aria-label="Pan-India Distribution Network"
        className="bg-[#F4EBDD] text-[#231510] pt-6 sm:pt-10 pb-20 sm:pb-24"
      >
        <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <header className="max-w-2xl mx-auto text-center space-y-3.5">
            <p className="type-kicker text-[#4B101D]">
              HYDERABAD CENTRAL HUB · PAN-INDIA DISTRIBUTION
            </p>
            <h2 className="type-section-title text-[#4B101D]">
              One Origin. Nationwide Reach.
            </h2>
            <p className="type-lead text-[#3B251E]/85">
              From our headquarters in Hyderabad, Ratan Impex connects international FMCG brands
              with businesses across India through its distribution network.
            </p>
          </header>

          {/* Verified Offices & Warehousing Directory (Hyderabad HQ clearly supreme; regional locations cleanly distinguished) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {VERIFIED_INDIA_HUBS.map((hub) => (
              <div
                key={hub.id}
                className={`rounded-[6px] p-5 border transition-colors ${
                  hub.isHq
                    ? 'bg-[#4B101D] border-[#C49A52]/70 text-[#FFF9F0]'
                    : 'bg-[#F8F1E5] border-[#C49A52]/38 text-[#231510]'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <MapPin
                    className={`w-4 h-4 shrink-0 ${
                      hub.isHq ? 'text-[#DFC28D]' : 'text-[#4B101D]'
                    }`}
                    strokeWidth={1.7}
                  />
                  <span
                    className={`font-sans text-[10px] font-semibold uppercase tracking-[0.14em] ${
                      hub.isHq ? 'text-[#DFC28D]' : 'text-[#7B1E2E]'
                    }`}
                  >
                    {hub.isHq ? 'National HQ' : 'Regional Office'}
                  </span>
                </div>

                <h3
                  className={`font-display text-2xl font-semibold leading-tight ${
                    hub.isHq ? 'text-[#FFF9F0]' : 'text-[#231510]'
                  }`}
                >
                  {hub.city}
                  {hub.alternateName ? ` (${hub.alternateName})` : ''}
                </h3>
                <p
                  className={`font-sans text-[11.5px] font-medium mb-2 ${
                    hub.isHq ? 'text-[#F4EBDD]/78' : 'text-[#5F5047]'
                  }`}
                >
                  {hub.state}
                </p>
                <p
                  className={`font-sans text-[12px] leading-relaxed ${
                    hub.isHq ? 'text-[#F4EBDD]/88' : 'text-[#5F5047]'
                  }`}
                >
                  {hub.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Direct Catalogue & Trade Navigation Links */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href="/our-products/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/our-products/');
              }}
              className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-[4px] bg-[#4B101D] text-[#FFF9F0] font-sans text-[13px] font-medium tracking-[0.04em] hover:bg-[#611527] transition-colors"
            >
              <span>Explore Imported Brands</span>
              <ArrowRight className="w-4 h-4 text-[#DFC28D]" strokeWidth={1.7} />
            </a>
            <a
              href="/contact/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact/');
              }}
              className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-[4px] border border-[#C49A52]/65 bg-[#FFFDF9] text-[#4B101D] font-sans text-[13px] font-medium tracking-[0.04em] hover:border-[#4B101D] transition-colors"
            >
              <span>Trade &amp; Distribution Enquiries</span>
            </a>
          </div>

          {/* Quiet Verified Corporate Grounding Line */}
          <div className="max-w-2xl mx-auto pt-6 border-t border-[#C49A52]/30 text-center">
            <p className="font-sans text-[12.5px] tracking-[0.02em] text-[#5F5047]">
              {COMPANY_INFO.legalName} · Headquarters: {COMPANY_INFO.addressLines.join(', ')} ·
              FSSAI Lic. {COMPANY_INFO.fssaiNumber}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
