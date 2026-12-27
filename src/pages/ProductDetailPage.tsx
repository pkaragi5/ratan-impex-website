import { useEffect, useState } from 'react';
import { ArrowRight, Check, MessageCircle, Minus, Plus } from 'lucide-react';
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
        <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-5">
          <p className="type-kicker text-[#8B4937]">Our Products</p>
          <h1 className="type-subsection-title text-[#54251F]">Product Not Found</h1>
          <p className="type-body-sm text-[#25201C]/85">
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
    .slice(0, 8);

  const infoRows: Array<{ label: string; value: string }> = [
    { label: 'Brand', value: brand.name },
    {
      label: 'Category',
      value: catalogueProduct ? catalogueProduct.category : brand.categoryLabel,
    },
    ...(catalogueProduct?.subcategory
      ? [{ label: 'Subcategory', value: catalogueProduct.subcategory }]
      : []),
    ...(catalogueProduct?.flavour
      ? [{ label: 'Flavour Profile', value: catalogueProduct.flavour }]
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

  const whatsappUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
    `Hello Ratan Impex Pvt. Ltd., I would like wholesale trade details for ${brand.name} — ${variant.name}.`,
  )}`;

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
      `/enquire?brand=${encodeURIComponent(brand.name)}&product=${encodeURIComponent(variant.name)}`,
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
      {/* Top Breadcrumb Bar */}
      <div className="bg-[#F5EBDD] text-[#25201C] border-b border-[#C5A36A]/45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 type-meta text-[#5C5149]"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#8B4937] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <a
              href={baseSection === 'our-products' ? '/our-products/' : '/brands'}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(baseSection === 'our-products' ? '/our-products/' : '/brands');
              }}
              className="hover:text-[#8B4937] transition-colors"
            >
              {baseSection === 'our-products' ? 'Our Products' : 'Our Brands'}
            </a>
            <span aria-hidden="true">/</span>
            <a
              href={
                baseSection === 'our-products'
                  ? `/our-products/${brand.slug}/`
                  : `/brands/${brand.slug}`
              }
              onClick={(e) => {
                e.preventDefault();
                onNavigate(
                  baseSection === 'our-products'
                    ? `/our-products/${brand.slug}/`
                    : `/brands/${brand.slug}`,
                );
              }}
              className="hover:text-[#8B4937] transition-colors"
            >
              {brand.name}
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#8B4937] font-medium truncate max-w-[220px] sm:max-w-none">
              {variant.name}
            </span>
          </nav>

          <button
            type="button"
            onClick={handleAddAndEnquire}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] bg-[#8B4937] hover:bg-[#54251F] text-[#FFFFFF] font-sans text-[11px] font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Request Trade Info</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* 1. Editorial Product Hero */}
      <section className="ri-page-header py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="type-kicker text-[#8B4937]">
              {brand.name} ·{' '}
              {catalogueProduct
                ? `${catalogueProduct.category} · ${catalogueProduct.subcategory}`
                : brand.categoryLabel}
            </p>
            <h1 className="type-hero-page-title text-[#54251F]">
              {variant.name}
            </h1>
            <p className="type-lead text-[#25201C]/85">
              {variant.description}
            </p>
            <p className="type-meta text-[#5C5149] tabular-nums">
              Origin: {catalogueProduct ? catalogueProduct.country : brand.country}
              {catalogueProduct?.flavour ? ` · Flavour: ${catalogueProduct.flavour}` : ''}
              {catalogueProduct?.netWeight ? ` · Net Wt: ${catalogueProduct.netWeight}` : ''}
              {catalogueProduct?.packsPerCarton ? ` · Carton: ${catalogueProduct.packsPerCarton}` : ''}
            </p>

            {/* Quantity & Add to Enquiry Controls */}
            <div className="flex flex-wrap items-center gap-3 pt-3">
              {catalogueProduct && onAddToEnquiry && (
                <div className="inline-flex items-center bg-[#FFFFFF] border border-[#C5A36A]/60 rounded-[2px]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setDesiredQty((q) => Math.max(1, q - 1))}
                    className="w-10 h-[46px] inline-flex items-center justify-center text-[#25201C] hover:bg-[#F5EBDD] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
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
                    className="w-14 h-[46px] text-center bg-transparent font-mono text-sm text-[#25201C] focus:outline-none tabular-nums"
                  />
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setDesiredQty((q) => q + 1)}
                    className="w-10 h-[46px] inline-flex items-center justify-center text-[#25201C] hover:bg-[#F5EBDD] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleAddOnly}
                className="ri-btn-primary"
              >
                {existingCartItem ? (
                  <>
                    <Check className="w-4 h-4 text-[#F5EBDD]" strokeWidth={1.75} />
                    <span>Added ({existingCartItem.quantity}) · Add More</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" strokeWidth={1.6} />
                    <span>Add to Enquiry</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleAddAndEnquire}
                className="ri-btn-secondary"
              >
                <span>Enquire Now</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="ri-panel overflow-hidden">
              {catalogueProduct ? (
                <CatalogueProductImage
                  product={catalogueProduct}
                  brand={catBrand}
                  aspectClass="aspect-[4/3]"
                  priority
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
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Verified Catalogue Overview & Contiguous Trade Desk Module */}
      <section className="py-18 sm:py-24 bg-[#F5EBDD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-10">
            <div className="space-y-4">
              <p className="type-kicker text-[#8B4937]">
                Catalogue Profile
              </p>
              <h2 className="type-subsection-title text-[#54251F]">
                {scrollyProduct ? scrollyProduct.detailsSection.title : variant.name}
              </h2>
              <p className="type-body text-[#25201C]/88 max-w-[65ch]">
                {scrollyProduct ? scrollyProduct.detailsSection.description : variant.description}
              </p>
            </div>

            {scrollyProduct && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="ri-panel p-6 space-y-2">
                  <h3 className="type-card-title text-[#54251F]">
                    {scrollyProduct.freshnessSection.title}
                  </h3>
                  <p className="type-body-sm text-[#25201C]/85">
                    {scrollyProduct.freshnessSection.description}
                  </p>
                </div>

                <div className="ri-panel p-6 space-y-2">
                  <h3 className="type-card-title text-[#54251F]">
                    Delivering Across India
                  </h3>
                  <p className="type-body-sm text-[#25201C]/85">
                    {scrollyProduct.buyNowSection.deliveryPromise}
                  </p>
                </div>
              </div>
            )}

            {/* Verified Catalogue Summary Table (strictly verified attributes only) */}
            <div className="ri-panel overflow-hidden">
              <div className="px-6 py-4 bg-[#E8D4B8] border-b border-[#C5A36A]/50 flex flex-wrap items-center justify-between gap-4">
                <h3 className="type-card-title text-[#54251F]">
                  Product Summary
                </h3>
                <span className="type-meta text-[#5C5149]">
                  Case specifications provided on trade enquiry
                </span>
              </div>

              <div className="divide-y divide-[#C5A36A]/30">
                {infoRows.map((row) => (
                  <div
                    key={row.label}
                    className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 type-body-sm"
                  >
                    <span className="text-[#5C5149]">{row.label}</span>
                    <span className="font-medium text-[#25201C]">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Contiguous Wholesale Action Module */}
          <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <div className="ri-panel-cream p-6 sm:p-8 space-y-6">
              <div className="space-y-1.5">
                <p className="type-kicker text-[#8B4937]">
                  {brand.name} · Trade Desk
                </p>
                <h3 className="type-subsection-title text-[#54251F]">
                  Wholesale &amp; Distribution Enquiry
                </h3>
                <p className="type-body-sm text-[#25201C]/85">
                  {brand.channels.join(' · ')}
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-[#C5A36A]/50 type-body-sm text-[#25201C]/85">
                <p className="type-kicker-sm text-[#8B4937]">
                  How We Supply This
                </p>
                <ul className="space-y-2">
                  {[
                    'Imported B2B Assortment',
                    'Supplied Across India from Hyderabad',
                    'Case Rates & MOQs Confirmed Directly',
                  ].map((param) => (
                    <li key={param} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#8B4937] shrink-0" strokeWidth={1.6} />
                      <span>{param}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleAddAndEnquire}
                  className="ri-btn-primary w-full"
                >
                  <span className="truncate">Enquire About {variant.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackWhatsAppClick('product_detail_sidebar', `${brand.name} - ${variant.name}`)
                  }
                  className="ri-btn-secondary w-full bg-[#FFFFFF]"
                >
                  <MessageCircle className="w-4 h-4 text-[#8B4937]" strokeWidth={1.5} />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>

              <p className="type-meta text-[#5C5149] leading-relaxed pt-3 border-t border-[#C5A36A]/50">
                Questions? Call {COMPANY_INFO.phoneDisplay} · {COMPANY_INFO.businessHours}
              </p>
            </div>

            {siblingCatalogueProducts.length > 0 && (
              <div className="ri-panel p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#C5A36A]/35">
                  <p className="type-kicker-sm text-[#8B4937]">
                    More from {brand.name}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(
                        baseSection === 'our-products'
                          ? `/our-products/${brand.slug}/`
                          : `/brands/${brand.slug}`,
                      )
                    }
                    className="type-btn-sm text-[#8B4937] hover:text-[#54251F] hover:underline cursor-pointer"
                  >
                    See All
                  </button>
                </div>
                <div className="space-y-2">
                  {siblingCatalogueProducts.map((sib) => (
                    <button
                      key={sib.id}
                      type="button"
                      onClick={() =>
                        onNavigate(
                          baseSection === 'our-products'
                            ? `/our-products/${brand.slug}/${sib.slug}`
                            : `/brands/${brand.slug}/${sib.slug}`,
                        )
                      }
                      className="w-full text-left px-4 py-3 rounded-[2px] border border-[#C5A36A]/40 hover:border-[#8B4937] hover:bg-[#F5EBDD] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <span className="type-body-sm font-medium text-[#54251F] truncate">
                        {sib.name}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#8B4937] shrink-0" strokeWidth={1.5} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>
    </div>
  );
}
