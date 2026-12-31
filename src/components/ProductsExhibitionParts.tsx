import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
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
        className={`font-display font-medium tracking-[-0.01em] text-[#28231F] leading-[1.1] ${
          compact ? 'text-2xl sm:text-[26px]' : 'text-2xl sm:text-3xl'
        }`}
      >
        {brand.name}
      </span>
      <span className="mt-1.5 type-kicker-sm text-[#7A633E]">{brand.country}</span>
    </div>
  );
}

function HeroFloatingPackage({
  item,
  scrollProgress,
  mouseX,
  mouseY,
  reducedMotion,
}: {
  item: ShowroomFloatingItem;
  scrollProgress: MotionValue<number>;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const scrollX = useTransform(scrollProgress, [0, 0.85], [0, item.driftX]);
  const scrollY = useTransform(scrollProgress, [0, 0.85], [0, item.driftY]);
  const scrollRotate = useTransform(
    scrollProgress,
    [0, 0.85],
    [item.baseRotate, item.baseRotate + (item.driftX > 0 ? 7 : -7)],
  );
  const scrollOpacity = useTransform(scrollProgress, [0, 0.55, 0.92], [1, 0.88, 0]);
  const pointerX = useTransform(mouseX, (v) => v * 15 * item.depth);
  const pointerY = useTransform(mouseY, (v) => v * 11 * item.depth);

  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute ${item.desktopClass} will-change-transform`}
      style={
        reducedMotion
          ? { rotate: item.baseRotate }
          : {
              x: scrollX,
              y: scrollY,
              rotate: scrollRotate,
              opacity: scrollOpacity,
              transformStyle: 'preserve-3d',
            }
      }
    >
      <motion.div style={reducedMotion ? undefined : { x: pointerX, y: pointerY }}>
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
      </motion.div>
    </motion.div>
  );
}

function MobileHeroFloatingPackage({
  item,
  scrollProgress,
  reducedMotion,
}: {
  item: ShowroomFloatingItem;
  scrollProgress: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const scrollOpacity = useTransform(scrollProgress, [0, 0.75], [0.88, 0]);
  const scrollY = useTransform(scrollProgress, [0, 0.75], [0, 28]);

  if (item.mobileClass === 'hidden') return null;

  return (
    <motion.div
      aria-hidden="true"
      className={`md:hidden pointer-events-none select-none absolute ${item.mobileClass}`}
      style={
        reducedMotion
          ? { rotate: item.baseRotate }
          : { rotate: item.baseRotate, opacity: scrollOpacity, y: scrollY }
      }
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
    </motion.div>
  );
}

/**
 * STAGE 1 — HERO: THE INTERNATIONAL SHOWROOM
 * Deep burgundy architectural showroom with cursor-responsive real product packages,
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
  const prefersReduced = useReducedMotion() ?? false;

  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const mouseX = useSpring(rawMouseX, { stiffness: 90, damping: 24, mass: 0.6 });
  const mouseY = useSpring(rawMouseY, { stiffness: 90, damping: 24, mass: 0.6 });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const headlineY = useTransform(scrollYProgress, [0, 0.85], [0, -40]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.68, 0.95], [1, 0.92, 0.22]);
  const frameScale = useTransform(scrollYProgress, [0, 1], [1, 1.03]);

  useEffect(() => {
    if (prefersReduced) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const handleMove = (e: PointerEvent) => {
      rawMouseX.set((e.clientX / window.innerWidth - 0.5) * 2);
      rawMouseY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [prefersReduced, rawMouseX, rawMouseY]);

  return (
    <section
      ref={heroRef}
      data-morph-id="products-header-bg"
      aria-label="International Product Showroom Hero"
      className="relative -mt-16 sm:-mt-[74px] lg:-mt-[82px] min-h-[620px] sm:min-h-[660px] lg:min-h-[690px] flex flex-col justify-between pt-28 sm:pt-32 lg:pt-34 pb-10 sm:pb-12 bg-[#F4EFE5] text-[#28231F] border-b border-[#28231F]/16 overflow-hidden"
      style={{ perspective: '1100px' }}
    >
      {/* Right-Hand Sunlit Limestone & Travertine Showroom Exhibition Plate */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { scale: frameScale }}
        className="hidden md:block pointer-events-none absolute top-[62px] sm:top-[68px] right-0 bottom-0 w-[44%] z-0 overflow-hidden border-l border-[#28231F]/14 bg-[#E7DDCC] will-change-transform"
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
        <div className="flex items-center justify-between absolute inset-x-7 top-6 border-b border-[#28231F]/16 pb-2.5 text-[10px] font-mono uppercase tracking-[0.2em] text-[#28231F]/68">
          <span>Catalogue Index</span>
          <span>{CATALOGUE_PRODUCTS.length} SKUs</span>
        </div>
      </motion.div>

      {/* Genuine Catalog Product Packages Floating in Controlled 3D Depth */}
      <div className="absolute inset-0 z-[5] pointer-events-none">
        {SHOWROOM_HERO_ITEMS.map((item) => (
          <HeroFloatingPackage
            key={`desktop-${item.product.id}`}
            item={item}
            scrollProgress={scrollYProgress}
            mouseX={mouseX}
            mouseY={mouseY}
            reducedMotion={prefersReduced}
          />
        ))}
        {SHOWROOM_HERO_ITEMS.map((item) => (
          <MobileHeroFloatingPackage
            key={`mobile-${item.product.id}`}
            item={item}
            scrollProgress={scrollYProgress}
            reducedMotion={prefersReduced}
          />
        ))}
      </div>

      {/* Foreground Milanese Catalogue Typography & Mode Switcher */}
      <motion.div
        style={prefersReduced ? undefined : { y: headlineY, opacity: headlineOpacity }}
        className="relative z-10 max-w-[1440px] mx-auto w-full px-5 sm:px-8 lg:px-12 my-auto pt-4 pb-16 sm:py-8"
      >
        <div className="max-w-xl md:max-w-[52%] space-y-5 sm:space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2.5 type-meta text-[#645A52]"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#651F2D] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B49A70] rounded-[1px]"
            >
              Home
            </a>
            <span aria-hidden="true" className="text-[#B49A70]">/</span>
            <span className="text-[#28231F] font-medium">Our Products</span>
          </nav>

          <div className="flex items-center gap-3.5">
            <span aria-hidden="true" className="w-7 h-px bg-[#B49A70]" />
            <p
              data-morph-id="products-eyebrow"
              className="type-kicker text-[#7A633E] tabular-nums"
            >
              Official Trade Catalogue · {CATALOGUE_BRANDS.length} Brand Houses ·{' '}
              {CATALOGUE_PRODUCTS.length} Products
            </p>
          </div>

          <h1
            data-morph-id="products-title"
            className="font-display font-normal text-[#28231F] text-[clamp(2.65rem,5vw,4.75rem)] leading-[0.94] tracking-[-0.028em]"
          >
            A World of Brands.{' '}
            <span className="block italic text-[#651F2D]">One Showroom.</span>
          </h1>

          <div className="w-full max-w-[260px] h-px bg-[#28231F]/16" aria-hidden="true" />

          <p className="type-lead text-[#645A52] max-w-[50ch]">
            Browse our complete portfolio of {CATALOGUE_BRANDS.length} confectionery, biscuit,
            beverage, jelly, and snack brands across {originCount} origin markets, distributed
            nationwide from Hyderabad.
          </p>

          {/* Architectural Segmented Exhibition Switcher */}
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <div
              role="tablist"
              aria-label="Catalogue browsing mode"
              className="inline-flex items-center p-1 rounded-[1px] bg-[#FAF7F1] border border-[#28231F]/22"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'brands'}
                onClick={() => onChangeViewMode('brands')}
                className={`relative min-h-[42px] px-4 sm:px-5 py-2 rounded-[1px] font-sans text-[11.5px] uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  viewMode === 'brands'
                    ? 'text-[#FAF7F1] font-medium'
                    : 'text-[#28231F]/80 hover:text-[#651F2D]'
                }`}
              >
                {viewMode === 'brands' && (
                  <motion.span
                    layoutId="showroom-mode-tab-hero"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-[1px] bg-[#28231F]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">Brand Houses ({CATALOGUE_BRANDS.length})</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'products'}
                onClick={() => onChangeViewMode('products')}
                className={`relative min-h-[42px] px-4 sm:px-5 py-2 rounded-[1px] font-sans text-[11.5px] uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  viewMode === 'products'
                    ? 'text-[#FAF7F1] font-medium'
                    : 'text-[#28231F]/80 hover:text-[#651F2D]'
                }`}
              >
                {viewMode === 'products' && (
                  <motion.span
                    layoutId="showroom-mode-tab-hero"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-[1px] bg-[#28231F]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">All Products ({CATALOGUE_PRODUCTS.length})</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Bottom Showroom Baseline & Explore Cue */}
      <div className="relative z-10 max-w-[1440px] mx-auto w-full px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4 pt-3">
        <button
          type="button"
          onClick={onScrollToExhibition}
          className="inline-flex items-center gap-3 type-kicker-sm text-[#7A633E] hover:text-[#651F2D] transition-colors cursor-pointer py-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B49A70] rounded-[1px]"
        >
          <span>Enter Showroom</span>
          <ArrowDown className="w-3.5 h-3.5 animate-bounce" strokeWidth={1.6} aria-hidden="true" />
        </button>

        <span className="hidden sm:inline font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#28231F] bg-[#F4EFE5]/90 border border-[#28231F]/14 px-3 py-1 tabular-nums">
          {CATALOGUE_BRANDS.length} Brand Houses · {CATALOGUE_PRODUCTS.length} Products ·{' '}
          {originCount} Origins
        </span>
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Row: Search + Brand Dropdown (in Products view) + Mode Switch + Result Counts */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#B49A70]/22">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative w-full sm:w-96 shrink-0">
              <Search
                className="w-4 h-4 text-[#645A52] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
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
                className="ri-input min-h-[44px] pl-10 pr-9 py-2"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-[2px] inline-flex items-center justify-center text-[#645A52] hover:text-[#28231F] hover:bg-[#F4EFE5] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>
              )}
            </div>

            {viewMode === 'products' && (
              <select
                value={selectedBrandFilter}
                onChange={(e) => onSelectBrandFilter(e.target.value)}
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

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3.5 type-meta">
            {/* Compact Toolbar Mode Toggle for instant switching while scrolled */}
            <div
              role="group"
              aria-label="Switch showroom view"
              className="inline-flex items-center p-0.5 rounded-[2px] bg-[#F4EFE5] border border-[#B49A70]/36"
            >
              <button
                type="button"
                onClick={() => onChangeViewMode('brands')}
                className={`min-h-[36px] px-3 py-1 rounded-[1px] type-btn-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'brands'
                    ? 'bg-[#28231F] text-[#FAF7F1]'
                    : 'text-[#645A52] hover:text-[#28231F]'
                }`}
              >
                Brand Houses
              </button>
              <button
                type="button"
                onClick={() => onChangeViewMode('products')}
                className={`min-h-[36px] px-3 py-1 rounded-[1px] type-btn-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  viewMode === 'products'
                    ? 'bg-[#28231F] text-[#FAF7F1]'
                    : 'text-[#645A52] hover:text-[#28231F]'
                }`}
              >
                All Products
              </button>
            </div>

            <p className="text-[#645A52] tabular-nums">
              Showing <strong className="font-semibold text-[#28231F]">{resultCount}</strong> of{' '}
              <strong className="font-medium text-[#28231F]">{totalCount}</strong>{' '}
              {viewMode === 'products' ? 'Products' : 'Brand Houses'}
            </p>

            {hasPortfolioFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 type-btn-sm text-[#651F2D] hover:text-[#28231F] cursor-pointer whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                <span>Reset filters</span>
              </button>
            )}

            {shortlistCount > 0 && (
              <button
                type="button"
                onClick={onOpenShortlistOrForm}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-[2px] bg-[#28231F] hover:bg-[#651F2D] text-[#FAF7F1] type-btn-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums"
              >
                <ClipboardList className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                <span>Shortlist ({shortlistCount})</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Row: Animated Category & Origin Country Filter Bars */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Category Filter */}
          <div className="space-y-2.5">
            <p className="type-kicker-sm text-[#7A633E]">Category</p>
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
                    className={`relative min-h-[38px] px-3.5 py-1.5 rounded-[2px] type-btn-sm border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#651F2D] text-[#FAF7F1]'
                        : 'bg-[#F4EFE5] border-[#B49A70]/36 text-[#28231F] hover:border-[#B49A70] hover:bg-[#E7DDCC]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="active-category-indicator"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-[1px] bg-[#651F2D] shadow-[inset_0_0_0_1px_rgba(205,185,148,0.35)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{category}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Origin Country Filter */}
          <div className="space-y-2.5">
            <p className="type-kicker-sm text-[#7A633E]">Origin Country</p>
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
                    className={`relative min-h-[38px] px-3.5 py-1.5 rounded-[2px] type-btn-sm border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#28231F] text-[#FAF7F1]'
                        : 'bg-[#F4EFE5] border-[#B49A70]/36 text-[#28231F] hover:border-[#B49A70] hover:bg-[#E7DDCC]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="active-origin-indicator"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-[1px] bg-[#28231F] shadow-[inset_0_0_0_1px_rgba(205,185,148,0.4)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{country}</span>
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
  const prefersReduced = useReducedMotion() ?? false;
  const cardRef = useRef<HTMLElement | null>(null);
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
    <motion.article
      ref={cardRef}
      data-morph-id={morphId}
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.08 }}
      transition={{
        duration: 0.48,
        delay: Math.min(index % 3, 2) * 0.06,
        ease: [0.16, 1, 0.3, 1],
      }}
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
      className="group relative flex flex-col justify-between bg-[#FAF7F1] border border-[#B49A70]/36 hover:border-[#651F2D]/65 rounded-[2px] overflow-hidden hover:shadow-[0_24px_48px_-24px_rgba(29,25,22,0.24)]"
    >
      <a
        href={href}
        onClick={(e) => {
          e.preventDefault();
          onOpenBrand(brand.slug);
        }}
        className="flex flex-col flex-1 justify-between focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#B49A70]"
      >
        <div>
          {/* Architectural Header Strip: Plate Number, Origin & Real Product Count */}
          <div className="px-5 py-3.5 border-b border-[#B49A70]/22 flex items-center justify-between gap-3 bg-[#1D1916] text-[#FAF7F1]">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-mono text-[10px] tracking-[0.16em] text-[#CDB994] tabular-nums shrink-0">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="h-3 w-px bg-[#B49A70]/35 shrink-0" aria-hidden="true" />
              <span className="font-sans text-[10.5px] uppercase tracking-[0.15em] text-[#FAF7F1]/90 truncate">
                {brand.country}
              </span>
            </div>
            <span className="font-mono text-[10.5px] tracking-[0.1em] text-[#CDB994] shrink-0 tabular-nums">
              {String(productCount).padStart(2, '0')} {productCount === 1 ? 'SKU' : 'SKUs'}
            </span>
          </div>

          {/* Dual Studio Stage: Brand Identity Logo + Actual Signature Product Photography */}
          <div className="relative bg-[#FFFFFF] border-b border-[#B49A70]/24 px-5 pt-5 pb-4 overflow-hidden">
            <div className="grid grid-cols-12 gap-3 items-center min-h-[168px]">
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
                        ? 'absolute left-2 sm:left-3 w-[62%] h-[92%] -rotate-[4deg] group-hover:-translate-y-1 group-hover:scale-[1.04]'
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
          <div className="p-5 sm:p-6 space-y-3">
            <p className="type-kicker-sm text-[#7A633E] truncate">{brand.categoryLabel}</p>
            <h2 className="font-display text-[1.72rem] font-normal leading-tight text-[#28231F] group-hover:text-[#651F2D] transition-colors">
              {brand.name}
            </h2>
            <p className="type-body-sm text-[#28231F]/80 line-clamp-2">
              {brand.description}
            </p>

            {/* Verified Pack Format & Subcategory Dossier Strip */}
            {(packHighlights || subcategories.length > 0) && (
              <div className="pt-3 mt-1 border-t border-[#B49A70]/22 space-y-1.5 text-[11.5px]">
                {packHighlights && (
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#7A633E] shrink-0">
                      Pack Sizes
                    </span>
                    <span className="text-[#28231F] font-medium text-right truncate">
                      {packHighlights}
                    </span>
                  </div>
                )}
                {subcategories.length > 0 && (
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#7A633E] shrink-0">
                      Lines
                    </span>
                    <span className="text-[#645A52] text-right truncate">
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
      <div className="px-5 sm:px-6 py-3.5 border-t border-[#B49A70]/24 flex items-center justify-between gap-3 bg-[#F4EFE5]/75">
        <a
          href={href}
          onClick={(e) => {
            e.preventDefault();
            onOpenBrand(brand.slug);
          }}
          className="inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-[#28231F] hover:text-[#651F2D] transition-colors whitespace-nowrap py-1"
        >
          <span>Brand Dossier</span>
          <ArrowRight
            className="w-3.5 h-3.5 text-[#7A633E] group-hover:text-[#651F2D] group-hover:translate-x-0.5 transition-[color,transform] duration-200 shrink-0"
            strokeWidth={1.7}
          />
        </a>

        {primaryProduct && onQuickShortlist && (
          <button
            type="button"
            onClick={handleQuickAddClick}
            aria-label={`Quick shortlist ${brand.name} flagship product`}
            className={`min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-[1px] border font-sans text-[10.5px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isShortlisted || justAdded
                ? 'bg-[#651F2D] border-[#651F2D] text-[#FAF7F1]'
                : 'bg-[#FAF7F1] border-[#28231F]/26 text-[#28231F] hover:bg-[#28231F] hover:text-[#FAF7F1]'
            }`}
          >
            {isShortlisted || justAdded ? (
              <>
                <Check className="w-3 h-3 shrink-0" strokeWidth={2} />
                <span>{justAdded ? 'Added' : 'Shortlisted'}</span>
              </>
            ) : (
              <>
                <Plus className="w-3 h-3 shrink-0" strokeWidth={1.8} />
                <span>Quick Shortlist</span>
              </>
            )}
          </button>
        )}
      </div>
    </motion.article>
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
  const prefersReduced = useReducedMotion() ?? false;
  const [justAdded, setJustAdded] = useState(false);

  const handleShortlistAdd = () => {
    onAddToEnquiry(product, 1);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <motion.article
      data-morph-id={morphId}
      initial={prefersReduced ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.38,
        delay: Math.min(index % 9, 8) * 0.035,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group flex flex-col justify-between bg-[#FAF7F1] border border-[#B49A70]/32 hover:border-[#B49A70] rounded-[2px] overflow-hidden transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_22px_40px_-24px_rgba(29,25,22,0.24)]"
    >
      <div>
        {/* Studio Packaging Display Stage */}
        <div className="relative border-b border-[#B49A70]/22 bg-[#FFFFFF]">
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Inspect ${product.name}`}
            className="block w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#B49A70]"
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
            className="absolute top-3 right-3 z-20 min-h-[36px] px-3 py-1.5 rounded-[2px] bg-[#FAF7F1]/95 hover:bg-[#28231F] border border-[#B49A70]/48 hover:border-[#28231F] text-[#28231F] hover:text-[#FAF7F1] font-sans text-[11px] font-medium tracking-[0.04em] whitespace-nowrap inline-flex items-center gap-1.5 shadow-[0_4px_12px_-4px_rgba(29,25,22,0.16)] opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-[background-color,border-color,color,opacity] duration-180 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
            <span>Inspect</span>
          </button>
        </div>

        {/* Product Editorial Metadata */}
        <div className="p-5 sm:p-6 space-y-2">
          <p className="type-kicker-sm text-[#7A633E] truncate">
            {showBrandKicker
              ? `${product.brandName} · ${product.subcategory}`
              : product.subcategory}
          </p>

          <h3 className="type-card-title text-[#28231F] leading-snug">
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

          <p className="type-meta text-[#645A52] truncate">
            {showBrandKicker
              ? `${product.country}${product.flavour ? ` · ${product.flavour}` : ''}`
              : product.flavour || product.country}
          </p>

          {(product.netWeight || product.packsPerCarton) && (
            <dl className="pt-3 mt-2.5 border-t border-[#B49A70]/22 space-y-1.5 text-[12px] leading-snug tabular-nums">
              {product.netWeight && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[#645A52] uppercase tracking-[0.06em] text-[10.5px] font-medium shrink-0">
                    Net Wt
                  </dt>
                  <dd className="text-[#28231F] font-medium text-right">{product.netWeight}</dd>
                </div>
              )}
              {product.packsPerCarton && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-[#645A52] uppercase tracking-[0.06em] text-[10.5px] font-medium shrink-0">
                    Carton
                  </dt>
                  <dd className="text-[#645A52] text-right">{product.packsPerCarton}</dd>
                </div>
              )}
            </dl>
          )}
        </div>
      </div>

      {/* Card Action Footer */}
      <div className="px-5 sm:px-6 pb-5 pt-3.5 border-t border-[#B49A70]/22 flex items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate(detailUrl)}
          className="inline-flex items-center gap-1.5 min-h-[38px] type-btn-sm text-[#28231F] hover:text-[#651F2D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Details</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
        </button>

        {cartEntry ? (
          <div className="inline-flex items-center border border-[#28231F]/32 rounded-[2px] bg-[#F4EFE5]">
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
              className="w-9 h-9 inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] transition-colors cursor-pointer"
            >
              <Minus className="w-3 h-3" strokeWidth={1.75} />
            </button>
            <span className="px-2.5 font-mono text-xs font-semibold text-[#651F2D] inline-flex items-center gap-1 tabular-nums whitespace-nowrap">
              <Check className="w-3 h-3 text-[#651F2D]" strokeWidth={2} />
              <span>{justAdded ? 'Added' : cartEntry.quantity}</span>
            </span>
            <button
              type="button"
              aria-label={`Increase quantity for ${product.name}`}
              onClick={() => onUpdateEnquiryQty(product.id, cartEntry.quantity + 1)}
              className="w-9 h-9 inline-flex items-center justify-center text-[#28231F] hover:bg-[#E7DDCC] transition-colors cursor-pointer"
            >
              <Plus className="w-3 h-3" strokeWidth={1.75} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleShortlistAdd}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[2px] bg-[#F4EFE5] hover:bg-[#28231F] border border-[#B49A70]/50 hover:border-[#28231F] text-[#28231F] hover:text-[#FAF7F1] type-btn-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
            <span>Shortlist</span>
          </button>
        )}
      </div>
    </motion.article>
  );
}
