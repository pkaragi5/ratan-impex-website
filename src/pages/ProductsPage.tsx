import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  MessageSquare,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  CATALOGUE_BRANDS,
  CATALOGUE_PRODUCTS,
  MAIN_CATALOGUE_CATEGORIES,
  getCatalogueBrandBySlug,
  getProductsByBrandSlug,
  type CatalogueBrand,
  type CatalogueProduct,
  type EnquiryCartItem,
  type MainCatalogueCategory,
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
  initialViewMode?: 'brands' | 'products';
  basePath?: string;
}

const ORIGIN_COUNTRIES = Array.from(
  new Set(CATALOGUE_BRANDS.map((brand) => brand.country)),
);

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
  initialViewMode = 'brands',
  basePath = '/our-products',
}: ProductsPageProps) {
  const [viewMode, setViewMode] = useState<'brands' | 'products'>(initialViewMode);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<string>('All Countries');
  const [selectedCategory, setSelectedCategory] = useState<MainCatalogueCategory | 'All Categories'>(
    'All Categories',
  );
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string>('All Brands');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('All');

  const normalizedSlug = initialBrandSlug ? initialBrandSlug.trim().toLowerCase() : null;
  const activeBrand = normalizedSlug ? getCatalogueBrandBySlug(normalizedSlug) : undefined;
  const isUnknownBrandSlug = Boolean(normalizedSlug && !activeBrand);

  useEffect(() => {
    setViewMode(initialViewMode);
  }, [initialViewMode]);

  useEffect(() => {
    setSearchQuery('');
    setSelectedSubcategory('All');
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
    if (!activeBrand) return [];
    return Array.from(new Set(brandProducts.map((p) => p.subcategory)));
  }, [activeBrand, brandProducts]);

  const filteredBrandProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return brandProducts.filter((product) => {
      const matchSubcategory =
        selectedSubcategory === 'All' || product.subcategory === selectedSubcategory;
      if (!matchSubcategory) return false;
      if (!q) return true;
      const haystack = [
        product.name,
        product.subcategory,
        product.flavour || '',
        product.netWeight || '',
        product.packsPerCarton || '',
        product.description,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [brandProducts, searchQuery, selectedSubcategory]);

  const filteredBrands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOGUE_BRANDS.filter((brand) => {
      const matchCountry =
        selectedCountry === 'All Countries' || brand.country === selectedCountry;
      const matchCategory =
        selectedCategory === 'All Categories' || brand.mainCategories.includes(selectedCategory);
      if (!matchCountry || !matchCategory) return false;
      if (!q) return true;

      const brandText = [
        brand.name,
        brand.country,
        brand.categoryLabel,
        brand.tagline,
        brand.description,
      ]
        .join(' ')
        .toLowerCase();
      if (brandText.includes(q)) return true;

      // Also match if any product under the brand matches the search query
      return getProductsByBrandSlug(brand.slug).some((p) =>
        `${p.name} ${p.subcategory} ${p.flavour || ''}`.toLowerCase().includes(q),
      );
    });
  }, [selectedCountry, selectedCategory, searchQuery]);

  const filteredAllProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOGUE_PRODUCTS.filter((product) => {
      const matchCountry =
        selectedCountry === 'All Countries' || product.country === selectedCountry;
      const matchCategory =
        selectedCategory === 'All Categories' || product.category === selectedCategory;
      const matchBrand =
        selectedBrandFilter === 'All Brands' || product.brandName === selectedBrandFilter;
      if (!matchCountry || !matchCategory || !matchBrand) return false;
      if (!q) return true;
      const haystack = [
        product.name,
        product.brandName,
        product.category,
        product.subcategory,
        product.country,
        product.flavour || '',
        product.netWeight || '',
        product.packsPerCarton || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [selectedCountry, selectedCategory, selectedBrandFilter, searchQuery]);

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

  const handleQuickBrandEnquiry = (brandName: string) => {
    onNavigate(`/contact/?brand=${encodeURIComponent(brandName)}`);
  };

  const clearPortfolioFilters = () => {
    setSelectedCountry('All Countries');
    setSelectedCategory('All Categories');
    setSelectedBrandFilter('All Brands');
    setSearchQuery('');
  };

  const handleOpenEnquiryReview = () => {
    onNavigate('/contact/');
  };

  const renderEnquiryStickyBar = () =>
    enquiryItems.length > 0 ? (
      <div className="sticky bottom-0 z-30 bg-[#FFFBF5]/95 backdrop-blur-md text-[#25201C] border-t border-[#C49A52]/65 shadow-[0_-10px_28px_-14px_rgba(38,25,19,0.22)] py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <p className="type-body-sm text-[#25201C]/88 tabular-nums">
            <span className="font-semibold text-[#54251F]">{enquiryItems.length}</span>{' '}
            {enquiryItems.length === 1 ? 'SKU' : 'SKUs'} selected ·{' '}
            <span className="text-[#8E1E2B] font-semibold">{totalEnquiryUnits}</span> total{' '}
            {totalEnquiryUnits === 1 ? 'unit' : 'units'}
          </p>
          <button
            type="button"
            onClick={handleOpenEnquiryReview}
            className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-[4px] bg-[#65121F] hover:bg-[#4F0D18] text-[#FFF9F0] font-sans text-xs font-medium tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Proceed to Enquiry Form</span>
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
    const hasCollectionFilters =
      searchQuery.trim().length > 0 || selectedSubcategory !== 'All';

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
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-7 sm:gap-10">
              <div className="flex flex-col md:flex-row md:items-center gap-7 sm:gap-10">
                <div className="bg-[#FFFFFF] border border-[#C5A36A]/45 rounded-[2px] w-40 sm:w-48 h-24 sm:h-28 px-5 py-3 flex items-center justify-center shrink-0">
                  <BrandIdentityMark brand={activeBrand} compact />
                </div>

                <div className="space-y-3 max-w-2xl">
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

              <button
                type="button"
                onClick={() => handleQuickBrandEnquiry(activeBrand.name)}
                className="ri-btn-primary self-start lg:self-center shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Quick Brand Enquiry</span>
              </button>
            </div>
          </div>
        </section>

        {/* Brand Product Search, Subcategory Tabs & Result Bar */}
        <section className="py-5 sm:py-6 bg-[#F5EBDD] border-b border-[#C5A36A]/45">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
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
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedSubcategory('All');
                    }}
                    className="inline-flex items-center gap-1.5 type-btn-sm text-[#8B4937] hover:text-[#54251F] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>Clear filters</span>
                  </button>
                )}

                {enquiryItems.length > 0 && (
                  <button
                    type="button"
                    onClick={handleOpenEnquiryReview}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] bg-[#65121F] hover:bg-[#4F0D18] text-[#FFF9F0] type-btn-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>
                      Enquiry List ({enquiryItems.length})
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Subcategory Filter Buttons when brand has >1 subcategory */}
            {brandSubcategories.length > 1 && (
              <div
                role="tablist"
                aria-label={`${activeBrand.name} subcategories`}
                className="flex flex-wrap items-center gap-2 pt-1"
              >
                {(['All', ...brandSubcategories] as const).map((subcat) => {
                  const active = selectedSubcategory === subcat;
                  return (
                    <button
                      key={subcat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedSubcategory(subcat)}
                      className={`min-h-[36px] px-3.5 py-1.5 rounded-[2px] type-btn-sm border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#54251F] border-[#54251F] text-[#FFF9F0]'
                          : 'bg-[#FFFBF6] border-[#C5A36A]/55 text-[#54251F] hover:border-[#8B4937] hover:bg-[#E8D4B8]/60'
                      }`}
                    >
                      {subcat}
                    </button>
                  );
                })}
              </div>
            )}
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
                    onClick={() => handleQuickBrandEnquiry(activeBrand.name)}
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
                  No {activeBrand.name} products matched your filter
                </h2>
                <p className="type-body-sm text-[#25201C]/85 max-w-md mx-auto">
                  Try another keyword or clear the subcategory filter within {activeBrand.name}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedSubcategory('All');
                  }}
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

                          {(product.netWeight || product.packsPerCarton) && (
                            <dl className="pt-2.5 mt-2 border-t border-[#C5A36A]/25 space-y-1 text-[12px] leading-snug text-[#5C5149] tabular-nums">
                              {product.netWeight && (
                                <div className="flex items-baseline justify-between gap-3">
                                  <dt className="text-[#8B4937] uppercase tracking-[0.06em] text-[10.5px] font-medium shrink-0">
                                    Net Wt
                                  </dt>
                                  <dd className="text-[#25201C] font-medium text-right">
                                    {product.netWeight}
                                  </dd>
                                </div>
                              )}
                              {product.packsPerCarton && (
                                <div className="flex items-baseline justify-between gap-3">
                                  <dt className="text-[#8B4937] uppercase tracking-[0.06em] text-[10.5px] font-medium shrink-0">
                                    Carton
                                  </dt>
                                  <dd className="text-[#5C5149] text-right">
                                    {product.packsPerCarton}
                                  </dd>
                                </div>
                              )}
                            </dl>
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
   * VIEW 1: BRAND SELECTION LANDING SCREEN (COUNTRY & CATEGORY FILTERS + QUICK ENQUIRY)
   * -------------------------------------------------------------------------- */
  const hasPortfolioFilters =
    selectedCountry !== 'All Countries' ||
    selectedCategory !== 'All Categories' ||
    selectedBrandFilter !== 'All Brands' ||
    searchQuery.trim().length > 0;

  return (
    <div className="ri-page">
      {/* Editorial Header Band */}
      <section className="ri-page-header py-16 sm:py-20">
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

          <p className="type-kicker text-[#8B4937] tabular-nums">
            International Portfolio · {CATALOGUE_BRANDS.length} Brands · {CATALOGUE_PRODUCTS.length} SKUs
          </p>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4">
              <h1 className="type-hero-page-title text-[#54251F] max-w-3xl">
                A World of Brands. A Range of Choices.
              </h1>

              <p className="type-lead text-[#25201C]/85 max-w-2xl">
                Explore our portfolio of {CATALOGUE_BRANDS.length} international confectionery, biscuit,
                beverage, jelly and snack brands distributed across India from Hyderabad. Filter by
                brand, category or origin country, and add SKUs directly to your trade enquiry list.
              </p>
            </div>

            {/* Segmented View Mode Switcher: By Brand House vs Cross-Brand All SKUs */}
            <div
              role="tablist"
              aria-label="Catalogue browsing mode"
              className="inline-flex items-center self-start lg:self-end p-1 rounded-[6px] bg-[#E9DAC5] border border-[#C49A52]/45 shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'brands'}
                onClick={() => setViewMode('brands')}
                className={`min-h-[40px] px-4 py-2 rounded-[4px] font-sans text-[12.5px] font-medium tracking-[0.02em] transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  viewMode === 'brands'
                    ? 'bg-[#65121F] text-[#FFF9F0] shadow-sm'
                    : 'text-[#54251F] hover:text-[#65121F]'
                }`}
              >
                By Brand ({CATALOGUE_BRANDS.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'products'}
                onClick={() => setViewMode('products')}
                className={`min-h-[40px] px-4 py-2 rounded-[4px] font-sans text-[12.5px] font-medium tracking-[0.02em] transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  viewMode === 'products'
                    ? 'bg-[#65121F] text-[#FFF9F0] shadow-sm'
                    : 'text-[#54251F] hover:text-[#65121F]'
                }`}
              >
                All Products ({CATALOGUE_PRODUCTS.length})
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Trade Discovery Filter Bar (Category + Country of Origin + Brand + Search) */}
      <section
        aria-label="Filter catalogue by category, brand, and origin country"
        className="py-6 sm:py-7 bg-[#F5EBDD] border-b border-[#C5A36A]/45"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Search by Brand, SKU or Origin + Brand Dropdown in All Products Mode */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <div className="relative w-full sm:w-80 shrink-0">
                <Search
                  className="w-4 h-4 text-[#5C5149] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    viewMode === 'products'
                      ? 'Search SKUs, flavours, or brands...'
                      : 'Search brands, products or origins...'
                  }
                  aria-label="Search brands, products or origins"
                  className="ri-input min-h-[42px] pl-10 pr-4 py-2"
                />
              </div>

              {viewMode === 'products' && (
                <select
                  value={selectedBrandFilter}
                  onChange={(e) => setSelectedBrandFilter(e.target.value)}
                  aria-label="Filter by brand"
                  className="ri-input min-h-[42px] sm:w-48 px-3 py-2 text-[13.5px]"
                >
                  <option value="All Brands">All Brands</option>
                  {CATALOGUE_BRANDS.map((brand) => (
                    <option key={brand.slug} value={brand.name}>
                      {brand.name} ({brandCounts.get(brand.slug) ?? 0})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Live Count, Clear Action & Quick Enquiry Drawer Button */}
            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 type-meta">
              <p className="text-[#25201C]/85 tabular-nums">
                {viewMode === 'products' ? (
                  <>
                    Showing{' '}
                    <span className="font-semibold text-[#54251F]">
                      {filteredAllProducts.length}
                    </span>{' '}
                    of{' '}
                    <span className="font-medium text-[#54251F]">
                      {CATALOGUE_PRODUCTS.length}
                    </span>{' '}
                    Trade SKUs
                  </>
                ) : (
                  <>
                    Showing{' '}
                    <span className="font-semibold text-[#54251F]">{filteredBrands.length}</span>{' '}
                    of{' '}
                    <span className="font-medium text-[#54251F]">{CATALOGUE_BRANDS.length}</span>{' '}
                    International Brands
                  </>
                )}
              </p>

              {hasPortfolioFilters && (
                <button
                  type="button"
                  onClick={clearPortfolioFilters}
                  className="inline-flex items-center gap-1.5 type-btn-sm text-[#8B4937] hover:text-[#54251F] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>Clear filters</span>
                </button>
              )}

              {enquiryItems.length > 0 && (
                <button
                  type="button"
                  onClick={handleOpenEnquiryReview}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] bg-[#65121F] hover:bg-[#4F0D18] text-[#FFF9F0] type-btn-sm transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                >
                  <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>Enquiry List ({enquiryItems.length})</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
            {/* Category Filter Tabs */}
            <div className="space-y-2">
              <p className="type-kicker-sm text-[#5C5149]">Filter by Category</p>
              <div
                role="tablist"
                aria-label="Product categories"
                className="flex flex-wrap items-center gap-2"
              >
                {(['All Categories', ...MAIN_CATALOGUE_CATEGORIES] as const).map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(category)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-[2px] type-btn-sm border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#54251F] border-[#54251F] text-[#FFF9F0]'
                          : 'bg-[#FFFBF6] border-[#C5A36A]/55 text-[#54251F] hover:border-[#8B4937] hover:bg-[#E8D4B8]/60'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Country of Origin Filter Tabs */}
            <div className="space-y-2">
              <p className="type-kicker-sm text-[#5C5149]">Filter by Origin Country</p>
              <div
                role="tablist"
                aria-label="Origin countries"
                className="flex flex-wrap items-center gap-2"
              >
                {['All Countries', ...ORIGIN_COUNTRIES].map((country) => {
                  const active = selectedCountry === country;
                  return (
                    <button
                      key={country}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCountry(country)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-[2px] type-btn-sm border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#8B4937] border-[#8B4937] text-[#FFFFFF]'
                          : 'bg-[#FFFBF6] border-[#C5A36A]/55 text-[#54251F] hover:border-[#8B4937] hover:bg-[#E8D4B8]/60'
                      }`}
                    >
                      {country}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Directory: Brand Houses OR Cross-Brand All SKUs Grid */}
      <section
        aria-label={
          viewMode === 'products'
            ? 'All International Products Catalogue'
            : 'Select a Brand Collection'
        }
        className="py-14 sm:py-20 bg-[#F5EBDD]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 border-b border-[#C5A36A]/45">
            <div className="space-y-1.5">
              <p className="type-kicker text-[#8B4937]">
                {viewMode === 'products' ? 'Direct SKU Ordering' : 'Select a Brand'}
              </p>
              <h2 className="type-subsection-title text-[#54251F]">
                {viewMode === 'products'
                  ? 'All International Trade SKUs'
                  : 'Explore by Brand Collection'}
              </h2>
            </div>

            <p className="type-body-sm text-[#5C5149] tabular-nums">
              {viewMode === 'products'
                ? `${filteredAllProducts.length} ${
                    filteredAllProducts.length === 1 ? 'Product Shown' : 'Products Shown'
                  }`
                : `${filteredBrands.length} ${
                    filteredBrands.length === 1 ? 'Brand Shown' : 'Brands Shown'
                  }`}
            </p>
          </div>

          {viewMode === 'products' ? (
            filteredAllProducts.length === 0 ? (
              <div className="text-center py-16 px-6 ri-panel space-y-4">
                <h3 className="type-subsection-title text-[#54251F]">
                  No products matched these filters
                </h3>
                <p className="type-body-sm text-[#25201C]/85 max-w-md mx-auto">
                  Adjust the brand, category, origin country, or keyword to view available
                  trade SKUs.
                </p>
                <button
                  type="button"
                  onClick={clearPortfolioFilters}
                  className="ri-btn-primary"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {filteredAllProducts.map((product) => {
                  const cartEntry = enquiryItemMap.get(product.id);
                  const detailUrl = `${basePath}/${product.brandSlug}/${product.slug}`;
                  const productBrand = getCatalogueBrandBySlug(product.brandSlug);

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
                          <CatalogueProductImage product={product} brand={productBrand} />
                        </a>

                        <div className="p-5 sm:p-6 space-y-2">
                          <div className="flex flex-wrap items-center gap-1.5 type-kicker-sm text-[#8B4937]">
                            <span>{product.brandName}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#5C5149]">{product.subcategory}</span>
                          </div>

                          <h3 className="type-card-title text-[#54251F]">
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
                          </h3>

                          <p className="type-meta text-[#5C5149]">
                            {product.country}
                            {product.flavour ? ` · ${product.flavour}` : ''}
                          </p>

                          {(product.netWeight || product.packsPerCarton) && (
                            <dl className="pt-2.5 mt-2 border-t border-[#C5A36A]/25 space-y-1 text-[12px] leading-snug text-[#5C5149] tabular-nums">
                              {product.netWeight && (
                                <div className="flex items-baseline justify-between gap-3">
                                  <dt className="text-[#8B4937] uppercase tracking-[0.06em] text-[10.5px] font-medium shrink-0">
                                    Net Wt
                                  </dt>
                                  <dd className="text-[#25201C] font-medium text-right">
                                    {product.netWeight}
                                  </dd>
                                </div>
                              )}
                              {product.packsPerCarton && (
                                <div className="flex items-baseline justify-between gap-3">
                                  <dt className="text-[#8B4937] uppercase tracking-[0.06em] text-[10.5px] font-medium shrink-0">
                                    Carton
                                  </dt>
                                  <dd className="text-[#5C5149] text-right">
                                    {product.packsPerCarton}
                                  </dd>
                                </div>
                              )}
                            </dl>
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
                            className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[2px] bg-[#F5EBDD] hover:bg-[#65121F] border border-[#C5A36A]/65 hover:border-[#65121F] text-[#54251F] hover:text-[#FFF9F0] type-btn-sm transition-colors cursor-pointer whitespace-nowrap"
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
            )
          ) : filteredBrands.length === 0 ? (
            <div className="text-center py-16 px-6 ri-panel space-y-4">
              <h3 className="type-subsection-title text-[#54251F]">
                No brands matched these filters
              </h3>
              <p className="type-body-sm text-[#25201C]/85 max-w-md mx-auto">
                Adjust the category, country of origin, or search keyword to view available
                international collections.
              </p>
              <button
                type="button"
                onClick={clearPortfolioFilters}
                className="ri-btn-primary"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
              {filteredBrands.map((brand) => {
                const productCount = brandCounts.get(brand.slug) ?? 0;
                const collectionUrl = `${basePath}/${brand.slug}/`;

                return (
                  <article
                    key={brand.slug}
                    className="group flex flex-col justify-between ri-panel hover:border-[#C5A36A] overflow-hidden transition-colors duration-200"
                  >
                    {/* Uniform Logo Presentation Frame */}
                    <a
                      href={collectionUrl}
                      onClick={(e) => {
                        e.preventDefault();
                        openBrandCollection(brand.slug);
                      }}
                      className="h-32 sm:h-36 md:h-40 px-6 bg-[#FFFFFF] border-b border-[#C5A36A]/30 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A36A]"
                    >
                      <BrandIdentityMark brand={brand} />
                    </a>

                    {/* Brand Summary & Collection + Quick Enquiry Cue */}
                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="type-kicker-sm text-[#8B4937]">
                            {brand.country}
                          </span>
                          <span className="type-meta text-[#5C5149] tabular-nums whitespace-nowrap">
                            {productCount > 0
                              ? `${productCount} ${productCount === 1 ? 'Product' : 'Products'}`
                              : 'Range on Request'}
                          </span>
                        </div>

                        <h3 className="type-card-title text-[#54251F]">
                          <a
                            href={collectionUrl}
                            onClick={(e) => {
                              e.preventDefault();
                              openBrandCollection(brand.slug);
                            }}
                            className="hover:text-[#8B4937] transition-colors"
                          >
                            {brand.name}
                          </a>
                        </h3>
                        <p className="type-body-sm text-[#25201C]/85">
                          {brand.categoryLabel}
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-[#C5A36A]/30 flex flex-wrap items-center justify-between gap-2.5">
                        <a
                          href={collectionUrl}
                          onClick={(e) => {
                            e.preventDefault();
                            openBrandCollection(brand.slug);
                          }}
                          className="min-h-[36px] inline-flex items-center gap-1.5 type-btn-sm text-[#8B4937] hover:text-[#54251F] transition-colors whitespace-nowrap"
                        >
                          <span>View Collection</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                            strokeWidth={1.6}
                          />
                        </a>

                        <button
                          type="button"
                          onClick={() => handleQuickBrandEnquiry(brand.name)}
                          aria-label={`Quick enquiry for ${brand.name}`}
                          className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] bg-[#F5EBDD] hover:bg-[#8B4937] border border-[#C5A36A]/65 hover:border-[#8B4937] text-[#54251F] hover:text-[#FFFFFF] type-btn-sm transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <MessageSquare className="w-3 h-3" strokeWidth={1.6} />
                          <span>Quick Enquiry</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {renderEnquiryStickyBar()}
    </div>
  );
}
