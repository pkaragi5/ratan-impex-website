import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Check, Plus } from 'lucide-react';
import { getProductBySlugs, COMPANY_INFO } from '../data/brands';
import { scrollyProducts } from '../data/scrollyProducts';
import { ProductBottleScroll } from '../components/ProductBottleScroll';
import { PackagingVisual } from '../components/PackagingVisual';
import { trackBrandView, trackQuoteRequestClick } from '../utils/analytics';

interface ProductDetailPageProps {
  brandSlug: string;
  productSlug: string;
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
}

export function ProductDetailPage({
  brandSlug,
  productSlug,
  onNavigate,
  shortlistedBrands,
  onToggleShortlist,
}: ProductDetailPageProps) {
  const match = getProductBySlugs(brandSlug, productSlug);
  const scrollyProduct = scrollyProducts.find(
    (p) => p.brandSlug === brandSlug && p.productSlug === productSlug,
  );

  useEffect(() => {
    if (match) {
      trackBrandView(match.brand.slug, `${match.brand.name} — ${match.variant.name}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [brandSlug, productSlug]);

  if (!match) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-normal text-[#14213D]">Product Not Found</h1>
        <p className="text-slate-600">
          We couldn&apos;t find that product in our current lineup.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/brands')}
          className="px-5 py-2.5 rounded-lg bg-[#14213D] text-white text-sm font-semibold cursor-pointer"
        >
          Back to Our Brands
        </button>
      </div>
    );
  }

  const { brand, variant } = match;
  const isShortlisted = shortlistedBrands.includes(brand.name);
  const siblingVariants = brand.variants.filter((v) => v.slug !== variant.slug);

  const specRows = [
    { label: 'Pack Size / Net Weight', value: variant.specs.packSize },
    { label: 'Master Case Quantity', value: variant.specs.caseQuantity },
    { label: 'Shelf Life', value: variant.specs.shelfLife },
    { label: 'Country of Origin', value: variant.specs.countryOfOrigin },
    { label: 'Minimum Order Quantity (MOQ)', value: variant.specs.moq },
    { label: 'Storage & Handling', value: variant.specs.storageRequirements },
  ];

  const handleEnquireProduct = () => {
    trackQuoteRequestClick('product_detail_page', [brand.name]);
    if (!isShortlisted) onToggleShortlist(brand.name);
    onNavigate(
      `/enquire?brand=${encodeURIComponent(brand.name)}&product=${encodeURIComponent(variant.name)}`,
    );
  };

  return (
    <div className="bg-white">
      {/* Top Breadcrumb Bar */}
      <div className="bg-[#14213D] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs font-medium text-white/80">
            <button
              type="button"
              onClick={() => onNavigate(`/brands/${brand.slug}`)}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.65} />
              <span>{brand.name}</span>
            </button>
            <span aria-hidden="true" className="text-white/40">/</span>
            <span className="text-white font-semibold truncate max-w-[240px] sm:max-w-none">
              {variant.name}
            </span>
          </div>

          <button
            type="button"
            onClick={handleEnquireProduct}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FFD84A] hover:bg-[#f5cb32] text-[#14213D] font-sans text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Ask About This Product</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.65} />
          </button>
        </div>
      </div>

      {/* 1. Scrollytelling Hero (for products with supplied multi-frame sequences) OR Editorial Hero */}
      {scrollyProduct ? (
        <ProductBottleScroll product={scrollyProduct} />
      ) : (
        <section
          className="py-14 sm:py-20 border-b border-slate-200/40"
          style={{ background: brand.world.gradient, color: brand.accentInk }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FFD84A]">
                {brand.name} · {brand.categoryLabel}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-[-0.015em] leading-[1.08] text-white">
                {variant.name}
              </h1>
              <p className="font-sans text-base sm:text-lg text-white/90 leading-[1.68]">
                {variant.description}
              </p>
              <p className="font-sans text-xs text-white/75">{variant.note}</p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleEnquireProduct}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#E5254B] hover:bg-[#c81e3f] text-white font-sans text-sm font-semibold transition-colors cursor-pointer sm:whitespace-nowrap text-center"
                >
                  <span>Interested in Stocking This? Let&apos;s Talk</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.65} />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleShortlist(brand.name)}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-white font-sans text-sm font-semibold transition-colors cursor-pointer sm:whitespace-nowrap"
                >
                  {isShortlisted ? (
                    <>
                      <Check className="w-4 h-4" strokeWidth={1.65} />
                      <span>In Enquiry List</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" strokeWidth={1.65} />
                      <span>Add {brand.name} to Enquiry</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <PackagingVisual
                brand={brand}
                src={variant.keyframeSrc}
                atmosphericSrc={variant.atmosphericSrc || brand.world.atmosphericSrc}
                alt={`${brand.name} ${variant.name}`}
                aspectClass="aspect-video"
              />
            </div>
          </div>
        </section>
      )}

      {/* 2. Product Trade Specifications & Commercial Overview */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Storytelling + Specification Table */}
          <div className="lg:col-span-7 space-y-10">
            <div className="space-y-4">
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E5254B]">
                About This Product
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#14213D] tracking-[-0.015em] leading-[1.12]">
                {scrollyProduct ? scrollyProduct.detailsSection.title : variant.name}
              </h2>
              <p className="font-sans text-base text-slate-600 leading-[1.7]">
                {scrollyProduct ? scrollyProduct.detailsSection.description : variant.description}
              </p>
            </div>

            {scrollyProduct && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                <div className="border border-slate-200 rounded-2xl p-6 bg-[#F8FAFC] space-y-2">
                  <h3 className="font-display text-lg font-normal text-[#14213D]">
                    {scrollyProduct.freshnessSection.title}
                  </h3>
                  <p className="font-sans text-sm text-slate-600 leading-[1.65]">
                    {scrollyProduct.freshnessSection.description}
                  </p>
                </div>

                <div className="border border-slate-200 rounded-2xl p-6 bg-[#F8FAFC] space-y-2">
                  <h3 className="font-display text-lg font-normal text-[#14213D]">
                    Delivering Across India
                  </h3>
                  <p className="font-sans text-sm text-slate-600 leading-[1.65]">
                    {scrollyProduct.buyNowSection.deliveryPromise}
                  </p>
                </div>
              </div>
            )}

            {/* B2B Trade Specification Table */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between gap-4">
                <h3 className="font-display text-xl font-normal tracking-[-0.01em] text-[#14213D]">
                  Pack &amp; Order Details
                </h3>
                <span className="font-sans text-xs text-slate-500">Confirmed by our team</span>
              </div>

              <div className="divide-y divide-slate-100">
                {specRows.map((row) => (
                  <div
                    key={row.label}
                    className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 text-sm"
                  >
                    <span className="text-slate-600">{row.label}</span>
                    <span
                      className={`font-medium tabular-nums ${
                        row.value === '[ADD]' ? 'font-mono text-[#E5254B]' : 'text-[#14213D]'
                      }`}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Contiguous Wholesale Action Module */}
          <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="bg-[#14213D] text-white rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="space-y-1.5">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FFD84A]">
                  {brand.name} · Wholesale Orders
                </p>
                <h3 className="font-display text-2xl sm:text-[26px] font-normal tracking-[-0.01em]">
                  {scrollyProduct ? scrollyProduct.buyNowSection.priceLabel : 'Ask About Trade Pricing'}
                </h3>
                <p className="font-sans text-sm text-white/75">
                  {scrollyProduct
                    ? scrollyProduct.buyNowSection.unit
                    : brand.channels.join(' · ')}
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-white/15 text-sm text-white/85">
                <p className="font-sans text-xs font-semibold text-white/60">
                  How We Supply This
                </p>
                <ul className="space-y-2">
                  {(scrollyProduct
                    ? scrollyProduct.buyNowSection.processingParams
                    : ['Imported Assortment', 'Supplied Across India', 'Direct Hyderabad Desk']
                  ).map((param) => (
                    <li key={param} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#7FE0C4] shrink-0" strokeWidth={1.65} />
                      <span>{param}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={handleEnquireProduct}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-lg bg-[#FFD84A] hover:bg-[#f2c938] text-[#14213D] font-sans text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Ask About {variant.name}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.65} />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleShortlist(brand.name)}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-white font-sans text-sm font-semibold transition-colors cursor-pointer"
                >
                  {isShortlisted ? (
                    <>
                      <Check className="w-4 h-4 text-[#7FE0C4]" strokeWidth={1.65} />
                      <span>{brand.name} Added to Enquiry</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" strokeWidth={1.65} />
                      <span>Add {brand.name} to Enquiry</span>
                    </>
                  )}
                </button>
              </div>

              <p className="font-sans text-xs text-white/65 leading-relaxed pt-2 border-t border-white/15">
                Questions? Call {COMPANY_INFO.phoneDisplay} · {COMPANY_INFO.businessHours}
              </p>
            </div>

            {/* Other Products in Same Brand */}
            {siblingVariants.length > 0 && (
              <div className="border border-slate-200 rounded-2xl p-6 space-y-4">
                <p className="font-sans text-xs font-semibold text-slate-500">
                  More from {brand.name}
                </p>
                <div className="space-y-2.5">
                  {siblingVariants.map((sib) => (
                    <button
                      key={sib.id}
                      type="button"
                      onClick={() => onNavigate(`/brands/${brand.slug}/${sib.slug}`)}
                      className="w-full text-left px-4 py-3 rounded-xl border border-slate-200 hover:border-[#14213D] hover:bg-slate-50 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <span className="font-sans text-sm font-semibold text-[#14213D] truncate">
                        {sib.name}
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.65} />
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
