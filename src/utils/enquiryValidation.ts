export const RATAN_IMPEX_WHATSAPP_BASE = 'https://wa.me/918074705165';

export const ALLOWED_BUYER_TYPES = [
  'Retailer / Supermarket',
  'Distributor / Wholesaler',
  'HORECA Buyer',
  'Institution (Applicability Verification)',
  'International Brand Partner',
] as const;

export const ALLOWED_BRAND_NAMES = [
  'Chiko',
  'Momelto',
  'Roshen',
  "Julie's",
  'Nabil',
  'Koko Kraft',
  'Captain Dolphin',
  'Milami Fudge',
  'Bika',
  'Alicafé',
  'Coco Royal',
  'Milami Jelly Drink',
  'Milami',
] as const;

const ALLOWED_BUYER_TYPE_SET = new Set<string>(ALLOWED_BUYER_TYPES);
const ALLOWED_BRAND_SET = new Set<string>(ALLOWED_BRAND_NAMES);

export interface ValidatedEnquiryPayload {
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
  idempotencyKey?: string;
}

export type ValidationOutcome =
  | { ok: true; data: ValidatedEnquiryPayload }
  | { ok: false; error: string };

export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^0-9]/g, '');
  return digits.length >= 8 && digits.length <= 15 && /^[+0-9()\s-]+$/.test(phone);
}

export function validateEnquiryPayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Invalid enquiry payload.' };
  }

  const raw = body as Record<string, unknown>;
  const companyName = sanitizeText(raw.companyName, 140);
  const contactName = sanitizeText(raw.contactName, 100);
  const buyerType = sanitizeText(raw.buyerType, 60);
  const cityState = sanitizeText(raw.cityState, 120);
  const phone = sanitizeText(raw.phone, 32);
  const email = sanitizeText(raw.email, 160);
  const monthlyVolume = sanitizeText(raw.monthlyVolume, 80);
  const notes = sanitizeText(raw.notes, 1000);
  const idempotencyKey = sanitizeText(raw.idempotencyKey, 128);

  const rawBrands: unknown[] = Array.isArray(raw.brands) ? raw.brands : [];
  const brands = Array.from(
    new Set(
      rawBrands
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter((item) => ALLOWED_BRAND_SET.has(item)),
    ),
  );

  const rawProducts: unknown[] = Array.isArray(raw.products) ? raw.products : [];
  const products = Array.from(
    new Set(
      rawProducts
        .filter((item): item is string => typeof item === 'string')
        .map((item) => sanitizeText(item, 160))
        .filter(Boolean),
    ),
  ).slice(0, 60);

  if (contactName.length < 2) {
    return { ok: false, error: 'Please enter a contact person name (at least 2 characters).' };
  }
  if (cityState.length < 2) {
    return { ok: false, error: 'Please provide your delivery city and state (or country).' };
  }
  if (companyName.length < 2) {
    return { ok: false, error: 'Please enter your registered business or store name.' };
  }
  if (!ALLOWED_BUYER_TYPE_SET.has(buyerType)) {
    return { ok: false, error: 'Please select a valid business type.' };
  }
  if (!isValidPhone(phone)) {
    return {
      ok: false,
      error: 'Please enter a valid phone or WhatsApp number (8 to 15 digits).',
    };
  }
  if (!isValidEmail(email)) {
    return { ok: false, error: 'Please enter a valid business email address.' };
  }
  if (brands.length === 0 && buyerType !== 'International Brand Partner') {
    return { ok: false, error: 'Please select at least one brand from our portfolio.' };
  }

  return {
    ok: true,
    data: {
      companyName,
      contactName,
      buyerType,
      cityState,
      phone,
      email,
      brands,
      products,
      monthlyVolume: monthlyVolume || 'Not specified',
      notes,
      idempotencyKey: idempotencyKey || undefined,
    },
  };
}

export interface WhatsAppEnquiryDetails {
  referenceId: string;
  contactName: string;
  companyName: string;
  cityState: string;
  buyerType: string;
  phone: string;
  email: string;
  brands: string[];
  products: string[];
  monthlyVolume?: string;
  notes?: string;
}

export function buildWhatsAppEnquiryMessage(details: WhatsAppEnquiryDetails): string {
  const productsBlock =
    details.products.length > 0
      ? details.products.map((item) => `- ${item}`).join('\n')
      : '- General portfolio enquiry (no specific products selected)';

  const volumeText =
    details.monthlyVolume && details.monthlyVolume.trim()
      ? details.monthlyVolume.trim()
      : 'Not specified';

  const requirementsText =
    details.notes && details.notes.trim() ? details.notes.trim() : 'Not specified';

  const brandsText =
    details.brands.length > 0
      ? details.brands.join(', ')
      : details.buyerType === 'International Brand Partner'
        ? 'New International Brand Representation'
        : 'General Portfolio';

  return [
    'Hello Team Ratan Impex,',
    '',
    'Please find my trade enquiry details below:',
    '',
    `Enquiry Reference: ${details.referenceId}`,
    `Customer Name: ${details.contactName}`,
    `Business Name: ${details.companyName}`,
    `City: ${details.cityState}`,
    `Business Type: ${details.buyerType}`,
    `Phone: ${details.phone}`,
    `Email: ${details.email}`,
    `Selected Brands: ${brandsText}`,
    'Selected Products & Quantities:',
    productsBlock,
    `Monthly Volume: ${volumeText}`,
    `Product Requirements: ${requirementsText}`,
  ].join('\n');
}

export function buildWhatsAppEnquiryUrl(details: WhatsAppEnquiryDetails): string {
  const message = buildWhatsAppEnquiryMessage(details);
  return `${RATAN_IMPEX_WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
}
