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
  isValidEmail,
  isValidPhone,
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
    label: 'International Brand Partner (Principal / Exporter)',
    value: 'International Brand Partner',
  },
  {
    label: 'Institution (Requires Applicability Verification)',
    value: 'Institution (Applicability Verification)',
  },
] as const;

interface BuyerDeskTrack {
  index: string;
  slug: string;
  value: string;
  shortTitle: string;
  subtitle: string;
  deskHeadline: string;
  deskNote: string;
  accent: 'espresso' | 'burgundy';
}

const BUYER_DESK_TRACKS: readonly BuyerDeskTrack[] = [
  {
    index: '01',
    slug: 'retailer',
    value: 'Retailer / Supermarket',
    shortTitle: 'Retailer & Modern Trade',
    subtitle: 'Supermarkets, gourmet stores & specialty chains',
    deskHeadline: 'Modern Trade & Retail Assortment Desk',
    deskNote:
      'Share your store count, city, and selected brands to receive wholesale price lists, shelf pack specs, and Hyderabad dispatch timelines.',
    accent: 'espresso',
  },
  {
    index: '02',
    slug: 'distributor',
    value: 'Distributor / Wholesaler',
    shortTitle: 'Regional Distributor',
    subtitle: 'State wholesalers & sub-distribution partners',
    deskHeadline: 'Pan-India Wholesale & Distribution Desk',
    deskNote:
      'Join our 150+ distributor network across 25+ Indian states with master carton trade margins, multi-brand consolidation, and regional office support.',
    accent: 'espresso',
  },
  {
    index: '03',
    slug: 'horeca',
    value: 'HORECA Buyer',
    shortTitle: 'HORECA & Hospitality',
    subtitle: 'Hotels, cafés, bakeries & catering buyers',
    deskHeadline: 'Hospitality & Foodservice Supply Desk',
    deskNote:
      'Request recurring case schedules across imported beverages, biscuits, waffles, and confectionery tailored to your property or café group.',
    accent: 'espresso',
  },
  {
    index: '04',
    slug: 'brand-partner',
    value: 'International Brand Partner',
    shortTitle: 'International Brand Partner',
    subtitle: 'Global manufacturers & export principals',
    deskHeadline: 'Global Brand Entry & Representation Desk',
    deskNote:
      'Partner with Ratan Impex (Est. 2009 · FSSAI 10017047000778) for compliant Indian import clearance, warehousing, and structured distribution across 25+ states.',
    accent: 'burgundy',
  },
] as const;

function resolveInitialBuyerType(raw?: string | null): string {
  if (!raw) return BUYER_TYPE_OPTIONS[0].value;
  const normalized = raw.trim().toLowerCase();
  const matchedTrack = BUYER_DESK_TRACKS.find(
    (track) =>
      track.slug === normalized || track.value.toLowerCase() === normalized,
  );
  if (matchedTrack) return matchedTrack.value;
  if (normalized === 'institution') return 'Institution (Applicability Verification)';
  const exactOption = BUYER_TYPE_OPTIONS.find(
    (opt) => opt.value.toLowerCase() === normalized,
  );
  return exactOption ? exactOption.value : BUYER_TYPE_OPTIONS[0].value;
}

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
  initialBuyerType?: string | null;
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
  initialBuyerType,
  sourceLabel = 'enquire_form',
  compact = false,
}: TradeEnquiryFormProps) {
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [buyerType, setBuyerType] = useState<string>(() =>
    resolveInitialBuyerType(initialBuyerType),
  );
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

  type FieldErrorKey =
    | 'contactName'
    | 'cityState'
    | 'companyName'
    | 'phone'
    | 'email'
    | 'brands';
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldErrorKey, string>>>({});
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);

  const clearFieldError = (key: FieldErrorKey) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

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

  useEffect(() => {
    if (initialBuyerType) {
      setBuyerType(resolveInitialBuyerType(initialBuyerType));
    }
  }, [initialBuyerType]);

  const isBrandPartnerTrack = buyerType === 'International Brand Partner';
  const activeTrack =
    BUYER_DESK_TRACKS.find((track) => track.value === buyerType) ?? BUYER_DESK_TRACKS[0];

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
    clearFieldError('brands');
    setSelectedBrands((prev) =>
      prev.includes(brandName)
        ? prev.filter((b) => b !== brandName)
        : [...prev, brandName],
    );
  };

  const whatsappPrefillUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
    isBrandPartnerTrack
      ? `Hello Ratan Impex Pvt. Ltd., I am reaching out as an International Brand Partner regarding Indian market distribution${companyName.trim() ? ` for ${companyName.trim()}` : ''}${cityState.trim() ? ` (${cityState.trim()})` : ''}.`
      : `Hello Ratan Impex Pvt. Ltd., I would like to enquire as a ${buyerType} about wholesale trade for: ${combinedBrands.join(', ') || 'your brand portfolio'}${formattedProductsPayload.length > 0 ? ` | Products: ${formattedProductsPayload.join('; ')}` : ''}${cityState.trim() ? ` | City: ${cityState.trim()}` : ''}.`,
  )}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setErrorMsg(null);
    const nextFieldErrors: Partial<Record<FieldErrorKey, string>> = {};
    if (contactName.trim().length < 2) {
      nextFieldErrors.contactName = 'Enter a contact person name (at least 2 characters).';
    }
    if (cityState.trim().length < 2) {
      nextFieldErrors.cityState = isBrandPartnerTrack
        ? 'Enter your headquarters city and country.'
        : 'Enter your delivery city and state.';
    }
    if (companyName.trim().length < 2) {
      nextFieldErrors.companyName = isBrandPartnerTrack
        ? 'Enter your brand or manufacturer company name.'
        : 'Enter your registered business or store name.';
    }
    if (!isValidPhone(phone.trim())) {
      nextFieldErrors.phone =
        'Enter a valid phone or WhatsApp number (8 to 15 digits).';
    }
    if (!isValidEmail(email.trim())) {
      nextFieldErrors.email =
        'Enter a valid business email address (for example, buyer@company.com).';
    }
    if (combinedBrands.length === 0 && !isBrandPartnerTrack) {
      nextFieldErrors.brands = 'Select at least one brand from our portfolio.';
    }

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
    if (!clientValidation.ok || Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      const missingCount = Object.keys(nextFieldErrors).length;
      setErrorMsg(
        missingCount > 1
          ? `Please review the ${missingCount} highlighted fields below so we can process your enquiry.`
          : clientValidation.ok
            ? 'Please review the highlighted field below before submitting.'
            : clientValidation.error,
      );
      return;
    }
    setFieldErrors({});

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
      <div className="ri-panel border-[#B49A70] p-7 sm:p-9 space-y-6">
        <div className="flex items-start gap-3.5">
          <CheckCircle2 className="w-7 h-7 text-[#28231F] shrink-0 mt-0.5" strokeWidth={1.6} />
          <div className="space-y-1.5">
            <p className="type-mono-index text-[#7A633E]">
              Reference: {receipt.referenceId}
            </p>
            <h3 className="type-subsection-title text-[#28231F]">
              Thank you! Your enquiry has been recorded.
            </h3>
            <p className="type-body-sm text-[#28231F]/85">
              Thank you, {receipt.summary.contactName}. Your trade enquiry for{' '}
              <span className="font-semibold text-[#28231F]">{receipt.summary.companyName}</span> has
              been saved under reference{' '}
              <span className="font-semibold text-[#28231F]">{receipt.referenceId}</span>.
            </p>
          </div>
        </div>

        {/* WhatsApp Action & Clear Manual Send Explanation */}
        <div className="bg-[#F4EFE5] border border-[#B49A70]/42 rounded-[2px] p-5 space-y-4">
          <div className="space-y-1.5">
            <p className="type-kicker-sm text-[#7A633E]">
              Next Step — Send via WhatsApp
            </p>
            <p className="type-body-sm text-[#28231F]">
              WhatsApp is ready with your enquiry details. Please press Send in WhatsApp to share
              your enquiry directly with our trade team.
            </p>
            {receipt.whatsappLaunchState === 'blocked' && (
              <p className="type-meta text-[#645A52]">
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
            <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.6} />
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
              ? 'bg-[#F4EFE5] border-[#B49A70]/42 text-[#28231F]'
              : 'bg-[#E7DDCC] border-[#B49A70] text-[#28231F]'
          }`}
        >
          {receipt.emailStatus.sent ? (
            <MailCheck className="w-4 h-4 text-[#7A633E] shrink-0 mt-0.5" strokeWidth={1.6} />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#651F2D] shrink-0 mt-0.5" strokeWidth={1.6} />
          )}
          <p>
            {receipt.emailStatus.sent
              ? `An acknowledgement email with your reference ID has been sent to ${receipt.summary.email}.`
              : `Your enquiry is recorded in our system, though the automatic acknowledgement email to ${receipt.summary.email} could not be sent right now. Our team can still follow up with you directly, or you can message us on WhatsApp above.`}
          </p>
        </div>

        {/* Recorded Enquiry Summary */}
        <div className="bg-[#F4EFE5] border border-[#B49A70]/36 rounded-[2px] p-5 space-y-2.5 type-body-sm">
          <div className="flex justify-between gap-4">
            <span className="text-[#645A52]">Business Name</span>
            <span className="font-medium text-[#28231F] text-right">
              {receipt.summary.companyName}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#645A52]">Business Type</span>
            <span className="font-medium text-[#28231F] text-right">
              {receipt.summary.buyerType}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#645A52]">City</span>
            <span className="font-medium text-[#28231F] text-right">
              {receipt.summary.cityState}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#645A52]">Phone / Email</span>
            <span className="font-medium text-[#28231F] text-right">
              {receipt.summary.phone} · {receipt.summary.email}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#645A52]">
              {receipt.summary.buyerType === 'International Brand Partner'
                ? 'Portfolio Benchmarks'
                : 'Interested Brands'}
            </span>
            <span className="font-medium text-[#28231F] text-right">
              {receipt.summary.brands.length > 0
                ? receipt.summary.brands.join(', ')
                : 'New Brand Representation'}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-[#645A52]">Monthly Volume</span>
            <span className="font-medium text-[#28231F] text-right">
              {receipt.summary.monthlyVolume || 'Not specified'}
            </span>
          </div>
          {receipt.summary.products && receipt.summary.products.length > 0 && (
            <div className="pt-2.5 border-t border-[#B49A70]/32 space-y-1">
              <span className="text-[#645A52] block">Selected Products &amp; Quantities</span>
              <ul className="space-y-1 type-meta font-medium text-[#28231F]">
                {receipt.summary.products.map((prod) => (
                  <li key={prod}>{prod}</li>
                ))}
              </ul>
            </div>
          )}
          {receipt.summary.notes && (
            <div className="pt-2.5 border-t border-[#B49A70]/32 space-y-1">
              <span className="text-[#645A52] block">Product Requirements</span>
              <p className="type-meta text-[#28231F]/85">{receipt.summary.notes}</p>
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
      noValidate
      onSubmit={handleSubmit}
      className="bg-[#FAF7F1] border border-[#B49A70]/36 rounded-[2px] p-6 sm:p-8 space-y-6"
    >
      <div className="space-y-4 pb-5 border-b border-[#B49A70]/28">
        <div className="space-y-1.5">
          <p className="type-kicker-sm text-[#7A633E]">
            {isBrandPartnerTrack
              ? 'International Brand Principal Desk'
              : 'Segmented Trade & Wholesale Desk'}
          </p>
          <h3 className="type-subsection-title text-[#28231F]">
            {activeTrack.deskHeadline}
          </h3>
          <p className="type-body-sm text-[#645A52]">{activeTrack.deskNote}</p>
        </div>

        {/* 4-Track Architectural Buyer Segmentation Selector */}
        {!compact && (
          <div className="space-y-2 pt-1">
            <span className="block type-meta uppercase tracking-[0.16em] text-[#7A633E]">
              Select Your Trade Track
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BUYER_DESK_TRACKS.map((track) => {
                const isSelected = buyerType === track.value;
                const activeClasses =
                  track.accent === 'burgundy'
                    ? 'bg-[#651F2D] text-[#FAF7F1] border-[#651F2D] shadow-[0_10px_24px_-16px_rgba(101,31,45,0.7)]'
                    : 'bg-[#1D1916] text-[#FAF7F1] border-[#1D1916] shadow-[0_10px_24px_-16px_rgba(29,25,22,0.65)]';
                return (
                  <button
                    key={track.slug}
                    type="button"
                    onClick={() => {
                      setBuyerType(track.value);
                      if (track.value === 'International Brand Partner') {
                        clearFieldError('brands');
                      }
                    }}
                    aria-pressed={isSelected}
                    className={`text-left px-3.5 py-3 rounded-[2px] border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B49A70] ${
                      isSelected
                        ? activeClasses
                        : 'bg-[#F4EFE5] text-[#28231F] border-[#B49A70]/42 hover:border-[#28231F] hover:bg-[#E7DDCC]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-mono tracking-[0.2em] ${
                          isSelected ? 'text-[#CDB994]' : 'text-[#7A633E]'
                        }`}
                      >
                        {track.index}
                      </span>
                      {isSelected && (
                        <span className="text-[9.5px] font-mono uppercase tracking-[0.16em] text-[#CDB994]">
                          Active Track
                        </span>
                      )}
                    </div>
                    <p
                      className={`font-display text-[17px] leading-snug mt-1 ${
                        isSelected ? 'text-[#FAF7F1]' : 'text-[#28231F]'
                      }`}
                    >
                      {track.shortTitle}
                    </p>
                    <p
                      className={`text-[11.5px] leading-snug mt-0.5 ${
                        isSelected ? 'text-[#E7DDCC]/85' : 'text-[#645A52]'
                      }`}
                    >
                      {track.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="bg-[#651F2D]/8 border border-[#651F2D]/38 text-[#651F2D] rounded-[2px] px-4 py-3.5 flex items-start gap-2.5 type-body-sm font-medium"
        >
          <AlertCircle className="w-4 h-4 text-[#651F2D] shrink-0 mt-0.5" strokeWidth={1.7} />
          <div>
            <p className="font-semibold text-[#651F2D]">Action required before submitting</p>
            <p className="text-[#651F2D] font-normal mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Selected Product Items with Quantity Controls */}
      {!compact && enquiryItems.length > 0 && (
        <div className="border border-[#B49A70]/42 rounded-[2px] bg-[#F4EFE5] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="type-kicker-sm text-[#7A633E] tabular-nums">
              Shortlisted Products ({enquiryItems.length})
            </span>
            <button
              type="button"
              onClick={onClearShortlist}
              className="type-btn-sm whitespace-nowrap text-[#651F2D] hover:text-[#28231F] underline underline-offset-4 cursor-pointer"
            >
              Clear list
            </button>
          </div>

          <div className="divide-y divide-[#B49A70]/28 bg-[#FAF7F1] border border-[#B49A70]/36 rounded-[2px]">
            {enquiryItems.map((item) => (
              <div
                key={item.productId}
                className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 type-body-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[#28231F] truncate">{item.productName}</p>
                  <p className="type-meta text-[#645A52]">
                    {item.brandName} · {item.subcategory}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {onUpdateEnquiryQty && (
                    <div className="inline-flex items-center border border-[#B49A70]/48 rounded-[2px] bg-[#F4EFE5]">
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
                        className="w-8 h-8 inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] cursor-pointer"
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
                        className="w-11 text-center bg-transparent type-mono-index text-[#28231F] focus-visible:outline-2 focus-visible:outline-[#B49A70] focus-visible:outline-offset-[-2px]"
                      />
                      <button
                        type="button"
                        aria-label={`Increase quantity for ${item.productName}`}
                        onClick={() => onUpdateEnquiryQty(item.productId, item.quantity + 1)}
                        className="w-8 h-8 inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] cursor-pointer"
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
                      className="w-8 h-8 inline-flex items-center justify-center text-[#645A52] hover:text-[#651F2D] cursor-pointer"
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
          <span className="block type-label text-[#28231F]">Name *</span>
          <input
            type="text"
            required
            aria-invalid={Boolean(fieldErrors.contactName)}
            aria-describedby={fieldErrors.contactName ? 'err-contactName' : undefined}
            value={contactName}
            onChange={(e) => {
              setContactName(e.target.value);
              clearFieldError('contactName');
            }}
            placeholder="Your full name"
            className={`ri-input ${fieldErrors.contactName ? 'border-[#651F2D] bg-[#651F2D]/[0.03]' : ''}`}
          />
          {fieldErrors.contactName && (
            <p id="err-contactName" role="alert" className="type-meta text-[#651F2D] font-medium">
              {fieldErrors.contactName}
            </p>
          )}
        </label>

        <label className="block space-y-1.5">
          <span className="block type-label text-[#28231F]">
            {isBrandPartnerTrack ? 'City & Country *' : 'City *'}
          </span>
          <input
            type="text"
            required
            aria-invalid={Boolean(fieldErrors.cityState)}
            aria-describedby={fieldErrors.cityState ? 'err-cityState' : undefined}
            value={cityState}
            onChange={(e) => {
              setCityState(e.target.value);
              clearFieldError('cityState');
            }}
            placeholder={
              isBrandPartnerTrack
                ? 'e.g. Milan, Italy or Kuala Lumpur, Malaysia'
                : 'e.g. Hyderabad, Telangana'
            }
            className={`ri-input ${fieldErrors.cityState ? 'border-[#651F2D] bg-[#651F2D]/[0.03]' : ''}`}
          />
          {fieldErrors.cityState && (
            <p id="err-cityState" role="alert" className="type-meta text-[#651F2D] font-medium">
              {fieldErrors.cityState}
            </p>
          )}
        </label>

        <label className="block space-y-1.5">
          <span className="block type-label text-[#28231F]">
            {isBrandPartnerTrack ? 'Brand / Manufacturer Name *' : 'Business Name *'}
          </span>
          <input
            type="text"
            required
            aria-invalid={Boolean(fieldErrors.companyName)}
            aria-describedby={fieldErrors.companyName ? 'err-companyName' : undefined}
            value={companyName}
            onChange={(e) => {
              setCompanyName(e.target.value);
              clearFieldError('companyName');
            }}
            placeholder={
              isBrandPartnerTrack
                ? 'e.g. Heritage Confectionery Exports Ltd.'
                : 'e.g. Deccan Gourmet Retail'
            }
            className={`ri-input ${fieldErrors.companyName ? 'border-[#651F2D] bg-[#651F2D]/[0.03]' : ''}`}
          />
          {fieldErrors.companyName && (
            <p id="err-companyName" role="alert" className="type-meta text-[#651F2D] font-medium">
              {fieldErrors.companyName}
            </p>
          )}
        </label>

        <label className="block space-y-1.5">
          <span className="block type-label text-[#28231F]">Business Type *</span>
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
          <span className="block type-label text-[#28231F]">Phone / WhatsApp *</span>
          <input
            type="tel"
            required
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? 'err-phone' : undefined}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearFieldError('phone');
            }}
            placeholder="+91 98XXX XXXXX"
            className={`ri-input ${fieldErrors.phone ? 'border-[#651F2D] bg-[#651F2D]/[0.03]' : ''}`}
          />
          {fieldErrors.phone && (
            <p id="err-phone" role="alert" className="type-meta text-[#651F2D] font-medium">
              {fieldErrors.phone}
            </p>
          )}
        </label>

        <label className="block space-y-1.5">
          <span className="block type-label text-[#28231F]">Business Email *</span>
          <input
            type="email"
            required
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'err-email' : undefined}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError('email');
            }}
            placeholder="buyer@company.com"
            className={`ri-input ${fieldErrors.email ? 'border-[#651F2D] bg-[#651F2D]/[0.03]' : ''}`}
          />
          {fieldErrors.email && (
            <p id="err-email" role="alert" className="type-meta text-[#651F2D] font-medium">
              {fieldErrors.email}
            </p>
          )}
        </label>
      </div>

      {/* Interested Brand Selector (All 12 Brands) */}
      <div className="space-y-2.5">
        <span className="block type-label text-[#28231F]">
          {isBrandPartnerTrack
            ? 'Adjacent Portfolio Benchmarks (Optional)'
            : 'Interested Brand(s) *'}
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {CATALOGUE_BRANDS.map((brand) => {
            const active = selectedBrands.includes(brand.name);
            return (
              <button
                key={brand.slug}
                type="button"
                onClick={() => toggleBrand(brand.name)}
                aria-pressed={active}
                className={`min-h-[42px] px-3 py-2 rounded-[2px] type-btn-sm whitespace-nowrap truncate border text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B49A70] ${
                  active
                    ? 'bg-[#28231F] text-[#FAF7F1] border-[#28231F]'
                    : 'bg-[#F4EFE5] text-[#28231F] border-[#B49A70]/42 hover:border-[#28231F] hover:bg-[#E7DDCC]'
                }`}
              >
                {brand.name}
              </button>
            );
          })}
        </div>
        {fieldErrors.brands && (
          <p role="alert" className="type-meta text-[#651F2D] font-medium">
            {fieldErrors.brands}
          </p>
        )}
      </div>

      {/* Quick-Add Individual Catalogue SKUs */}
      {!compact && onAddToEnquiry && (
        <div className="space-y-2.5">
          <span className="block type-label text-[#28231F]">
            Add Specific Products to Enquiry (Optional)
          </span>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#645A52] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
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
                  className="inline-flex items-center gap-1 max-w-full px-2.5 py-1.5 rounded-[2px] bg-[#F4EFE5] hover:bg-[#E7DDCC] border border-[#B49A70]/42 hover:border-[#28231F] type-btn-sm text-[#28231F] transition-colors cursor-pointer"
                >
                  <Plus className="w-3 h-3 text-[#7A633E] shrink-0" />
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
          <span className="block type-label text-[#28231F]">
            {isBrandPartnerTrack
              ? 'Estimated Launch / Container Volume (Optional)'
              : 'Monthly Volume (Optional)'}
          </span>
          <input
            type="text"
            value={monthlyVolume}
            onChange={(e) => setMonthlyVolume(e.target.value)}
            placeholder={
              isBrandPartnerTrack
                ? 'e.g. 20ft FCL trial shipment / quarterly container'
                : 'e.g. 50 master cartons / monthly restock'
            }
            className="ri-input"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="block type-label text-[#28231F]">
            {isBrandPartnerTrack
              ? 'Brand Profile & Market Entry Notes (Optional)'
              : 'Product Requirements (Optional)'}
          </span>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={
              isBrandPartnerTrack
                ? 'Origin country, SKU count, shelf life & export readiness...'
                : 'Price list request, preferred products or store count...'
            }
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
          className="ri-btn-secondary"
        >
          <MessageCircle className="w-4 h-4 text-[#7A633E]" strokeWidth={1.6} />
          <span>WhatsApp Us</span>
        </a>
      </div>
    </form>
  );
}
