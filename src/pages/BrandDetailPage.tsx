import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, MessageCircle, Minus, Plus } from 'lucide-react';
import {
  BRANDS,
  COMPANY_INFO,
  SEQUENCE_SHOWCASES,
  getBrandBySlug,
  type SequenceShowcaseItem,
} from '../data/brands';
import {
  CATALOGUE_BRANDS,
  getCatalogueBrandBySlug,
  getProductsByBrandSlug,
  type CatalogueProduct,
  type EnquiryCartItem,
} from '../data/catalogue';
import { SequenceStage } from '../components/SequenceStage';
import { PackagingVisual } from '../components/PackagingVisual';
import { CatalogueProductImage } from '../components/CatalogueProductImage';
import {
  trackBrandView,
  trackQuoteRequestClick,
  trackWhatsAppClick,
} from '../utils/analytics';

interface BrandDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
  enquiryItems?: EnquiryCartItem[];
  onAddToEnquiry?: (product: CatalogueProduct, quantity?: number) => void;
  onUpdateEnquiryQty?: (productId: string, quantity: number) => void;
  onRemoveEnquiryItem?: (productId: string) => void;
}

export function BrandDetailPage({
  slug,
  onNavigate,
  shortlistedBrands,
  onToggleShortlist,
  enquiryItems = [],
  onAddToEnquiry,
  onUpdateEnquiryQty,
  onRemoveEnquiryItem,
}: BrandDetailPageProps) {
  const brand = getBrandBySlug(slug);
  const catBrand = getCatalogueBrandBySlug(slug);
  const catalogueProducts = useMemo(() => getProductsByBrandSlug(slug), [slug]);
  const brandSequences = SEQUENCE_SHOWCASES.filter((s) => s.brandSlug === slug);

  const [activeSeqId, setActiveSeqId] = useState<SequenceShowcaseItem['id']>(
    brandSequences[0]?.id || SEQUENCE_SHOWCASES[0].id,
  );
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');

  useEffect(() => {
    setSelectedSubcategory('all');
    if (brandSequences.length > 0) {
      setActiveSeqId(brandSequences[0].id);
    }
    if (brand) {
      trackBrandView(brand.slug, brand.name);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  if (!brand) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-medium text-[#260B13]">Brand Not Found</h1>
        <p className="text-[#260B13]/72">
          We couldn&apos;t find that brand in our current lineup.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/brands')}
          className="px-5 py-2.5 rounded-sm bg-[#42121F] text-[#F5EBDD] text-sm font-medium cursor-pointer"
        >
          Back to Our Brands
        </button>
      </div>
    );
  }

  const subcategories = Array.from(new Set(catalogueProducts.map((p) => p.subcategory)));
  const visibleProducts =
    selectedSubcategory === 'all'
      ? catalogueProducts
      : catalogueProducts.filter((p) => p.subcategory === selectedSubcategory);

  const cartMap = new Map(enquiryItems.map((item) => [item.productId, item]));
  const isShortlisted = shortlistedBrands.includes(brand.name);
  const whatsappUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
    `Hello Ratan Impex Pvt. Ltd., I would like wholesale details and trade pricing for ${brand.name}.`,
  )}`;

  return (
    <div className="bg-white text-[#260B13]">
      {/* Brand-Tinted Hero */}
      <section
        className="py-14 sm:py-20 border-b border-[#C6A46A]/20 bg-[#260B13] text-[#F5EBDD]"
        style={{ background: brand.world.gradient }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-sans text-xs text-[#F5EBDD]/75"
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
              href="/brands"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/brands');
              }}
              className="hover:text-[#F5EBDD] transition-colors"
            >
              Our Brands
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#C6A46A] font-medium">{brand.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              {catBrand?.logo && (
                <div className="inline-flex items-center justify-center bg-white/95 rounded-sm px-4 py-2.5 max-w-[180px]">
                  <img
                    src={catBrand.logo}
                    alt={`${brand.name} official logo`}
                    className="max-h-12 w-auto object-contain"
                  />
                </div>
              )}

              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
                {brand.categoryLabel} · Origin: {brand.country}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.015em] leading-[1.08] text-[#F5EBDD]">
                {brand.name}
              </h1>
              <p className="font-sans text-lg font-medium text-[#F5EBDD]/95">{brand.tagline}</p>
              <p className="font-sans text-sm sm:text-base text-[#D8CBC4] leading-[1.72]">
                {brand.summary}
              </p>

              <p className="font-sans text-xs text-[#C6A46A]/85 pt-1">
                Ranges: {subcategories.length > 0 ? subcategories.join(' · ') : brand.world.ingredients.join(' · ')}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    trackQuoteRequestClick('brand_detail_hero', [brand.name]);
                    if (!isShortlisted) onToggleShortlist(brand.name);
                    onNavigate(`/enquire?brand=${encodeURIComponent(brand.name)}`);
                  }}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] font-sans text-sm font-medium tracking-[0.02em] transition-colors cursor-pointer sm:whitespace-nowrap text-center"
                >
                  <span>Request Information</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleShortlist(brand.name)}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-sm bg-[#42121F]/65 hover:bg-[#42121F] border border-[#F5EBDD]/20 text-[#F5EBDD] font-sans text-sm font-medium transition-colors cursor-pointer sm:whitespace-nowrap"
                >
                  {isShortlisted ? (
                    <>
                      <Check className="w-4 h-4 text-[#C6A46A]" strokeWidth={1.5} />
                      <span>Added to Enquiry</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" strokeWidth={1.5} />
                      <span>Add Brand to Enquiry</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              {brandSequences.length > 0 ? (
                <SequenceStage
                  sequences={brandSequences}
                  activeId={activeSeqId}
                  onSelectSequence={setActiveSeqId}
                />
              ) : (
                <PackagingVisual
                  brand={brand}
                  src={brand.heroKeyframeSrc}
                  atmosphericSrc={brand.world.atmosphericSrc}
                  alt={`${brand.name} showcase`}
                  aspectClass="aspect-video"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Complete Brand Product Range + Sidebar */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#E7DDD1]">
              <div className="space-y-1">
                <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.015em] text-[#260B13]">
                  All {brand.name} Products ({visibleProducts.length || brand.variants.length})
                </h2>
                <p className="font-sans text-sm text-[#260B13]/70">
                  Select any SKU to view details or add cartons directly to your enquiry list.
                </p>
              </div>
            </div>

            {subcategories.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSubcategory('all')}
                  aria-pressed={selectedSubcategory === 'all'}
                  className={`px-3.5 py-1.5 rounded-sm text-xs font-medium border transition-colors cursor-pointer ${
                    selectedSubcategory === 'all'
                      ? 'bg-[#42121F] text-[#F5EBDD] border-[#42121F]'
                      : 'bg-[#FAF7F2] text-[#260B13]/80 border-[#E2D6C8] hover:border-[#C6A46A]'
                  }`}
                >
                  All ({catalogueProducts.length})
                </button>
                {subcategories.map((sub) => {
                  const active = selectedSubcategory === sub;
                  const count = catalogueProducts.filter((p) => p.subcategory === sub).length;
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setSelectedSubcategory(sub)}
                      aria-pressed={active}
                      className={`px-3.5 py-1.5 rounded-sm text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#42121F] text-[#F5EBDD] border-[#42121F]'
                          : 'bg-[#FAF7F2] text-[#260B13]/80 border-[#E2D6C8] hover:border-[#C6A46A]'
                      }`}
                    >
                      {sub} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            {catalogueProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {visibleProducts.map((product) => {
                  const cartEntry = cartMap.get(product.id);
                  const detailUrl = `/brands/${product.brandSlug}/${product.slug}`;

                  return (
                    <article
                      key={product.id}
                      className="group flex flex-col justify-between border border-[#E7DDD1] hover:border-[#C6A46A]/80 rounded-lg overflow-hidden bg-white transition-colors"
                    >
                      <div>
                        <a
                          href={detailUrl}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(detailUrl);
                          }}
                          className="block border-b border-[#EFE7DC]"
                        >
                          <CatalogueProductImage product={product} brand={catBrand} />
                        </a>

                        <div className="p-5 space-y-1.5">
                          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#9C7B42]">
                            {product.subcategory} · {product.country}
                          </p>
                          <h3 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.01em] text-[#260B13]">
                            <a
                              href={detailUrl}
                              onClick={(e) => {
                                e.preventDefault();
                                onNavigate(detailUrl);
                              }}
                              className="hover:text-[#42121F] transition-colors"
                            >
                              {product.name}
                            </a>
                          </h3>
                          {product.flavour && (
                            <p className="font-sans text-xs text-[#260B13]/68">
                              Flavour: {product.flavour}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-5 pb-4 pt-3 border-t border-[#F2ECE3] flex items-center justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => onNavigate(detailUrl)}
                          className="inline-flex items-center gap-1 font-sans text-xs font-medium text-[#42121F] hover:text-[#260B13] cursor-pointer whitespace-nowrap"
                        >
                          <span>View Details</span>
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>

                        {onAddToEnquiry && onUpdateEnquiryQty && onRemoveEnquiryItem ? (
                          cartEntry ? (
                            <div className="inline-flex items-center border border-[#42121F]/25 rounded-sm bg-[#FAF7F2]">
                              <button
                                type="button"
                                aria-label={`Decrease quantity for ${product.name}`}
                                onClick={() => {
                                  if (cartEntry.quantity <= 1) {
                                    onRemoveEnquiryItem(product.id);
                                  } else {
                                    onUpdateEnquiryQty(product.id, cartEntry.quantity - 1);
                                  }
                                }}
                                className="w-7 h-7 inline-flex items-center justify-center text-[#260B13] hover:bg-[#EFE7DC] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="px-2 font-mono text-xs font-medium tabular-nums">
                                {cartEntry.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase quantity for ${product.name}`}
                                onClick={() => onUpdateEnquiryQty(product.id, cartEntry.quantity + 1)}
                                className="w-7 h-7 inline-flex items-center justify-center text-[#260B13] hover:bg-[#EFE7DC] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onAddToEnquiry(product, 1)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#FAF7F2] hover:bg-[#42121F] border border-[#E2D6C8] hover:border-[#42121F] text-[#260B13] hover:text-[#F5EBDD] font-sans text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add to Enquiry</span>
                            </button>
                          )
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-4">
                {brand.variants.map((variant) => (
                  <div
                    key={variant.id}
                    className="border border-[#E7DDD1] rounded-lg p-5 bg-[#FAF7F2]/40 space-y-2"
                  >
                    <h3 className="font-display text-xl font-medium text-[#260B13]">
                      {variant.name}
                    </h3>
                    <p className="font-sans text-sm text-[#260B13]/74">{variant.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#FAF7F2] border border-[#E7DDD1] rounded-lg p-6 sm:p-7 space-y-6 lg:sticky lg:top-24">
              <div>
                <h3 className="font-display text-2xl font-medium tracking-[-0.01em] text-[#260B13]">
                  Supply &amp; Availability
                </h3>
                <p className="font-sans text-sm text-[#260B13]/72 mt-1">
                  Dispatched across India from our Hyderabad warehouse.
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-[#E7DDD1]">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#9C7B42]">
                  Who Usually Stocks This
                </p>
                <ul className="space-y-2 text-sm text-[#260B13] font-medium">
                  {brand.channels.map((ch) => (
                    <li key={ch} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#42121F] shrink-0" strokeWidth={1.5} />
                      <span>{ch}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {brand.isPendingDetails && (
                <div className="bg-amber-50 border border-amber-200 rounded-md p-4 text-xs text-amber-950 space-y-1">
                  <p className="font-semibold">Vida Product Details: [ADD]</p>
                  <p>
                    Full item names, pack dimensions and official visuals for Vida are awaiting
                    confirmation from Ratan Impex Pvt. Ltd.
                  </p>
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    trackQuoteRequestClick('brand_detail_sidebar', [brand.name]);
                    if (!isShortlisted) onToggleShortlist(brand.name);
                    onNavigate(`/enquire?brand=${encodeURIComponent(brand.name)}`);
                  }}
                  className="w-full py-3 px-4 rounded-sm bg-[#42121F] hover:bg-[#260B13] text-[#F5EBDD] font-sans text-sm font-medium transition-colors cursor-pointer"
                >
                  Ask About Pricing &amp; Case Sizes
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick('brand_detail_sidebar', brand.name)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-sm bg-white border border-[#E2D6C8] hover:border-[#C6A46A] text-[#260B13] font-sans text-xs font-medium transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#42121F]" strokeWidth={1.5} />
                  <span>Enquire via WhatsApp</span>
                </a>
              </div>

              <div className="pt-4 border-t border-[#E7DDD1] space-y-3">
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#9C7B42]">
                  Other Brands We Supply
                </p>
                <div className="flex flex-wrap gap-2">
                  {CATALOGUE_BRANDS.filter((b) => b.slug !== brand.slug).map((other) => (
                    <button
                      key={other.slug}
                      type="button"
                      onClick={() => onNavigate(`/brands/${other.slug}`)}
                      className="px-3 py-1.5 rounded-sm border border-[#E2D6C8] bg-white hover:border-[#42121F] text-xs font-medium text-[#260B13] transition-colors cursor-pointer"
                    >
                      {other.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
