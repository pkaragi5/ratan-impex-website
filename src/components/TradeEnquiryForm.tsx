import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MailCheck,
  MessageCircle,
  Minus,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/brands';
import {
  CATALOGUE_BRANDS,
  CATALOGUE_PRODUCTS,
  type CatalogueProduct,
  type EnquiryCartItem,
} from '../data/catalogue';
import {
  buildWhatsAppEnquiryUrl,
  validateEnquiryPayload,
} from '../utils/enquiryValidation';
import {
  trackEnquirySubmit,
  trackQuoteRequestClick,
  trackWhatsAppClick,
} from '../utils/analytics';

export const BUYER_TYPE_OPTIONS = [
  { label: 'Retailer / Supermarket', value: 'Retailer / Supermarket' },
  { label: 'Distributor / Wholesaler', value: 'Distributor / Wholesaler' },
  { label: 'HORECA Buyer (Hotel / Café / Restaurant)', value: 'HORECA Buyer' },
  {
    label: 'Institution (Requires Applicability Verification)',
    value: 'Institution (Applicability Verification)',
  },
] as const;

interface EmailDeliveryStatus {
  attempted: boolean;
  sent: boolean;
  status: 'sent' | 'failed';
  emailId?: string;
}

interface SubmissionReceipt {
  ok: true;
  persisted: true;
  referenceId: string;
  submittedAt: string;
  emailStatus: EmailDeliveryStatus;
  whatsappUrl: string;
  whatsappLaunchState: 'opened' | 'blocked';
  summary: {
    companyName: string;
    contactName: string;
    buyerType: string;
    cityState: string;
    phone: string;
    email: string;
    brands: string[];
    products: string[];
    monthlyVolume: string;
    notes: string;
  };
}

interface TradeEnquiryFormProps {
  shortlistedBrands: string[];
  onClearShortlist: () => void;
  enquiryItems?: EnquiryCartItem[];
  onAddToEnquiry?: (product: CatalogueProduct, quantity?: number) => void;
  onUpdateEnquiryQty?: (productId: string, quantity: number) => void;
  onRemoveEnquiryItem?: (productId: string) => void;
  initialBrand?: string | null;
  initialProduct?: string | null;
  sourceLabel?: string;
  compact?: boolean;
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `ri-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function TradeEnquiryForm({
  shortlistedBrands,
  onClearShortlist,
  enquiryItems = [],
  onAddToEnquiry,
  onUpdateEnquiryQty,
  onRemoveEnquiryItem,
  initialBrand,
  initialProduct,
  sourceLabel = 'enquire_form',
  compact = false,
}: TradeEnquiryFormProps) {
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [buyerType, setBuyerType] = useState<string>(BUYER_TYPE_OPTIONS[0].value);
  const [cityState, setCityState] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const [selectedBrands, setSelectedBrands] = useState<string[]>(() => {
    const base = new Set<string>(
      shortlistedBrands.length > 0
        ? shortlistedBrands
        : enquiryItems.length > 0
          ? enquiryItems.map((i) => i.brandName)
          : ["Julie's", 'Coco Royal'],
    );
    if (initialBrand && CATALOGUE_BRANDS.some((b) => b.name === initialBrand)) {
      base.add(initialBrand);
    }
    return Array.from(base);
  });

  const [selectedProducts, setSelectedProducts] = useState<string[]>(() =>
    initialProduct ? [initialProduct] : [],
  );
  const [skuSearch, setSkuSearch] = useState('');
  const [monthlyVolume, setMonthlyVolume] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());

  useEffect(() => {
    const brandSet = new Set<string>(selectedBrands);
    let changed = false;

    if (initialBrand && CATALOGUE_BRANDS.some((b) => b.name === initialBrand)) {
      if (!brandSet.has(initialBrand)) {
        brandSet.add(initialBrand);
        changed = true;
      }
    }
    for (const item of enquiryItems) {
      if (!brandSet.has(item.brandName)) {
        brandSet.add(item.brandName);
        changed = true;
      }
    }
    if (changed) {
      setSelectedBrands(Array.from(brandSet));
    }

    if (initialProduct) {
      setSelectedProducts((prev) =>
        prev.includes(initialProduct) ? prev : [...prev, initialProduct],
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialBrand, initialProduct, enquiryItems.length]);

  const matchingQuickAddProducts = useMemo(() => {
    const q = skuSearch.trim().toLowerCase();
    const cartIds = new Set(enquiryItems.map((i) => i.productId));

    const pool = CATALOGUE_PRODUCTS.filter((p) => {
      if (cartIds.has(p.id)) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.brandName.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q)
        );
      }
      return selectedBrands.includes(p.brandName);
    });

    return pool.slice(0, 8);
  }, [skuSearch, selectedBrands, enquiryItems]);

  const combinedBrands = useMemo(() => {
    const set = new Set<string>(selectedBrands);
    for (const item of enquiryItems) {
      set.add(item.brandName);
    }
    return Array.from(set);
  }, [selectedBrands, enquiryItems]);

  const formattedProductsPayload = useMemo(() => {
    const entries: string[] = enquiryItems.map(
      (item) => `${item.brandName} — ${item.productName} (Qty: ${item.quantity})`,
    );
    const cartProductNames = new Set(enquiryItems.map((i) => i.productName));
    for (const name of selectedProducts) {
      if (!cartProductNames.has(name)) {
        entries.push(name);
      }
    }
    return entries;
  }, [enquiryItems, selectedProducts]);

  const toggleBrand = (brandName: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brandName)
        ? prev.filter((b) => b !== brandName)
        : [...prev, brandName],
    );
  };

  const whatsappPrefillUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
    `Hello Ratan Impex Pvt. Ltd., I would like to enquire about wholesale trade for: ${combinedBrands.join(', ') || 'your brand portfolio'}${formattedProductsPayload.length > 0 ? ` | Products: ${formattedProductsPayload.join('; ')}` : ''}${cityState.trim() ? ` | City: ${cityState.trim()}` : ''}.`,
  )}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setErrorMsg(null);

    const clientPayload = {
      companyName,
      contactName,
      buyerType,
      cityState,
      phone,
      email,
      brands: combinedBrands,
      products: formattedProductsPayload,
      monthlyVolume,
      notes,
      idempotencyKey: idempotencyKeyRef.current,
    };

    const clientValidation = validateEnquiryPayload(clientPayload);
    if (!clientValidation.ok) {
      setErrorMsg(clientValidation.error);
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    trackQuoteRequestClick(`${sourceLabel}_submit`, combinedBrands);

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clientPayload),
      });

      const rawText = await res.text();
      let data: Record<string, unknown> | null = null;
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : null;
      } catch {
        data = null;
      }

      if (!res.ok || !data || data.ok !== true || data.persisted !== true) {
        const serverError =
          data && typeof data.error === 'string'
            ? data.error
            : `Unable to submit enquiry (HTTP ${res.status}). Your form details are preserved — please review and try again.`;
        setErrorMsg(serverError);
        return;
      }

      const summary = data.summary as SubmissionReceipt['summary'];
      const referenceId = String(data.referenceId || '');
      const submittedAt = String(data.submittedAt || new Date().toISOString());
      const emailStatus = (data.emailStatus as EmailDeliveryStatus) || {
        attempted: true,
        sent: false,
        status: 'failed',
      };

      const whatsappUrl = buildWhatsAppEnquiryUrl({
        referenceId,
        contactName: summary.contactName,
        companyName: summary.companyName,
        cityState: summary.cityState,
        buyerType: summary.buyerType,
        phone: summary.phone,
        email: summary.email,
        brands: summary.brands,
        products: summary.products,
        monthlyVolume: summary.monthlyVolume,
        notes: summary.notes,
      });

      let whatsappLaunchState: 'opened' | 'blocked' = 'blocked';
      try {
        const popup = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
        if (popup) {
          whatsappLaunchState = 'opened';
        }
      } catch {
        whatsappLaunchState = 'blocked';
      }

      trackEnquirySubmit(buyerType, combinedBrands, referenceId);

      // Only clear shortlist and form fields AFTER confirmed persistence in Supabase
      setReceipt({
        ok: true,
        persisted: true,
        referenceId,
        submittedAt,
        emailStatus,
        whatsappUrl,
        whatsappLaunchState,
        summary,
      });
      setSelectedProducts([]);
      setCompanyName('');
      setContactName('');
      setCityState('');
      setPhone('');
      setEmail('');
      setMonthlyVolume('');
      setNotes('');
      setSkuSearch('');
      onClearShortlist();
    } catch {
      setErrorMsg(
        `Network error submitting enquiry. Your details are preserved — please retry or call ${COMPANY_INFO.phoneDisplay} directly.`,
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="ri-panel border-[#C5A36A] p-7 sm:p-9 space-y-6">
        <div className="flex items-start gap-3.5">
          <CheckCircle2 className="w-7 h-7 text-[#8B4937] shrink-0 mt-0.5" strokeWidth={1.5} />
          <div className="space-y-1.5">
            <p className="type-mono-index text-[#8B4937]">
              Reference: {receipt.referenceId}
            </p>
            <h3 className="type-subsection-title text-[#54251F]">
              Thank you! Your enquiry has been recorded.
            </h3>
            <p className="type-body-sm text-[#25201C]/85">
              Thank you, {receipt.summary.contactName}. Your trade enquiry for{' '}
              <span className="font-semibold text-[#54251F]">{receipt.summary.companyName}</span> has
              been saved under reference{' '}
              <span className="font-semibold text-[#54251F]">{receipt.referenceId}</span>.
            </p>
          </div>
        </div>

        {/* WhatsApp Action & Clear Manual Send Explanation */}
        <div className="bg-[#E8D4B8] border border-[#C5A36A]/60 rounded-[2px] p-5 space-y-4">
          <div className="space-y-1.5">
            <p className="type-kicker-sm text-[#8B4937]">
              Next Step — Send via WhatsApp
            </p>
            <p className="type-body-sm text-[#25201C]">
              WhatsApp is ready with your enquiry details. Please press Send in WhatsApp to share
              your enquiry directly with our trade team.
            </p>
            {receipt.whatsappLaunchState === 'blocked' && (
              <p className="type-meta text-[#54251F]">
                If WhatsApp did not open automatically in a new tab, use the button below to launch
                WhatsApp with your pre-filled enquiry message.
              </p>
            )}
          </div>

          <a
            href={receipt.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              trackWhatsAppClick(`${sourceLabel}_receipt_reopen`, receipt.summary.brands.join(', '))
            }
            className="ri-btn-primary"
          >
            <MessageCircle className="w-4 h-4 text-[#F5EBDD]" strokeWidth={1.6} />
            <span>
              {receipt.whatsappLaunchState === 'opened'
                ? 'Reopen WhatsApp'
                : 'Open WhatsApp with Enquiry'}
            </span>
          </a>
        </div>

        {/* Acknowledgement Email Delivery Status */}
        <div
          className={`rounded-[2px] border px-4 py-3.5 flex items-start gap-3 type-body-sm ${
            receipt.emailStatus.sent
              ? 'bg-[#F5EBDD] border-[#C5A36A]/50 text-[#25201C]'
              : 'bg-[#E8D4B8] border-[#C5A36A] text-[#54251F]'
          }`}
        >
          {receipt.emailStatus.sent ? (
            <MailCheck className="w-4 h-4 text-[#8B4937] shrink-0 mt-0.5" strokeWidth={1.6} />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#8B4937] shrink-0 mt-0.5" strokeWidth={1.6} />
          )}
          <p>
            {receipt.emailStatus.sent
              ? `An acknowledgement email with your reference ID has been sent to ${receipt.summary.email}.`
              : `Your enquiry is recorded in our system, though the automatic acknowledgement email to ${receipt.summary.email} could not be sent right now. Our team can still follow up with you directly, or you can message us on WhatsApp above.`}
          </p>
        </div>

        {/* Recorded Enquiry Summary */}
        <div className="bg-[#F5EBDD] border border-[#C5A36A]/45 rounded-[2px] p-5 space-y-2.5 type-body-sm">
          <div className="flex justify-between gap-4">
            <span className="text-[#5C5149]">Business Name</span>
            <span className="font-medium text-[#25201C] text-right">
              {receipt.summary.companyName}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#5C5149]">Business Type</span>
            <span className="font-medium text-[#25201C] text-right">
              {receipt.summary.buyerType}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#5C5149]">City</span>
            <span className="font-medium text-[#25201C] text-right">
              {receipt.summary.cityState}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#5C5149]">Phone / Email</span>
            <span className="font-medium text-[#25201C] text-right">
              {receipt.summary.phone} · {receipt.summary.email}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#5C5149]">Interested Brands</span>
            <span className="font-medium text-[#25201C] text-right">
              {receipt.summary.brands.join(', ')}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#5C5149]">Monthly Volume</span>
            <span className="font-medium text-[#25201C] text-right">
              {receipt.summary.monthlyVolume || 'Not specified'}
            </span>
          </div>
          {receipt.summary.products && receipt.summary.products.length > 0 && (
            <div className="pt-2.5 border-t border-[#C5A36A]/40 space-y-1">
              <span className="text-[#5C5149] block">Selected Products &amp; Quantities</span>
              <ul className="space-y-1 type-meta font-medium text-[#25201C]">
                {receipt.summary.products.map((prod) => (
                  <li key={prod}>{prod}</li>
                ))}
              </ul>
            </div>
          )}
          {receipt.summary.notes && (
            <div className="pt-2.5 border-t border-[#C5A36A]/40 space-y-1">
              <span className="text-[#5C5149] block">Product Requirements</span>
              <p className="type-meta text-[#25201C]/85">{receipt.summary.notes}</p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            idempotencyKeyRef.current = generateIdempotencyKey();
            setReceipt(null);
            setErrorMsg(null);
          }}
          className="ri-btn-secondary"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="ri-panel p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-1.5 pb-4 border-b border-[#C5A36A]/35">
        <p className="type-kicker-sm text-[#8B4937]">Trade &amp; Wholesale Request</p>
        <h3 className="type-subsection-title text-[#54251F]">
          Send a Trade Enquiry
        </h3>
        <p className="type-body-sm text-[#25201C]/85">
          Fields marked * help our Hyderabad desk share the right price list and dispatch options.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="bg-[#8B4937]/10 border border-[#8B4937]/35 text-[#54251F] rounded-[2px] px-4 py-3 type-body-sm font-medium"
        >
          {errorMsg}
        </div>
      )}

      {/* Selected Product Items with Quantity Controls */}
      {!compact && enquiryItems.length > 0 && (
        <div className="border border-[#C5A36A]/55 rounded-[2px] bg-[#E8D4B8] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="type-kicker-sm text-[#8B4937]">
              Products in Your Enquiry List ({enquiryItems.length})
            </span>
            <button
              type="button"
              onClick={onClearShortlist}
              className="type-btn-sm text-[#8B4937] hover:text-[#54251F] hover:underline cursor-pointer"
            >
              Clear list
            </button>
          </div>

          <div className="divide-y divide-[#C5A36A]/35 bg-[#FFFFFF] border border-[#C5A36A]/45 rounded-[2px]">
            {enquiryItems.map((item) => (
              <div
                key={item.productId}
                className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 type-body-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[#54251F] truncate">{item.productName}</p>
                  <p className="type-meta text-[#5C5149]">
                    {item.brandName} · {item.subcategory}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {onUpdateEnquiryQty && (
                    <div className="inline-flex items-center border border-[#C5A36A]/60 rounded-[2px] bg-[#F5EBDD]">
                      <button
                        type="button"
                        aria-label={`Decrease quantity for ${item.productName}`}
                        onClick={() => {
                          if (item.quantity <= 1 && onRemoveEnquiryItem) {
                            onRemoveEnquiryItem(item.productId);
                          } else {
                            onUpdateEnquiryQty(item.productId, Math.max(1, item.quantity - 1));
                          }
                        }}
                        className="w-7 h-7 inline-flex items-center justify-center text-[#25201C] hover:bg-[#E8D4B8] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={9999}
                        value={item.quantity}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          if (Number.isFinite(val) && val >= 1) {
                            onUpdateEnquiryQty(item.productId, val);
                          }
                        }}
                        aria-label={`Quantity for ${item.productName}`}
                        className="w-11 text-center bg-transparent type-mono-index text-[#25201C] focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label={`Increase quantity for ${item.productName}`}
                        onClick={() => onUpdateEnquiryQty(item.productId, item.quantity + 1)}
                        className="w-7 h-7 inline-flex items-center justify-center text-[#25201C] hover:bg-[#E8D4B8] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  {onRemoveEnquiryItem && (
                    <button
                      type="button"
                      aria-label={`Remove ${item.productName}`}
                      onClick={() => onRemoveEnquiryItem(item.productId)}
                      className="w-7 h-7 inline-flex items-center justify-center text-[#5C5149] hover:text-[#8B4937] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <label className="block space-y-1.5">
          <span className="block type-label text-[#25201C]">Name *</span>
          <input
            type="text"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder="Your full name"
            className="ri-input"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="block type-label text-[#25201C]">City *</span>
          <input
            type="text"
            required
            value={cityState}
            onChange={(e) => setCityState(e.target.value)}
            placeholder="e.g. Hyderabad, Telangana"
            className="ri-input"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="block type-label text-[#25201C]">Business Name *</span>
          <input
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="e.g. Deccan Gourmet Retail"
            className="ri-input"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="block type-label text-[#25201C]">Business Type *</span>
          <select
            value={buyerType}
            onChange={(e) => setBuyerType(e.target.value)}
            className="ri-input"
          >
            {BUYER_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="block type-label text-[#25201C]">Phone / WhatsApp *</span>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXX XXXXX"
            className="ri-input"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="block type-label text-[#25201C]">Business Email *</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="buyer@company.com"
            className="ri-input"
          />
        </label>
      </div>

      {/* Interested Brand Selector (All 9 Brands) */}
      <div className="space-y-2.5">
        <span className="block type-label text-[#25201C]">Interested Brand(s) *</span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {CATALOGUE_BRANDS.map((brand) => {
            const active = selectedBrands.includes(brand.name);
            return (
              <button
                key={brand.slug}
                type="button"
                onClick={() => toggleBrand(brand.name)}
                aria-pressed={active}
                className={`px-3 py-2.5 rounded-[2px] type-btn-sm border text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A36A] ${
                  active
                    ? 'bg-[#8B4937] text-[#FFFFFF] border-[#8B4937]'
                    : 'bg-[#F5EBDD] text-[#25201C] border-[#C5A36A]/55 hover:border-[#8B4937] hover:bg-[#E8D4B8]'
                }`}
              >
                {brand.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick-Add Individual Catalogue SKUs */}
      {!compact && onAddToEnquiry && (
        <div className="space-y-2.5">
          <span className="block type-label text-[#25201C]">
            Add Specific Products to Enquiry (Optional)
          </span>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#5C5149] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={skuSearch}
              onChange={(e) => setSkuSearch(e.target.value)}
              placeholder={`Search any of ${CATALOGUE_PRODUCTS.length} products to add (e.g. Kunafa, Konafetto, Relish Oat)...`}
              className="ri-input pl-9 pr-3.5 py-2 text-xs sm:text-sm"
            />
          </div>

          {matchingQuickAddProducts.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {matchingQuickAddProducts.map((prod) => (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => onAddToEnquiry(prod, 1)}
                  className="inline-flex items-center gap-1 max-w-full px-2.5 py-1.5 rounded-[2px] bg-[#F5EBDD] hover:bg-[#E8D4B8] border border-[#C5A36A]/55 hover:border-[#8B4937] type-btn-sm text-[#25201C] transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3 text-[#8B4937] shrink-0" />
                  <span className="truncate">
                    {prod.brandName}: {prod.name}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <label className="block space-y-1.5">
          <span className="block type-label text-[#25201C]">Monthly Volume (Optional)</span>
          <input
            type="text"
            value={monthlyVolume}
            onChange={(e) => setMonthlyVolume(e.target.value)}
            placeholder="e.g. 50 master cartons / monthly restock"
            className="ri-input"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="block type-label text-[#25201C]">
            Product Requirements (Optional)
          </span>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Price list request, preferred products or store count..."
            className="ri-input"
          />
        </label>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="ri-btn-primary flex-1"
        >
          {submitting ? 'Recording Enquiry...' : 'Submit Enquiry'}
        </button>

        <a
          href={whatsappPrefillUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackWhatsAppClick(sourceLabel, combinedBrands.join(', '))}
          className="ri-btn-secondary bg-[#F5EBDD]"
        >
          <MessageCircle className="w-4 h-4 text-[#8B4937]" strokeWidth={1.6} />
          <span>WhatsApp Us</span>
        </a>
      </div>
    </form>
  );
}
