import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import {
  COMPANY_INFO,
  MANDATORY_PLACEHOLDERS,
} from '../data/brands';
import { HERO_SHOWCASE_FRAMES } from '../data/heroShowcaseFrames';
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
            className="flex items-center gap-2 type-meta text-[#6B5B53]"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#42121F] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#8C6B35] font-medium">About Us</span>
          </nav>

          <p className="type-kicker text-[#8C6B35]">
            About Ratan Impex · Founded in {COMPANY_INFO.foundedYear}
          </p>
          <h1 className="type-hero-page-title text-[#260B13] max-w-3xl">
            Bringing Global Brands Closer to India.
          </h1>
          <p className="type-lead text-[#4A3F3A] max-w-2xl">
            Founded in 2005, Ratan Impex Private Limited (RI) has built its business around
            bringing recognised international FMCG brands to the Indian market.
          </p>
        </div>
      </section>

      {/* Corporate Overview Split */}
      <section className="py-20 sm:py-28 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <p className="type-kicker text-[#8C6B35]">Our Story</p>
              <h2 className="type-subsection-title text-[#260B13]">
                Built on lasting partnerships since {COMPANY_INFO.foundedYear}.
              </h2>
            </div>
            <p className="type-body text-[#4A3F3A] max-w-[65ch]">
              Headquartered in Hyderabad, we specialise in the marketing, brand development and
              distribution of global confectionery, biscuits and beverages. Over the years, we have
              continued to strengthen our distribution capabilities and build lasting relationships
              with the brands and businesses we work with.
            </p>
            <p className="type-body text-[#4A3F3A] max-w-[65ch]">
              Behind our operations is an experienced team working across sales, marketing, supply
              chain and logistics, ensuring that our products reach businesses across India.
            </p>
            <p className="type-body text-[#4A3F3A] max-w-[65ch]">
              We believe that good products deserve the right market, the right distribution and
              the right partnerships. That&apos;s what drives us forward.
            </p>
            <p className="pt-2 border-t border-[#E5D8C7] font-display text-xl sm:text-2xl font-medium tracking-[-0.01em] leading-[1.35] text-[#42121F]">
              Ratan Impex — Good Products. Good Partnerships. That&apos;s How We Grow.
            </p>

            {/* Verified Office & Contact Details */}
            <div className="ri-panel p-6 sm:p-7 space-y-5">
              <div className="space-y-1 pb-3 border-b border-[#EFE6D8]">
                <p className="type-kicker-sm text-[#8C6B35]">National Headquarters</p>
                <h3 className="type-card-title text-[#260B13]">
                  Hyderabad Office &amp; Trade Desk
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 type-body-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#8C6B35] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div className="text-[#4A3F3A]">
                    <p>{COMPANY_INFO.addressLines[0]}</p>
                    <p>{COMPANY_INFO.addressLines[1]}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#8C6B35] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div className="text-[#4A3F3A]">
                    <p className="font-medium text-[#260B13]">Business Hours</p>
                    <p>{COMPANY_INFO.businessHours}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#8C6B35] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="font-medium text-[#260B13]">Phone</p>
                    <a
                      href={COMPANY_INFO.phoneHref}
                      onClick={() => trackPhoneClick('about_page')}
                      className="text-[#4A3F3A] hover:text-[#42121F] tabular-nums transition-colors"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#8C6B35] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="font-medium text-[#260B13]">Email</p>
                    <a
                      href={COMPANY_INFO.emailHref}
                      onClick={() => trackEmailClick('about_page')}
                      className="text-[#4A3F3A] hover:text-[#42121F] break-all transition-colors"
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
            <div className="overflow-hidden rounded-[2px] border border-[#E5D8C7] bg-[#F4ECE0]">
              <video
                src="/assets/aistudio/products_1592f1a6.mp4"
                poster={HERO_SHOWCASE_FRAMES[0]}
                aria-label="Ratan Impex international product portfolio showcase"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                disablePictureInPicture
                className="w-full aspect-video object-cover block"
              />
            </div>

            {/* Regulatory & Placeholder Governance Ledger */}
            <div className="ri-panel p-6 sm:p-7 space-y-4">
              <div className="pb-3 border-b border-[#EFE6D8]">
                <p className="type-kicker-sm text-[#8C6B35]">Statutory Record</p>
                <h3 className="type-card-title text-[#260B13] mt-1">
                  Regulatory &amp; Portfolio Disclosures
                </h3>
                <p className="type-meta text-[#6B5B53] mt-1">
                  Confirmed statutory registration and pan-India distribution scale.
                </p>
              </div>
              <div className="divide-y divide-[#EFE6D8] type-body-sm">
                {MANDATORY_PLACEHOLDERS.map((item) => (
                  <div
                    key={item.label}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="font-medium text-[#260B13]">{item.label}</span>
                      <span className="block type-meta text-[#6B5B53]">{item.scope}</span>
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
    </div>
  );
}
