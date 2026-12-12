import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Minus, Plus, Search, X } from 'lucide-react';
import {
  CATALOGUE_BRANDS,
  getCatalogueBrandBySlug,
  getProductsByBrandSlug,
  type CatalogueBrand,
  type CatalogueProduct,
  type EnquiryCartItem,
} from '../data/catalogue';
import { CatalogueProductImage } from '../components/CatalogueProductImage';
import { BrandLogoImage } from '../components/BrandLogoImage';

interface ProductsPageProps {
  onNavigate: (path: string) => void;
  enquiryItems: EnquiryCartItem[];
  onAddToEnquiry: (product: CatalogueProduct, quantity?: number) => void;
  onUpdateEnquiryQty: (productId: string, quantity: number) => void;
  onRemoveEnquiryItem: (productId: string) => void;
  initialBrandSlug?: string | null;
  basePath?: string;
}

function BrandIdentityMark({
  brand,
  compact = false,
}: {
  brand: CatalogueBrand;
  compact?: boolean;
}) {
  if (brand.logo) {
    return (
      <BrandLogoImage
        src={brand.logo}
        alt={`${brand.name} logo`}
        framedSizeClass={compact ? 'h-12 sm:h-14' : 'h-14 sm:h-20'}
        imgClassName={`w-auto h-auto object-contain select-none ${
          compact ? 'max-h-14 sm:max-h-18 max-w-[82%]' : 'max-h-16 sm:max-h-24 max-w-[78%]'
        }`}
        interactionClass="transition-transform duration-300 ease-out group-hover:scale-[1.04]"
      />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center text-center select-none px-2">
      <span
        className={`font-display font-medium tracking-[-0.01em] text-[#54251F] leading-[1.1] ${
          compact ? 'text-2xl sm:text-[26px]' : 'text-2xl sm:text-3xl'
        }`}
      >
        {brand.name}
      </span>
      <span className="mt-1.5 type-kicker-sm text-[#8B4937]">
        {brand.country}
      </span>
    </div>
  );
}

export function ProductsPage({
  onNavigate,
  enquiryItems,
  onAddToEnquiry,
  onUpdateEnquiryQty,
  onRemoveEnquiryItem,
  initialBrandSlug,
  basePath = '/our-products',
}: ProductsPageProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');

  const normalizedSlug = initialBrandSlug ? initialBrandSlug.trim().toLowerCase() : null;
  const activeBrand = normalizedSlug ? getCatalogueBrandBySlug(normalizedSlug) : undefined;
  const isUnknownBrandSlug = Boolean(normalizedSlug && !activeBrand);

  useEffect(() => {
    setSearchQuery('');
  }, [normalizedSlug]);

  const brandCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const brand of CATALOGUE_BRANDS) {
      counts.set(brand.slug, getProductsByBrandSlug(brand.slug).length);
    }
    return counts;
  }, []);

  const brandProducts = useMemo(() => {
    if (!activeBrand) return [];
    return getProductsByBrandSlug(activeBrand.slug);
  }, [activeBrand]);

  const filteredBrandProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return brandProducts;
    return brandProducts.filter((product) => {
      const haystack = [
        product.name,
        product.subcategory,
        product.flavour || '',
        product.description,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [brandProducts, searchQuery]);

  const enquiryItemMap = useMemo(
    () => new Map(enquiryItems.map((item) => [item.productId, item])),
    [enquiryItems],
  );

  const totalEnquiryUnits = useMemo(
    () => enquiryItems.reduce((sum, item) => sum + item.quantity, 0),
    [enquiryItems],
  );

  const openBrandCollection = (slug: string) => {
    onNavigate(`${basePath}/${slug}/`);
  };

  const returnToAllBrands = () => {
    onNavigate(`${basePath}/`);
  };

  const renderEnquiryStickyBar = () =>
    enquiryItems.length > 0 ? (
      <div className="sticky bottom-0 z-30 bg-[#E8D4B8]/96 backdrop-blur-md text-[#25201C] border-t border-[#C5A36A]/70 py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <p className="type-body-sm text-[#25201C]/85 tabular-nums">
            <span className="font-semibold text-[#54251F]">{enquiryItems.length}</span>{' '}
            {enquiryItems.length === 1 ? 'product' : 'products'} in enquiry list (
            <span className="text-[#8B4937] font-medium">{totalEnquiryUnits}</span> total
            {totalEnquiryUnits === 1 ? ' unit' : ' units'})
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/enquire')}
            className="min-h-[40px] inline-flex items-center gap-2 px-5 py-2 rounded-[2px] bg-[#8B4937] hover:bg-[#54251F] text-[#FFFFFF] font-sans text-xs font-medium uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Review &amp; Submit Enquiry</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
          </button>
        </div>
      </div>
    ) : null;

  /* --------------------------------------------------------------------------
   * UNKNOWN BRAND SLUG GUARD
   * -------------------------------------------------------------------------- */
  if (isUnknownBrandSlug) {
    return (
      <div className="ri-page">
        <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
          <p className="type-kicker text-[#8B4937]">
            Our Products
          </p>
          <h1 className="type-subsection-title text-[#54251F]">
            Brand Collection Not Found
          </h1>
          <p className="type-body-sm text-[#25201C]/85">
            We couldn&apos;t find that brand in our current portfolio. Choose from our{' '}
            {CATALOGUE_BRANDS.length} international brands below.
          </p>
          <button
            type="button"
            onClick={returnToAllBrands}
            className="ri-btn-primary"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Back to All Brands</span>
          </button>
        </div>
        {renderEnquiryStickyBar()}
      </div>
    );
  }

  /* --------------------------------------------------------------------------
   * VIEW 2: DEDICATED BRAND COLLECTION PAGE (WHEN A BRAND IS SELECTED)
   * -------------------------------------------------------------------------- */
  if (activeBrand) {
    const hasCollectionFilters = searchQuery.trim().length > 0;

    return (
      <div className="ri-page">
        {/* Brand Collection Editorial Header */}
        <section className="ri-page-header py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            {/* Breadcrumb + Prominent Back to All Brands Action */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#C5A36A]/50">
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
                  href={`${basePath}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    returnToAllBrands();
                  }}
                  className="hover:text-[#8B4937] transition-colors"
                >
                  Our Products
                </a>
                <span aria-hidden="true">/</span>
                <span className="text-[#8B4937] font-medium">{activeBrand.name}</span>
              </nav>

              <a
                href={`${basePath}/`}
                onClick={(e) => {
                  e.preventDefault();
                  returnToAllBrands();
                }}
                className="inline-flex items-center gap-2 type-btn-sm text-[#8B4937] hover:text-[#54251F] transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                <span>Back to All Brands</span>
              </a>
            </div>

            {/* Brand Identity Split Header */}
            <div className="flex flex-col md:flex-row md:items-center gap-7 sm:gap-10">
              <div className="bg-[#FFFFFF] border border-[#C5A36A]/45 rounded-[2px] w-40 sm:w-48 h-24 sm:h-28 px-5 py-3 flex items-center justify-center shrink-0">
                <BrandIdentityMark brand={activeBrand} compact />
              </div>

              <div className="space-y-3 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 type-kicker text-[#8B4937]">
                  <span>Origin: {activeBrand.country}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeBrand.categoryLabel}</span>
                  {brandProducts.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {brandProducts.length}{' '}
                        {brandProducts.length === 1 ? 'Product' : 'Products'}
                      </span>
                    </>
                  )}
                </div>

                <h1 className="type-hero-page-title text-[#54251F]">
                  {activeBrand.name}
                </h1>

                <p className="type-lead text-[#25201C]/85 max-w-2xl">
                  {activeBrand.description}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Brand Product Search & Result Bar */}
        <section className="py-5 sm:py-6 bg-[#F5EBDD] border-b border-[#C5A36A]/45">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Search Input Scoped to Selected Brand */}
            <div className="relative w-full md:w-80 shrink-0">
              <Search
                className="w-4 h-4 text-[#5C5149] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${activeBrand.name} products...`}
                aria-label={`Search ${activeBrand.name} products`}
                className="ri-input min-h-[42px] pl-10 pr-4 py-2"
              />
            </div>

            {/* Result Counter & Actions */}
            <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 type-meta">
              <p className="text-[#25201C]/85 tabular-nums">
                Showing{' '}
                <span className="font-semibold text-[#54251F]">
                  {filteredBrandProducts.length}
                </span>{' '}
                of <span className="font-medium text-[#54251F]">{brandProducts.length}</span>{' '}
                {activeBrand.name}{' '}
                {brandProducts.length === 1 ? 'product' : 'products'}
              </p>

              {hasCollectionFilters && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center gap-1.5 type-btn-sm text-[#8B4937] hover:text-[#54251F] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>Clear search</span>
                </button>
              )}

              {enquiryItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate('/enquire')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] bg-[#8B4937] hover:bg-[#54251F] text-[#FFFFFF] type-btn-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>
                    Review Enquiry List ({enquiryItems.length}{' '}
                    {enquiryItems.length === 1 ? 'item' : 'items'})
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Brand Products Grid */}
        <section className="py-14 sm:py-20 bg-[#F5EBDD]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
            {brandProducts.length === 0 ? (
              <div className="text-center py-16 px-6 ri-panel space-y-4">
                <h2 className="type-subsection-title text-[#54251F]">
                  {activeBrand.name} Trade Range Available on Request
                </h2>
                <p className="type-body-sm text-[#25201C]/85 max-w-lg mx-auto">
                  Product assortment, pack configurations and wholesale pricing for{' '}
                  {activeBrand.name} are shared directly by our Hyderabad trade desk.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(`/contact/?brand=${encodeURIComponent(activeBrand.name)}`)
                    }
                    className="ri-btn-primary"
                  >
                    <span>Enquire About {activeBrand.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                  <button
                    type="button"
                    onClick={returnToAllBrands}
                    className="ri-btn-secondary"
                  >
                    Browse All Brands
                  </button>
                </div>
              </div>
            ) : filteredBrandProducts.length === 0 ? (
              <div className="text-center py-16 px-6 ri-panel space-y-4">
                <h2 className="type-subsection-title text-[#54251F]">
                  No {activeBrand.name} products matched your search
                </h2>
                <p className="type-body-sm text-[#25201C]/85 max-w-md mx-auto">
                  Try a different keyword within {activeBrand.name}.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="ri-btn-primary"
                >
                  Show All {activeBrand.name} Products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {filteredBrandProducts.map((product) => {
                  const cartEntry = enquiryItemMap.get(product.id);
                  const detailUrl = `${basePath}/${product.brandSlug}/${product.slug}`;

                  return (
                    <article
                      key={product.id}
                      className="group flex flex-col justify-between ri-panel hover:border-[#C5A36A] overflow-hidden transition-colors duration-200"
                    >
                      <div>
                        <a
                          href={detailUrl}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(detailUrl);
                          }}
                          className="block border-b border-[#C5A36A]/30"
                        >
                          <CatalogueProductImage product={product} brand={activeBrand} />
                        </a>

                        <div className="p-5 sm:p-6 space-y-2">
                          <p className="type-kicker-sm text-[#8B4937]">
                            {product.subcategory}
                          </p>

                          <h2 className="type-card-title text-[#54251F]">
                            <a
                              href={detailUrl}
                              onClick={(e) => {
                                e.preventDefault();
                                onNavigate(detailUrl);
                              }}
                              className="hover:text-[#8B4937] transition-colors"
                            >
                              {product.name}
                            </a>
                          </h2>

                          {product.flavour && (
                            <p className="type-meta text-[#5C5149]">
                              {product.flavour}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-5 sm:px-6 pb-5 pt-3.5 border-t border-[#C5A36A]/30 flex flex-wrap items-center justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => onNavigate(detailUrl)}
                          className="inline-flex items-center gap-1.5 type-btn-sm text-[#8B4937] hover:text-[#54251F] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>View Details</span>
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>

                        {cartEntry ? (
                          <div className="inline-flex items-center border border-[#8B4937]/40 rounded-[2px] bg-[#E8D4B8]">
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
                              className="w-8 h-8 inline-flex items-center justify-center text-[#25201C] hover:bg-[#F5EBDD] transition-colors cursor-pointer"
                            >
                              <Minus className="w-3 h-3" strokeWidth={1.75} />
                            </button>
                            <span className="px-2.5 type-mono-index text-[#54251F] inline-flex items-center gap-1">
                              <Check className="w-3 h-3 text-[#8B4937]" strokeWidth={2} />
                              <span>{cartEntry.quantity}</span>
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity for ${product.name}`}
                              onClick={() => onUpdateEnquiryQty(product.id, cartEntry.quantity + 1)}
                              className="w-8 h-8 inline-flex items-center justify-center text-[#25201C] hover:bg-[#F5EBDD] transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" strokeWidth={1.75} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAddToEnquiry(product, 1)}
                            className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[2px] bg-[#F5EBDD] hover:bg-[#8B4937] border border-[#C5A36A]/65 hover:border-[#8B4937] text-[#54251F] hover:text-[#FFFFFF] type-btn-sm transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Plus className="w-3.5 h-3.5" strokeWidth={1.6} />
                            <span>Add to Enquiry</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Bottom Back / Switch Brand Footer Strip */}
            <div className="pt-8 border-t border-[#C5A36A]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                type="button"
                onClick={returnToAllBrands}
                className="min-h-[42px] inline-flex items-center gap-2 type-btn text-[#8B4937] hover:text-[#54251F] transition-colors cursor-pointer self-start"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                <span>Back to All Brands</span>
              </button>

              <p className="type-meta text-[#5C5149]">
                Looking to combine products from multiple brands? Add items above and switch
                collections anytime — your enquiry list stays saved.
              </p>
            </div>
          </div>
        </section>

        {renderEnquiryStickyBar()}
      </div>
    );
  }

  /* --------------------------------------------------------------------------
   * VIEW 1: BRAND SELECTION LANDING SCREEN (BRAND-FIRST PORTFOLIO)
   * -------------------------------------------------------------------------- */
  return (
    <div className="ri-page">
      {/* Editorial Header Band */}
      <section className="ri-page-header py-16 sm:py-22">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#5C5149]"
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
            <span className="text-[#8B4937] font-medium">Our Products</span>
          </nav>

          <p className="type-kicker text-[#8B4937]">
            International Portfolio · {CATALOGUE_BRANDS.length} Brands
          </p>

          <h1 className="type-hero-page-title text-[#54251F] max-w-3xl">
            A World of Brands. A Range of Choices.
          </h1>

          <p className="type-lead text-[#25201C]/85 max-w-2xl">
            Explore our portfolio of {CATALOGUE_BRANDS.length} international confectionery, biscuit,
            beverage, jelly and snack brands distributed across India from Hyderabad. Select a
            brand to browse its dedicated product collection.
          </p>
        </div>
      </section>

      {/* Clean Brand Selection Grid */}
      <section
        aria-label="Select a Brand Collection"
        className="py-18 sm:py-24 bg-[#F5EBDD]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 border-b border-[#C5A36A]/45">
            <div className="space-y-1.5">
              <p className="type-kicker text-[#8B4937]">
                Select a Brand
              </p>
              <h2 className="type-subsection-title text-[#54251F]">
                Explore by Brand Collection
              </h2>
            </div>

            <p className="type-body-sm text-[#5C5149] tabular-nums">
              {CATALOGUE_BRANDS.length} International Brands
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            {CATALOGUE_BRANDS.map((brand) => {
              const productCount = brandCounts.get(brand.slug) ?? 0;
              const collectionUrl = `${basePath}/${brand.slug}/`;

              return (
                <a
                  key={brand.slug}
                  href={collectionUrl}
                  onClick={(e) => {
                    e.preventDefault();
                    openBrandCollection(brand.slug);
                  }}
                  className="group flex flex-col justify-between ri-panel hover:border-[#C5A36A] overflow-hidden transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A36A]"
                >
                  {/* Uniform Logo Presentation Frame */}
                  <div className="h-28 sm:h-36 md:h-40 px-4 sm:px-8 bg-[#FFFFFF] border-b border-[#C5A36A]/30 flex items-center justify-center">
                    <BrandIdentityMark brand={brand} />
                  </div>

                  {/* Brand Summary & Collection Cue */}
                  <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <h3 className="type-card-title text-[#54251F] group-hover:text-[#8B4937] transition-colors">
                        {brand.name}
                      </h3>
                      <p className="type-body-sm text-[#25201C]/85">
                        {brand.categoryLabel}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#C5A36A]/30 flex items-center justify-between gap-2 type-meta">
                      <span className="text-[#5C5149] tabular-nums whitespace-nowrap">
                        {productCount > 0
                          ? `${productCount} ${productCount === 1 ? 'Product' : 'Products'}`
                          : 'Range on Request'}
                      </span>

                      <span className="inline-flex items-center gap-1 type-btn-sm text-[#8B4937] group-hover:text-[#54251F] whitespace-nowrap">
                        <span className="hidden sm:inline">View Collection</span>
                        <span className="sm:hidden">View</span>
                        <ArrowRight
                          className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                          strokeWidth={1.6}
                        />
                      </span>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {renderEnquiryStickyBar()}
    </div>
  );
}
