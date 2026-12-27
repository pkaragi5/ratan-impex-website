import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardList,
  Eye,
  Minus,
  Plus,
  Search,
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
import { ProductQuickViewModal } from '../components/ProductQuickViewModal';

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
        framedSizeClass={compact ? 'h-12 sm:h-14' : 'h-16 sm:h-20'}
        imgClassName={`w-auto h-auto object-contain select-none ${
          compact ? 'max-h-14 sm:max-h-16 max-w-[82%]' : 'max-h-16 sm:max-h-22 max-w-[78%]'
        }`}
        interactionClass="transition-transform duration-300 ease-out group-hover:scale-[1.035]"
      />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center text-center select-none px-2">
      <span
        className={`font-display font-medium tracking-[-0.01em] text-[#231510] leading-[1.1] ${
          compact ? 'text-2xl sm:text-[26px]' : 'text-2xl sm:text-3xl'
        }`}
      >
        {brand.name}
      </span>
      <span className="mt-1.5 type-kicker-sm text-[#7B1E2E]">{brand.country}</span>
    </div>
  );
}

interface ProductShowroomCardProps {
  product: CatalogueProduct;
  brand?: CatalogueBrand;
  cartEntry?: EnquiryCartItem;
  detailUrl: string;
  showBrandKicker: boolean;
  onNavigate: (path: string) => void;
  onQuickView: (product: CatalogueProduct) => void;
  onAddToEnquiry: (product: CatalogueProduct, quantity?: number) => void;
  onUpdateEnquiryQty: (productId: string, quantity: number) => void;
  onRemoveEnquiryItem: (productId: string) => void;
}

function ProductShowroomCard({
  product,
  brand,
  cartEntry,
  detailUrl,
  showBrandKicker,
  onNavigate,
  onQuickView,
  onAddToEnquiry,
  onUpdateEnquiryQty,
  onRemoveEnquiryItem,
}: ProductShowroomCardProps) {
  return (
    <article className="group flex flex-col justify-between bg-[#FFFDF9] border border-[#C49A52]/32 hover:border-[#C49A52]/80 rounded-[6px] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-24px_rgba(35,21,16,0.28)]">
      <div>
        {/* Pure White Packaging Stage + Subtle Quick-View Trigger */}
        <div className="relative border-b border-[#C49A52]/24 bg-[#FFFFFF]">
          <a
            href={detailUrl}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(detailUrl);
            }}
            className="block focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C49A52]"
          >
            <CatalogueProductImage product={product} brand={brand} />
          </a>

          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="absolute top-3 right-3 z-20 min-h-[36px] px-2.5 py-1.5 rounded-[4px] bg-[#FFFDF9]/94 hover:bg-[#5A1522] border border-[#C49A52]/45 hover:border-[#5A1522] text-[#231510] hover:text-[#FFF9F0] font-sans text-[11px] font-medium tracking-[0.04em] inline-flex items-center gap-1.5 shadow-sm opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-all duration-180 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
            <span>Quick View</span>
          </button>
        </div>

        {/* Product Editorial Metadata */}
        <div className="p-5 sm:p-6 space-y-2">
          <p className="type-kicker-sm text-[#7B1E2E] truncate">
            {showBrandKicker
              ? `${product.brandName} · ${product.subcategory}`
              : product.subcategory}
          </p>

          <h3 className="type-card-title text-[#231510] leading-snug">
            <a
              href={detailUrl}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(detailUrl);
              }}
              className="hover:text-[#5A1522] transition-colors"
            >
              {product.name}
            </a>
          </h3>

          <p className="type-meta text-[#5F5047] truncate">
            {showBrandKicker
              ? `${product.country}${product.flavour ? ` · ${product.flavour}` : ''}`
              : product.flavour || product.country}
          </p>

          {(product.netWeight || product.packsPerCarton) && (
            <dl className="pt-3 mt-2.5 border-t border-[#C49A52]/24 space-y-1.5 text-[12px] leading-snug tabular-nums">
              {product.netWeight && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[#5F5047] uppercase tracking-[0.06em] text-[10.5px] font-medium shrink-0">
                    Net Wt
                  </dt>
                  <dd className="text-[#231510] font-medium text-right">
                    {product.netWeight}
                  </dd>
                </div>
              )}
              {product.packsPerCarton && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[#5F5047] uppercase tracking-[0.06em] text-[10.5px] font-medium shrink-0">
                    Carton
                  </dt>
                  <dd className="text-[#5F5047] text-right">
                    {product.packsPerCarton}
                  </dd>
                </div>
              )}
            </dl>
          )}
        </div>
      </div>

      {/* Card Action Footer */}
      <div className="px-5 sm:px-6 pb-5 pt-3.5 border-t border-[#C49A52]/22 flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate(detailUrl)}
          className="inline-flex items-center gap-1.5 min-h-[38px] type-btn-sm text-[#5A1522] hover:text-[#231510] transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Details</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
        </button>

        {cartEntry ? (
          <div className="inline-flex items-center border border-[#5A1522]/38 rounded-[4px] bg-[#F6EFE4]">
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
              className="w-9 h-9 inline-flex items-center justify-center text-[#231510] hover:bg-[#ECE0CE] transition-colors cursor-pointer"
            >
              <Minus className="w-3 h-3" strokeWidth={1.75} />
            </button>
            <span className="px-2.5 font-mono text-xs font-semibold text-[#5A1522] inline-flex items-center gap-1 tabular-nums">
              <Check className="w-3 h-3 text-[#5A1522]" strokeWidth={2} />
              <span>{cartEntry.quantity}</span>
            </span>
            <button
              type="button"
              aria-label={`Increase quantity for ${product.name}`}
              onClick={() => onUpdateEnquiryQty(product.id, cartEntry.quantity + 1)}
              className="w-9 h-9 inline-flex items-center justify-center text-[#231510] hover:bg-[#ECE0CE] transition-colors cursor-pointer"
            >
              <Plus className="w-3 h-3" strokeWidth={1.75} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onAddToEnquiry(product, 1)}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] bg-[#F6EFE4] hover:bg-[#5A1522] border border-[#C49A52]/55 hover:border-[#5A1522] text-[#231510] hover:text-[#FFF9F0] type-btn-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
            <span>Shortlist</span>
          </button>
        )}
      </div>
    </article>
  );
}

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
  const [viewMode, setViewMode] = useState<'brands' | 'products'>(initialViewMode);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<string>('All Countries');
  const [selectedCategory, setSelectedCategory] = useState<MainCatalogueCategory | 'All Categories'>(
    'All Categories',
  );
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

  const renderShortlistStickyBar = () =>
    enquiryItems.length > 0 ? (
      <div className="sticky bottom-0 z-30 bg-[#280B12]/96 backdrop-blur-md text-[#FFF9F0] border-t border-[#C49A52]/45 shadow-[0_-12px_32px_-12px_rgba(18,6,9,0.45)] py-3.5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 type-body-sm tabular-nums">
            <ClipboardList className="w-4 h-4 text-[#DFC28D] shrink-0" strokeWidth={1.6} />
            <span>
              <strong className="text-[#FFF9F0] font-semibold">{enquiryItems.length}</strong>{' '}
              {enquiryItems.length === 1 ? 'SKU' : 'SKUs'} shortlisted ·{' '}
              <strong className="text-[#DFC28D] font-semibold">{totalEnquiryUnits}</strong>{' '}
              {totalEnquiryUnits === 1 ? 'unit' : 'units'}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            {onOpenShortlist && (
              <button
                type="button"
                onClick={onOpenShortlist}
                className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-[4px] border border-[#DFC28D]/55 hover:border-[#DFC28D] hover:bg-[#FFF9F0]/10 text-[#FFF9F0] font-sans text-xs font-medium tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Review &amp; Export</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/contact/')}
              className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-[4px] bg-[#C49A52] hover:bg-[#DFC28D] text-[#231510] font-sans text-xs font-semibold tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Trade Enquiry Form</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </div>
    ) : null;

  const quickViewModalNode = (
    <ProductQuickViewModal
      product={quickViewProduct}
      cartEntry={quickViewProduct ? enquiryItemMap.get(quickViewProduct.id) : undefined}
      onClose={() => setQuickViewProduct(null)}
      onAddToEnquiry={onAddToEnquiry}
      onUpdateEnquiryQty={onUpdateEnquiryQty}
      onNavigateToDetail={(prod) => onNavigate(`${basePath}/${prod.brandSlug}/${prod.slug}/`)}
      onOpenShortlist={onOpenShortlist}
    />
  );

  /* --------------------------------------------------------------------------
   * UNKNOWN BRAND SLUG GUARD
   * -------------------------------------------------------------------------- */
  if (isUnknownBrandSlug) {
    return (
      <div className="ri-page">
        <div className="max-w-3xl mx-auto px-4 py-28 text-center space-y-5">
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
   * VIEW 2: DEDICATED BRAND COLLECTION SHOWROOM
   * -------------------------------------------------------------------------- */
  if (activeBrand) {
    const hasCollectionFilters =
      searchQuery.trim().length > 0 || selectedSubcategory !== 'All';

    return (
      <div className="ri-page">
        {/* Deep Burgundy-Walnut Architectural Brand Header */}
        <section className="ri-page-header-dark -mt-16 sm:-mt-[74px] lg:-mt-[82px] pt-24 sm:pt-30 lg:pt-32 pb-12 sm:pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#C49A52]/28">
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-2 type-meta text-[#F6EFE4]/70"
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

            <div className="flex flex-col md:flex-row md:items-center gap-7 sm:gap-10">
              <div className="bg-[#FFFFFF] border border-[#C49A52]/55 rounded-[6px] w-44 sm:w-52 h-26 sm:h-30 px-5 py-3.5 flex items-center justify-center shrink-0 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.45)]">
                <BrandIdentityMark brand={activeBrand} compact />
              </div>

              <div className="space-y-3 max-w-2xl">
                <p className="type-kicker text-[#DFC28D] tabular-nums">
                  {activeBrand.country} · {activeBrand.categoryLabel}
                  {brandProducts.length > 0
                    ? ` · ${brandProducts.length} ${brandProducts.length === 1 ? 'SKU' : 'SKUs'}`
                    : ''}
                </p>

                <h1 className="type-hero-page-title text-[#FFF9F0]">
                  {activeBrand.name}
                </h1>

                <p className="type-lead text-[#F6EFE4]/82 max-w-2xl">
                  {activeBrand.description}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Subcategory & Search Toolbar */}
        <section className="py-5 sm:py-6 bg-[#FFFDF9] border-b border-[#C49A52]/30">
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
                  placeholder={`Search ${activeBrand.name} SKUs or flavours...`}
                  aria-label={`Search ${activeBrand.name} products`}
                  className="ri-input min-h-[44px] pl-10 pr-4 py-2"
                />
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
                    className="inline-flex items-center gap-1.5 type-btn-sm text-[#7B1E2E] hover:text-[#231510] cursor-pointer"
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
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-[4px] type-btn-sm border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#5A1522] border-[#5A1522] text-[#FFF9F0]'
                          : 'bg-[#F6EFE4] border-[#C49A52]/40 text-[#231510] hover:border-[#5A1522] hover:bg-[#ECE0CE]'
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
                {filteredBrandProducts.map((product) => (
                  <ProductShowroomCard
                    key={product.id}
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
                Combining multiple brands? Shortlisted SKUs stay saved as you switch collections.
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
   * VIEW 1: INTERNATIONAL BRAND HOUSES & ALL-SKUS B2B SHOWROOM
   * -------------------------------------------------------------------------- */
  const hasPortfolioFilters =
    selectedCountry !== 'All Countries' ||
    selectedCategory !== 'All Categories' ||
    selectedBrandFilter !== 'All Brands' ||
    searchQuery.trim().length > 0;

  return (
    <div className="ri-page">
      {/* Deep Burgundy-Walnut Architectural Showroom Header */}
      <section className="ri-page-header-dark -mt-16 sm:-mt-[74px] lg:-mt-[82px] pt-24 sm:pt-30 lg:pt-32 pb-14 sm:pb-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#F6EFE4]/70"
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
            <span className="text-[#DFC28D] font-medium">Our Products</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-4 max-w-3xl">
              <p className="type-kicker text-[#DFC28D] tabular-nums">
                Official Trade Catalogue · {CATALOGUE_BRANDS.length} Brand Houses ·{' '}
                {CATALOGUE_PRODUCTS.length} SKUs
              </p>
              <h1 className="type-hero-page-title text-[#FFF9F0]">
                International Product Showroom.
              </h1>
              <p className="type-lead text-[#F6EFE4]/82 max-w-2xl">
                Browse our complete portfolio of {CATALOGUE_BRANDS.length} confectionery, biscuit,
                beverage, jelly, and snack brands distributed nationwide from Hyderabad. Filter by
                brand house, category, or origin, inspect packaging specs, and build a consolidated
                trade shortlist.
              </p>
            </div>

            {/* Segmented Mode Switcher */}
            <div
              role="tablist"
              aria-label="Catalogue browsing mode"
              className="inline-flex items-center self-start lg:self-end p-1 rounded-[6px] bg-[#1A060B]/85 border border-[#C49A52]/40 shrink-0"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'brands'}
                onClick={() => setViewMode('brands')}
                className={`min-h-[42px] px-4 sm:px-5 py-2 rounded-[4px] font-sans text-[12.5px] font-medium tracking-[0.02em] transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  viewMode === 'brands'
                    ? 'bg-[#C49A52] text-[#231510] font-semibold'
                    : 'text-[#F6EFE4]/80 hover:text-[#FFF9F0]'
                }`}
              >
                Brand Houses ({CATALOGUE_BRANDS.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'products'}
                onClick={() => setViewMode('products')}
                className={`min-h-[42px] px-4 sm:px-5 py-2 rounded-[4px] font-sans text-[12.5px] font-medium tracking-[0.02em] transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  viewMode === 'products'
                    ? 'bg-[#C49A52] text-[#231510] font-semibold'
                    : 'text-[#F6EFE4]/80 hover:text-[#FFF9F0]'
                }`}
              >
                All Products ({CATALOGUE_PRODUCTS.length})
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Architectural Filter Toolbar */}
      <section
        aria-label="Filter catalogue by category, brand, and origin country"
        className="py-6 sm:py-7 bg-[#FFFDF9] border-b border-[#C49A52]/30"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <div className="relative w-full sm:w-84 shrink-0">
                <Search
                  className="w-4 h-4 text-[#5F5047] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    viewMode === 'products'
                      ? 'Search SKUs, flavours, weights, or brands...'
                      : 'Search brand houses, products, or origins...'
                  }
                  aria-label="Search brands, products or origins"
                  className="ri-input min-h-[44px] pl-10 pr-4 py-2"
                />
              </div>

              {viewMode === 'products' && (
                <select
                  value={selectedBrandFilter}
                  onChange={(e) => setSelectedBrandFilter(e.target.value)}
                  aria-label="Filter by brand"
                  className="ri-input min-h-[44px] sm:w-52 px-3 py-2 text-[13.5px]"
                >
                  <option value="All Brands">All Brand Houses</option>
                  {CATALOGUE_BRANDS.map((brand) => (
                    <option key={brand.slug} value={brand.name}>
                      {brand.name} ({brandCounts.get(brand.slug) ?? 0})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between lg:justify-end gap-4 type-meta">
              <p className="text-[#5F5047] tabular-nums">
                {viewMode === 'products' ? (
                  <>
                    Showing{' '}
                    <strong className="font-semibold text-[#231510]">
                      {filteredAllProducts.length}
                    </strong>{' '}
                    of{' '}
                    <strong className="font-medium text-[#231510]">
                      {CATALOGUE_PRODUCTS.length}
                    </strong>{' '}
                    Trade SKUs
                  </>
                ) : (
                  <>
                    Showing{' '}
                    <strong className="font-semibold text-[#231510]">
                      {filteredBrands.length}
                    </strong>{' '}
                    of{' '}
                    <strong className="font-medium text-[#231510]">
                      {CATALOGUE_BRANDS.length}
                    </strong>{' '}
                    Brand Houses
                  </>
                )}
              </p>

              {hasPortfolioFilters && (
                <button
                  type="button"
                  onClick={clearPortfolioFilters}
                  className="inline-flex items-center gap-1.5 type-btn-sm text-[#7B1E2E] hover:text-[#231510] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>Reset filters</span>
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
            {/* Category Filter */}
            <div className="space-y-2">
              <p className="type-kicker-sm text-[#5F5047]">Category</p>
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
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-[4px] type-btn-sm border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#5A1522] border-[#5A1522] text-[#FFF9F0]'
                          : 'bg-[#F6EFE4] border-[#C49A52]/40 text-[#231510] hover:border-[#5A1522] hover:bg-[#ECE0CE]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Origin Country Filter */}
            <div className="space-y-2">
              <p className="type-kicker-sm text-[#5F5047]">Origin Country</p>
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
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-[4px] type-btn-sm border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#231510] border-[#231510] text-[#FFF9F0]'
                          : 'bg-[#F6EFE4] border-[#C49A52]/40 text-[#231510] hover:border-[#231510] hover:bg-[#ECE0CE]'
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

      {/* Main Directory: Brand Houses OR All Products Showroom */}
      <section
        aria-label={
          viewMode === 'products'
            ? 'All International Products Catalogue'
            : 'International Brand Houses'
        }
        className="py-14 sm:py-20 bg-[#F6EFE4]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {viewMode === 'products' ? (
            filteredAllProducts.length === 0 ? (
              <div className="text-center py-16 px-6 ri-panel space-y-4">
                <h2 className="type-subsection-title text-[#231510]">
                  No products matched these filters
                </h2>
                <p className="type-body-sm text-[#5F5047] max-w-md mx-auto">
                  Adjust the brand house, category, origin country, or keyword to view available
                  trade SKUs.
                </p>
                <button type="button" onClick={clearPortfolioFilters} className="ri-btn-primary">
                  Reset All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                  {displayedAllProducts.map((product) => (
                    <ProductShowroomCard
                      key={product.id}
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
                        Load More Products ({filteredAllProducts.length - displayedAllProducts.length}{' '}
                        remaining)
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
            )
          ) : filteredBrands.length === 0 ? (
            <div className="text-center py-16 px-6 ri-panel space-y-4">
              <h2 className="type-subsection-title text-[#231510]">
                No brand houses matched these filters
              </h2>
              <p className="type-body-sm text-[#5F5047] max-w-md mx-auto">
                Reset the origin country, category, or search term to view our complete portfolio.
              </p>
              <button type="button" onClick={clearPortfolioFilters} className="ri-btn-primary">
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {filteredBrands.map((brand) => {
                const count = brandCounts.get(brand.slug) ?? 0;
                return (
                  <article
                    key={brand.slug}
                    className="group flex flex-col justify-between bg-[#FFFDF9] border border-[#C49A52]/34 hover:border-[#C49A52]/85 rounded-[6px] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-24px_rgba(35,21,16,0.25)]"
                  >
                    <a
                      href={`${basePath}/${brand.slug}/`}
                      onClick={(e) => {
                        e.preventDefault();
                        openBrandCollection(brand.slug);
                      }}
                      className="flex flex-col flex-1 justify-between focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C49A52]"
                    >
                      <div>
                        {/* Studio Logo Stage */}
                        <div className="h-36 sm:h-40 px-6 bg-[#FFFFFF] border-b border-[#C49A52]/24 flex items-center justify-center">
                          <BrandIdentityMark brand={brand} />
                        </div>

                        <div className="p-6 space-y-2.5">
                          <p className="type-kicker-sm text-[#7B1E2E] tabular-nums">
                            {brand.country} · {count} {count === 1 ? 'SKU' : 'SKUs'}
                          </p>
                          <h2 className="font-display text-2xl font-semibold text-[#231510] group-hover:text-[#5A1522] transition-colors">
                            {brand.name}
                          </h2>
                          <p className="type-meta font-medium text-[#5F5047]">
                            {brand.categoryLabel}
                          </p>
                          <p className="type-body-sm text-[#2B1B15]/78 line-clamp-2 pt-1">
                            {brand.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-6 py-4 border-t border-[#C49A52]/22 flex items-center justify-between gap-3">
                        <span className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#5A1522] group-hover:text-[#231510] transition-colors">
                          Explore Range
                        </span>
                        <ArrowRight
                          className="w-4 h-4 text-[#C49A52] group-hover:text-[#5A1522] group-hover:translate-x-0.5 transition-all"
                          strokeWidth={1.6}
                        />
                      </div>
                    </a>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {renderShortlistStickyBar()}
      {quickViewModalNode}
    </div>
  );
}
