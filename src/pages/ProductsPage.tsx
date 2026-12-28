import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  Search,
  X,
} from 'lucide-react';
import {
  CATALOGUE_BRANDS,
  CATALOGUE_PRODUCTS,
  getCatalogueBrandBySlug,
  getProductsByBrandSlug,
  type CatalogueProduct,
  type EnquiryCartItem,
  type MainCatalogueCategory,
} from '../data/catalogue';
import {
  BrandExhibitionPanel,
  BrandIdentityMark,
  ProductShowroomCard,
  ProductsShowroomHero,
  ShowroomControlBar,
} from '../components/ProductsExhibitionParts';

const ProductQuickViewModal = lazy(() =>
  import('../components/ProductQuickViewModal').then((m) => ({
    default: m.ProductQuickViewModal,
  })),
);

interface ProductsPageProps {
  onNavigate: (path: string) => void;
  enquiryItems: EnquiryCartItem[];
  onAddToEnquiry: (product: CatalogueProduct, quantity?: number) => void;
  onUpdateEnquiryQty: (productId: string, quantity: number) => void;
  onRemoveEnquiryItem: (productId: string) => void;
  onOpenShortlist?: () => void;
  initialBrandSlug?: string | null;
  initialViewMode?: 'brands' | 'products';
  basePath?: string;
}

const ORIGIN_COUNTRIES = Array.from(
  new Set(CATALOGUE_BRANDS.map((brand) => brand.country)),
);

const INITIAL_SKU_BATCH = 36;

export function ProductsPage({
  onNavigate,
  enquiryItems,
  onAddToEnquiry,
  onUpdateEnquiryQty,
  onRemoveEnquiryItem,
  onOpenShortlist,
  initialBrandSlug,
  initialViewMode = 'brands',
  basePath = '/our-products',
}: ProductsPageProps) {
  const prefersReduced = useReducedMotion() ?? false;

  const [viewMode, setViewMode] = useState<'brands' | 'products'>(initialViewMode);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<string>('All Countries');
  const [selectedCategory, setSelectedCategory] = useState<
    MainCatalogueCategory | 'All Categories'
  >('All Categories');
  const [selectedBrandFilter, setSelectedBrandFilter] = useState<string>('All Brands');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('All');
  const [visibleSkuLimit, setVisibleSkuLimit] = useState<number>(INITIAL_SKU_BATCH);
  const [quickViewProduct, setQuickViewProduct] = useState<CatalogueProduct | null>(null);

  const normalizedSlug = initialBrandSlug ? initialBrandSlug.trim().toLowerCase() : null;
  const activeBrand = normalizedSlug ? getCatalogueBrandBySlug(normalizedSlug) : undefined;
  const isUnknownBrandSlug = Boolean(normalizedSlug && !activeBrand);

  useEffect(() => {
    setViewMode(initialViewMode);
  }, [initialViewMode]);

  useEffect(() => {
    setSearchQuery('');
    setSelectedSubcategory('All');
    setVisibleSkuLimit(INITIAL_SKU_BATCH);
  }, [normalizedSlug]);

  useEffect(() => {
    setVisibleSkuLimit(INITIAL_SKU_BATCH);
  }, [selectedCountry, selectedCategory, selectedBrandFilter, searchQuery, viewMode]);

  const { brandCounts, brandShowcaseMap } = useMemo(() => {
    const counts = new Map<string, number>();
    const showcases = new Map<string, CatalogueProduct[]>();

    for (const brand of CATALOGUE_BRANDS) {
      const items = getProductsByBrandSlug(brand.slug);
      counts.set(brand.slug, items.length);

      // Pick up to 2 distinct authentic product images for the Brand Pavilion composition
      const seenImages = new Set<string>();
      const featured: CatalogueProduct[] = [];
      for (const item of items) {
        if (item.image && !seenImages.has(item.image)) {
          seenImages.add(item.image);
          featured.push(item);
          if (featured.length >= 2) break;
        }
      }
      showcases.set(brand.slug, featured);
    }
    return { brandCounts: counts, brandShowcaseMap: showcases };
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

  const displayedAllProducts = useMemo(
    () => filteredAllProducts.slice(0, visibleSkuLimit),
    [filteredAllProducts, visibleSkuLimit],
  );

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

  const clearPortfolioFilters = () => {
    setSelectedCountry('All Countries');
    setSelectedCategory('All Categories');
    setSelectedBrandFilter('All Brands');
    setSearchQuery('');
  };

  const handleOpenShortlistOrForm = () => {
    if (onOpenShortlist) {
      onOpenShortlist();
    } else {
      onNavigate('/contact/');
    }
  };

  const scrollToExhibitionFloor = () => {
    const el = document.getElementById('showroom-exhibition');
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const renderShortlistStickyBar = () =>
    enquiryItems.length > 0 ? (
      <div className="sticky bottom-0 z-30 bg-[#280B12]/96 backdrop-blur-md text-[#FFF9F0] border-t border-[#C49A52]/45 shadow-[0_-12px_32px_-12px_rgba(18,6,9,0.45)] py-2.5 sm:py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 type-body-sm tabular-nums">
            <ClipboardList className="w-4 h-4 text-[#DFC28D] shrink-0" strokeWidth={1.6} />
            <span>
              <strong className="text-[#FFF9F0] font-semibold">{enquiryItems.length}</strong>{' '}
              {enquiryItems.length === 1 ? 'Product' : 'Products'} shortlisted ·{' '}
              <strong className="text-[#DFC28D] font-semibold">{totalEnquiryUnits}</strong>{' '}
              {totalEnquiryUnits === 1 ? 'unit' : 'units'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {onOpenShortlist && (
              <button
                type="button"
                onClick={onOpenShortlist}
                className="min-h-[38px] sm:min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] border border-[#DFC28D]/55 hover:border-[#DFC28D] hover:bg-[#FFF9F0]/10 text-[#FFF9F0] font-sans text-xs font-medium tracking-[0.03em] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Review &amp; Export</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/contact/')}
              className="min-h-[38px] sm:min-h-[42px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[4px] bg-[#C49A52] hover:bg-[#DFC28D] text-[#231510] font-sans text-xs font-semibold tracking-[0.03em] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Trade Enquiry</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </div>
    ) : null;

  const quickViewModalNode = quickViewProduct ? (
    <Suspense fallback={null}>
      <ProductQuickViewModal
        product={quickViewProduct}
        cartEntry={enquiryItemMap.get(quickViewProduct.id)}
        onClose={() => setQuickViewProduct(null)}
        onAddToEnquiry={onAddToEnquiry}
        onUpdateEnquiryQty={onUpdateEnquiryQty}
        onNavigateToDetail={(prod) => onNavigate(`${basePath}/${prod.brandSlug}/${prod.slug}/`)}
        onOpenShortlist={onOpenShortlist}
      />
    </Suspense>
  ) : null;

  /* --------------------------------------------------------------------------
   * UNKNOWN BRAND SLUG GUARD
   * -------------------------------------------------------------------------- */
  if (isUnknownBrandSlug) {
    return (
      <div className="ri-page">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 text-center space-y-5">
          <p className="type-kicker text-[#7B1E2E]">Our Products</p>
          <h1 className="type-subsection-title text-[#231510]">Brand Collection Not Found</h1>
          <p className="type-body-sm text-[#5F5047]">
            We couldn&apos;t find that brand in our current portfolio. Choose from our{' '}
            {CATALOGUE_BRANDS.length} international brand ranges below.
          </p>
          <button type="button" onClick={returnToAllBrands} className="ri-btn-primary">
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Back to All Brands</span>
          </button>
        </div>
        {renderShortlistStickyBar()}
      </div>
    );
  }

  /* --------------------------------------------------------------------------
   * VIEW 2: DEDICATED BRAND HOUSE EXHIBITION PAVILION
   * -------------------------------------------------------------------------- */
  if (activeBrand) {
    const hasCollectionFilters =
      searchQuery.trim().length > 0 || selectedSubcategory !== 'All';
    const featuredPacks = brandShowcaseMap.get(activeBrand.slug) ?? [];

    return (
      <div className="ri-page">
        {/* Deep Burgundy Architectural Brand Pavilion Header */}
        <section
          data-morph-id="products-header-bg"
          className="relative -mt-16 sm:-mt-[74px] lg:-mt-[82px] pt-26 sm:pt-32 lg:pt-34 pb-12 sm:pb-16 text-[#FFF9F0] overflow-hidden"
          style={{
            background:
              'radial-gradient(ellipse 84% 72% at 68% 36%, #631929 0%, #4B101D 42%, #2B0911 80%, #1A050A 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 sm:inset-x-8 lg:inset-x-12 top-22 sm:top-24 bottom-5 border border-[#C49A52]/20"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#C49A52]/28">
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-2 type-meta text-[#F6EFE4]/84"
              >
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/');
                  }}
                  className="hover:text-[#DFC28D] transition-colors"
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
                  className="hover:text-[#DFC28D] transition-colors"
                >
                  Our Products
                </a>
                <span aria-hidden="true">/</span>
                <span className="text-[#DFC28D] font-medium">{activeBrand.name}</span>
              </nav>

              <a
                href={`${basePath}/`}
                onClick={(e) => {
                  e.preventDefault();
                  returnToAllBrands();
                }}
                className="inline-flex items-center gap-2 type-btn-sm text-[#DFC28D] hover:text-[#FFF9F0] transition-colors whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
                <span>All Brand Houses</span>
              </a>
            </div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
            >
              <div className="lg:col-span-8 flex flex-col md:flex-row md:items-center gap-7 sm:gap-9">
                <div className="bg-[#FFFFFF] border border-[#C49A52]/60 rounded-[6px] w-44 sm:w-52 h-26 sm:h-30 px-5 py-3.5 flex items-center justify-center shrink-0 shadow-[0_18px_36px_-14px_rgba(16,4,8,0.58)]">
                  <BrandIdentityMark brand={activeBrand} compact />
                </div>

                <div className="space-y-3 max-w-2xl">
                  <p
                    data-morph-id="products-eyebrow"
                    className="type-kicker text-[#DFC28D] tabular-nums"
                  >
                    {activeBrand.country} · {activeBrand.categoryLabel}
                    {brandProducts.length > 0
                      ? ` · ${brandProducts.length} ${brandProducts.length === 1 ? 'Product' : 'Products'}`
                      : ''}
                  </p>

                  <h1 data-morph-id="products-title" className="type-hero-page-title text-[#FFF9F0]">
                    {activeBrand.name}
                  </h1>

                  <p className="type-lead text-[#F6EFE4]/84 max-w-2xl">
                    {activeBrand.description}
                  </p>
                </div>
              </div>

              {/* Signature Authentic Packaging Showcase inside Brand Header */}
              {featuredPacks.length > 0 && (
                <div className="hidden lg:flex lg:col-span-4 items-center justify-end gap-4">
                  {featuredPacks.map((sample, sIdx) =>
                    sample.image ? (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => setQuickViewProduct(sample)}
                        aria-label={`Inspect ${sample.name}`}
                        className={`relative rounded-[6px] bg-[#FFFFFF]/96 border border-[#C49A52]/45 p-3 cursor-pointer transition-transform duration-300 hover:-translate-y-1 shadow-[0_20px_40px_-14px_rgba(12,3,6,0.65)] ${
                          sIdx === 0 ? 'w-36 h-36 -rotate-2' : 'w-32 h-32 rotate-3 translate-y-2'
                        }`}
                      >
                        <img
                          src={sample.image}
                          alt={sample.name}
                          width={160}
                          height={160}
                          loading="eager"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain block"
                        />
                      </button>
                    ) : null,
                  )}
                </div>
              )}
            </motion.div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#C49A52]/55 to-transparent"
          />
        </section>

        {/* Subcategory & Search Toolbar */}
        <section
          data-morph-id="products-toolbar-rule"
          className="py-5 sm:py-6 bg-[#FFFDF9] border-b border-[#C49A52]/32"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative w-full md:w-84 shrink-0">
                <Search
                  className="w-4 h-4 text-[#5F5047] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${activeBrand.name} products or flavours...`}
                  aria-label={`Search ${activeBrand.name} products`}
                  className="ri-input min-h-[44px] pl-10 pr-9 py-2"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-[4px] inline-flex items-center justify-center text-[#5F5047] hover:text-[#231510] hover:bg-[#F6EFE4] transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 type-meta">
                <p className="text-[#5F5047] tabular-nums">
                  Showing{' '}
                  <strong className="font-semibold text-[#231510]">
                    {filteredBrandProducts.length}
                  </strong>{' '}
                  of <strong className="font-medium text-[#231510]">{brandProducts.length}</strong>{' '}
                  {brandProducts.length === 1 ? 'product' : 'products'}
                </p>

                {hasCollectionFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedSubcategory('All');
                    }}
                    className="inline-flex items-center gap-1.5 type-btn-sm text-[#7B1E2E] hover:text-[#231510] cursor-pointer whitespace-nowrap"
                  >
                    <X className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>Clear filters</span>
                  </button>
                )}

                {enquiryItems.length > 0 && (
                  <button
                    type="button"
                    onClick={handleOpenShortlistOrForm}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-[4px] bg-[#5A1522] hover:bg-[#3D0D16] text-[#FFF9F0] type-btn-sm transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                  >
                    <ClipboardList className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>Shortlist ({enquiryItems.length})</span>
                  </button>
                )}
              </div>
            </div>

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
                      className={`relative min-h-[38px] px-3.5 py-1.5 rounded-[4px] type-btn-sm border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-[#C49A52] text-[#FFF9F0]'
                          : 'bg-[#F6EFE4] border-[#C49A52]/40 text-[#231510] hover:border-[#C49A52] hover:bg-[#ECE0CE]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="active-brand-subcat-indicator"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          className="absolute inset-0 rounded-[3px] bg-[#5A1522]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{subcat}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Brand Products Grid */}
        <section className="py-14 sm:py-20 bg-[#F6EFE4]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
            {filteredBrandProducts.length === 0 ? (
              <div className="text-center py-16 px-6 ri-panel space-y-4">
                <h2 className="type-subsection-title text-[#231510]">
                  No {activeBrand.name} products matched your filter
                </h2>
                <p className="type-body-sm text-[#5F5047] max-w-md mx-auto">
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
                {filteredBrandProducts.map((product, idx) => (
                  <ProductShowroomCard
                    key={product.id}
                    morphId={idx < 8 ? `products-card-${idx}` : undefined}
                    index={idx}
                    product={product}
                    brand={activeBrand}
                    cartEntry={enquiryItemMap.get(product.id)}
                    detailUrl={`${basePath}/${product.brandSlug}/${product.slug}/`}
                    showBrandKicker={false}
                    onNavigate={onNavigate}
                    onQuickView={setQuickViewProduct}
                    onAddToEnquiry={onAddToEnquiry}
                    onUpdateEnquiryQty={onUpdateEnquiryQty}
                    onRemoveEnquiryItem={onRemoveEnquiryItem}
                  />
                ))}
              </div>
            )}

            {/* Switch Brand Footer */}
            <div className="pt-8 border-t border-[#C49A52]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                type="button"
                onClick={returnToAllBrands}
                className="min-h-[44px] inline-flex items-center gap-2 type-btn text-[#5A1522] hover:text-[#231510] transition-colors cursor-pointer self-start"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
                <span>Explore All {CATALOGUE_BRANDS.length} Brand Houses</span>
              </button>

              <p className="type-meta text-[#5F5047]">
                Combining multiple brands? Shortlisted products stay saved as you switch collections.
              </p>
            </div>
          </div>
        </section>

        {renderShortlistStickyBar()}
        {quickViewModalNode}
      </div>
    );
  }

  /* --------------------------------------------------------------------------
   * VIEW 1: INTERNATIONAL PRODUCT SHOWROOM (HERO + CONTROL BAR + EXHIBITION)
   * -------------------------------------------------------------------------- */
  const hasPortfolioFilters =
    selectedCountry !== 'All Countries' ||
    selectedCategory !== 'All Categories' ||
    selectedBrandFilter !== 'All Brands' ||
    searchQuery.trim().length > 0;

  return (
    <div className="ri-page">
      {/* STAGE 1 — HERO: THE INTERNATIONAL SHOWROOM */}
      <ProductsShowroomHero
        viewMode={viewMode}
        originCount={ORIGIN_COUNTRIES.length}
        onChangeViewMode={setViewMode}
        onNavigate={onNavigate}
        onScrollToExhibition={scrollToExhibitionFloor}
      />

      {/* STAGE 2 — FILTER & SEARCH INTERFACE */}
      <ShowroomControlBar
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        selectedCountry={selectedCountry}
        onSelectCountry={setSelectedCountry}
        selectedBrandFilter={selectedBrandFilter}
        onSelectBrandFilter={setSelectedBrandFilter}
        originCountries={ORIGIN_COUNTRIES}
        brandCounts={brandCounts}
        resultCount={viewMode === 'products' ? filteredAllProducts.length : filteredBrands.length}
        totalCount={viewMode === 'products' ? CATALOGUE_PRODUCTS.length : CATALOGUE_BRANDS.length}
        hasPortfolioFilters={hasPortfolioFilters}
        onClearFilters={clearPortfolioFilters}
        shortlistCount={enquiryItems.length}
        onOpenShortlistOrForm={handleOpenShortlistOrForm}
      />

      {/* STAGE 3 & STAGE 4 — BRAND HOUSES EXHIBITION OR ALL PRODUCTS UNIVERSE */}
      <section
        aria-label={
          viewMode === 'products'
            ? 'All International Products Catalogue'
            : 'International Brand Houses'
        }
        className="py-14 sm:py-20 bg-[#F6EFE4]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <AnimatePresence mode="wait">
            {viewMode === 'products' ? (
              <motion.div
                key="showroom-all-products-view"
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-10"
              >
                {filteredAllProducts.length === 0 ? (
                  <div className="text-center py-16 px-6 ri-panel space-y-4">
                    <h2 className="type-subsection-title text-[#231510]">
                      No products matched these filters
                    </h2>
                    <p className="type-body-sm text-[#5F5047] max-w-md mx-auto">
                      Adjust the brand house, category, origin country, or keyword to view available
                      products.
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
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                      {displayedAllProducts.map((product, idx) => (
                        <ProductShowroomCard
                          key={product.id}
                          morphId={idx < 8 ? `products-card-${idx}` : undefined}
                          index={idx}
                          product={product}
                          brand={getCatalogueBrandBySlug(product.brandSlug)}
                          cartEntry={enquiryItemMap.get(product.id)}
                          detailUrl={`${basePath}/${product.brandSlug}/${product.slug}/`}
                          showBrandKicker
                          onNavigate={onNavigate}
                          onQuickView={setQuickViewProduct}
                          onAddToEnquiry={onAddToEnquiry}
                          onUpdateEnquiryQty={onUpdateEnquiryQty}
                          onRemoveEnquiryItem={onRemoveEnquiryItem}
                        />
                      ))}
                    </div>

                    {displayedAllProducts.length < filteredAllProducts.length && (
                      <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => setVisibleSkuLimit((prev) => prev + INITIAL_SKU_BATCH)}
                          className="ri-btn-primary"
                        >
                          <span>
                            Load More Products (
                            {filteredAllProducts.length - displayedAllProducts.length} remaining)
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setVisibleSkuLimit(filteredAllProducts.length)}
                          className="ri-btn-secondary"
                        >
                          <span>Show All {filteredAllProducts.length}</span>
                        </button>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="showroom-brand-houses-view"
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                {filteredBrands.length === 0 ? (
                  <div className="text-center py-16 px-6 ri-panel space-y-4">
                    <h2 className="type-subsection-title text-[#231510]">
                      No brand houses matched these filters
                    </h2>
                    <p className="type-body-sm text-[#5F5047] max-w-md mx-auto">
                      Reset the origin country, category, or search term to view our complete
                      portfolio.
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
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                    {filteredBrands.map((brand, idx) => (
                      <BrandExhibitionPanel
                        key={brand.slug}
                        brand={brand}
                        productCount={brandCounts.get(brand.slug) ?? 0}
                        showcaseProducts={brandShowcaseMap.get(brand.slug) ?? []}
                        morphId={idx < 8 ? `products-card-${idx}` : undefined}
                        index={idx}
                        href={`${basePath}/${brand.slug}/`}
                        onOpenBrand={openBrandCollection}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {renderShortlistStickyBar()}
      {quickViewModalNode}
    </div>
  );
}
