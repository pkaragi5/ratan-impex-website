import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import {
  COMPANY_INFO,
  MANDATORY_PLACEHOLDERS,
} from '../data/company';
import { trackEmailClick, trackPhoneClick } from '../utils/analytics';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div className="ri-page">
      {/* Architectural Deep Burgundy Header */}
      <section className="ri-page-header-dark -mt-16 sm:-mt-[74px] lg:-mt-[82px] pt-24 sm:pt-30 lg:pt-32 pb-14 sm:pb-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#F6EFE4]/70"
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
            <span className="text-[#DFC28D] font-medium">About Us</span>
          </nav>

          <p className="type-kicker text-[#DFC28D]">
            About Ratan Impex · Founded in {COMPANY_INFO.foundedYear}
          </p>
          <h1 className="type-hero-page-title text-[#FFF9F0] max-w-3xl">
            Bringing Global Brands Closer to India.
          </h1>
          <p className="type-lead text-[#F6EFE4]/82 max-w-2xl">
            Founded in {COMPANY_INFO.foundedYear}, {COMPANY_INFO.legalName} has built its business
            around bringing recognised international FMCG brands to the Indian market from our
            headquarters in {COMPANY_INFO.city}.
          </p>
        </div>
      </section>

      {/* Editorial Company Profile Split */}
      <section className="py-18 sm:py-26 bg-[#F6EFE4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <p className="type-kicker text-[#7B1E2E]">Our Story</p>
              <h2 className="type-section-title text-[#231510]">
                Built on lasting partnerships since {COMPANY_INFO.foundedYear}.
              </h2>
            </div>

            <div className="space-y-4 type-body text-[#2B1B15]/86 max-w-[62ch]">
              <p>
                Headquartered in Hyderabad, we specialise in the marketing, brand development, and
                distribution of global confectionery, biscuits, and beverages. Over the years, we
                have continued to strengthen our distribution capabilities and build lasting
                relationships with the brands and businesses we work with.
              </p>
              <p>
                Behind our operations is an experienced team working across sales, marketing, supply
                chain, and logistics, ensuring that our products reach retail chains, wholesalers,
                and regional trade partners across India.
              </p>
              <p>
                We believe that good products deserve the right market, the right distribution, and
                the right partnerships. That&apos;s what drives us forward.
              </p>
            </div>

            <blockquote className="pt-5 border-t border-[#C49A52]/50 font-display text-2xl sm:text-[26px] font-medium tracking-[-0.01em] leading-[1.32] text-[#5A1522]">
              Ratan Impex — Good Products. Good Partnerships. That&apos;s How We Grow.
            </blockquote>

            {/* Verified Office & Trade Desk Card */}
            <div className="ri-panel p-6 sm:p-7 space-y-5">
              <div className="space-y-1 pb-3.5 border-b border-[#C49A52]/28">
                <p className="type-kicker-sm text-[#7B1E2E]">National Headquarters</p>
                <h3 className="type-card-title text-[#231510]">
                  Hyderabad Office &amp; Trade Desk
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 type-body-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#5A1522] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div className="text-[#2B1B15]/85">
                    <p>{COMPANY_INFO.addressLines[0]}</p>
                    <p>{COMPANY_INFO.addressLines[1]}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#5A1522] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div className="text-[#2B1B15]/85">
                    <p className="font-medium text-[#231510]">Business Hours</p>
                    <p>{COMPANY_INFO.businessHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#5A1522] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="font-medium text-[#231510]">Telephone</p>
                    <a
                      href={COMPANY_INFO.phoneHref}
                      onClick={() => trackPhoneClick('about_page')}
                      className="text-[#2B1B15]/85 hover:text-[#5A1522] tabular-nums transition-colors"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#5A1522] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="font-medium text-[#231510]">Email</p>
                    <a
                      href={COMPANY_INFO.emailHref}
                      onClick={() => trackEmailClick('about_page')}
                      className="text-[#2B1B15]/85 hover:text-[#5A1522] break-all transition-colors"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('/contact/')}
                className="ri-btn-primary"
              >
                <span>Connect With Our Trade Desk</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/our-products/')}
                className="ri-btn-secondary"
              >
                <span>Explore Our Products</span>
              </button>
            </div>
          </div>

          {/* Right Column: Portfolio Showcase & Statutory Record */}
          <div className="lg:col-span-6 space-y-8">
            <div className="overflow-hidden rounded-[6px] border border-[#C49A52]/40 bg-[#FFFDF9] p-3">
              <img
                src="/assets/aistudio/image_83756e52.webp"
                alt="Ratan Impex international product portfolio showcase"
                width={1500}
                height={501}
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-contain block rounded-[4px]"
              />
            </div>

            <div className="ri-panel p-6 sm:p-7 space-y-4">
              <div className="pb-3.5 border-b border-[#C49A52]/28">
                <p className="type-kicker-sm text-[#7B1E2E]">Statutory Record</p>
                <h3 className="type-card-title text-[#231510] mt-1">
                  Regulatory &amp; Distribution Disclosures
                </h3>
                <p className="type-meta text-[#5F5047] mt-1">
                  Confirmed statutory registration and pan-India distribution scale.
                </p>
              </div>
              <div className="divide-y divide-[#C49A52]/24 type-body-sm">
                {MANDATORY_PLACEHOLDERS.map((item) => (
                  <div
                    key={item.label}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="font-medium text-[#231510]">{item.label}</span>
                      <span className="block type-meta text-[#5F5047]">{item.scope}</span>
                    </div>
                    <span className="type-mono-index text-[#5A1522]">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
