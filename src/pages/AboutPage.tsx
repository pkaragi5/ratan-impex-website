import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import {
  COMPANY_INFO,
  EDITORIAL_IMAGES,
  MANDATORY_PLACEHOLDERS,
} from '../data/brands';
import { trackEmailClick, trackPhoneClick } from '../utils/analytics';
import { IndiaDistributionMap } from '../components/IndiaDistributionMap';
import { FaqSection } from '../components/FaqSection';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="bg-white text-[#260B13]">
      {/* Header */}
      <section className="bg-[#260B13] text-[#F5EBDD] py-14 sm:py-20 border-b border-[#C6A46A]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#D8CBC4]/75"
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
            <span className="text-[#C6A46A]">About Us</span>
          </nav>

          <p className="type-kicker text-[#C6A46A]">
            About Ratan Impex · Founded in {COMPANY_INFO.foundedYear}
          </p>
          <h1 className="type-hero-page-title max-w-3xl">
            Bringing Global Brands Closer to India.
          </h1>
          <p className="type-lead text-[#D8CBC4] max-w-2xl">
            Founded in 2005, Ratan Impex Private Limited (RI) has built its business around
            bringing recognised international FMCG brands to the Indian market.
          </p>
        </div>
      </section>

      {/* Corporate Overview Split */}
      <section className="py-16 sm:py-24 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-6 space-y-6">
            <h2 className="type-subsection-title text-[#260B13]">
              Built on lasting partnerships since {COMPANY_INFO.foundedYear}.
            </h2>
            <p className="type-body text-[#260B13]/78 max-w-[65ch]">
              Headquartered in Hyderabad, we specialise in the marketing, brand development and
              distribution of global confectionery, biscuits and beverages. Over the years, we have
              continued to strengthen our distribution capabilities and build lasting relationships
              with the brands and businesses we work with.
            </p>
            <p className="type-body text-[#260B13]/78 max-w-[65ch]">
              Behind our operations is an experienced team working across sales, marketing, supply
              chain and logistics, ensuring that our products reach businesses across India.
            </p>
            <p className="type-body text-[#260B13]/78 max-w-[65ch]">
              We believe that good products deserve the right market, the right distribution and
              the right partnerships. That&apos;s what drives us forward.
            </p>
            <p className="font-display text-xl sm:text-2xl font-medium tracking-[-0.01em] leading-[1.3] text-[#42121F]">
              Ratan Impex — Good Products. Good Partnerships. That&apos;s How We Grow.
            </p>

            {/* Verified Office & Contact Details */}
            <div className="bg-white border border-[#E7DDD1] rounded-lg p-6 space-y-4">
              <h3 className="type-card-title text-[#260B13]">
                Hyderabad Office &amp; Trade Desk
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 type-body-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#42121F] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div className="text-[#260B13]/78">
                    <p>{COMPANY_INFO.addressLines[0]}</p>
                    <p>{COMPANY_INFO.addressLines[1]}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#42121F] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div className="text-[#260B13]/78">
                    <p className="font-medium text-[#260B13]">Business Hours</p>
                    <p>{COMPANY_INFO.businessHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#42121F] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="font-medium text-[#260B13]">Phone</p>
                    <a
                      href={COMPANY_INFO.phoneHref}
                      onClick={() => trackPhoneClick('about_page')}
                      className="text-[#260B13]/78 hover:text-[#42121F] tabular-nums transition-colors"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#42121F] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="font-medium text-[#260B13]">Email</p>
                    <a
                      href={COMPANY_INFO.emailHref}
                      onClick={() => trackEmailClick('about_page')}
                      className="text-[#260B13]/78 hover:text-[#42121F] break-all transition-colors"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/enquire')}
              className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#42121F] hover:bg-[#260B13] text-[#F5EBDD] type-btn transition-colors cursor-pointer"
            >
              <span>Have a question? Let&apos;s talk.</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="overflow-hidden rounded-lg border border-[#E7DDD1] bg-white">
              <img
                src={EDITORIAL_IMAGES.coldChainFleet}
                alt="Ratan Impex delivery dispatch vehicles"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full aspect-video object-cover"
              />
            </div>

            {/* Mandatory Placeholders Governance Ledger */}
            <div className="bg-white border border-[#E7DDD1] rounded-lg p-6 space-y-4">
              <div>
                <h3 className="type-card-title text-[#260B13]">
                  Details Pending Confirmation
                </h3>
                <p className="type-meta text-[#260B13]/70 mt-1">
                  Company and product records awaiting official confirmation are marked clearly as
                  [ADD].
                </p>
              </div>
              <div className="divide-y divide-[#EFE7DC] type-body-sm">
                {MANDATORY_PLACEHOLDERS.map((item) => (
                  <div
                    key={item.label}
                    className="py-2.5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="font-medium text-[#260B13]">{item.label}</span>
                      <span className="block type-meta text-[#260B13]/60">{item.scope}</span>
                    </div>
                    <span className="type-mono-index text-[#42121F]">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Nationwide India Distribution Network */}
      <section
        id="nationwide-distribution"
        aria-label="Reaching Businesses Across India"
        className="py-18 sm:py-24 bg-[#1B060D] text-[#F5EBDD] border-t border-b border-[#C6A46A]/20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <div className="max-w-2xl space-y-4">
            <p className="type-kicker text-[#C6A46A]">
              REACHING BUSINESSES ACROSS INDIA
            </p>
            <h2 className="type-section-title text-[#F5EBDD]">
              One Origin. Nationwide Reach.
            </h2>
            <p className="type-lead text-[#D8CBC4]">
              From our headquarters in Hyderabad, Ratan Impex connects international FMCG brands
              with businesses across India through its distribution network.
            </p>
          </div>

          <IndiaDistributionMap onNavigate={onNavigate} />
        </div>
      </section>

      <FaqSection
        id="faq"
        surface="white"
        onEnquire={() => onNavigate('/enquire')}
        enquireLabel="Send an Enquiry"
      />
    </div>
  );
}
