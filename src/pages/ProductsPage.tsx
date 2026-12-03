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
      <img
        src={brand.logo}
        alt={`${brand.name} logo`}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={`w-auto h-auto object-contain select-none transition-transform duration-300 ease-out group-hover:scale-[1.04] ${
          compact ? 'max-h-14 sm:max-h-18 max-w-[82%]' : 'max-h-16 sm:max-h-24 max-w-[78%]'
        }`}
      />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center text-center select-none px-2">
      <span
        className={`font-display font-medium tracking-[-0.01em] text-[#260B13] leading-none ${
          compact ? 'text-2xl sm:text-[26px]' : 'text-2xl sm:text-3xl'
        }`}
      >
        {brand.name}
      </span>
      <span className="mt-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.18em] text-[#9C7B42]">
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
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const normalizedSlug = initialBrandSlug ? initialBrandSlug.trim().toLowerCase() : null;
  const activeBrand = normalizedSlug ? getCatalogueBrandBySlug(normalizedSlug) : undefined;
  const isUnknownBrandSlug = Boolean(normalizedSlug && !activeBrand);

  useEffect(() => {
    setSelectedSubcategory('all');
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

  const brandSubcategories = useMemo(() => {
    return Array.from(new Set(brandProducts.map((item) => item.subcategory)));
  }, [brandProducts]);

  const filteredBrandProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return brandProducts.filter((product) => {
      if (selectedSubcategory !== 'all' && product.subcategory !== selectedSubcategory) {
        return false;
      }
      if (q) {
        const haystack = [
          product.name,
          product.subcategory,
          product.flavour || '',
          product.description,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [brandProducts, selectedSubcategory, searchQuery]);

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
      <div className="sticky bottom-0 z-30 bg-[#260B13]/95 backdrop-blur-md text-[#F5EBDD] border-t border-[#C6A46A]/30 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <p className="font-sans text-xs sm:text-sm text-[#D8CBC4] tabular-nums">
            <span className="font-semibold text-[#F5EBDD]">{enquiryItems.length}</span>{' '}
            {enquiryItems.length === 1 ? 'product' : 'products'} in enquiry list (
            <span className="text-[#C6A46A] font-medium">{totalEnquiryUnits}</span> total
            {totalEnquiryUnits === 1 ? ' unit' : ' units'})
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/enquire')}
            className="min-h-[40px] inline-flex items-center gap-2 px-5 py-2 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] font-sans text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Review &amp; Submit Enquiry</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    ) : null;

  /* --------------------------------------------------------------------------
   * UNKNOWN BRAND SLUG GUARD
   * -------------------------------------------------------------------------- */
  if (isUnknownBrandSlug) {
    return (
      <div className="bg-white text-[#260B13]">
        <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
            Our Products
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#260B13]">
            Brand Collection Not Found
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#260B13]/72">
            We couldn&apos;t find that brand in our current portfolio. Choose from our nine
            international brands below.
          </p>
          <button
            type="button"
            onClick={returnToAllBrands}
            className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-sm bg-[#42121F] hover:bg-[#260B13] text-[#F5EBDD] font-sans text-sm font-medium transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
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
    const hasCollectionFilters =
      selectedSubcategory !== 'all' || searchQuery.trim().length > 0;

    return (
      <div className="bg-white text-[#260B13]">
        {/* Brand Collection Editorial Header */}
        <section className="bg-[#260B13] text-[#F5EBDD] py-12 sm:py-16 border-b border-[#C6A46A]/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            {/* Breadcrumb + Prominent Back to All Brands Action */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#F5EBDD]/10">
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
                  href={`${basePath}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    returnToAllBrands();
                  }}
                  className="hover:text-[#F5EBDD] transition-colors"
                >
                  Our Products
                </a>
                <span aria-hidden="true">/</span>
                <span className="text-[#C6A46A] font-medium">{activeBrand.name}</span>
              </nav>

              <a
                href={`${basePath}/`}
                onClick={(e) => {
                  e.preventDefault();
                  returnToAllBrands();
                }}
                className="inline-flex items-center gap-2 font-sans text-xs sm:text-sm font-medium text-[#C6A46A] hover:text-[#F5EBDD] transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                <span>Back to All Brands</span>
              </a>
            </div>

            {/* Brand Identity Split Header */}
            <div className="flex flex-col md:flex-row md:items-center gap-7 sm:gap-10">
              <div className="bg-white border border-[#E7DDD1] rounded-md w-40 sm:w-48 h-24 sm:h-28 px-5 py-3 flex items-center justify-center shrink-0">
                <BrandIdentityMark brand={activeBrand} compact />
              </div>

              <div className="space-y-3 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#C6A46A]">
                  <span>Origin: {activeBrand.country}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeBrand.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {brandProducts.length}{' '}
                    {brandProducts.length === 1 ? 'Product' : 'Products'}
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.015em] leading-[1.08] text-[#F5EBDD]">
                  {activeBrand.name}
                </h1>

                <p className="font-sans text-sm sm:text-base text-[#D8CBC4] leading-[1.72] max-w-2xl">
                  {activeBrand.description}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Brand-Specific Category Filters & Live Search */}
        <section className="py-6 sm:py-8 bg-[#FAF7F2] border-b border-[#E7DDD1]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Subcategory Tabs (Horizontally Scrollable on Mobile) */}
              <div
                role="tablist"
                aria-label={`Filter ${activeBrand.name} products by category`}
                className="flex items-center gap-2 overflow-x-auto flex-nowrap sm:flex-wrap pb-1 sm:pb-0 -mx-1 px-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedSubcategory === 'all'}
                  onClick={() => setSelectedSubcategory('all')}
                  className={`min-h-[40px] px-4 py-2 rounded-sm font-sans text-xs sm:text-[13px] font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                    selectedSubcategory === 'all'
                      ? 'bg-[#42121F] text-[#F5EBDD] border-[#42121F]'
                      : 'bg-white text-[#260B13]/80 border-[#E2D6C8] hover:border-[#C6A46A] hover:text-[#260B13]'
                  }`}
                >
                  All Products ({brandProducts.length})
                </button>

                {brandSubcategories.map((sub) => {
                  const active = selectedSubcategory === sub;
                  const count = brandProducts.filter((p) => p.subcategory === sub).length;
                  return (
                    <button
                      key={sub}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedSubcategory(sub)}
                      className={`min-h-[40px] px-4 py-2 rounded-sm font-sans text-xs sm:text-[13px] font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                        active
                          ? 'bg-[#42121F] text-[#F5EBDD] border-[#42121F]'
                          : 'bg-white text-[#260B13]/80 border-[#E2D6C8] hover:border-[#C6A46A] hover:text-[#260B13]'
                      }`}
                    >
                      {sub} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Search Input Scoped to Selected Brand */}
              <div className="relative w-full lg:w-72 shrink-0">
                <Search
                  className="w-4 h-4 text-[#260B13]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${activeBrand.name} products...`}
                  aria-label={`Search ${activeBrand.name} products`}
                  className="w-full min-h-[40px] pl-10 pr-4 py-2 font-sans text-sm bg-white border border-[#E2D6C8] rounded-sm text-[#260B13] placeholder:text-[#260B13]/45 focus:outline-none focus:border-[#42121F]"
                />
              </div>
            </div>

            {/* Result Counter & Actions */}
            <div className="pt-3 border-t border-[#E7DDD1] flex flex-wrap items-center justify-between gap-3 text-xs font-sans">
              <p className="text-[#260B13]/75 tabular-nums">
                Showing{' '}
                <span className="font-semibold text-[#260B13]">
                  {filteredBrandProducts.length}
                </span>{' '}
                of <span className="font-medium">{brandProducts.length}</span>{' '}
                {activeBrand.name}{' '}
                {brandProducts.length === 1 ? 'product' : 'products'}
                {selectedSubcategory !== 'all' && <> · {selectedSubcategory}</>}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                {hasCollectionFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSubcategory('all');
                      setSearchQuery('');
                    }}
                    className="inline-flex items-center gap-1.5 font-medium text-[#42121F] hover:text-[#260B13] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>Clear filters</span>
                  </button>
                )}

                {enquiryItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('/enquire')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] font-medium transition-colors cursor-pointer whitespace-nowrap"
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
          </div>
        </section>

        {/* Brand Products Grid */}
        <section className="py-12 sm:py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
            {filteredBrandProducts.length === 0 ? (
              <div className="text-center py-16 px-6 border border-[#E7DDD1] rounded-lg bg-[#FAF7F2] space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#260B13]">
                  No {activeBrand.name} products matched your search
                </h2>
                <p className="font-sans text-sm text-[#260B13]/72 max-w-md mx-auto">
                  Reset the category filter or try a different keyword within{' '}
                  {activeBrand.name}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubcategory('all');
                    setSearchQuery('');
                  }}
                  className="min-h-[42px] px-5 py-2 rounded-sm bg-[#42121F] hover:bg-[#260B13] text-[#F5EBDD] font-sans text-xs font-medium cursor-pointer transition-colors"
                >
                  Show All {activeBrand.name} Products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
                {filteredBrandProducts.map((product) => {
                  const cartEntry = enquiryItemMap.get(product.id);
                  const detailUrl = `${basePath}/${product.brandSlug}/${product.slug}`;

                  return (
                    <article
                      key={product.id}
                      className="group flex flex-col justify-between bg-white border border-[#E7DDD1] hover:border-[#C6A46A]/80 rounded-lg overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(38,11,19,0.06)]"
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
                          <CatalogueProductImage product={product} brand={activeBrand} />
                        </a>

                        <div className="p-5 sm:p-6 space-y-2">
                          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#9C7B42]">
                            {product.subcategory}
                          </p>

                          <h2 className="font-display text-xl sm:text-2xl font-medium tracking-[-0.01em] text-[#260B13] leading-[1.22]">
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
                          </h2>

                          {product.flavour && (
                            <p className="font-sans text-xs text-[#260B13]/65">
                              {product.flavour}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="px-5 sm:px-6 pb-5 pt-3.5 border-t border-[#F2ECE3] flex flex-wrap items-center justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => onNavigate(detailUrl)}
                          className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[#42121F] hover:text-[#260B13] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <span>View Details</span>
                          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>

                        {cartEntry ? (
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
                              className="w-8 h-8 inline-flex items-center justify-center text-[#260B13] hover:bg-[#EFE7DC] transition-colors cursor-pointer"
                            >
                              <Minus className="w-3 h-3" strokeWidth={1.75} />
                            </button>
                            <span className="px-2.5 font-mono text-xs font-medium text-[#260B13] tabular-nums inline-flex items-center gap-1">
                              <Check className="w-3 h-3 text-[#42121F]" strokeWidth={2} />
                              <span>{cartEntry.quantity}</span>
                            </span>
                            <button
                              type="button"
                              aria-label={`Increase quantity for ${product.name}`}
                              onClick={() => onUpdateEnquiryQty(product.id, cartEntry.quantity + 1)}
                              className="w-8 h-8 inline-flex items-center justify-center text-[#260B13] hover:bg-[#EFE7DC] transition-colors cursor-pointer"
                            >
                              <Plus className="w-3 h-3" strokeWidth={1.75} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onAddToEnquiry(product, 1)}
                            className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#FAF7F2] hover:bg-[#42121F] border border-[#E2D6C8] hover:border-[#42121F] text-[#260B13] hover:text-[#F5EBDD] font-sans text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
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
            <div className="pt-8 border-t border-[#E7DDD1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                type="button"
                onClick={returnToAllBrands}
                className="min-h-[42px] inline-flex items-center gap-2 font-sans text-sm font-medium text-[#42121F] hover:text-[#260B13] transition-colors cursor-pointer self-start"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                <span>Back to All Brands</span>
              </button>

              <p className="font-sans text-xs text-[#260B13]/65">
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
   * VIEW 1: BRAND SELECTION LANDING SCREEN (ONLY 9 BRAND IDENTITIES)
   * -------------------------------------------------------------------------- */
  return (
    <div className="bg-white text-[#260B13]">
      {/* Editorial Header Band */}
      <section className="bg-[#260B13] text-[#F5EBDD] py-14 sm:py-20 border-b border-[#C6A46A]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-sans text-xs text-[#D8CBC4]/75"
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
            <span className="text-[#C6A46A]">Our Products</span>
          </nav>

          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
            International Portfolio · {CATALOGUE_BRANDS.length} Brands
          </p>

          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.015em] leading-[1.08] max-w-3xl text-balance">
            A World of Brands. A Range of Choices.
          </h1>

          <p className="font-sans text-base sm:text-lg text-[#D8CBC4] max-w-2xl leading-[1.72]">
            Explore our portfolio of nine international confectionery, biscuit, beverage, jelly
            and snack brands distributed across India from Hyderabad. Select a brand to browse its
            dedicated product collection.
          </p>
        </div>
      </section>

      {/* Clean Brand Selection Grid */}
      <section
        aria-label="Select a Brand Collection"
        className="py-14 sm:py-20 bg-[#FAF7F2]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 border-b border-[#E7DDD1]">
            <div className="space-y-1.5">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#9C7B42]">
                Select a Brand
              </p>
              <h2 className="font-display text-2xl sm:text-[36px] font-medium tracking-[-0.015em] text-[#260B13] leading-[1.12]">
                Explore by Brand Collection
              </h2>
            </div>

            <p className="font-sans text-xs sm:text-sm text-[#260B13]/68 tabular-nums">
              {CATALOGUE_BRANDS.length} International Brands
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6 lg:gap-8">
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
                  className="group flex flex-col justify-between bg-white border border-[#E7DDD1] hover:border-[#C6A46A] rounded-lg overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(38,11,19,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A46A]"
                >
                  {/* Uniform Logo Presentation Frame */}
                  <div className="h-28 sm:h-36 md:h-40 px-4 sm:px-8 bg-white border-b border-[#F2ECE3] flex items-center justify-center">
                    <BrandIdentityMark brand={brand} />
                  </div>

                  {/* Brand Summary & Collection Cue */}
                  <div className="p-4 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <h3 className="font-display text-xl sm:text-[26px] font-medium tracking-[-0.01em] text-[#260B13] group-hover:text-[#42121F] leading-[1.18] transition-colors">
                        {brand.name}
                      </h3>
                      <p className="font-sans text-xs sm:text-[13.5px] text-[#260B13]/68 leading-[1.5]">
                        {brand.categoryLabel}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#F2ECE3] flex items-center justify-between gap-2 font-sans text-xs">
                      <span className="text-[#260B13]/65 tabular-nums whitespace-nowrap">
                        {productCount} {productCount === 1 ? 'Product' : 'Products'}
                      </span>

                      <span className="inline-flex items-center gap-1 font-medium text-[#42121F] group-hover:text-[#260B13] whitespace-nowrap">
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
