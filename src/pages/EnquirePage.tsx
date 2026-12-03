import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../data/brands';
import { FaqSection } from '../components/FaqSection';
import { TradeEnquiryForm } from '../components/TradeEnquiryForm';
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
    <div className="bg-white text-[#260B13]">
      {/* Header */}
      <section className="bg-[#260B13] text-[#F5EBDD] py-14 sm:py-20 border-b border-[#C6A46A]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-sans text-xs text-[#D8CBC4]/75"
          >
            <a
              href="/"
              onClick={(e) => {
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/');
                }
              }}
              className="hover:text-[#F5EBDD] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#C6A46A]">Contact &amp; Enquiry</span>
          </nav>

          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
            Hyderabad Trade Desk · Delivering Across India
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.015em] leading-[1.08] max-w-3xl">
            Let&apos;s Build a Good Business Relationship.
          </h1>
          <p className="font-sans text-base sm:text-lg text-[#D8CBC4] max-w-2xl leading-[1.7]">
            Whether you&apos;re looking to add international brands to your shelves or discuss
            regional distribution, send a message and our team in Hyderabad will follow up.
          </p>
        </div>
      </section>

      <section id="enquire-form-section" className="py-14 sm:py-20 bg-[#FAF7F2]">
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
            <div className="bg-[#260B13] text-[#F5EBDD] border border-[#C6A46A]/20 rounded-lg p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-2xl sm:text-[26px] font-medium tracking-[-0.01em]">
                  Talk Directly With Our Team
                </h2>
                <p className="font-sans text-sm text-[#D8CBC4]/85 mt-1">
                  Prefer a quick call or message? Reach our team in Hyderabad Monday to Saturday.
                </p>
              </div>

              <div className="space-y-4 text-sm pt-4 border-t border-[#F5EBDD]/12">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-[#D8CBC4]/70 text-xs">Telephone</p>
                    <a
                      href={COMPANY_INFO.phoneHref}
                      onClick={() => trackPhoneClick('enquire_sidebar')}
                      className="font-medium text-[#F5EBDD] hover:text-[#C6A46A] tabular-nums transition-colors"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-[#D8CBC4]/70 text-xs">Email</p>
                    <a
                      href={COMPANY_INFO.emailHref}
                      onClick={() => trackEmailClick('enquire_sidebar')}
                      className="font-medium text-[#F5EBDD] hover:text-[#C6A46A] break-all transition-colors"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-[#D8CBC4]/70 text-xs">Head Office</p>
                    <p className="text-[#D8CBC4]">{COMPANY_INFO.addressLines[0]}</p>
                    <p className="text-[#D8CBC4]">{COMPANY_INFO.addressLines[1]}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#C6A46A] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-[#D8CBC4]/70 text-xs">Business Hours</p>
                    <p className="text-[#D8CBC4]">{COMPANY_INFO.businessHours}</p>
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
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] font-sans text-sm font-medium transition-colors"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.5} />
                <span>Message Us on WhatsApp</span>
              </a>
            </div>

            <div className="bg-white border border-[#E7DDD1] rounded-lg p-6 text-sm space-y-2">
              <p className="font-display text-xl font-medium text-[#260B13]">
                For Institutional Buyers
              </p>
              <p className="font-sans text-[#260B13]/72 leading-[1.7]">
                Let us know your format and delivery schedule in your note, and our team will
                confirm which brands and pack sizes fit your setup.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <FaqSection
        id="faq"
        surface="white"
        onEnquire={() => {
          document
            .getElementById('enquire-form-section')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        enquireLabel="Go to Enquiry Form"
      />
    </div>
  );
}
