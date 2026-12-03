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
import { ProductBottleScroll } from '../components/ProductBottleScroll';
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
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-medium text-[#260B13]">Product Not Found</h1>
        <p className="text-[#260B13]/72">
          We couldn&apos;t find that product in our current catalogue.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/our-products/')}
            className="px-5 py-2.5 rounded-sm bg-[#42121F] text-[#F5EBDD] text-sm font-medium cursor-pointer"
          >
            Browse Our Products
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="px-5 py-2.5 rounded-sm border border-[#E2D6C8] text-[#260B13] text-sm font-medium cursor-pointer"
          >
            Back to Home
          </button>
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
    ...(variant.specs.packSize && variant.specs.packSize !== '[ADD]'
      ? [{ label: 'Confirmed Pack Format', value: variant.specs.packSize }]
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
    <div className="bg-white text-[#260B13]">
      {/* Top Breadcrumb Bar */}
      <div className="bg-[#260B13] text-[#F5EBDD] border-b border-[#C6A46A]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-sans text-xs text-[#D8CBC4]/80"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#F5EBDD] transition-colors"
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
              className="hover:text-[#F5EBDD] transition-colors"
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
              className="hover:text-[#F5EBDD] transition-colors"
            >
              {brand.name}
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#C6A46A] font-medium truncate max-w-[220px] sm:max-w-none">
              {variant.name}
            </span>
          </nav>

          <button
            type="button"
            onClick={handleAddAndEnquire}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] font-sans text-xs font-medium tracking-[0.02em] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Request Trade Info</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* 1. Scrollytelling Hero (when supplied sequence exists) OR Editorial Product Hero */}
      {scrollyProduct ? (
        <ProductBottleScroll product={scrollyProduct} />
      ) : (
        <section
          className="py-14 sm:py-20 border-b border-[#C6A46A]/20 bg-[#260B13] text-[#F5EBDD]"
          style={{ background: brand.world.gradient }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
                {brand.name} ·{' '}
                {catalogueProduct
                  ? `${catalogueProduct.category} · ${catalogueProduct.subcategory}`
                  : brand.categoryLabel}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.015em] leading-[1.08] text-[#F5EBDD]">
                {variant.name}
              </h1>
              <p className="font-sans text-base sm:text-lg text-[#F5EBDD]/90 leading-[1.7]">
                {variant.description}
              </p>
              <p className="font-sans text-xs text-[#D8CBC4]/80">
                Origin: {catalogueProduct ? catalogueProduct.country : brand.country}
                {catalogueProduct?.flavour ? ` · Flavour: ${catalogueProduct.flavour}` : ''}
              </p>

              {/* Quantity & Add to Enquiry Controls */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {catalogueProduct && onAddToEnquiry && (
                  <div className="inline-flex items-center bg-white/10 border border-[#F5EBDD]/20 rounded-sm">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setDesiredQty((q) => Math.max(1, q - 1))}
                      className="w-10 h-11 inline-flex items-center justify-center text-[#F5EBDD] hover:bg-white/10 cursor-pointer"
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
                      className="w-14 h-11 text-center bg-transparent font-mono text-sm text-[#F5EBDD] focus:outline-none tabular-nums"
                    />
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setDesiredQty((q) => q + 1)}
                      className="w-10 h-11 inline-flex items-center justify-center text-[#F5EBDD] hover:bg-white/10 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleAddOnly}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] font-sans text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  {existingCartItem ? (
                    <>
                      <Check className="w-4 h-4" strokeWidth={1.75} />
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
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#42121F]/70 hover:bg-[#42121F] border border-[#F5EBDD]/20 text-[#F5EBDD] font-sans text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Enquire Now</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-lg overflow-hidden border border-[#F5EBDD]/15 bg-white">
                {catalogueProduct ? (
                  <CatalogueProductImage
                    product={catalogueProduct}
                    brand={catBrand}
                    aspectClass="aspect-[4/3]"
                  />
                ) : (
                  <CatalogueProductImage
                    product={{
                      name: variant.name,
                      brandName: brand.name,
                      category: 'Confectionery & Chocolates',
                      subcategory: variant.subcategory || brand.categoryLabel,
                      image: variant.keyframeSrc || null,
                    }}
                    brand={catBrand}
                    aspectClass="aspect-[4/3]"
                  />
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Verified Catalogue Overview & Contiguous Trade Desk Module */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-10">
            <div className="space-y-4">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
                Catalogue Profile
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#260B13] tracking-[-0.015em] leading-[1.1]">
                {scrollyProduct ? scrollyProduct.detailsSection.title : variant.name}
              </h2>
              <p className="font-sans text-base text-[#260B13]/75 leading-[1.72]">
                {scrollyProduct ? scrollyProduct.detailsSection.description : variant.description}
              </p>
            </div>

            {scrollyProduct && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="border border-[#E7DDD1] rounded-lg p-6 bg-[#FAF7F2] space-y-2">
                  <h3 className="font-display text-xl font-medium text-[#260B13]">
                    {scrollyProduct.freshnessSection.title}
                  </h3>
                  <p className="font-sans text-sm text-[#260B13]/72 leading-[1.68]">
                    {scrollyProduct.freshnessSection.description}
                  </p>
                </div>

                <div className="border border-[#E7DDD1] rounded-lg p-6 bg-[#FAF7F2] space-y-2">
                  <h3 className="font-display text-xl font-medium text-[#260B13]">
                    Delivering Across India
                  </h3>
                  <p className="font-sans text-sm text-[#260B13]/72 leading-[1.68]">
                    {scrollyProduct.buyNowSection.deliveryPromise}
                  </p>
                </div>
              </div>
            )}

            {/* Verified Catalogue Summary Table (strictly verified attributes only) */}
            <div className="border border-[#E7DDD1] rounded-lg overflow-hidden">
              <div className="px-6 py-4 bg-[#FAF7F2] border-b border-[#E7DDD1] flex items-center justify-between gap-4">
                <h3 className="font-display text-2xl font-medium tracking-[-0.01em] text-[#260B13]">
                  Product Summary
                </h3>
                <span className="font-sans text-xs text-[#260B13]/60">
                  Case specifications provided on trade enquiry
                </span>
              </div>

              <div className="divide-y divide-[#EFE7DC]">
                {infoRows.map((row) => (
                  <div
                    key={row.label}
                    className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 text-sm"
                  >
                    <span className="text-[#260B13]/72">{row.label}</span>
                    <span className="font-medium text-[#260B13]">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Contiguous Wholesale Action Module */}
          <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="bg-[#260B13] text-[#F5EBDD] border border-[#C6A46A]/20 rounded-lg p-6 sm:p-8 space-y-6">
              <div className="space-y-1.5">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
                  {brand.name} · Trade Desk
                </p>
                <h3 className="font-display text-2xl sm:text-[28px] font-medium tracking-[-0.01em]">
                  Wholesale &amp; Distribution Enquiry
                </h3>
                <p className="font-sans text-sm text-[#D8CBC4]/80">
                  {brand.channels.join(' · ')}
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-[#F5EBDD]/12 text-sm text-[#D8CBC4]">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#C6A46A]/90">
                  How We Supply This
                </p>
                <ul className="space-y-2">
                  {[
                    'Imported B2B Assortment',
                    'Supplied Across India from Hyderabad',
                    'Case Rates & MOQs Confirmed Directly',
                  ].map((param) => (
                    <li key={param} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#C6A46A] shrink-0" strokeWidth={1.5} />
                      <span>{param}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleAddAndEnquire}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] font-sans text-sm font-medium transition-colors cursor-pointer"
                >
                  <span>Enquire About {variant.name}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackWhatsAppClick('product_detail_sidebar', `${brand.name} - ${variant.name}`)
                  }
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-sm bg-[#42121F]/70 hover:bg-[#42121F] border border-[#F5EBDD]/20 text-[#F5EBDD] font-sans text-sm font-medium transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#C6A46A]" strokeWidth={1.5} />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>

              <p className="font-sans text-xs text-[#D8CBC4]/70 leading-relaxed pt-2 border-t border-[#F5EBDD]/12">
                Questions? Call {COMPANY_INFO.phoneDisplay} · {COMPANY_INFO.businessHours}
              </p>
            </div>

            {siblingCatalogueProducts.length > 0 && (
              <div className="border border-[#E7DDD1] rounded-lg p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#9C7B42]">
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
                    className="font-sans text-xs font-medium text-[#42121F] hover:underline cursor-pointer"
                  >
                    See All
                  </button>
                </div>
                <div className="space-y-2.5">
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
                      className="w-full text-left px-4 py-3 rounded-sm border border-[#E7DDD1] hover:border-[#42121F] hover:bg-[#FAF7F2] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <span className="font-sans text-sm font-medium text-[#260B13] truncate">
                        {sib.name}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#9C7B42] shrink-0" strokeWidth={1.5} />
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
