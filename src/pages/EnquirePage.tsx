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

  const summaryText = `Hello Ratan Impex Pvt. Ltd., I would like to enquire about wholesale trade for: ${
    enquiryBrands.join(', ') || initialBrand || 'your portfolio'
  }${
    enquiryItems.length > 0
      ? ` | Items: ${enquiryItems.map((i) => `${i.brandName} — ${i.productName} (Qty: ${i.quantity})`).join(', ')}`
      : initialProduct
        ? ` (${initialProduct})`
        : ''
  }.`;

  const whatsappUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(summaryText)}`;
  const emailUrl = `${COMPANY_INFO.emailHref}?subject=${encodeURIComponent(
    'Wholesale Trade Enquiry — Ratan Impex Portfolio',
  )}&body=${encodeURIComponent(summaryText)}`;

  return (
    <div className="ri-page">
      {/* Architectural Deep Burgundy Header */}
      <section
        data-morph-id="contact-header-bg"
        className="ri-page-header-dark -mt-16 sm:-mt-[74px] lg:-mt-[82px] pt-24 sm:pt-30 lg:pt-32 pb-14 sm:pb-18"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#F6EFE4]/84"
          >
            <a
              href="/"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/');
                }
              }}
              className="hover:text-[#DFC28D] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#DFC28D] font-medium">Contact Us</span>
          </nav>

          <p data-morph-id="contact-eyebrow" className="type-kicker text-[#DFC28D]">
            Hyderabad Trade Desk · Delivering Across India
          </p>
          <h1 data-morph-id="contact-title" className="type-hero-page-title text-[#FFF9F0] max-w-3xl">
            Let&apos;s Build a Lasting Trade Partnership.
          </h1>
          <p className="type-lead text-[#F6EFE4]/82 max-w-2xl">
            Whether you are adding international brands to supermarket shelves or discussing
            regional wholesale distribution, connect directly with our Hyderabad trade desk.
          </p>
        </div>
      </section>

      <section id="enquire-form-section" className="py-16 sm:py-22 bg-[#F6EFE4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Form Column */}
          <div data-morph-id="contact-form-panel" className="lg:col-span-7">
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
          <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div
              data-morph-id="contact-sidebar-panel"
              className="bg-[#FFFDF9] border border-[#C49A52]/38 rounded-[6px] p-6 sm:p-8 space-y-6"
            >
              <div>
                <p className="type-kicker-sm text-[#7B1E2E]">Direct Trade Desk</p>
                <h2 className="type-subsection-title text-[#231510] mt-1.5">
                  Speak Directly With Our Team
                </h2>
                <p className="type-body-sm text-[#5F5047] mt-1.5">
                  Reach our Goshamahal, Hyderabad office directly by telephone, WhatsApp, or email
                  Monday to Saturday.
                </p>
              </div>

              <div className="space-y-4 type-body-sm pt-5 border-t border-[#C49A52]/28">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#5A1522] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="type-meta text-[#5F5047]">Telephone</p>
                    <a
                      href={COMPANY_INFO.phoneHref}
                      onClick={() => trackPhoneClick('enquire_sidebar')}
                      className="font-medium text-[#231510] hover:text-[#5A1522] tabular-nums transition-colors"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#5A1522] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="type-meta text-[#5F5047]">Email</p>
                    <a
                      href={COMPANY_INFO.emailHref}
                      onClick={() => trackEmailClick('enquire_sidebar')}
                      className="font-medium text-[#231510] hover:text-[#5A1522] break-all transition-colors"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#5A1522] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="type-meta text-[#5F5047]">Head Office</p>
                    <p className="text-[#2B1B15]/85">{COMPANY_INFO.addressLines[0]}</p>
                    <p className="text-[#2B1B15]/85">{COMPANY_INFO.addressLines[1]}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#5A1522] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="type-meta text-[#5F5047]">Business Hours</p>
                    <p className="text-[#2B1B15]/85">{COMPANY_INFO.businessHours}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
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
                  <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                  <span>Message Us on WhatsApp</span>
                </a>

                <a href={emailUrl} className="ri-btn-secondary w-full">
                  <Mail className="w-4 h-4 text-[#5A1522] shrink-0" strokeWidth={1.6} />
                  <span>Send Direct Email</span>
                </a>
              </div>
            </div>

            <div className="ri-panel-cream p-6 space-y-2">
              <p className="type-card-title text-[#231510]">For Institutional &amp; HORECA Buyers</p>
              <p className="type-body-sm text-[#5F5047]">
                Share your retail format, delivery city, and preferred case schedule in your note,
                and our team will confirm which brands and pack sizes fit your setup.
              </p>
            </div>
          </aside>
        </div>
      </section>

      <FaqSection id="faq" surface="white" />
    </div>
  );
}
