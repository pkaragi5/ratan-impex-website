import { useState } from 'react';
import { ArrowRight, Check, Plus, Search } from 'lucide-react';
import {
  CATALOGUE_BRANDS,
  MAIN_CATALOGUE_CATEGORIES,
  getProductsByBrandSlug,
  type MainCatalogueCategory,
} from '../data/catalogue';
import { BrandLogoImage } from '../components/BrandLogoImage';

interface BrandsPageProps {
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
}

export function BrandsPage({
  onNavigate,
  shortlistedBrands,
  onToggleShortlist,
}: BrandsPageProps) {
  const [filter, setFilter] = useState<'all' | MainCatalogueCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = CATALOGUE_BRANDS.filter((brand) => {
    const matchesCategory = filter === 'all' || brand.mainCategories.includes(filter);
    const q = query.trim().toLowerCase();
    const products = getProductsByBrandSlug(brand.slug);
    const matchesQuery =
      !q ||
      brand.name.toLowerCase().includes(q) ||
      brand.country.toLowerCase().includes(q) ||
      brand.categoryLabel.toLowerCase().includes(q) ||
      products.some(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          (p.flavour && p.flavour.toLowerCase().includes(q)),
      );
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="bg-white text-[#260B13]">
      {/* Header Band */}
      <section className="bg-[#260B13] text-[#F5EBDD] py-14 sm:py-20 border-b border-[#C6A46A]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#D8CBC4]/75"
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
            <span className="text-[#C6A46A]">Our Brands</span>
          </nav>

          <p className="type-kicker text-[#C6A46A]">
            Portfolio Directory · {CATALOGUE_BRANDS.length} International Brands
          </p>
          <h1 className="type-hero-page-title max-w-3xl">
            {CATALOGUE_BRANDS.length} global brands spanning chocolates, biscuits, coffee, drinks,
            jellies and snacks.
          </h1>
          <p className="type-lead text-[#D8CBC4] max-w-2xl">
            Browse all international brand partners distributed across India by Ratan Impex Pvt. Ltd.,
            inspect their full SKU ranges, or explore the searchable{' '}
            <a
              href="/our-products/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/our-products/');
              }}
              className="text-[#C6A46A] underline underline-offset-4 hover:text-[#F5EBDD]"
            >
              Our Products
            </a>{' '}
            catalogue.
          </p>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="py-8 sm:py-10 border-b border-[#E7DDD1] bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter brands by category"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E7DDD1] rounded-sm self-start"
          >
            {(['all', ...MAIN_CATALOGUE_CATEGORIES] as const).map((tab) => {
              const label =
                tab === 'all' ? `All Brands (${CATALOGUE_BRANDS.length})` : tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab}
                  onClick={() => setFilter(tab)}
                  className={`px-3.5 py-2 type-btn-sm rounded-sm transition-colors cursor-pointer whitespace-nowrap ${
                    filter === tab
                      ? 'bg-[#42121F] text-[#F5EBDD]'
                      : 'text-[#260B13]/72 hover:text-[#260B13]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-[#260B13]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by brand, origin or SKU..."
                aria-label="Search brands or products"
                className="w-full pl-10 pr-4 py-2 font-sans text-sm bg-white border border-[#E2D6C8] rounded-sm text-[#260B13] placeholder:text-[#260B13]/45 focus:outline-none focus:border-[#42121F]"
              />
            </div>

            {shortlistedBrands.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('/enquire')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] type-btn-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Enquire Now ({shortlistedBrands.length} Selected)</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Portfolio Grid */}
      <section className="py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="text-center py-16 border border-[#E7DDD1] rounded-lg bg-[#FAF7F2] space-y-3">
              <p className="type-subsection-title text-[#260B13]">
                Nothing matched your search
              </p>
              <p className="type-body-sm text-[#260B13]/72">
                Reset your search or category filter to view all {CATALOGUE_BRANDS.length} brands.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setQuery('');
                }}
                className="px-4 py-2 rounded-sm bg-[#42121F] text-[#F5EBDD] type-btn-sm cursor-pointer"
              >
                Show All Brands
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filtered.map((brand) => {
                const isShortlisted = shortlistedBrands.includes(brand.name);
                const brandProducts = getProductsByBrandSlug(brand.slug);
                const subcategories = Array.from(
                  new Set(brandProducts.map((p) => p.subcategory)),
                );

                return (
                  <article
                    key={brand.slug}
                    className="group flex flex-col justify-between bg-[#FAF7F2]/40 border border-[#E7DDD1] hover:border-[#C6A46A]/75 rounded-lg p-6 transition-colors duration-300"
                  >
                    <div className="space-y-5">
                      <a
                        href={`/brands/${brand.slug}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(`/brands/${brand.slug}`);
                        }}
                        className="flex items-center justify-center h-36 sm:h-40 bg-white border border-[#EFE7DC] rounded-md px-6 transition-colors group-hover:border-[#C6A46A]/60"
                      >
                        {brand.logo ? (
                          <BrandLogoImage
                            src={brand.logo}
                            alt={`${brand.name} logo`}
                            framedSizeClass="h-20 sm:h-24"
                            imgClassName="max-h-24 max-w-[78%] w-auto h-auto object-contain"
                            interactionClass="transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="text-center space-y-1">
                            <span className="block font-display text-3xl font-medium tracking-[-0.01em] text-[#260B13]">
                              {brand.name}
                            </span>
                            <span className="block type-kicker-sm text-[#9C7B42]">
                              Origin · {brand.country}
                            </span>
                          </div>
                        )}
                      </a>

                      <div className="space-y-2">
                        <p className="type-kicker-sm text-[#9C7B42]">
                          {brand.categoryLabel} · {brand.country}
                        </p>
                        <div className="flex items-baseline justify-between gap-2">
                          <h2 className="type-card-title text-[#260B13]">
                            <a
                              href={`/brands/${brand.slug}`}
                              onClick={(e) => {
                                e.preventDefault();
                                onNavigate(`/brands/${brand.slug}`);
                              }}
                              className="hover:text-[#42121F] transition-colors"
                            >
                              {brand.name}
                            </a>
                          </h2>
                          <span className="type-mono-index text-[#260B13]/60 whitespace-nowrap">
                            {brandProducts.length > 0
                              ? `${brandProducts.length} ${brandProducts.length === 1 ? 'SKU' : 'SKUs'}`
                              : 'On Request'}
                          </span>
                        </div>
                        <p className="type-body-sm text-[#260B13]/74">
                          {brand.description}
                        </p>
                      </div>

                      {subcategories.length > 0 && (
                        <p className="pt-3 border-t border-[#E7DDD1] type-meta text-[#260B13]/68 leading-relaxed">
                          Ranges: {subcategories.join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#E7DDD1] flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/brands/${brand.slug}`)}
                        className="inline-flex items-center gap-1.5 type-btn text-[#42121F] hover:text-[#260B13] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>
                          {brandProducts.length > 0
                            ? `View Products (${brandProducts.length})`
                            : 'View Brand'}
                        </span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.4} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleShortlist(brand.name)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm type-btn-sm transition-colors cursor-pointer whitespace-nowrap ${
                          isShortlisted
                            ? 'bg-[#260B13] text-[#F5EBDD]'
                            : 'bg-white border border-[#E2D6C8] text-[#260B13] hover:border-[#C6A46A]'
                        }`}
                      >
                        {isShortlisted ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#C6A46A]" strokeWidth={1.5} />
                            <span>Shortlisted</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>Add Brand</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
