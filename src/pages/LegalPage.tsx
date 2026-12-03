import { ArrowLeft } from 'lucide-react';
import { COMPANY_INFO, MANDATORY_PLACEHOLDERS } from '../data/brands';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
  onNavigate: (path: string) => void;
}

export function LegalPage({ mode, onNavigate }: LegalPageProps) {
  const isPrivacy = mode === 'privacy';

  return (
    <div className="bg-white text-[#260B13]">
      {/* Header Band */}
      <section className="bg-[#260B13] text-[#F5EBDD] py-14 sm:py-18 border-b border-[#C6A46A]/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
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
            <span className="text-[#C6A46A]">
              {isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
            </span>
          </nav>

          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.015em] leading-[1.08]">
            {isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#D8CBC4] max-w-2xl leading-[1.7]">
            {COMPANY_INFO.legalName} · {COMPANY_INFO.city}, {COMPANY_INFO.state},{' '}
            {COMPANY_INFO.country}
          </p>
        </div>
      </section>

      {/* Main Legal Body */}
      <section className="py-14 sm:py-20 bg-[#FAF7F2]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="bg-white border border-[#E7DDD1] rounded-lg p-7 sm:p-10 space-y-8 font-sans text-sm sm:text-[15px] text-[#260B13]/80 leading-[1.78]">
            {isPrivacy ? (
              <>
                <div className="space-y-2.5">
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#260B13]">
                    1. Information We Collect Through Enquiries
                  </h2>
                  <p>
                    When you submit a business enquiry on this website, we collect only the details
                    you voluntarily share—such as your name, city, company name, business type,
                    telephone or WhatsApp number, business email address, selected brands, estimated
                    order volume and requirement notes.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#260B13]">
                    2. How We Use Your Contact Details
                  </h2>
                  <p>
                    {COMPANY_INFO.legalName} uses enquiry submissions solely to respond to trade,
                    wholesale, distribution, retail or HORECA sourcing requests during our business
                    hours ({COMPANY_INFO.businessHours}). We do not sell, rent or trade partner
                    contact details to third-party marketing lists.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#260B13]">
                    3. Data Retention &amp; Contact
                  </h2>
                  <p>
                    To request updates or deletion of enquiry records shared with our Hyderabad
                    office, please email{' '}
                    <a
                      href={COMPANY_INFO.emailHref}
                      className="font-medium text-[#42121F] underline underline-offset-4"
                    >
                      {COMPANY_INFO.email}
                    </a>{' '}
                    or call {COMPANY_INFO.phoneDisplay}.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2.5">
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#260B13]">
                    1. Website Scope &amp; Trade Information
                  </h2>
                  <p>
                    This website provides product, brand portfolio and distribution information for
                    commercial and trade buyers communicating with {COMPANY_INFO.legalName},{' '}
                    {COMPANY_INFO.addressLines.join(', ')}. It does not operate as an online retail
                    checkout or direct payment gateway.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#260B13]">
                    2. Product Availability &amp; Specifications
                  </h2>
                  <p>
                    Submitting an enquiry does not constitute a confirmed commercial order. Wholesale
                    pricing, minimum order quantities, pack sizes, shelf-life schedules and dispatch
                    timelines are confirmed directly by our Hyderabad office in writing. Items marked{' '}
                    <span className="font-mono text-[#42121F]">[ADD]</span> await official
                    specification confirmation.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#260B13]">
                    3. Brand Ownership &amp; Statutory Disclosures
                  </h2>
                  <p>
                    All third-party brand names and product packaging displayed across this site remain
                    the property of their respective brand owners. Statutory registrations pending
                    publication—including FSSAI ({MANDATORY_PLACEHOLDERS[0].value})—are displayed
                    transparently and provided on trade documentation upon confirmation.
                  </p>
                </div>
              </>
            )}

            <div className="pt-6 border-t border-[#E7DDD1]">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="inline-flex items-center gap-2 font-sans text-sm font-medium text-[#42121F] hover:text-[#260B13] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                <span>Return to Homepage</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
