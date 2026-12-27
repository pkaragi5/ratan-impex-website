import { Suspense, lazy } from 'react';
import { HYDERABAD_DESTINATION } from '../data/distributionOrigins';
import { COMPANY_INFO } from '../data/company';

const LazyDistributionGlobe = lazy(() =>
  import('../components/DistributionGlobe').then((m) => ({
    default: m.DistributionGlobe,
  })),
);

const LazyIndiaDistributionMap = lazy(() =>
  import('../components/IndiaDistributionMap').then((m) => ({
    default: m.IndiaDistributionMap,
  })),
);

interface DistributionPageProps {
  onNavigate: (path: string) => void;
}

export function DistributionPage({ onNavigate }: DistributionPageProps) {
  return (
    <div className="ri-page bg-[#F4EBDD] text-[#231510] overflow-x-clip">
      {/* SECTION 1 — GLOBAL SOURCING (DEEP BURGUNDY #4B101D STAGE) */}
      <section
        aria-label="Global Sourcing Network"
        className="relative -mt-16 sm:-mt-[74px] lg:-mt-[82px] pt-24 sm:pt-28 lg:pt-32 pb-16 sm:pb-24 text-[#F4EBDD]"
        style={{
          background:
            'radial-gradient(ellipse 75% 58% at 50% 42%, #5E1626 0%, #4B101D 48%, #340A13 100%)',
        }}
      >
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          {/* Minimal Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center gap-2 type-meta text-[#F4EBDD]/68 mb-7 sm:mb-9"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#DFC28D] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#DFC28D] font-medium">Our Network</span>
          </nav>

          {/* Editorial Header */}
          <header className="max-w-3xl mx-auto text-center space-y-4">
            <p className="type-kicker text-[#C49A52]">
              INTERNATIONAL SOURCING &amp; DISTRIBUTION
            </p>
            <h1 className="type-hero-page-title text-[#FFF9F0]">
              Global Sourcing. One Indian Distribution Hub.
            </h1>
            <p className="type-lead text-[#F4EBDD]/84 max-w-2xl mx-auto">
              Six international sourcing origins across Europe, the Middle East, and Southeast Asia
              converging into our headquarters in {HYDERABAD_DESTINATION.fullLabel}.
            </p>
          </header>

          {/* Large Centred Interactive 3D Earth Globe */}
          <div className="mt-6 sm:mt-8 lg:mt-10 w-full">
            <Suspense
              fallback={
                <div className="w-full max-w-[350px] sm:max-w-[460px] lg:max-w-[540px] aspect-square mx-auto flex items-center justify-center">
                  <div className="w-3/4 h-3/4 rounded-full border border-[#C49A52]/28 bg-[#340A13]/65" />
                </div>
              }
            >
              <LazyDistributionGlobe onNavigate={onNavigate} />
            </Suspense>
          </div>
        </div>
      </section>

      {/* SECTION 2 — VISUAL TRANSITION FROM DEEP BURGUNDY INTO WARM IVORY */}
      <div
        aria-hidden="true"
        className="relative h-20 sm:h-24 w-full"
        style={{
          background:
            'linear-gradient(180deg, #340A13 0%, #4B101D 24%, #8E5B5A 56%, #DECDB8 82%, #F4EBDD 100%)',
        }}
      >
        {/* Continuous vertical antique-gold meridian linking Global Globe -> Hyderabad -> India Map */}
        <div className="absolute inset-x-0 top-0 bottom-0 flex flex-col items-center justify-center">
          <span className="w-px flex-1 bg-gradient-to-b from-[#C49A52]/75 via-[#C49A52] to-[#C49A52]/55" />
          <span className="w-2.5 h-2.5 rotate-45 border border-[#C49A52] bg-[#4B101D] shrink-0" />
          <span className="w-px flex-1 bg-gradient-to-b from-[#C49A52]/55 to-[#C49A52]/25" />
        </div>
      </div>

      {/* SECTION 3 — INDIAN DISTRIBUTION MAP (WARM IVORY #F4EBDD STAGE) */}
      <section
        id="nationwide-distribution"
        aria-label="Pan-India Distribution Network"
        className="bg-[#F4EBDD] text-[#231510] pt-8 sm:pt-12 pb-20 sm:pb-28"
      >
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
          {/* Transition Editorial Heading */}
          <header className="max-w-2xl mx-auto text-center space-y-4">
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

          {/* Large Centred India Distribution SVG Map (60–70% desktop content width) */}
          <Suspense
            fallback={
              <div className="w-full max-w-[420px] sm:max-w-[580px] lg:max-w-[780px] aspect-[612/696] mx-auto rounded-[6px] bg-[#F7EFE2] border border-[#C49A52]/30" />
            }
          >
            <LazyIndiaDistributionMap />
          </Suspense>

          {/* Quiet Verified Corporate Grounding Line */}
          <div className="max-w-2xl mx-auto pt-4 border-t border-[#C49A52]/30 text-center">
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
