import { ArrowLeft } from 'lucide-react';
import { COMPANY_INFO } from '../data/brands';

interface LegalPageProps {
  mode: 'privacy' | 'terms';
  onNavigate: (path: string) => void;
}

export function LegalPage({ mode, onNavigate }: LegalPageProps) {
  const isPrivacy = mode === 'privacy';

  return (
    <div className="ri-page">
      {/* Header Band */}
      <section className="ri-page-header py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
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
            <span className="text-[#8B4937] font-medium">
              {isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
            </span>
          </nav>

          <p className="type-kicker text-[#8B4937]">
            Corporate Governance &amp; Disclosures
          </p>
          <h1 className="type-hero-page-title text-[#54251F]">
            {isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
          </h1>
          <p className="type-lead text-[#25201C]/88 max-w-2xl">
            {COMPANY_INFO.legalName} · {COMPANY_INFO.city}, {COMPANY_INFO.state},{' '}
            {COMPANY_INFO.country}
          </p>
        </div>
      </section>

      {/* Main Legal Body */}
      <section className="py-14 sm:py-20 bg-[#F5EBDD]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="ri-panel p-7 sm:p-10 space-y-8 type-body text-[#25201C]/88">
            {isPrivacy ? (
              <>
                <div className="space-y-2.5">
                  <h2 className="type-subsection-title text-[#54251F]">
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
                  <h2 className="type-subsection-title text-[#54251F]">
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
                  <h2 className="type-subsection-title text-[#54251F]">
                    3. Data Retention &amp; Contact
                  </h2>
                  <p>
                    To request updates or deletion of enquiry records shared with our Hyderabad
                    office, please email{' '}
                    <a
                      href={COMPANY_INFO.emailHref}
                      className="font-medium text-[#8B4937] underline underline-offset-4 hover:text-[#54251F] transition-colors"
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
                  <h2 className="type-subsection-title text-[#54251F]">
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
                  <h2 className="type-subsection-title text-[#54251F]">
                    2. Product Availability &amp; Specifications
                  </h2>
                  <p>
                    Submitting an enquiry does not constitute a confirmed commercial order. Wholesale
                    pricing, minimum order quantities, pack sizes, shelf-life schedules and dispatch
                    timelines are confirmed directly by our Hyderabad office in writing. Items marked{' '}
                    <span className="type-mono-index text-[#8B4937]">[ADD]</span> await official
                    specification confirmation.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <h2 className="type-subsection-title text-[#54251F]">
                    3. Brand Ownership &amp; Statutory Disclosures
                  </h2>
                  <p>
                    All third-party brand names and product packaging displayed across this site remain
                    the property of their respective brand owners. {COMPANY_INFO.legalName} operates
                    under FSSAI License No. {COMPANY_INFO.fssaiNumber}. Any additional records
                    pending publication are marked transparently and provided on trade documentation
                    upon confirmation.
                  </p>
                </div>
              </>
            )}

            <div className="pt-6 border-t border-[#C5A36A]/45">
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="ri-link-editorial cursor-pointer"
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
