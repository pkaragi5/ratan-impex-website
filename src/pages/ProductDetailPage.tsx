import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardList,
  Mail,
  MessageCircle,
  Minus,
  Plus,
} from 'lucide-react';
import { getProductBySlugs, COMPANY_INFO } from '../data/brands';
import {
  getCatalogueBrandBySlug,
  getProductsByBrandSlug,
  type CatalogueProduct,
  type EnquiryCartItem,
} from '../data/catalogue';
import { scrollyProducts } from '../data/scrollyProducts';
import { CatalogueProductImage } from '../components/CatalogueProductImage';
import {
  trackBrandView,
  trackQuoteRequestClick,
  trackWhatsAppClick,
} from '../utils/analytics';

interface ProductDetailPageProps {
  brandSlug: string;
  productSlug: string;
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
  enquiryItems?: EnquiryCartItem[];
  onAddToEnquiry?: (product: CatalogueProduct, quantity?: number) => void;
  onUpdateEnquiryQty?: (productId: string, quantity: number) => void;
  onOpenShortlist?: () => void;
  baseSection?: 'our-products' | 'brands';
}

export function ProductDetailPage({
  brandSlug,
  productSlug,
  onNavigate,
  shortlistedBrands,
  onToggleShortlist,
  enquiryItems = [],
  onAddToEnquiry,
  onUpdateEnquiryQty,
  onOpenShortlist,
  baseSection = 'our-products',
}: ProductDetailPageProps) {
  const match = getProductBySlugs(brandSlug, productSlug);
  const scrollyProduct = scrollyProducts.find(
    (p) => p.brandSlug === brandSlug && p.productSlug === productSlug,
  );
  const [desiredQty, setDesiredQty] = useState(1);

  useEffect(() => {
    setDesiredQty(1);
    if (match) {
      trackBrandView(match.brand.slug, `${match.brand.name} — ${match.variant.name}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandSlug, productSlug]);

  if (!match) {
    return (
      <div className="ri-page">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 text-center space-y-5">
          <p className="type-kicker text-[#7A633E]">Our Products</p>
          <h1 className="type-subsection-title text-[#28231F]">Product Not Found</h1>
          <p className="type-body-sm text-[#645A52]">
            We couldn&apos;t find that product in our current catalogue.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/our-products/')}
              className="ri-btn-primary"
            >
              Browse Our Products
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="ri-btn-secondary"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { brand, variant, catalogueProduct } = match;
  const catBrand = getCatalogueBrandBySlug(brand.slug);
  const isShortlisted = shortlistedBrands.includes(brand.name);
  const existingCartItem = catalogueProduct
    ? enquiryItems.find((item) => item.productId === catalogueProduct.id)
    : undefined;

  const siblingCatalogueProducts = getProductsByBrandSlug(brand.slug)
    .filter((p) => p.slug !== variant.slug)
    .slice(0, 6);

  const infoRows: Array<{ label: string; value: string }> = [
    { label: 'Brand House', value: brand.name },
    {
      label: 'Category',
      value: catalogueProduct ? catalogueProduct.category : brand.categoryLabel,
    },
    ...(catalogueProduct?.subcategory
      ? [{ label: 'Subcategory', value: catalogueProduct.subcategory }]
      : []),
    ...(catalogueProduct?.flavour
      ? [{ label: 'Variant / Flavour', value: catalogueProduct.flavour }]
      : []),
    {
      label: 'Country of Origin',
      value: catalogueProduct ? catalogueProduct.country : brand.country,
    },
    ...(catalogueProduct?.netWeight
      ? [{ label: 'Net Weight / Volume', value: catalogueProduct.netWeight }]
      : variant.specs.packSize && variant.specs.packSize !== '[ADD]'
        ? [{ label: 'Confirmed Pack Format', value: variant.specs.packSize }]
        : []),
    ...(catalogueProduct?.packsPerCarton
      ? [{ label: 'Packs / Carton', value: catalogueProduct.packsPerCarton }]
      : variant.specs.caseQuantity && variant.specs.caseQuantity !== '[ADD]'
        ? [{ label: 'Packs / Carton', value: variant.specs.caseQuantity }]
        : []),
  ];

  const enquiryMessage = [
    'Hello Ratan Impex Pvt. Ltd.,',
    `I would like wholesale trade details for ${brand.name} — ${variant.name}.`,
    catalogueProduct?.netWeight ? `Net Wt: ${catalogueProduct.netWeight}` : null,
    catalogueProduct?.packsPerCarton ? `Carton: ${catalogueProduct.packsPerCarton}` : null,
    `Requested Qty: ${desiredQty}`,
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(enquiryMessage)}`;
  const mailtoUrl = `${COMPANY_INFO.emailHref}?subject=${encodeURIComponent(
    `Trade Enquiry: ${brand.name} — ${variant.name}`,
  )}&body=${encodeURIComponent(enquiryMessage)}`;

  const brandRoute =
    baseSection === 'our-products' ? `/our-products/${brand.slug}/` : `/brands/${brand.slug}`;

  const handleAddAndEnquire = () => {
    trackQuoteRequestClick('product_detail_page', [brand.name]);
    if (catalogueProduct && onAddToEnquiry) {
      if (!existingCartItem) {
        onAddToEnquiry(catalogueProduct, desiredQty);
      }
    } else if (!isShortlisted) {
      onToggleShortlist(brand.name);
    }
    onNavigate(
      `/contact/?brand=${encodeURIComponent(brand.name)}&product=${encodeURIComponent(variant.name)}`,
    );
  };

  const handleAddOnly = () => {
    if (catalogueProduct && onAddToEnquiry) {
      if (existingCartItem && onUpdateEnquiryQty) {
        onUpdateEnquiryQty(catalogueProduct.id, existingCartItem.quantity + desiredQty);
      } else {
        onAddToEnquiry(catalogueProduct, desiredQty);
      }
    } else {
      onToggleShortlist(brand.name);
    }
  };

  return (
    <div className="ri-page">
      {/* Deep Architectural Top Breadcrumb Band */}
      <section className="ri-page-header-dark -mt-16 sm:-mt-[74px] lg:-mt-[82px] pt-24 sm:pt-28 lg:pt-30 pb-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 type-meta text-[#F4EFE5]/84"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#CDB994] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <a
              href="/our-products/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/our-products/');
              }}
              className="hover:text-[#CDB994] transition-colors"
            >
              Our Products
            </a>
            <span aria-hidden="true">/</span>
            <a
              href={brandRoute}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(brandRoute);
              }}
              className="hover:text-[#CDB994] transition-colors"
            >
              {brand.name}
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#CDB994] font-medium truncate max-w-[220px] sm:max-w-none">
              {variant.name}
            </span>
          </nav>

          <a
            href={brandRoute}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(brandRoute);
            }}
            className="inline-flex items-center gap-1.5 type-btn-sm text-[#CDB994] hover:text-[#FAF7F1] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Back to {brand.name}</span>
          </a>
        </div>
      </section>

      {/* Main Contiguous Showroom Product Presentation */}
      <section className="py-12 sm:py-16 lg:py-20 bg-[#F4EFE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left: Sticky Architectural Museum-Plinth Packaging Stage */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-3">
            <div className="p-3 sm:p-4 bg-[#FAF7F1] border border-[#28231F]/16 shadow-[0_22px_48px_-28px_rgba(29,25,22,0.24)]">
              <div className="bg-[#FFFFFF] border border-[#B49A70]/30 rounded-[1px] overflow-hidden">
                {catalogueProduct ? (
                  <CatalogueProductImage
                    product={catalogueProduct}
                    brand={catBrand}
                    aspectClass="aspect-[4/3]"
                    priority
                    interactiveHover={false}
                  />
                ) : (
                  <CatalogueProductImage
                    product={{
                      name: variant.name,
                      brandName: brand.name,
                      category: 'Confectionery & Chocolates',
                      subcategory: variant.subcategory || brand.categoryLabel,
                      image:
                        variant.keyframeSrc &&
                        !variant.keyframeSrc.startsWith('/assets/aistudio/ezgif-frame-')
                          ? variant.keyframeSrc
                          : null,
                    }}
                    brand={catBrand}
                    aspectClass="aspect-[4/3]"
                    priority
                    interactiveHover={false}
                  />
                )}
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#28231F]/12 flex items-center justify-between gap-3 text-[10.5px] font-mono uppercase tracking-[0.15em] text-[#7A633E]">
                <span className="truncate">
                  {brand.name} · {catalogueProduct ? catalogueProduct.country : brand.country}
                </span>
                <span className="shrink-0 tabular-nums">
                  {catalogueProduct?.netWeight || 'Authentic Import Pack'}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Contiguous B2B Specification & Shortlist Module */}
          <div className="lg:col-span-6 space-y-7">
            <div className="space-y-3">
              <p className="type-kicker text-[#7A633E]">
                {brand.name} · {catalogueProduct ? catalogueProduct.country : brand.country}
              </p>
              <h1 className="type-hero-page-title text-[#28231F]">
                {variant.name}
              </h1>
              <p className="type-lead text-[#28231F]/84">
                {scrollyProduct ? scrollyProduct.detailsSection.description : variant.description}
              </p>
            </div>

            {/* Verified Specifications Ledger */}
            <div className="bg-[#FAF7F1] border border-[#B49A70]/34 rounded-[2px] overflow-hidden">
              <div className="px-5 py-3.5 bg-[#F4EFE5]/70 border-b border-[#B49A70]/26 flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-medium text-[#28231F]">
                  Product Specifications
                </h2>
                <span className="type-meta text-[#645A52]">B2B Trade Format</span>
              </div>
              <dl className="divide-y divide-[#B49A70]/22">
                {infoRows.map((row) => (
                  <div
                    key={row.label}
                    className="px-5 py-3 flex items-baseline justify-between gap-4 type-body-sm"
                  >
                    <dt className="text-[#645A52] shrink-0">{row.label}</dt>
                    <dd className="font-medium text-[#28231F] text-right tabular-nums">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Contiguous B2B Shortlist & Direct Desk Actions */}
            <div className="bg-[#FAF7F1] border border-[#B49A70]/36 rounded-[2px] p-6 space-y-5">
              <div className="space-y-1">
                <p className="type-kicker-sm text-[#7A633E]">Wholesale &amp; Trade Desk</p>
                <p className="type-body-sm text-[#645A52]">
                  Add this product to your consolidated enquiry shortlist, or contact our Hyderabad desk
                  directly for carton rates and dispatch terms.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {catalogueProduct && onAddToEnquiry && (
                  <div className="inline-flex items-center bg-[#F4EFE5] border border-[#B49A70]/48 rounded-[2px]">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setDesiredQty((q) => Math.max(1, q - 1))}
                      className="w-11 h-[46px] inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] transition-colors cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" strokeWidth={1.7} />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={9999}
                      value={desiredQty}
                      onChange={(e) => {
                        const parsed = parseInt(e.target.value, 10);
                        setDesiredQty(Number.isFinite(parsed) && parsed > 0 ? parsed : 1);
                      }}
                      aria-label="Enquiry quantity"
                      className="w-14 h-[46px] text-center bg-transparent font-mono text-sm font-medium text-[#28231F] focus-visible:outline-2 focus-visible:outline-[#28231F] focus-visible:outline-offset-[-2px] tabular-nums"
                    />
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setDesiredQty((q) => q + 1)}
                      className="w-11 h-[46px] inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" strokeWidth={1.7} />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleAddOnly}
                  className="ri-btn-primary flex-1"
                >
                  {existingCartItem ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                      <span>Shortlisted ({existingCartItem.quantity}) · Add {desiredQty}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 shrink-0" strokeWidth={1.7} />
                      <span>Add to Shortlist</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackWhatsAppClick('product_detail_sidebar', `${brand.name} - ${variant.name}`)
                  }
                  className="ri-btn-secondary px-3"
                >
                  <MessageCircle className="w-4 h-4 text-[#7A633E] shrink-0" strokeWidth={1.6} />
                  <span>WhatsApp</span>
                </a>

                <a href={mailtoUrl} className="ri-btn-secondary px-3">
                  <Mail className="w-4 h-4 text-[#7A633E] shrink-0" strokeWidth={1.6} />
                  <span>Email</span>
                </a>

                <button
                  type="button"
                  onClick={handleAddAndEnquire}
                  className="ri-btn-secondary px-3"
                >
                  <span>Trade Form</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#7A633E] shrink-0" strokeWidth={1.6} />
                </button>
              </div>

              {enquiryItems.length > 0 && onOpenShortlist && (
                <div className="pt-3 border-t border-[#B49A70]/26 flex items-center justify-between gap-3">
                  <span className="type-meta text-[#645A52] tabular-nums">
                    {enquiryItems.length} {enquiryItems.length === 1 ? 'product' : 'products'} currently in
                    your shortlist
                  </span>
                  <button
                    type="button"
                    onClick={onOpenShortlist}
                    className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#651F2D] hover:text-[#28231F] cursor-pointer"
                  >
                    <ClipboardList className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>Open Shortlist</span>
                  </button>
                </div>
              )}

              <p className="type-meta text-[#645A52] pt-3 border-t border-[#B49A70]/26 tabular-nums">
                Hyderabad Trade Desk: {COMPANY_INFO.phoneDisplay} · {COMPANY_INFO.businessHours}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Related Brand SKUs Visual Grid */}
      {siblingCatalogueProducts.length > 0 && (
        <section className="py-16 sm:py-20 bg-[#FAF7F1] border-t border-[#B49A70]/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#B49A70]/26">
              <div className="space-y-1.5">
                <p className="type-kicker text-[#7A633E]">Same Brand House</p>
                <h2 className="type-subsection-title text-[#28231F]">
                  More from {brand.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(brandRoute)}
                className="ri-link-editorial self-start sm:self-auto cursor-pointer"
              >
                <span>View Full {brand.name} Range</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {siblingCatalogueProducts.map((sib) => {
                const sibUrl =
                  baseSection === 'our-products'
                    ? `/our-products/${brand.slug}/${sib.slug}/`
                    : `/brands/${brand.slug}/${sib.slug}`;
                return (
                  <a
                    key={sib.id}
                    href={sibUrl}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(sibUrl);
                    }}
                    className="group bg-[#F4EFE5]/55 hover:bg-[#FAF7F1] border border-[#B49A70]/30 hover:border-[#B49A70]/80 rounded-[2px] overflow-hidden flex flex-col justify-between transition-[transform,background-color,border-color] duration-200 hover:-translate-y-0.5"
                  >
                    <div className="border-b border-[#B49A70]/20 bg-[#FFFFFF]">
                      <CatalogueProductImage product={sib} brand={catBrand} />
                    </div>
                    <div className="p-5 space-y-1.5">
                      <p className="type-kicker-sm text-[#7A633E]">{sib.subcategory}</p>
                      <h3 className="type-card-title text-[#28231F] group-hover:text-[#651F2D] transition-colors">
                        {sib.name}
                      </h3>
                      {(sib.netWeight || sib.packsPerCarton) && (
                        <p className="type-meta text-[#645A52] tabular-nums">
                          {[sib.netWeight, sib.packsPerCarton].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
