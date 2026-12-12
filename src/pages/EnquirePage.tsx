import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../data/brands';
import { TradeEnquiryForm } from '../components/TradeEnquiryForm';
import { FaqSection } from '../components/FaqSection';
import {
  trackEmailClick,
  trackPhoneClick,
  trackWhatsAppClick,
} from '../utils/analytics';

import type { CatalogueProduct, EnquiryCartItem } from '../data/catalogue';

interface EnquirePageProps {
  shortlistedBrands: string[];
  onClearShortlist: () => void;
  enquiryItems?: EnquiryCartItem[];
  onAddToEnquiry?: (product: CatalogueProduct, quantity?: number) => void;
  onUpdateEnquiryQty?: (productId: string, quantity: number) => void;
  onRemoveEnquiryItem?: (productId: string) => void;
  onNavigate?: (path: string) => void;
  initialBrand?: string | null;
  initialProduct?: string | null;
}

export function EnquirePage({
  shortlistedBrands,
  onClearShortlist,
  enquiryItems = [],
  onAddToEnquiry,
  onUpdateEnquiryQty,
  onRemoveEnquiryItem,
  onNavigate,
  initialBrand,
  initialProduct,
}: EnquirePageProps) {
  const enquiryBrands = Array.from(
    new Set([...shortlistedBrands, ...enquiryItems.map((item) => item.brandName)]),
  );
  const whatsappUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
    `Hello Ratan Impex Pvt. Ltd., I would like to enquire about wholesale trade for: ${
      enquiryBrands.join(', ') || initialBrand || 'your portfolio'
    }${
      enquiryItems.length > 0
        ? ` | Items: ${enquiryItems.map((i) => `${i.productName} (Qty: ${i.quantity})`).join(', ')}`
        : initialProduct
          ? ` (${initialProduct})`
          : ''
    }.`,
  )}`;

  return (
    <div className="ri-page">
      {/* Header */}
      <section className="ri-page-header py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#5C5149]"
          >
            <a
              href="/"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/');
                }
              }}
              className="hover:text-[#8B4937] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#8B4937] font-medium">Contact &amp; Enquiry</span>
          </nav>

          <p className="type-kicker text-[#8B4937]">
            Hyderabad Trade Desk · Delivering Across India
          </p>
          <h1 className="type-hero-page-title text-[#54251F] max-w-3xl">
            Let&apos;s Build a Good Business Relationship.
          </h1>
          <p className="type-lead text-[#25201C]/85 max-w-2xl">
            Whether you&apos;re looking to add international brands to your shelves or discuss
            regional distribution, send a message and our team in Hyderabad will follow up.
          </p>
        </div>
      </section>

      <section id="enquire-form-section" className="py-16 sm:py-22 bg-[#F5EBDD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Form Column */}
          <div className="lg:col-span-7">
            <TradeEnquiryForm
              shortlistedBrands={shortlistedBrands}
              onClearShortlist={onClearShortlist}
              enquiryItems={enquiryItems}
              onAddToEnquiry={onAddToEnquiry}
              onUpdateEnquiryQty={onUpdateEnquiryQty}
              onRemoveEnquiryItem={onRemoveEnquiryItem}
              initialBrand={initialBrand}
              initialProduct={initialProduct}
              sourceLabel="enquire_page"
            />
          </div>

          {/* Direct Contact Sidebar */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="ri-panel-cream p-6 sm:p-8 space-y-6">
              <div>
                <p className="type-kicker-sm text-[#8B4937]">Direct Trade Desk</p>
                <h2 className="type-subsection-title text-[#54251F] mt-1.5">
                  Talk Directly With Our Team
                </h2>
                <p className="type-body-sm text-[#25201C]/85 mt-1.5">
                  Prefer a quick call or message? Reach our team in Hyderabad Monday to Saturday.
                </p>
              </div>

              <div className="space-y-4 type-body-sm pt-5 border-t border-[#C5A36A]/50">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#8B4937] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="type-meta text-[#5C5149]">Telephone</p>
                    <a
                      href={COMPANY_INFO.phoneHref}
                      onClick={() => trackPhoneClick('enquire_sidebar')}
                      className="font-medium text-[#54251F] hover:text-[#8B4937] tabular-nums transition-colors"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#8B4937] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="type-meta text-[#5C5149]">Email</p>
                    <a
                      href={COMPANY_INFO.emailHref}
                      onClick={() => trackEmailClick('enquire_sidebar')}
                      className="font-medium text-[#54251F] hover:text-[#8B4937] break-all transition-colors"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#8B4937] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="type-meta text-[#5C5149]">Head Office</p>
                    <p className="text-[#25201C]/85">{COMPANY_INFO.addressLines[0]}</p>
                    <p className="text-[#25201C]/85">{COMPANY_INFO.addressLines[1]}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#8B4937] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="type-meta text-[#5C5149]">Business Hours</p>
                    <p className="text-[#25201C]/85">{COMPANY_INFO.businessHours}</p>
                  </div>
                </div>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackWhatsAppClick(
                    'enquire_sidebar',
                    shortlistedBrands.join(', ') || initialBrand || 'portfolio',
                  )
                }
                className="ri-btn-primary w-full"
              >
                <MessageCircle className="w-4 h-4 text-[#F5EBDD]" strokeWidth={1.6} />
                <span>Message Us on WhatsApp</span>
              </a>
            </div>

            <div className="ri-panel p-6 space-y-2">
              <p className="type-card-title text-[#54251F]">
                For Institutional Buyers
              </p>
              <p className="type-body-sm text-[#25201C]/85">
                Let us know your format and delivery schedule in your note, and our team will
                confirm which brands and pack sizes fit your setup.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <FaqSection id="faq" surface="white" />
    </div>
  );
}
