import { useEffect, useMemo, useRef, useState } from 'react';
import {
  gsap,
  GsapReveal,
  useGsapReducedMotion,
  useGsapScrollScope,
} from '../utils/gsapMotion';
import {
  ArrowDown,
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
  type CatalogueBrand,
  type CatalogueProduct,
  type EnquiryCartItem,
  type MainCatalogueCategory,
} from '../data/catalogue';
import { EDITORIAL_SHOWCASE_PRODUCTS } from '../data/editorialShowcaseProducts';
import { CatalogueProductImage } from './CatalogueProductImage';
import { BrandLogoImage } from './BrandLogoImage';
import { calculateCartonTotals, parsePackingVariants } from '../utils/packingMath';
import heroTravertineImg from '../assets/images/hero_travertine_atelier_1798637623291.jpg';

export interface ShowroomFloatingItem {
  product: (typeof EDITORIAL_SHOWCASE_PRODUCTS)[number];
  desktopClass: string;
  mobileClass: string;
  depth: number;
  driftX: number;
  driftY: number;
  baseRotate: number;
}

const SHOWROOM_HERO_ITEMS: readonly ShowroomFloatingItem[] = [
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[0], // Roshen Konafetto 1kg (Ukraine)
    desktopClass: 'hidden md:block top-[16%] right-[6%] lg:right-[7.5%] w-[128px] lg:w-[168px]',
    mobileClass: 'hidden',
    depth: 1.0,
    driftX: 98,
    driftY: -62,
    baseRotate: -4,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[1], // Coco Royal Coconut Papaya (Thailand)
    desktopClass: 'hidden lg:block bottom-[12%] right-[17.5%] w-[104px] xl:w-[126px]',
    mobileClass: 'block bottom-[5.5%] right-[5%] w-[52px] opacity-90',
    depth: 0.78,
    driftX: 76,
    driftY: 56,
    baseRotate: 5.5,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[3], // Roshen Special 56% Dark Chocolate
    desktopClass: 'hidden md:block bottom-[13%] right-[4%] lg:right-[5%] w-[92px] lg:w-[116px]',
    mobileClass: 'block bottom-[6%] right-[19%] w-[50px] opacity-85',
    depth: 0.9,
    driftX: 110,
    driftY: 78,
    baseRotate: -6,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[4], // Julie's Le-Mond (Malaysia)
    desktopClass: 'hidden md:block top-[14%] right-[23%] lg:right-[25%] w-[134px] lg:w-[164px]',
    mobileClass: 'hidden',
    depth: 0.62,
    driftX: 44,
    driftY: -86,
    baseRotate: -7.5,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[6], // Chiko Cream Fudge (Poland)
    desktopClass: 'hidden xl:block top-[42%] right-[19%] w-[112px]',
    mobileClass: 'hidden',
    depth: 0.86,
    driftX: 88,
    driftY: 16,
    baseRotate: 6,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[2], // Nabil Digestive (Oman)
    desktopClass: 'hidden xl:block bottom-[12%] right-[29.5%] w-[136px] xl:w-[152px]',
    mobileClass: 'hidden',
    depth: 0.72,
    driftX: 42,
    driftY: 74,
    baseRotate: -5,
  },
] as const;

export function BrandIdentityMark({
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
          compact ? 'max-h-14 sm:max-h-16 max-w-[84%]' : 'max-h-16 sm:max-h-22 max-w-[80%]'
        }`}
        interactionClass="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    );
  }

  return (
    <div className="flex flex-col items-center justify-center text-center select-none px-2">
      <span
        className={`text-[#28231F] ${
          compact ? 'type-subsection-title' : 'type-section-title'
        }`}
      >
        {brand.name}
      </span>
      <span className="mt-2 type-kicker-sm text-[#7A633E]">{brand.country}</span>
    </div>
  );
}

/**
 * STAGE 1 — HERO: THE INTERNATIONAL SHOWROOM
 * Architectural ivory-and-travertine showroom with GSAP ScrollTrigger parallax packages,
 * A WORLD OF BRANDS. ONE SHOWROOM., catalogue counts, and segmented exhibition toggle.
 */
export function ProductsShowroomHero({
  viewMode,
  originCount,
  onChangeViewMode,
  onNavigate,
  onScrollToExhibition,
}: {
  viewMode: 'brands' | 'products';
  originCount: number;
  onChangeViewMode: (mode: 'brands' | 'products') => void;
  onNavigate: (path: string) => void;
  onScrollToExhibition: () => void;
}) {
  const heroRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const desktopPkgRefs = useRef<Array<HTMLDivElement | null>>([]);
  const desktopMouseRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mobilePkgRefs = useRef<Array<HTMLDivElement | null>>([]);
  const prefersReduced = useGsapReducedMotion();

  useGsapScrollScope(
    heroRef,
    () => {
      const heroEl = heroRef.current;
      if (!heroEl) return;

      if (frameRef.current) {
        gsap.fromTo(
          frameRef.current,
          { scale: 1 },
          {
            scale: 1.03,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.45,
            },
          },
        );
      }

      if (contentRef.current) {
        gsap.fromTo(
          contentRef.current,
          { y: 0, opacity: 1 },
          {
            y: -40,
            opacity: 0.22,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.45,
            },
          },
        );
      }

      SHOWROOM_HERO_ITEMS.forEach((item, idx) => {
        const dEl = desktopPkgRefs.current[idx];
        if (dEl) {
          gsap.fromTo(
            dEl,
            { x: 0, y: 0, rotation: item.baseRotate, opacity: 1 },
            {
              x: item.driftX,
              y: item.driftY,
              rotation: item.baseRotate + (item.driftX > 0 ? 7 : -7),
              opacity: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: heroEl,
                start: 'top top',
                end: '92% top',
                scrub: 0.45,
              },
            },
          );
        }

        const mEl = mobilePkgRefs.current[idx];
        if (mEl) {
          gsap.fromTo(
            mEl,
            { y: 0, rotation: item.baseRotate, opacity: 0.88 },
            {
              y: 28,
              rotation: item.baseRotate,
              opacity: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: heroEl,
                start: 'top top',
                end: '75% top',
                scrub: 0.45,
              },
            },
          );
        }
      });
    },
    [],
  );

  useEffect(() => {
    if (prefersReduced) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const setters = SHOWROOM_HERO_ITEMS.map((item, idx) => {
      const node = desktopMouseRefs.current[idx];
      if (!node) return null;
      return {
        depth: item.depth,
        xTo: gsap.quickTo(node, 'x', { duration: 0.55, ease: 'power3.out' }),
        yTo: gsap.quickTo(node, 'y', { duration: 0.55, ease: 'power3.out' }),
      };
    });

    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setters.forEach((s) => {
        if (!s) return;
        s.xTo(nx * 15 * s.depth);
        s.yTo(ny * 11 * s.depth);
      });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [prefersReduced]);

  return (
    <section
      ref={heroRef}
      data-morph-id="products-header-bg"
      aria-label="International Product Showroom Hero"
      className="relative -mt-16 min-h-[min(86svh,660px)] sm:min-h-[600px] lg:min-h-[640px] flex flex-col justify-between pt-24 sm:pt-32 pb-8 sm:pb-12 bg-[#F4EFE5] text-[#28231F] border-b border-[#28231F]/16 overflow-hidden"
      style={{ perspective: '1100px' }}
    >
      {/* Right-Hand Sunlit Limestone & Travertine Showroom Exhibition Plate */}
      <div
        ref={frameRef}
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute top-16 right-0 bottom-0 w-[44%] z-0 overflow-hidden border-l border-[#28231F]/14 bg-[#E7DDCC] will-change-transform"
      >
        <img
          src={heroTravertineImg}
          alt=""
          loading="eager"
          decoding="async"
          draggable={false}
          className="w-full h-full object-cover object-center opacity-70 select-none"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(244,239,229,0.28)_0%,rgba(231,221,204,0.14)_56%,rgba(40,35,31,0.12)_100%)]" />
      </div>

      {/* Genuine Catalog Product Packages Floating in Controlled Depth */}
      <div className="absolute inset-0 z-[5] pointer-events-none">
        {SHOWROOM_HERO_ITEMS.map((item, idx) => (
          <div
            key={`desktop-${item.product.id}`}
            ref={(el) => {
              desktopPkgRefs.current[idx] = el;
            }}
            aria-hidden="true"
            style={{ transform: `rotate(${item.baseRotate}deg)` }}
            className={`pointer-events-none select-none absolute ${item.desktopClass} will-change-transform`}
          >
            <div
              ref={(el) => {
                desktopMouseRefs.current[idx] = el;
              }}
            >
              <img
                src={item.product.imageSrc}
                alt=""
                width={item.product.intrinsicWidth}
                height={item.product.intrinsicHeight}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-auto object-contain block"
                style={{
                  filter: 'drop-shadow(0 24px 30px rgba(32, 24, 18, 0.28))',
                }}
              />
            </div>
          </div>
        ))}
        {SHOWROOM_HERO_ITEMS.map((item, idx) =>
          item.mobileClass === 'hidden' ? null : (
            <div
              key={`mobile-${item.product.id}`}
              ref={(el) => {
                mobilePkgRefs.current[idx] = el;
              }}
              aria-hidden="true"
              style={{ transform: `rotate(${item.baseRotate}deg)` }}
              className={`md:hidden pointer-events-none select-none absolute ${item.mobileClass}`}
            >
              <img
                src={item.product.imageSrc}
                alt=""
                width={item.product.intrinsicWidth}
                height={item.product.intrinsicHeight}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-auto object-contain block"
                style={{
                  filter: 'drop-shadow(0 16px 22px rgba(32, 24, 18, 0.24))',
                }}
              />
            </div>
          ),
        )}
      </div>

      {/* Foreground Milanese Catalogue Typography & Mode Switcher */}
      <div
        ref={contentRef}
        className="relative z-10 ri-container my-auto pt-4 pb-12 sm:py-8"
      >
        <div className="max-w-xl md:max-w-[52%] space-y-4 sm:space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#574C45]"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#651F2D] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#651F2D] rounded-[1px]"
            >
              Home
            </a>
            <span aria-hidden="true" className="text-[#B49A70]">/</span>
            <span className="text-[#28231F] font-medium">Our Products</span>
          </nav>

          <h1
            data-morph-id="products-title"
            className="type-display-hero text-[#28231F]"
          >
            A World of Brands.{' '}
            <span className="block italic text-[#651F2D]">One Showroom.</span>
          </h1>

          <div className="w-full max-w-[260px] h-px bg-[#28231F]/16" aria-hidden="true" />

          <p className="type-lead text-[#574C45] max-w-[52ch]">
            Browse our complete portfolio of {CATALOGUE_BRANDS.length} confectionery, biscuit,
            beverage, jelly, and snack brands across {originCount} origin markets, distributed
            nationwide from Hyderabad.
          </p>

          {/* Architectural Segmented Exhibition Switcher */}
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <div
              role="tablist"
              aria-label="Catalogue browsing mode"
              className="ri-glass-plaque inline-flex items-center gap-2 p-2 rounded-2xl"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'brands'}
                onClick={() => onChangeViewMode('brands')}
                className={`relative min-h-[48px] px-4 py-2 rounded-xl type-btn transition-[background-color,color,transform,box-shadow] duration-200 cursor-pointer shrink-0 whitespace-nowrap tabular-nums active:scale-[0.985] ${
                  viewMode === 'brands'
                    ? 'bg-[#28231F] text-[#FAF7F1] shadow-sm font-medium'
                    : 'text-[#28231F]/80 hover:text-[#651F2D]'
                }`}
              >
                <span>Brand Houses ({CATALOGUE_BRANDS.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'products'}
                onClick={() => onChangeViewMode('products')}
                className={`relative min-h-[48px] px-4 py-2 rounded-xl type-btn transition-[background-color,color,transform,box-shadow] duration-200 cursor-pointer shrink-0 whitespace-nowrap tabular-nums active:scale-[0.985] ${
                  viewMode === 'products'
                    ? 'bg-[#28231F] text-[#FAF7F1] shadow-sm font-medium'
                    : 'text-[#28231F]/80 hover:text-[#651F2D]'
                }`}
              >
                <span>All Products ({CATALOGUE_PRODUCTS.length})</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Showroom Baseline & Explore Cue */}
      <div className="relative z-10 ri-container flex items-center justify-between gap-4 pt-4">
        <button
          type="button"
          onClick={onScrollToExhibition}
          className="min-h-[48px] inline-flex items-center gap-2 type-kicker-sm text-[#6B5330] hover:text-[#651F2D] transition-colors cursor-pointer py-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#651F2D] rounded-[1px]"
        >
          <span>Enter Showroom</span>
          <ArrowDown className="w-4 h-4" strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

/**
 * STAGE 2 — SHOWROOM CONTROL INTERFACE
 * Refined champagne-gold active states, animated indicators, search, category, origin & brand controls.
 */
export function ShowroomControlBar({
  viewMode,
  onChangeViewMode,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  selectedCountry,
  onSelectCountry,
  selectedBrandFilter,
  onSelectBrandFilter,
  originCountries,
  brandCounts,
  resultCount,
  totalCount,
  hasPortfolioFilters,
  onClearFilters,
  shortlistCount,
  onOpenShortlistOrForm,
}: {
  viewMode: 'brands' | 'products';
  onChangeViewMode: (mode: 'brands' | 'products') => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedCategory: MainCatalogueCategory | 'All Categories';
  onSelectCategory: (val: MainCatalogueCategory | 'All Categories') => void;
  selectedCountry: string;
  onSelectCountry: (val: string) => void;
  selectedBrandFilter: string;
  onSelectBrandFilter: (val: string) => void;
  originCountries: readonly string[];
  brandCounts: Map<string, number>;
  resultCount: number;
  totalCount: number;
  hasPortfolioFilters: boolean;
  onClearFilters: () => void;
  shortlistCount: number;
  onOpenShortlistOrForm: () => void;
}) {
  return (
    <section
      id="showroom-exhibition"
      data-morph-id="products-toolbar-rule"
      aria-label="Filter catalogue by category, brand, and origin country"
      className="py-6 sm:py-8 bg-[#FAF7F1] border-b border-[#B49A70]/30"
    >
      <div className="ri-container space-y-6">
        {/* Top Row: Search + Brand Dropdown (in Products view) + Mode Switch + Result Counts */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#B49A70]/22">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full lg:w-auto">
            <div className="relative w-full sm:w-96 shrink-0">
              <Search
                className="w-4 h-4 text-[#574C45] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={
                  viewMode === 'products'
                    ? 'Search products, flavours, weights, or brands...'
                    : 'Search brands, products, or origins...'
                }
                aria-label="Search brands, products or origins"
                className="ri-input min-h-[48px] pl-10 pr-8 py-2"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[2px] inline-flex items-center justify-center text-[#574C45] hover:text-[#28231F] hover:bg-[#F4EFE5] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={1.6} />
                </button>
              )}
            </div>

            {viewMode === 'products' && (
              <select
                value={selectedBrandFilter}
                onChange={(e) => onSelectBrandFilter(e.target.value)}
                aria-label="Filter by brand"
                className="ri-input min-h-[48px] sm:w-52 px-4 py-2"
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
            {/* Compact Toolbar Mode Toggle for instant switching while scrolled */}
            <div
              role="group"
              aria-label="Switch showroom view"
              className="inline-flex items-center gap-2 p-1 rounded-xl bg-[#F4EFE5] border border-[#B49A70]/36"
            >
              <button
                type="button"
                onClick={() => onChangeViewMode('brands')}
                className={`min-h-[48px] px-4 py-2 rounded-lg type-btn-sm whitespace-nowrap transition-[background-color,color,transform] cursor-pointer shrink-0 active:scale-[0.985] ${
                  viewMode === 'brands'
                    ? 'bg-[#28231F] text-[#FAF7F1]'
                    : 'text-[#574C45] hover:text-[#28231F]'
                }`}
              >
                Brand Houses
              </button>
              <button
                type="button"
                onClick={() => onChangeViewMode('products')}
                className={`min-h-[48px] px-4 py-2 rounded-lg type-btn-sm whitespace-nowrap transition-[background-color,color,transform] cursor-pointer shrink-0 active:scale-[0.985] ${
                  viewMode === 'products'
                    ? 'bg-[#28231F] text-[#FAF7F1]'
                    : 'text-[#574C45] hover:text-[#28231F]'
                }`}
              >
                All Products
              </button>
            </div>

            <p className="text-[#574C45] tabular-nums">
              Showing <strong className="font-semibold text-[#28231F]">{resultCount}</strong> of{' '}
              <strong className="font-medium text-[#28231F]">{totalCount}</strong>{' '}
              {viewMode === 'products' ? 'Products' : 'Brand Houses'}
            </p>

            {hasPortfolioFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center gap-2 min-h-[48px] px-2 type-btn-sm whitespace-nowrap text-[#651F2D] hover:text-[#28231F] cursor-pointer active:scale-[0.985]"
              >
                <X className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                <span>Reset filters</span>
              </button>
            )}

            {shortlistCount > 0 && (
              <button
                type="button"
                onClick={onOpenShortlistOrForm}
                className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 rounded-xl bg-[#28231F] hover:bg-[#651F2D] text-[#FAF7F1] type-btn-sm whitespace-nowrap transition-[background-color,transform] cursor-pointer shrink-0 tabular-nums shadow-xs active:scale-[0.985]"
              >
                <ClipboardList className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                <span>Shortlist ({shortlistCount})</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Row: Category & Origin Country Filter Bars */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Filter */}
          <div className="space-y-2">
            <p className="type-kicker-sm text-[#6B5330]">Category</p>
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
                    onClick={() => onSelectCategory(category)}
                    className={`relative min-h-[48px] px-4 py-2 rounded-xl type-btn-sm whitespace-nowrap border transition-[background-color,border-color,color,transform] cursor-pointer shrink-0 active:scale-[0.985] ${
                      active
                        ? 'bg-[#651F2D] border-[#651F2D] text-[#FAF7F1] shadow-[inset_0_0_0_1px_rgba(205,185,148,0.35)]'
                        : 'bg-[#F4EFE5] border-[#B49A70]/36 text-[#28231F] hover:border-[#B49A70] hover:bg-[#E7DDCC]'
                    }`}
                  >
                    <span>{category}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Origin Country Filter */}
          <div className="space-y-2">
            <p className="type-kicker-sm text-[#6B5330]">Origin Country</p>
            <div
              role="tablist"
              aria-label="Origin countries"
              className="flex flex-wrap items-center gap-2"
            >
              {['All Countries', ...originCountries].map((country) => {
                const active = selectedCountry === country;
                return (
                  <button
                    key={country}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectCountry(country)}
                    className={`relative min-h-[48px] px-4 py-2 rounded-xl type-btn-sm whitespace-nowrap border transition-[background-color,border-color,color,transform] cursor-pointer shrink-0 active:scale-[0.985] ${
                      active
                        ? 'bg-[#28231F] border-[#28231F] text-[#FAF7F1] shadow-[inset_0_0_0_1px_rgba(205,185,148,0.4)]'
                        : 'bg-[#F4EFE5] border-[#B49A70]/36 text-[#28231F] hover:border-[#B49A70] hover:bg-[#E7DDCC]'
                    }`}
                  >
                    <span>{country}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * STAGE 3 — BRAND HOUSES: INTERACTIVE EXHIBITION PAVILION
 * Spacious editorial panel displaying actual Brand Logo + signature actual catalogue product imagery,
 * subtle 3D pointer tilt & shadow depth, preserving exact facts and navigating smoothly into that brand's range.
 */
export function BrandExhibitionPanel({
  brand,
  productCount,
  showcaseProducts,
  packHighlights,
  subcategories = [],
  isShortlisted = false,
  onQuickShortlist,
  morphId,
  index,
  href,
  onOpenBrand,
}: {
  brand: CatalogueBrand;
  productCount: number;
  showcaseProducts: CatalogueProduct[];
  packHighlights?: string;
  subcategories?: string[];
  isShortlisted?: boolean;
  onQuickShortlist?: (product: CatalogueProduct) => void;
  morphId?: string;
  index: number;
  href: string;
  onOpenBrand: (slug: string) => void;
}) {
  const prefersReduced = useGsapReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [justAdded, setJustAdded] = useState(false);

  const primaryProduct = showcaseProducts[0];
  const secondaryProduct = showcaseProducts[1];

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 4.5, ry: nx * 5.5 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const handleQuickAddClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!primaryProduct || !onQuickShortlist) return;
    onQuickShortlist(primaryProduct);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <GsapReveal
      y={20}
      duration={0.6}
      delay={Math.min(index % 3, 2) * 0.06}
      start="top 92%"
      immediate={index < 3}
      className="flex h-full"
    >
      <article
        data-morph-id={morphId}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        style={
          prefersReduced
            ? undefined
            : {
                transform: `perspective(1100px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
              }
        }
        className="w-full ri-card-cq group relative flex flex-col justify-between bg-[#FAF7F1] border border-[#B49A70]/36 hover:border-[#651F2D]/65 rounded-2xl overflow-hidden shadow-[0_14px_34px_-24px_rgba(29,25,22,0.16)] hover:shadow-[0_26px_54px_-24px_rgba(29,25,22,0.26)]"
      >
        <a
          href={href}
          onClick={(e) => {
            e.preventDefault();
            onOpenBrand(brand.slug);
          }}
          className="flex flex-col flex-1 justify-between focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#651F2D]"
        >
          <div>
            {/* Header Strip: Origin & Real Product Count */}
            <div className="px-6 py-4 border-b border-[#B49A70]/22 flex items-center justify-between gap-4 bg-[#1D1916] text-[#FAF7F1]">
              <span className="type-kicker-sm text-[#FAF7F1]/92 truncate">
                {brand.country}
              </span>
              <span className="type-mono-index text-[#E4D5BA] shrink-0 tabular-nums">
                {productCount} {productCount === 1 ? 'SKU' : 'SKUs'}
              </span>
            </div>

            {/* Dual Studio Stage: Brand Identity Logo + Actual Signature Product Photography */}
            <div className="relative bg-[#FFFFFF] border-b border-[#B49A70]/24 px-6 pt-6 pb-4 overflow-hidden">
              <div className="grid grid-cols-12 gap-4 items-center min-h-[168px]">
                {/* Left: Official Brand Logo */}
                <div className="col-span-5 flex items-center justify-center pr-2 border-r border-[#B49A70]/18 h-full">
                  <BrandIdentityMark brand={brand} compact />
                </div>

                {/* Right: Genuine Catalogue Product Composition */}
                <div className="col-span-7 relative h-[152px] flex items-center justify-center">
                  {secondaryProduct?.image && (
                    <img
                      src={secondaryProduct.image}
                      alt=""
                      aria-hidden="true"
                      width={160}
                      height={160}
                      loading={index < 6 ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-[56%] h-[82%] object-contain opacity-90 translate-x-7 translate-y-2 rotate-[6deg] group-hover:translate-x-9 group-hover:rotate-[8deg] transition-transform duration-300 ease-out select-none pointer-events-none"
                      style={{
                        filter: 'drop-shadow(0 12px 16px rgba(29, 25, 22, 0.14))',
                      }}
                    />
                  )}
                  {primaryProduct?.image && (
                    <img
                      src={primaryProduct.image}
                      alt={`${brand.name} — ${primaryProduct.name}`}
                      width={220}
                      height={220}
                      loading={index < 6 ? 'eager' : 'lazy'}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className={`object-contain select-none transition-transform duration-300 ease-out ${
                        secondaryProduct?.image
                          ? 'absolute left-2 w-[62%] h-[92%] -rotate-[4deg] group-hover:-translate-y-1 group-hover:scale-[1.04]'
                          : 'w-[76%] h-[94%] group-hover:scale-[1.04]'
                      }`}
                      style={{
                        filter: 'drop-shadow(0 16px 22px rgba(29, 25, 22, 0.18))',
                      }}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Editorial Brand Dossier Copy & Verified Pack Specs */}
            <div className="p-6 space-y-4">
              <p className="type-kicker-sm text-[#6B5330] truncate">{brand.categoryLabel}</p>
              <h2 className="ri-card-cq-title text-[#28231F] group-hover:text-[#651F2D] transition-colors">
                {brand.name}
              </h2>
              <p className="type-body-sm text-[#28231F]/80 line-clamp-2">
                {brand.description}
              </p>

              {/* Verified Pack Format & Subcategory Dossier Strip */}
              {(packHighlights || subcategories.length > 0) && (
                <div className="pt-4 mt-2 border-t border-[#B49A70]/22 space-y-2 type-meta">
                  {packHighlights && (
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="type-mono-index uppercase text-[#6B5330] shrink-0">
                        Pack Sizes
                      </span>
                      <span className="text-[#28231F] font-medium text-right truncate">
                        {packHighlights}
                      </span>
                    </div>
                  )}
                  {subcategories.length > 0 && (
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="type-mono-index uppercase text-[#6B5330] shrink-0">
                        Lines
                      </span>
                      <span className="text-[#574C45] text-right truncate">
                        {subcategories.slice(0, 3).join(' · ')}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </a>

        {/* Pavilion Dossier Action Footer: Explore Range + Quick Shortlist */}
        <div className="px-6 py-4 border-t border-[#B49A70]/24 flex flex-wrap items-center justify-between gap-2 bg-[#F4EFE5]/75">
          <a
            href={href}
            onClick={(e) => {
              e.preventDefault();
              onOpenBrand(brand.slug);
            }}
            className="min-h-[48px] inline-flex items-center gap-2 type-btn whitespace-nowrap text-[#28231F] hover:text-[#651F2D] transition-colors py-2"
          >
            <span>Explore Range</span>
            <ArrowRight
              className="w-4 h-4 text-[#6B5330] group-hover:text-[#651F2D] group-hover:translate-x-0.5 transition-[color,transform] duration-200 shrink-0"
              strokeWidth={1.7}
            />
          </a>

          {primaryProduct && onQuickShortlist && (
            <button
              type="button"
              data-state={isShortlisted || justAdded ? 'success' : 'idle'}
              onClick={handleQuickAddClick}
              aria-label={`Quick shortlist ${brand.name} flagship product`}
              className={`min-h-[48px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border type-btn-sm font-semibold whitespace-nowrap transition-[background-color,border-color,color,transform] cursor-pointer shrink-0 active:scale-[0.985] ${
                isShortlisted || justAdded
                  ? 'bg-[#1F4E3D] border-[#1F4E3D] text-[#FAF7F1]'
                  : 'bg-[#FAF7F1] border-[#28231F]/26 text-[#28231F] hover:bg-[#28231F] hover:text-[#FAF7F1]'
              }`}
            >
              {isShortlisted || justAdded ? (
                <>
                  <Check className="w-4 h-4 shrink-0" strokeWidth={2} />
                  <span>{justAdded ? 'Added' : 'Shortlisted'}</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                  <span>Quick Shortlist</span>
                </>
              )}
            </button>
          )}
        </div>
      </article>
    </GsapReveal>
  );
}

/**
 * STAGE 4 — ALL PRODUCTS & BRAND COLLECTION CARD
 * Balanced editorial card with staggered reveal, restrained hover depth, inspection trigger,
 * verified specs, and B2B shortlist feedback confirmation.
 */
export interface ProductShowroomCardProps {
  product: CatalogueProduct;
  brand?: CatalogueBrand;
  cartEntry?: EnquiryCartItem;
  detailUrl: string;
  showBrandKicker: boolean;
  morphId?: string;
  index?: number;
  onNavigate: (path: string) => void;
  onQuickView: (product: CatalogueProduct) => void;
  onAddToEnquiry: (product: CatalogueProduct, quantity?: number) => void;
  onUpdateEnquiryQty: (productId: string, quantity: number) => void;
  onRemoveEnquiryItem: (productId: string) => void;
}

export function ProductShowroomCard({
  product,
  brand,
  cartEntry,
  detailUrl,
  showBrandKicker,
  morphId,
  index = 0,
  onNavigate,
  onQuickView,
  onAddToEnquiry,
  onUpdateEnquiryQty,
  onRemoveEnquiryItem,
}: ProductShowroomCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const primaryVariant = useMemo(
    () => parsePackingVariants(product.netWeight || '', product.packsPerCarton || '')[0],
    [product.netWeight, product.packsPerCarton],
  );

  const activeCartTotals = useMemo(() => {
    if (!cartEntry || !primaryVariant) return null;
    return calculateCartonTotals(primaryVariant, cartEntry.quantity, product.name);
  }, [cartEntry, primaryVariant, product.name]);

  const handleShortlistAdd = () => {
    onAddToEnquiry(product, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <GsapReveal
      y={18}
      duration={0.55}
      delay={Math.min(index % 3, 2) * 0.05}
      start="top 94%"
      immediate={index < 3}
      className="flex h-full"
    >
      <article
        data-morph-id={morphId}
        className="w-full ri-card-cq group flex flex-col justify-between bg-[#FAF7F1] border border-[#B49A70]/34 hover:border-[#B49A70] rounded-2xl overflow-hidden shadow-[0_12px_30px_-22px_rgba(29,25,22,0.14)] transition-[transform,border-color,box-shadow] duration-220 hover:-translate-y-1 hover:shadow-[0_24px_46px_-24px_rgba(29,25,22,0.24)]"
      >
        <div>
          {/* Studio Packaging Display Stage */}
          <div className="relative border-b border-[#B49A70]/22 bg-[#FFFFFF]">
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={`Inspect ${product.name}`}
              className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#651F2D]"
            >
              <CatalogueProductImage
                product={product}
                brand={brand}
                priority={index < 6}
              />
            </button>

            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={`Inspect specifications for ${product.name}`}
              className="ri-glass-control absolute top-4 right-4 z-20 min-h-[48px] px-4 py-2 rounded-xl text-[#28231F] hover:text-[#651F2D] type-btn-sm whitespace-nowrap inline-flex items-center gap-2 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-180 cursor-pointer active:scale-[0.985]"
            >
              <Eye className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span>Inspect</span>
            </button>
          </div>

          {/* Product Editorial Metadata */}
          <div className="p-6 space-y-2">
            <p className="type-kicker-sm text-[#6B5330] truncate">
              {showBrandKicker
                ? `${product.brandName} · ${product.subcategory}`
                : product.subcategory}
            </p>

            <h3 className="ri-card-cq-title text-[#28231F]">
              <a
                href={detailUrl}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(detailUrl);
                }}
                className="hover:text-[#651F2D] transition-colors"
              >
                {product.name}
              </a>
            </h3>

            <p className="type-meta text-[#574C45] truncate">
              {showBrandKicker
                ? `${product.country}${product.flavour ? ` · ${product.flavour}` : ''}`
                : product.flavour || product.country}
            </p>

            {(product.netWeight || product.packsPerCarton) && (
              <dl className="pt-4 mt-2 border-t border-[#B49A70]/22 space-y-2 type-meta tabular-nums">
                {product.netWeight && (
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="type-kicker-sm text-[#574C45] shrink-0">
                      Net Wt
                    </dt>
                    <dd className="text-[#28231F] font-medium text-right">{product.netWeight}</dd>
                  </div>
                )}
                {product.packsPerCarton && (
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="type-kicker-sm text-[#574C45] shrink-0">
                      Carton
                    </dt>
                    <dd className="text-[#574C45] text-right">{product.packsPerCarton}</dd>
                  </div>
                )}
                {activeCartTotals ? (
                  <div className="flex items-baseline justify-between gap-4 pt-2 border-t border-[#B49A70]/16">
                    <dt className="type-kicker-sm text-[#651F2D] shrink-0">
                      Total Order
                    </dt>
                    <dd className="type-mono-index font-semibold text-[#651F2D] text-right">
                      {activeCartTotals.totalUnits.toLocaleString()}{' '}
                      {activeCartTotals.variant.unitNoun}
                      {activeCartTotals.totalMeasureFormatted
                        ? ` · ${activeCartTotals.totalMeasureFormatted}`
                        : ''}
                    </dd>
                  </div>
                ) : (
                  primaryVariant?.cartonMeasureFormatted && (
                    <div className="flex items-baseline justify-between gap-4 pt-2 border-t border-[#B49A70]/16">
                      <dt className="type-kicker-sm text-[#6B5330] shrink-0">
                        Ctn Total
                      </dt>
                      <dd className="type-mono-index font-medium text-[#6B5330] text-right">
                        {primaryVariant.unitsPerCarton} {primaryVariant.unitNoun} ·{' '}
                        {primaryVariant.cartonMeasureFormatted}
                      </dd>
                    </div>
                  )
                )}
              </dl>
            )}
          </div>
        </div>

        {/* Card Action Footer */}
        <div className="px-6 pb-6 pt-4 border-t border-[#B49A70]/22 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate(detailUrl)}
            className="inline-flex items-center gap-2 min-h-[48px] type-btn-sm whitespace-nowrap text-[#28231F] hover:text-[#651F2D] transition-colors cursor-pointer shrink-0 active:scale-[0.985]"
          >
            <span>Details</span>
            <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.6} />
          </button>

          {cartEntry ? (
            <div className="inline-flex items-center border border-[#28231F]/32 rounded-xl overflow-hidden bg-[#F4EFE5]">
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
                className="w-12 h-12 inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] transition-colors cursor-pointer active:scale-[0.985]"
              >
                <Minus className="w-4 h-4" strokeWidth={1.75} />
              </button>
              <span
                data-state={justAdded ? 'success' : 'idle'}
                className="px-4 type-mono-index font-semibold text-[#651F2D] inline-flex items-center gap-2 tabular-nums whitespace-nowrap"
              >
                <Check className="w-4 h-4 text-[#651F2D]" strokeWidth={2} />
                <span>
                  {justAdded ? 'Added' : `${cartEntry.quantity} ctn`}
                </span>
              </span>
              <button
                type="button"
                aria-label={`Increase quantity for ${product.name}`}
                onClick={() => onUpdateEnquiryQty(product.id, cartEntry.quantity + 1)}
                className="w-12 h-12 inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] transition-colors cursor-pointer active:scale-[0.985]"
              >
                <Plus className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              data-state={justAdded ? 'success' : 'idle'}
              onClick={handleShortlistAdd}
              className="min-h-[48px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F4EFE5] hover:bg-[#28231F] border border-[#B49A70]/50 hover:border-[#28231F] text-[#28231F] hover:text-[#FAF7F1] type-btn-sm whitespace-nowrap transition-[background-color,border-color,color,transform] cursor-pointer shrink-0 active:scale-[0.985]"
            >
              <Plus className="w-4 h-4 shrink-0" strokeWidth={1.7} />
              <span>Shortlist</span>
            </button>
          )}
        </div>
      </article>
    </GsapReveal>
  );
}
