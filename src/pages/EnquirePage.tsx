import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BRANDS, COMPANY_INFO } from '../data/brands';
import {
  trackEmailClick,
  trackEnquirySubmit,
  trackPhoneClick,
  trackQuoteRequestClick,
  trackWhatsAppClick,
} from '../utils/analytics';

interface EnquirePageProps {
  shortlistedBrands: string[];
  onClearShortlist: () => void;
  initialBrand?: string | null;
  initialProduct?: string | null;
}

const BUYER_TYPE_OPTIONS = [
  { value: 'Retailer / Supermarket', label: 'Retailer / Supermarket' },
  { value: 'Distributor / Wholesaler', label: 'Distributor / Wholesaler' },
  { value: 'HORECA Buyer', label: 'HORECA Buyer' },
  {
    value: 'Institution (Applicability Verification)',
    label: 'Institutional Buyer (Confirm on Enquiry)',
  },
] as const;

interface SubmissionReceipt {
  referenceId: string;
  submittedAt: string;
  summary: {
    companyName: string;
    contactName: string;
    buyerType: string;
    cityState: string;
    brands: string[];
    products?: string[];
  };
}

export function EnquirePage({
  shortlistedBrands,
  onClearShortlist,
  initialBrand,
  initialProduct,
}: EnquirePageProps) {
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [buyerType, setBuyerType] = useState<string>(BUYER_TYPE_OPTIONS[0].value);
  const [cityState, setCityState] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedBrands, setSelectedBrands] = useState<string[]>(() => {
    const base = new Set<string>(
      shortlistedBrands.length > 0 ? shortlistedBrands : ['Chiko', 'Coco Royal'],
    );
    if (initialBrand && BRANDS.some((b) => b.name === initialBrand)) {
      base.add(initialBrand);
    }
    return Array.from(base);
  });
  const [selectedProducts, setSelectedProducts] = useState<string[]>(() =>
    initialProduct ? [initialProduct] : [],
  );
  const [monthlyVolume, setMonthlyVolume] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  useEffect(() => {
    if (initialBrand && BRANDS.some((b) => b.name === initialBrand)) {
      setSelectedBrands((prev) =>
        prev.includes(initialBrand) ? prev : [...prev, initialBrand],
      );
    }
    if (initialProduct) {
      setSelectedProducts((prev) =>
        prev.includes(initialProduct) ? prev : [...prev, initialProduct],
      );
    }
  }, [initialBrand, initialProduct]);

  const availableProducts = useMemo(() => {
    return BRANDS.filter((b) => selectedBrands.includes(b.name)).flatMap((b) =>
      b.variants.map((v) => ({
        id: v.id,
        label: v.name,
        brandName: b.name,
      })),
    );
  }, [selectedBrands]);

  const toggleBrand = (brandName: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brandName)
        ? prev.filter((b) => b !== brandName)
        : [...prev, brandName],
    );
  };

  const toggleProduct = (productName: string) => {
    setSelectedProducts((prev) =>
      prev.includes(productName)
        ? prev.filter((p) => p !== productName)
        : [...prev, productName],
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (selectedBrands.length === 0) {
      setErrorMsg('Please select at least one brand from the portfolio.');
      return;
    }

    trackQuoteRequestClick('enquire_form_submit', selectedBrands);
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName,
          contactName,
          buyerType,
          cityState,
          phone,
          email,
          brands: selectedBrands,
          products: selectedProducts,
          monthlyVolume,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Unable to submit enquiry. Please verify your inputs.');
        return;
      }
      trackEnquirySubmit(buyerType, selectedBrands, data.referenceId);
      setReceipt(data);
      onClearShortlist();
    } catch {
      setErrorMsg('Network error submitting enquiry. Please call +91 80747 05165 directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="bg-[#14213D] text-white py-14 sm:py-18 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FFD84A]">
            Hyderabad Trade Desk · Supply Across India
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-[-0.015em] leading-[1.1] max-w-3xl">
            Have a distribution enquiry? We&apos;d love to hear from you.
          </h1>
          <p className="font-sans text-base sm:text-lg text-white/85 max-w-2xl leading-[1.68]">
            Whether you&apos;re looking for a brand to add to your shelves or want to talk through
            wholesale orders, send us a note and our team in Hyderabad will follow up.
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Form Column */}
          <div className="lg:col-span-7">
            {receipt ? (
              <div className="border border-emerald-200 bg-emerald-50/60 rounded-2xl p-8 space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-7 h-7 text-emerald-700 shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div className="space-y-1">
                    <p className="font-mono text-xs font-medium text-emerald-800">
                      Reference: {receipt.referenceId}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#14213D]">
                      Thanks—we&apos;ve got your enquiry.
                    </h2>
                    <p className="text-sm text-slate-700">
                      Thank you, {receipt.summary.contactName}. Our team has received your note for{' '}
                      <span className="font-semibold">{receipt.summary.companyName}</span> and will
                      get back to you during business hours ({COMPANY_INFO.businessHours}).
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Buyer Channel</span>
                    <span className="font-medium text-[#14213D]">{receipt.summary.buyerType}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Delivery Location</span>
                    <span className="font-medium text-[#14213D]">{receipt.summary.cityState}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Selected Brands</span>
                    <span className="font-medium text-[#14213D] text-right">
                      {receipt.summary.brands.join(', ')}
                    </span>
                  </div>
                  {receipt.summary.products && receipt.summary.products.length > 0 && (
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">Specific SKUs</span>
                      <span className="font-medium text-[#14213D] text-right">
                        {receipt.summary.products.join(', ')}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setReceipt(null);
                    setNotes('');
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#14213D] text-white text-sm font-semibold cursor-pointer"
                >
                  Send Another Note
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="border border-slate-200 rounded-2xl p-6 sm:p-8 bg-white space-y-6"
              >
                <div className="space-y-1">
                  <h2 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.01em] text-[#14213D]">
                    Tell us what you&apos;re looking for.
                  </h2>
                  <p className="font-sans text-sm text-slate-600">
                    Fields marked * help our team reply with the right pricing and availability.
                  </p>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-4 py-3 text-sm font-medium"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#14213D]">
                      Company / Store Name *
                    </span>
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Deccan Gourmet Retail Pvt. Ltd."
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#14213D]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#14213D]">
                      Contact Person *
                    </span>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#14213D]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#14213D]">
                      Type of Business *
                    </span>
                    <select
                      value={buyerType}
                      onChange={(e) => setBuyerType(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#14213D]"
                    >
                      {BUYER_TYPE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#14213D]">
                      City &amp; State *
                    </span>
                    <input
                      type="text"
                      required
                      value={cityState}
                      onChange={(e) => setCityState(e.target.value)}
                      placeholder="e.g. Hyderabad, Telangana"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#14213D]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#14213D]">
                      Phone / WhatsApp *
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#14213D]"
                    />
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#14213D]">
                      Business Email *
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="procurement@company.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#14213D]"
                    />
                  </label>
                </div>

                {/* Multi-select Brands */}
                <div className="space-y-2.5">
                  <span className="block text-xs font-semibold text-[#14213D]">
                    Brands You&apos;re Interested In *
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {BRANDS.map((brand) => {
                      const active = selectedBrands.includes(brand.name);
                      return (
                        <button
                          key={brand.slug}
                          type="button"
                          onClick={() => toggleBrand(brand.name)}
                          aria-pressed={active}
                          className={`px-3 py-2 rounded-lg text-xs font-semibold border text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#14213D] text-white border-[#14213D]'
                              : 'bg-slate-50 text-[#14213D] border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {brand.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Optional SKU Selector */}
                {availableProducts.length > 0 && (
                  <div className="space-y-2.5">
                    <span className="block text-xs font-semibold text-[#14213D]">
                      Specific Products (Optional)
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {availableProducts.map((item) => {
                        const active = selectedProducts.includes(item.label);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleProduct(item.label)}
                            aria-pressed={active}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#E5254B] text-white border-[#E5254B]'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#14213D]">
                    Estimated Order Quantity (Optional)
                  </span>
                  <input
                    type="text"
                    value={monthlyVolume}
                    onChange={(e) => setMonthlyVolume(e.target.value)}
                    placeholder="e.g. 50 master cartons / monthly restock"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#14213D]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#14213D]">
                    Anything else you&apos;d like us to know?
                  </span>
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Tell us about your store count, region, or any questions on pack sizes and pricing..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#14213D]"
                  />
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-6 rounded-lg bg-[#E5254B] hover:bg-[#c81e3f] disabled:opacity-60 text-white font-sans text-sm font-semibold transition-colors cursor-pointer"
                >
                  {submitting ? 'Sending Enquiry...' : 'Send Enquiry'}
                </button>
              </form>
            )}
          </div>

          {/* Direct Contact Sidebar */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-[#14213D] text-white rounded-2xl p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-normal tracking-[-0.01em]">
                  Talk Directly With Our Team
                </h2>
                <p className="font-sans text-sm text-white/75 mt-1">
                  Prefer a quick call or message? Reach our team in Hyderabad Monday to Saturday.
                </p>
              </div>

              <div className="space-y-4 text-sm pt-4 border-t border-white/15">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#FFD84A] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-white/60 text-xs">Telephone</p>
                    <a
                      href={COMPANY_INFO.phoneHref}
                      onClick={() => trackPhoneClick('enquire_sidebar')}
                      className="font-semibold text-white hover:text-[#FFD84A] tabular-nums"
                    >
                      {COMPANY_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#FFD84A] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-white/60 text-xs">Email</p>
                    <a
                      href={COMPANY_INFO.emailHref}
                      onClick={() => trackEmailClick('enquire_sidebar')}
                      className="font-semibold text-white hover:text-[#FFD84A] break-all"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#FFD84A] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-white/60 text-xs">Head Office</p>
                    <p className="text-white/90">{COMPANY_INFO.addressLines[0]}</p>
                    <p className="text-white/90">{COMPANY_INFO.addressLines[1]}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#FFD84A] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <p className="text-white/60 text-xs">Business Hours</p>
                    <p className="text-white/90">{COMPANY_INFO.businessHours}</p>
                  </div>
                </div>
              </div>

              <a
                href={`${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
                  `Hello Ratan Impex Pvt. Ltd., I would like to enquire about wholesale trade for: ${selectedBrands.join(', ') || 'your portfolio'}${selectedProducts.length > 0 ? ` (${selectedProducts.join(', ')})` : ''}.`,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackWhatsAppClick('enquire_sidebar', selectedBrands.join(', '))
                }
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-[#7FE0C4] hover:bg-[#6ad4b6] text-[#14213D] font-sans text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.65} />
                <span>Message Us on WhatsApp</span>
              </a>
            </div>

            <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 text-sm space-y-2">
              <p className="font-display text-lg font-normal text-[#14213D]">
                For Institutional Buyers
              </p>
              <p className="font-sans text-slate-600 leading-[1.68]">
                Let us know your format and delivery schedule in your note, and our team will
                confirm which brands and pack sizes fit your setup.
              </p>
            </div>
          </aside>
        </div>
      </section>

      {/* Conversational FAQ Section */}
      <section className="py-14 sm:py-18 bg-[#F8FAFC] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E5254B]">
              Common Questions
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-normal tracking-[-0.015em] text-[#14213D]">
              Quick answers before you write in.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
              <h3 className="font-display text-lg font-normal text-[#14213D]">
                How do I check minimum order quantities and pricing?
              </h3>
              <p className="font-sans text-sm text-slate-600 leading-[1.68]">
                Send us a quick note above with the brands you&apos;re looking at and your city, or
                message us on WhatsApp. Because pack counts vary across brands, our team shares
                current case rates and MOQs directly based on what you need.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
              <h3 className="font-display text-lg font-normal text-[#14213D]">
                Do you supply outside Hyderabad?
              </h3>
              <p className="font-sans text-sm text-slate-600 leading-[1.68]">
                Yes. While our office and dispatch team are based in Hyderabad, we supply retailers,
                supermarkets, wholesalers and HORECA buyers across India. Include your city and
                state in your enquiry so we can confirm dispatch options for your area.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
              <h3 className="font-display text-lg font-normal text-[#14213D]">
                Can I combine multiple brands in one enquiry?
              </h3>
              <p className="font-sans text-sm text-slate-600 leading-[1.68]">
                Of course. Select as many brands as you&apos;d like on the form—or add them to your
                enquiry list while browsing—and we&apos;ll help you put together the right mix for
                your shelves or distribution territory.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2">
              <h3 className="font-display text-lg font-normal text-[#14213D]">
                When are you available if I prefer to call or WhatsApp?
              </h3>
              <p className="font-sans text-sm text-slate-600 leading-[1.68]">
                Our Hyderabad desk is open {COMPANY_INFO.businessHours}. For a quick answer on stock
                or brand availability, feel free to call {COMPANY_INFO.phoneDisplay} or reach us on
                WhatsApp directly.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2 md:col-span-2">
              <h3 className="font-display text-lg font-normal text-[#14213D]">
                Why are some specification fields marked [ADD] or Coming Soon?
              </h3>
              <p className="font-sans text-sm text-slate-600 leading-[1.68]">
                We only publish numbers and specs once they are officially confirmed. For any
                upcoming lines or unconfirmed pack figures, just ask our team directly and we will
                share the latest confirmed details.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
