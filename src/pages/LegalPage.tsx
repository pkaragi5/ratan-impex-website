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
      {/* Dark Architectural Header Band */}
      <section className="ri-page-header-dark -mt-16 sm:-mt-[74px] lg:-mt-[82px] pt-24 sm:pt-30 lg:pt-32 pb-14 sm:pb-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl space-y-4">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 type-meta text-[#F4EFE5]/84"
            >
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="hover:text-[#CDB994] transition-colors"
              >
                Home
              </a>
              <span aria-hidden="true">/</span>
              <span className="text-[#CDB994] font-medium">
                {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
              </span>
            </nav>

            <p className="type-kicker text-[#CDB994]">
              Corporate Governance &amp; Disclosures
            </p>
            <h1 className="type-hero-page-title text-[#FAF7F1]">
              {isPrivacy ? 'Privacy Policy' : 'Terms and Conditions'}
            </h1>
            <p className="type-lead text-[#F4EFE5]/84 max-w-2xl">
              {COMPANY_INFO.legalName} · {COMPANY_INFO.city}, {COMPANY_INFO.state},{' '}
              {COMPANY_INFO.country}
            </p>
          </div>
        </div>
      </section>

      {/* Main Legal Body */}
      <section className="py-16 sm:py-20 bg-[#F4EFE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl ri-panel p-7 sm:p-10 space-y-8 type-body text-[#28231F]/88">
            {isPrivacy ? (
              <>
                <div className="space-y-2.5">
                  <h2 className="type-subsection-title text-[#28231F]">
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
                  <h2 className="type-subsection-title text-[#28231F]">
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
                  <h2 className="type-subsection-title text-[#28231F]">
                    3. Data Retention &amp; Contact
                  </h2>
                  <p>
                    To request updates or deletion of enquiry records shared with our Hyderabad
                    office, please email{' '}
                    <a
                      href={COMPANY_INFO.emailHref}
                      className="font-medium text-[#651F2D] underline underline-offset-4 hover:text-[#28231F] transition-colors"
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
                  <h2 className="type-subsection-title text-[#28231F]">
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
                  <h2 className="type-subsection-title text-[#28231F]">
                    2. Product Availability &amp; Specifications
                  </h2>
                  <p>
                    Submitting an enquiry does not constitute a confirmed commercial order. Wholesale
                    pricing, minimum order quantities, pack sizes, shelf-life schedules and dispatch
                    timelines are confirmed directly by our Hyderabad office in writing.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <h2 className="type-subsection-title text-[#28231F]">
                    3. Brand Ownership &amp; Statutory Disclosures
                  </h2>
                  <p>
                    All third-party brand names and product packaging displayed across this site remain
                    the property of their respective brand owners. {COMPANY_INFO.legalName} operates
                    under FSSAI License No. {COMPANY_INFO.fssaiNumber}. Any additional records are
                    provided on formal trade documentation upon confirmation.
                  </p>
                </div>
              </>
            )}

            <div className="pt-6 border-t border-[#B49A70]/34">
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
