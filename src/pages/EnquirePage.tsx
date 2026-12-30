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
import editorialTradeSalonImg from '../assets/images/editorial_trade_salon_1798637627353.jpg';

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
      {/* Split Architectural Italian Trade Salon Header */}
      <section
        data-morph-id="contact-header-bg"
        className="relative bg-[#F4EFE5] text-[#28231F] border-b border-[#28231F]/16 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 Columns: Porcelain Ivory Editorial Masthead */}
          <div className="lg:col-span-7 px-5 sm:px-8 lg:px-12 pt-12 sm:pt-16 lg:pt-20 pb-12 sm:pb-16 lg:pb-20 space-y-6 flex flex-col justify-center">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2.5 type-meta text-[#645A52]"
            >
              <a
                href="/"
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate('/');
                  }
                }}
                className="hover:text-[#651F2D] transition-colors"
              >
                Home
              </a>
              <span aria-hidden="true" className="text-[#B49A70]">/</span>
              <span className="text-[#28231F] font-medium">Contact Us</span>
            </nav>

            <div className="flex items-center gap-3.5">
              <span aria-hidden="true" className="w-7 h-px bg-[#B49A70]" />
              <p data-morph-id="contact-eyebrow" className="type-kicker text-[#7A633E]">
                Hyderabad Trade Desk · Delivering Across India
              </p>
            </div>

            <h1
              data-morph-id="contact-title"
              className="font-display font-normal text-[#28231F] text-[clamp(2.6rem,5vw,4.75rem)] leading-[0.94] tracking-[-0.028em] max-w-[16ch]"
            >
              Let&apos;s Build a Lasting{' '}
              <span className="italic text-[#651F2D]">Trade Partnership.</span>
            </h1>

            <p className="type-lead text-[#645A52] max-w-[52ch]">
              Whether you are adding international brands to supermarket shelves or discussing
              regional wholesale distribution, connect directly with our Hyderabad trade desk.
            </p>
          </div>

          {/* Right 5 Columns: Architectural Heritage Salon Photograph */}
          <div className="lg:col-span-5 relative min-h-[260px] sm:min-h-[320px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-[#28231F]/14 bg-[#1D1916]">
            <img
              src={editorialTradeSalonImg}
              alt="Ratan Impex international trade showroom atmosphere"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(29,25,22,0.08)_0%,rgba(29,25,22,0.48)_100%)]" />
            <div className="absolute inset-x-5 bottom-4 flex items-center justify-between gap-3 text-[10px] font-mono uppercase tracking-[0.18em] text-[#FAF7F1]/90">
              <span>Trade Salon · Hyderabad</span>
              <span>Mon–Sat · 10 AM – 6 PM</span>
            </div>
          </div>
        </div>
      </section>

      <section id="enquire-form-section" className="py-16 sm:py-22 bg-[#F4EFE5]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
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
              className="bg-[#FAF7F1] border border-[#B49A70]/36 rounded-[2px] p-6 sm:p-8 space-y-6"
            >
              <div>
                <p className="type-kicker-sm text-[#7A633E]">Direct Trade Desk</p>
                <h2 className="type-subsection-title text-[#28231F] mt-1.5">
                  Speak Directly With Our Team
                </h2>
                <p className="type-body-sm text-[#645A52] mt-1.5">
                  Reach our Goshamahal, Hyderabad office directly by telephone, WhatsApp, or email
                  Monday to Saturday.
                </p>
              </div>

              <div className="space-y-4 type-body-sm pt-5 border-t border-[#B49A70]/28">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#7A633E] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="type-meta text-[#645A52]">Telephone</p>
                    <a
                      href={COMPANY_INFO.phoneHref}
                      onClick={() => trackPhoneClick('enquire_sidebar')}
                      className="font-medium text-[#28231F] hover:text-[#651F2D] tabular-nums transition-colors"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#7A633E] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="type-meta text-[#645A52]">Email</p>
                    <a
                      href={COMPANY_INFO.emailHref}
                      onClick={() => trackEmailClick('enquire_sidebar')}
                      className="font-medium text-[#28231F] hover:text-[#651F2D] break-all transition-colors"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#7A633E] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="type-meta text-[#645A52]">Head Office</p>
                    <p className="text-[#28231F]/85">{COMPANY_INFO.addressLines[0]}</p>
                    <p className="text-[#28231F]/85">{COMPANY_INFO.addressLines[1]}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#7A633E] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="type-meta text-[#645A52]">Business Hours</p>
                    <p className="text-[#28231F]/85">{COMPANY_INFO.businessHours}</p>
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
                  <Mail className="w-4 h-4 text-[#7A633E] shrink-0" strokeWidth={1.6} />
                  <span>Send Direct Email</span>
                </a>
              </div>
            </div>

            <div className="ri-panel-cream p-6 space-y-2">
              <p className="type-card-title text-[#28231F]">For Institutional &amp; HORECA Buyers</p>
              <p className="type-body-sm text-[#645A52]">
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
