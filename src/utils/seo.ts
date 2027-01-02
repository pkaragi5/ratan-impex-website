import { COMPANY_INFO } from '../data/company';

const DEFAULT_PREVIEW_IMAGE = '/assets/aistudio/image_83756e52.webp';
const DEFAULT_PREVIEW_ALT =
  'Ratan Impex Pvt. Ltd. — International confectionery, biscuits and beverages portfolio';

interface SeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  imagePath: string;
  imageAlt: string;
  productJsonLd?: {
    name: string;
    brandName: string;
    description: string;
    category: string;
    image?: string;
  };
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function upsertJsonLd(data: unknown): void {
  if (typeof document === 'undefined') return;
  const id = 'ratan-impex-structured-data';
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function resolveStaticRouteSeo(pathname: string): SeoConfig {
  if (pathname === '/our-products' || pathname === '/products' || pathname === '/brands') {
    return {
      title: 'Our Products | Ratan Impex Pvt. Ltd. — International Brand Collections',
      description:
        "Select from international FMCG brands distributed across India by Ratan Impex Pvt. Ltd.: Chiko, Roshen, Julie's, Nabil, Captain Dolphin, Koko Kraft, Bika, Coco Royal, Milami, Alicafé and Momelto.",
      canonicalPath: '/our-products/',
      imagePath: '/assets/showcase/roshen-konafetto-1kg.webp',
      imageAlt: 'International confectionery and biscuit collections distributed by Ratan Impex Pvt. Ltd.',
    };
  }

  if (pathname === '/about' || pathname === '/about-us') {
    return {
      title: 'Who We Are | Ratan Impex Pvt. Ltd. — Est. 2009',
      description:
        'Founded in Hyderabad in 2009, Ratan Impex Pvt. Ltd. imports and distributes international confectionery, biscuits and beverages to businesses across India.',
      canonicalPath: '/about-us',
      imagePath: '/assets/aistudio/image_83756e52.webp',
      imageAlt: 'Ratan Impex Pvt. Ltd. international product portfolio showcase',
    };
  }

  if (pathname === '/our-team' || pathname === '/team') {
    return {
      title: 'Our Team | Ratan Impex Pvt. Ltd. — Leadership, Sales & Logistics',
      description:
        'Meet the operating teams behind Ratan Impex Pvt. Ltd. in Hyderabad—spanning leadership, trade partnerships, supply chain, and regulatory quality compliance across India.',
      canonicalPath: '/our-team/',
      imagePath: '/assets/aistudio/image_83756e52.webp',
      imageAlt: 'Ratan Impex Pvt. Ltd. Hyderabad leadership, sales and supply chain divisions',
    };
  }

  if (pathname === '/our-network' || pathname === '/distribution') {
    return {
      title: 'Our Network | Ratan Impex Pvt. Ltd. — Global Brands, Hyderabad Destination',
      description:
        'Explore the six countries of origin behind Ratan Impex’s international brands converging in Hyderabad, Telangana, India.',
      canonicalPath: '/our-network/',
      imagePath: '/assets/aistudio/image_83756e52.webp',
      imageAlt: 'Global sourcing corridors and pan-India distribution hub in Hyderabad',
    };
  }

  if (pathname === '/gallery') {
    return {
      title: 'Gallery | Ratan Impex Pvt. Ltd. — Product & Distribution Visuals',
      description:
        'Browse packaging photography, featured brand showcases, and Hyderabad distribution operations from Ratan Impex Pvt. Ltd.',
      canonicalPath: '/gallery/',
      imagePath: '/assets/showcase/nabil-digestive.webp',
      imageAlt: 'Ratan Impex Pvt. Ltd. product photography and distribution showroom gallery',
    };
  }

  if (pathname === '/enquire' || pathname === '/contact') {
    return {
      title: 'Contact Us | Ratan Impex Pvt. Ltd.',
      description:
        'Request trade pricing, brand catalogues or distribution partnerships with Ratan Impex Pvt. Ltd. in Hyderabad. Supplying across India Monday to Saturday.',
      canonicalPath: '/contact/',
      imagePath: '/assets/ratan-impex-logo.webp',
      imageAlt: 'Ratan Impex Pvt. Ltd. — Hyderabad Trade Desk contact and wholesale enquiry',
    };
  }

  if (pathname === '/privacy-policy') {
    return {
      title: 'Privacy Policy | Ratan Impex Pvt. Ltd.',
      description:
        'Privacy notice explaining how Ratan Impex Pvt. Ltd. handles B2B trade enquiry contact information submitted through our website.',
      canonicalPath: '/privacy-policy',
      imagePath: '/assets/ratan-impex-logo.webp',
      imageAlt: 'Ratan Impex Pvt. Ltd. Privacy Policy',
    };
  }

  if (pathname === '/terms-and-conditions') {
    return {
      title: 'Terms & Conditions | Ratan Impex Pvt. Ltd.',
      description:
        'Website use and trade enquiry terms for Ratan Impex Pvt. Ltd., Goshamahal, Hyderabad.',
      canonicalPath: '/terms-and-conditions',
      imagePath: '/assets/ratan-impex-logo.webp',
      imageAlt: 'Ratan Impex Pvt. Ltd. Terms and Conditions',
    };
  }

  return {
    title: 'Ratan Impex Pvt. Ltd. — International Confectionery, Biscuits & Beverages',
    description:
      'Importer and distributor of international confectionery, biscuits and beverages based in Hyderabad, delivering across India since 2009.',
    canonicalPath: '/',
    imagePath: DEFAULT_PREVIEW_IMAGE,
    imageAlt: DEFAULT_PREVIEW_ALT,
  };
}

function resolveAbsoluteImageUrl(imagePath?: string): string {
  const path = imagePath && imagePath.trim().length > 0 ? imagePath : DEFAULT_PREVIEW_IMAGE;
  if (/^https?:\/\//i.test(path)) return path;
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
}

function writeSeoToDocument(config: SeoConfig): void {
  const canonicalUrl = `${window.location.origin}${config.canonicalPath}`;
  const previewImageUrl = resolveAbsoluteImageUrl(config.imagePath);

  document.title = config.title;
  upsertMeta('name', 'description', config.description);
  upsertMeta('property', 'og:title', config.title);
  upsertMeta('property', 'og:description', config.description);
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:site_name', COMPANY_INFO.legalName);
  upsertMeta('property', 'og:image', previewImageUrl);
  upsertMeta('property', 'og:image:alt', config.imageAlt);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', config.title);
  upsertMeta('name', 'twitter:description', config.description);
  upsertMeta('name', 'twitter:image', previewImageUrl);
  upsertMeta('name', 'twitter:image:alt', config.imageAlt);
  upsertCanonical(canonicalUrl);

  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'LocalBusiness'],
    name: COMPANY_INFO.legalName,
    url: window.location.origin,
    image: resolveAbsoluteImageUrl(DEFAULT_PREVIEW_IMAGE),
    foundingDate: String(COMPANY_INFO.foundedYear),
    description: COMPANY_INFO.businessLine,
    telephone: COMPANY_INFO.phoneDisplay,
    email: COMPANY_INFO.email,
    sameAs: [COMPANY_INFO.instagramHref],
    address: {
      '@type': 'PostalAddress',
      streetAddress: COMPANY_INFO.addressLines[0],
      addressLocality: COMPANY_INFO.city,
      addressRegion: COMPANY_INFO.state,
      postalCode: '500012',
      addressCountry: 'IN',
    },
    areaServed: {
      '@type': 'Country',
      name: 'India',
    },
    openingHours: 'Mo-Sa 10:00-18:00',
  };

  if (config.productJsonLd) {
    const productLd: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: config.productJsonLd.name,
      description: config.productJsonLd.description,
      category: config.productJsonLd.category,
      brand: {
        '@type': 'Brand',
        name: config.productJsonLd.brandName,
      },
      image: config.productJsonLd.image || previewImageUrl,
    };
    upsertJsonLd([organizationLd, productLd]);
  } else {
    upsertJsonLd(organizationLd);
  }
}

let activeSeoRequestToken = 0;

export function applyRouteSeo(pathname: string): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const requestToken = ++activeSeoRequestToken;

  if (
    pathname.startsWith('/our-products/') ||
    pathname.startsWith('/brands/') ||
    pathname.startsWith('/products/')
  ) {
    const cleanPath = pathname.startsWith('/our-products/')
      ? pathname.replace('/our-products/', '')
      : pathname.startsWith('/products/')
        ? pathname.replace('/products/', '')
        : pathname.replace('/brands/', '');
    const parts = cleanPath.split('/').filter(Boolean);

    if (parts.length >= 1) {
      import('../data/brands')
        .then(({ getBrandBySlug, getProductBySlugs }) => {
          if (requestToken !== activeSeoRequestToken) return;

          if (parts.length >= 2) {
            const match = getProductBySlugs(parts[0], parts[1]);
            if (match) {
              const origin = window.location.origin;
              const imgPath =
                match.variant.keyframeSrc ||
                match.brand.heroKeyframeSrc ||
                match.brand.logo ||
                DEFAULT_PREVIEW_IMAGE;
              writeSeoToDocument({
                title: `${match.variant.name} — ${match.brand.name} | Ratan Impex`,
                description: `${match.variant.description} Imported and supplied across India from Hyderabad by Ratan Impex Pvt. Ltd.`,
                canonicalPath: `/our-products/${match.brand.slug}/${match.variant.slug}`,
                imagePath: imgPath,
                imageAlt: `${match.variant.name} by ${match.brand.name} — distributed in India by Ratan Impex Pvt. Ltd.`,
                productJsonLd: {
                  name: match.variant.name,
                  brandName: match.brand.name,
                  description: match.variant.description,
                  category: match.catalogueProduct?.category || match.brand.categoryLabel,
                  image: imgPath && origin ? resolveAbsoluteImageUrl(imgPath) : undefined,
                },
              });
              return;
            }
          } else {
            const brand = getBrandBySlug(parts[0]);
            if (brand) {
              const imgPath =
                brand.heroKeyframeSrc || brand.logo || DEFAULT_PREVIEW_IMAGE;
              writeSeoToDocument({
                title: `${brand.name} Collection — Our Products | Ratan Impex Pvt. Ltd.`,
                description: `${brand.summary} Available for retail, wholesale and HORECA supply across India from Hyderabad.`,
                canonicalPath: `/our-products/${brand.slug}/`,
                imagePath: imgPath,
                imageAlt: `${brand.name} international collection distributed by Ratan Impex Pvt. Ltd.`,
              });
              return;
            }
          }

          writeSeoToDocument(resolveStaticRouteSeo(pathname));
        })
        .catch(() => {
          if (requestToken === activeSeoRequestToken) {
            writeSeoToDocument(resolveStaticRouteSeo(pathname));
          }
        });
      return;
    }
  }

  writeSeoToDocument(resolveStaticRouteSeo(pathname));
}
