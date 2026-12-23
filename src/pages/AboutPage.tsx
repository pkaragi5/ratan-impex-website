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
      {/* Editorial Page Header */}
      <section className="ri-page-header py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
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
            <span className="text-[#8B4937] font-medium">About Us</span>
          </nav>

          <p className="type-kicker text-[#8B4937]">
            About Ratan Impex · Founded in {COMPANY_INFO.foundedYear}
          </p>
          <h1 className="type-hero-page-title text-[#54251F] max-w-3xl">
            Bringing Global Brands Closer to India.
          </h1>
          <p className="type-lead text-[#25201C]/85 max-w-2xl">
            Founded in {COMPANY_INFO.foundedYear}, Ratan Impex Private Limited (RI) has built its business around
            bringing recognised international FMCG brands to the Indian market.
          </p>
        </div>
      </section>

      {/* Corporate Overview Split */}
      <section className="py-20 sm:py-28 bg-[#F5EBDD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <p className="type-kicker text-[#8B4937]">Our Story</p>
              <h2 className="type-subsection-title text-[#54251F]">
                Built on lasting partnerships since {COMPANY_INFO.foundedYear}.
              </h2>
            </div>
            <p className="type-body text-[#25201C]/88 max-w-[65ch]">
              Headquartered in Hyderabad, we specialise in the marketing, brand development and
              distribution of global confectionery, biscuits and beverages. Over the years, we have
              continued to strengthen our distribution capabilities and build lasting relationships
              with the brands and businesses we work with.
            </p>
            <p className="type-body text-[#25201C]/88 max-w-[65ch]">
              Behind our operations is an experienced team working across sales, marketing, supply
              chain and logistics, ensuring that our products reach businesses across India.
            </p>
            <p className="type-body text-[#25201C]/88 max-w-[65ch]">
              We believe that good products deserve the right market, the right distribution and
              the right partnerships. That&apos;s what drives us forward.
            </p>
            <p className="pt-3 border-t border-[#C5A36A]/55 font-display text-xl sm:text-2xl font-medium tracking-[-0.01em] leading-[1.35] text-[#54251F]">
              Ratan Impex — Good Products. Good Partnerships. That&apos;s How We Grow.
            </p>

            {/* Verified Office & Contact Details */}
            <div className="ri-panel p-6 sm:p-7 space-y-5">
              <div className="space-y-1 pb-3 border-b border-[#C5A36A]/35">
                <p className="type-kicker-sm text-[#8B4937]">National Headquarters</p>
                <h3 className="type-card-title text-[#54251F]">
                  Hyderabad Office &amp; Trade Desk
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 type-body-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#8B4937] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div className="text-[#25201C]/85">
                    <p>{COMPANY_INFO.addressLines[0]}</p>
                    <p>{COMPANY_INFO.addressLines[1]}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#8B4937] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div className="text-[#25201C]/85">
                    <p className="font-medium text-[#54251F]">Business Hours</p>
                    <p>{COMPANY_INFO.businessHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#8B4937] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="font-medium text-[#54251F]">Phone</p>
                    <a
                      href={COMPANY_INFO.phoneHref}
                      onClick={() => trackPhoneClick('about_page')}
                      className="text-[#25201C]/85 hover:text-[#8B4937] tabular-nums transition-colors"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#8B4937] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="font-medium text-[#54251F]">Email</p>
                    <a
                      href={COMPANY_INFO.emailHref}
                      onClick={() => trackEmailClick('about_page')}
                      className="text-[#25201C]/85 hover:text-[#8B4937] break-all transition-colors"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/enquire')}
                className="ri-btn-primary"
              >
                <span>Have a question? Let&apos;s talk.</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-8">
            <div className="overflow-hidden rounded-[2px] border border-[#C5A36A]/50 bg-[#E8D4B8]">
              <img
                src="/assets/aistudio/image_83756e52.webp"
                alt="Ratan Impex international product portfolio showcase"
                width={1500}
                height={501}
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-contain block"
              />
            </div>

            {/* Regulatory & Placeholder Governance Ledger */}
            <div className="ri-panel p-6 sm:p-7 space-y-4">
              <div className="pb-3 border-b border-[#C5A36A]/35">
                <p className="type-kicker-sm text-[#8B4937]">Statutory Record</p>
                <h3 className="type-card-title text-[#54251F] mt-1">
                  Regulatory &amp; Portfolio Disclosures
                </h3>
                <p className="type-meta text-[#5C5149] mt-1">
                  Confirmed statutory registration and pan-India distribution scale.
                </p>
              </div>
              <div className="divide-y divide-[#C5A36A]/30 type-body-sm">
                {MANDATORY_PLACEHOLDERS.map((item) => (
                  <div
                    key={item.label}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="font-medium text-[#25201C]">{item.label}</span>
                      <span className="block type-meta text-[#5C5149]">{item.scope}</span>
                    </div>
                    <span className="type-mono-index text-[#8B4937]">
                      {item.value}
                    </span>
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
