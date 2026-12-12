import { useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { DistributionGlobe } from '../components/DistributionGlobe';
import { HYDERABAD_DESTINATION } from '../data/distributionOrigins';
import { IndiaDistributionMap } from '../components/IndiaDistributionMap';

interface DistributionPageProps {
  onNavigate: (path: string) => void;
}

export function DistributionPage({ onNavigate }: DistributionPageProps) {
  const [selectedOriginId, setSelectedOriginId] = useState<string | null>(null);

  return (
    <div className="ri-page">
      {/* SECTION 01 — EDITORIAL GLOBE HERO */}
      <section
        aria-label="Global Brand Origins 3D Globe"
        className="ri-page-header"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-8 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#5C5149]"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#8B4937] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#8B4937] font-medium">Our Network</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="space-y-3 max-w-3xl">
              <p className="type-kicker text-[#8B4937]">
                Brand Origins · {HYDERABAD_DESTINATION.fullLabel}
              </p>
              <h1 className="type-hero-page-title text-[#54251F]">
                Connecting Global Confectionery, Biscuits &amp; Beverages to India.
              </h1>
            </div>

            <div className="flex items-center gap-2.5 type-meta text-[#25201C]/85 pb-1">
              <MapPin className="w-4 h-4 text-[#8B4937] shrink-0" strokeWidth={1.5} />
              <span>Central Hub: {HYDERABAD_DESTINATION.fullLabel}</span>
            </div>
          </div>
        </div>

        {/* Full-Width Interactive 3D Globe */}
        <div className="border-t border-b border-[#C5A36A]/50">
          <DistributionGlobe
            selectedOriginId={selectedOriginId}
            onSelectOrigin={setSelectedOriginId}
            onSelectBrand={(slug) => onNavigate(`/our-products/${slug}/`)}
          />
        </div>

        {/* Quiet Geographic Visual Accuracy Disclosure */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 type-meta text-[#5C5149]">
          <p>
            Visual representation of our nine represented brands&apos; countries of origin and
            their association with Ratan Impex Pvt. Ltd. in Hyderabad, Telangana, India.
          </p>
          <span className="tabular-nums text-[#8B4937] font-medium shrink-0">
            6 Origin Markets · 9 Brands · 1 Destination
          </span>
        </div>
      </section>

      {/* SECTION 02 — NATIONWIDE INDIA DISTRIBUTION NETWORK */}
      <section
        id="nationwide-distribution"
        aria-label="Reaching Businesses Across India"
        className="py-20 sm:py-28 bg-[#F5EBDD] text-[#25201C]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <p className="type-kicker text-[#8B4937]">
              Reaching Businesses Across India
            </p>
            <h2 className="type-section-title text-[#54251F]">
              One Origin. Nationwide Reach.
            </h2>
            <p className="type-lead text-[#25201C]/85">
              From our headquarters in Hyderabad, Ratan Impex connects international FMCG brands
              with businesses across India through its distribution network.
            </p>
          </div>

          <IndiaDistributionMap />
        </div>
      </section>

      {/* SECTION 03 — TRADE ENQUIRY & PORTFOLIO BRIDGE */}
      <section className="py-18 sm:py-24 bg-[#FFFFFF] border-t border-[#C5A36A]/45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2.5 max-w-2xl">
            <p className="type-kicker text-[#8B4937]">
              Hyderabad Headquarters · Established 2005
            </p>
            <h2 className="type-subsection-title text-[#54251F]">
              Partner With Ratan Impex Across India
            </h2>
            <p className="type-body-sm text-[#25201C]/85">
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
              className="ri-btn-secondary"
            >
              <span>Browse Our Products</span>
            </a>
            <a
              href="/contact/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact/');
              }}
              className="ri-btn-primary"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
