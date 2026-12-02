export type AnalyticsEventName =
  | 'page_view'
  | 'whatsapp_click'
  | 'quote_request_click'
  | 'generate_lead'
  | 'brand_shortlist_toggle'
  | 'brand_view'
  | 'scrolly_product_switch'
  | 'phone_click'
  | 'email_click';

export type AnalyticsParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/i;
let gaInitialized = false;

function getMeasurementId(): string | null {
  const raw = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return GA_MEASUREMENT_ID_PATTERN.test(trimmed) ? trimmed : null;
}

function ensureGtagQueue(): void {
  if (typeof window === 'undefined') return;
  if (!Array.isArray(window.dataLayer)) {
    window.dataLayer = [];
  }
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer.push(args);
    };
  }
}

export function initGA4(): void {
  if (typeof window === 'undefined' || gaInitialized) return;
  gaInitialized = true;
  ensureGtagQueue();

  const measurementId = getMeasurementId();
  if (!measurementId) return;

  const existingScript = document.querySelector(
    `script[data-ga4-id="${measurementId}"]`,
  );
  if (!existingScript) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.setAttribute('data-ga4-id', measurementId);
    document.head.appendChild(script);
  }

  window.gtag?.('js', new Date());
  window.gtag?.('config', measurementId, {
    send_page_view: false,
  });
}

export function trackEvent(
  eventName: AnalyticsEventName,
  params: AnalyticsParams = {},
): void {
  if (typeof window === 'undefined') return;
  ensureGtagQueue();

  const cleanParams: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      cleanParams[key] = value;
    }
  }

  window.gtag?.('event', eventName, cleanParams);
}

export function trackPageView(pagePath: string, pageTitle?: string): void {
  if (typeof window === 'undefined') return;
  trackEvent('page_view', {
    page_path: pagePath || '/',
    page_location: window.location.href,
    page_title: pageTitle || document.title,
  });
}

export function trackWhatsAppClick(source: string, brandContext?: string): void {
  trackEvent('whatsapp_click', {
    event_category: 'engagement',
    source_location: source,
    brand_context: brandContext || 'general',
  });
}

export function trackQuoteRequestClick(source: string, brands: string[] = []): void {
  trackEvent('quote_request_click', {
    event_category: 'conversion_intent',
    source_location: source,
    brands_selected: brands.join(', ') || 'none',
    brand_count: brands.length,
  });
}

export function trackEnquirySubmit(
  buyerType: string,
  brands: string[],
  referenceId: string,
): void {
  trackEvent('generate_lead', {
    event_category: 'lead_submission',
    buyer_channel: buyerType,
    brands_selected: brands.join(', '),
    brand_count: brands.length,
    reference_id: referenceId,
  });
}

export function trackBrandShortlistToggle(
  brandName: string,
  action: 'added' | 'removed',
  totalShortlisted: number,
): void {
  trackEvent('brand_shortlist_toggle', {
    event_category: 'portfolio_interaction',
    brand_name: brandName,
    shortlist_action: action,
    total_shortlisted: totalShortlisted,
  });
}

export function trackBrandView(brandSlug: string, brandName: string): void {
  trackEvent('brand_view', {
    event_category: 'portfolio_interaction',
    brand_slug: brandSlug,
    brand_name: brandName,
  });
}

export function trackScrollyProductSwitch(
  productId: string,
  productName: string,
  method: 'arrow' | 'pill' | 'next_cta',
): void {
  trackEvent('scrolly_product_switch', {
    event_category: 'scrollytelling',
    product_id: productId,
    product_name: productName,
    switch_method: method,
  });
}

export function trackPhoneClick(source: string): void {
  trackEvent('phone_click', {
    event_category: 'contact',
    source_location: source,
  });
}

export function trackEmailClick(source: string): void {
  trackEvent('email_click', {
    event_category: 'contact',
    source_location: source,
  });
}
