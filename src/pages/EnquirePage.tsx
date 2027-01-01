import { useState } from 'react';
import { Check, Clock, Copy, Globe2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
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
  initialBuyerType?: string | null;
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
  initialBuyerType,
}: EnquirePageProps) {
  const [copiedQuote, setCopiedQuote] = useState(false);

  const enquiryBrands = Array.from(
    new Set([...shortlistedBrands, ...enquiryItems.map((item) => item.brandName)]),
  );

  const formattedShortlistSummary = [
    'RATAN IMPEX PVT. LTD. — TRADE ENQUIRY SUMMARY',
    `Brands: ${enquiryBrands.join(', ') || initialBrand || 'Full Imported Portfolio'}`,
    ...(enquiryItems.length > 0
      ? [
          'Shortlisted SKUs:',
          ...enquiryItems.map(
            (i, idx) =>
              `${idx + 1}. ${i.brandName} — ${i.productName} (Qty: ${i.quantity})`,
          ),
        ]
      : initialProduct
        ? [`Requested Product: ${initialProduct}`]
        : []),
  ].join('\n');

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
  )}&body=${encodeURIComponent(formattedShortlistSummary)}`;

  const handleCopyQuote = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(formattedShortlistSummary);
        setCopiedQuote(true);
        window.setTimeout(() => setCopiedQuote(false), 2600);
      }
    } catch {
      // Clipboard blocked in restricted contexts; ignore silently
    }
  };

  return (
    <div className="ri-page">
      {/* Split Architectural Italian Trade Salon Header */}
      <section
        data-morph-id="contact-header-bg"
        className="relative bg-[#F4EFE5] text-[#28231F] border-b border-[#28231F]/16 overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left 7 Columns: Porcelain Ivory Editorial Masthead */}
          <div className="lg:col-span-7 px-5 sm:px-8 lg:px-12 ri-page-hero space-y-6 flex flex-col justify-center">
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

            <h1
              data-morph-id="contact-title"
              className="type-display-hero text-[#28231F] max-w-[16ch]"
            >
              Let&apos;s Build a Lasting{' '}
              <span className="italic text-[#651F2D]">Trade Partnership.</span>
            </h1>

            <p className="type-lead text-[#645A52] max-w-[52ch]">
              Whether you are adding international brands to supermarket shelves, scaling regional
              distribution, or representing a global brand entering India, connect directly with our
              Hyderabad trade desk.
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
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(29,25,22,0.08)_0%,rgba(29,25,22,0.52)_100%)]" />
          </div>
        </div>
      </section>

      <section id="enquire-form-section" className="ri-section-compact bg-[#F4EFE5]">
        <div className="ri-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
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
              initialBuyerType={initialBuyerType}
              sourceLabel="enquire_page"
            />
          </div>

          {/* Direct Contact Sidebar */}
          <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            {/* Deep Espresso Direct Trade Desk Plate */}
            <div
              data-morph-id="contact-sidebar-panel"
              className="bg-[linear-gradient(165deg,#241F1B_0%,#1D1916_62%,#161311_100%)] text-[#FAF7F1] border border-[#B49A70]/40 rounded-2xl p-6 sm:p-8 space-y-6 shadow-[0_24px_52px_-28px_rgba(29,25,22,0.72)]"
            >
              <div>
                <h2 className="type-subsection-title text-[#FAF7F1]">
                  Speak Directly With Our Team
                </h2>
                <p className="type-body-sm text-[#E7DDCC]/80 mt-2">
                  Reach our Goshamahal, Hyderabad headquarters directly by telephone, WhatsApp, or
                  email Monday to Saturday.
                </p>
              </div>

              <div className="space-y-4 type-body-sm pt-5 border-t border-[#B49A70]/24">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#CDB994] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#CDB994]/80">
                      Telephone
                    </p>
                    <a
                      href={COMPANY_INFO.phoneHref}
                      onClick={() => trackPhoneClick('enquire_sidebar')}
                      className="font-medium text-[#FAF7F1] hover:text-[#CDB994] tabular-nums transition-colors"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#CDB994] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#CDB994]/80">
                      Email
                    </p>
                    <a
                      href={COMPANY_INFO.emailHref}
                      onClick={() => trackEmailClick('enquire_sidebar')}
                      className="font-medium text-[#FAF7F1] hover:text-[#CDB994] break-all transition-colors"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#CDB994] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#CDB994]/80">
                      Head Office
                    </p>
                    <p className="text-[#FAF7F1]/90">{COMPANY_INFO.addressLines[0]}</p>
                    <p className="text-[#FAF7F1]/90">{COMPANY_INFO.addressLines[1]}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#CDB994] mt-0.5 shrink-0" strokeWidth={1.6} />
                  <div>
                    <p className="text-[10.5px] font-mono uppercase tracking-[0.16em] text-[#CDB994]/80">
                      Business Hours · FSSAI Lic.
                    </p>
                    <p className="text-[#FAF7F1]/90">{COMPANY_INFO.businessHours}</p>
                    <p className="text-[11px] font-mono text-[#CDB994]/85 mt-0.5 tabular-nums">
                      FSSAI {COMPANY_INFO.fssaiNumber}
                    </p>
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
                  className="inline-flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-xl bg-[linear-gradient(180deg,#FFFFFF_0%,#F6F0E6_100%)] text-[#1D1916] hover:brightness-105 border border-[#FAF7F1]/80 type-btn-sm font-medium shadow-xs transition-all"
                >
                  <MessageCircle className="w-4 h-4 text-[#651F2D] shrink-0" strokeWidth={1.7} />
                  <span>Message Us on WhatsApp</span>
                </a>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={emailUrl}
                    className="ri-btn-gold-outline px-4 py-3 text-xs"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#CDB994] shrink-0" strokeWidth={1.6} />
                    <span>Direct Email</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyQuote}
                    className="ri-btn-gold-outline px-4 py-3 text-xs"
                  >
                    {copiedQuote ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#CDB994] shrink-0" strokeWidth={1.8} />
                        <span>Quote Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#CDB994] shrink-0" strokeWidth={1.6} />
                        <span>Copy Summary</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Muted Burgundy Global Principals & Institutional Advisory Plate */}
            <div className="bg-[linear-gradient(165deg,#732435_0%,#651F2D_64%,#4E1622_100%)] text-[#FAF7F1] border border-[#B49A70]/38 rounded-2xl p-6 sm:p-7 space-y-4 shadow-[0_22px_48px_-28px_rgba(40,12,18,0.65)]">
              <div className="flex items-center gap-2.5">
                <Globe2 className="w-4 h-4 text-[#CDB994] shrink-0" strokeWidth={1.6} />
                <p className="text-[10.5px] font-mono uppercase tracking-[0.2em] text-[#CDB994]">
                  Global Principals &amp; HORECA Advisory
                </p>
              </div>
              <div className="space-y-3">
                <div>
                  <p className="type-card-title text-[#FAF7F1]">
                    International Brand Representation
                  </p>
                  <p className="type-body-sm text-[#FAF7F1]/82 mt-1">
                    Export directors and manufacturers seeking structured entry across 25+ Indian
                    states can select International Brand Partner above for direct review by our
                    Hyderabad leadership.
                  </p>
                </div>
                <div className="pt-3 border-t border-[#FAF7F1]/18">
                  <p className="type-card-title text-[#FAF7F1]">
                    Institutional &amp; HORECA Supply
                  </p>
                  <p className="type-body-sm text-[#FAF7F1]/82 mt-1">
                    Share your retail or hospitality format, delivery city, and preferred case
                    schedule in your note, and our team will confirm matching pack sizes.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <FaqSection id="faq" surface="white" />
    </div>
  );
}

