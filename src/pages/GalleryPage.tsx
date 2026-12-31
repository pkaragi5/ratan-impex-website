import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Expand,
  Plus,
  X,
} from 'lucide-react';
import {
  ATMOSPHERIC_IMAGES,
  COMPANY_INFO,
  EDITORIAL_IMAGES,
  SEQUENCE_SHOWCASES,
} from '../data/brands';
import {
  CATALOGUE_PRODUCTS,
  type CatalogueProduct,
  type EnquiryCartItem,
} from '../data/catalogue';

interface GalleryPageProps {
  onNavigate: (path: string) => void;
  enquiryItems?: EnquiryCartItem[];
  onAddToEnquiry?: (product: CatalogueProduct, quantity?: number) => void;
}

type GalleryCategory =
  | 'All'
  | 'Brand Showcases'
  | 'Product Packaging'
  | 'Operations & Trade';

interface GalleryItem {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<GalleryCategory, 'All'>;
  image: string;
  aspect: 'square' | 'landscape';
  surface: 'light' | 'dark' | 'cream';
  linkPath?: string;
  linkLabel?: string;
  catalogueProduct?: CatalogueProduct;
}

const FEATURED_PRODUCT_GALLERY_IDS = [
  'chiko__chiko-cream-fudge',
  'momelto__molten-bites-luxury-arabian-kunafa',
  'momelto__milk-pistachio-kunafa-bar',
  'roshen__milky-splash-creamy-toffee',
  'roshen__roshen-chocolate-candy-nut',
  'roshen__roshen-bubble-milk-chocolate',
  'roshen__roshen-special-brut-dark-chocolate-80',
  'roshen__konafetto-dark',
  'julies__le-mond-cheddar-cheese-sandwich-pillow',
  'julies__peanut-butter-sandwich',
  'julies__oat-25-ten-grains',
  'nabil__digestive-fibre-biscuits',
  'nabil__nutgestive-almond-cashew',
  'nabil__maamoul-oman-16-pcs',
  'captain-dolphin__assorted-jelly-nata-de-coco',
  'captain-dolphin__assorted-fruit-shape-pudding',
  'captain-dolphin__konjac-jelly-drink-peach',
  'koko-kraft__choco-dunes-pistachio-kunafa',
  'koko-kraft__chocolaty-dates-pista',
  'milami-fudge__top-fruit-fudge-strawberry',
  'bika__mix-n-shake-super-cheesy-70g',
  'alicafe__rtd-french-roast-originale',
  'coco-royal__basil-seed-drink-red-grape',
  'coco-royal__coconut-milk-drink-original',
  'milami-jelly-drink__juicy-crush-mango',
];

const CATEGORIES: GalleryCategory[] = [
  'All',
  'Brand Showcases',
  'Product Packaging',
  'Operations & Trade',
];

export function GalleryPage({
  onNavigate,
  enquiryItems = [],
  onAddToEnquiry,
}: GalleryPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const { campaignItems, packagingItems, operationsItems, allItems } = useMemo(() => {
    const productById = new Map(CATALOGUE_PRODUCTS.map((p) => [p.id, p]));
    const showcasedProductIds = new Set(
      SEQUENCE_SHOWCASES.map((seq) => `${seq.brandSlug}__${seq.productSlug}`),
    );
    const seenImages = new Set<string>(SEQUENCE_SHOWCASES.map((seq) => seq.keyframeSrc));

    const packaging: GalleryItem[] = FEATURED_PRODUCT_GALLERY_IDS.filter(
      (id) => !showcasedProductIds.has(id),
    )
      .map((id) => productById.get(id))
      .filter((p): p is NonNullable<typeof p> => {
        if (!p || !p.image || seenImages.has(p.image)) return false;
        seenImages.add(p.image);
        return true;
      })
      .map((p) => ({
        id: `pkg-${p.id}`,
        title: p.name,
        subtitle: [p.brandName, p.country, p.netWeight].filter(Boolean).join(' · '),
        category: 'Product Packaging',
        image: p.image as string,
        aspect: 'square',
        surface: 'light',
        linkPath: `/our-products/${p.brandSlug}/${p.slug}/`,
        linkLabel: 'View Product Details',
        catalogueProduct: p,
      }));

    const campaigns: GalleryItem[] = [
      ...SEQUENCE_SHOWCASES.map((seq) => {
        const matchedProd = productById.get(`${seq.brandSlug}__${seq.productSlug}`);
        return {
          id: `seq-${seq.id}`,
          title: seq.productTitle,
          subtitle: `${seq.brandName} · Featured Brand Visual`,
          category: 'Brand Showcases' as const,
          image: seq.keyframeSrc,
          aspect: 'landscape' as const,
          surface: 'dark' as const,
          linkPath: `/our-products/${seq.brandSlug}/${seq.productSlug}/`,
          linkLabel: 'Explore Product',
          catalogueProduct: matchedProd,
        };
      }),
      {
        id: 'cutout-roshen',
        title: 'Roshen Confectionery Assortment',
        subtitle: 'Roshen · Ukraine',
        category: 'Brand Showcases',
        image: '/assets/hero/roshen_confectionery.webp',
        aspect: 'landscape',
        surface: 'dark',
        linkPath: '/our-products/roshen/',
        linkLabel: 'View Roshen Collection',
      },
      {
        id: 'cutout-milami',
        title: 'Milami Juicy Crush Range',
        subtitle: 'Milami Jelly Drink · Thailand',
        category: 'Brand Showcases',
        image: '/assets/hero/milami_juicy_crush.webp',
        aspect: 'landscape',
        surface: 'dark',
        linkPath: '/our-products/milami-jelly-drink/',
        linkLabel: 'View Milami Collection',
      },
      {
        id: 'world-roshen',
        title: 'European Chocolate & Caramel Craft',
        subtitle: 'Confectionery Portfolio',
        category: 'Brand Showcases',
        image: ATMOSPHERIC_IMAGES.roshenWorld,
        aspect: 'landscape',
        surface: 'dark',
        linkPath: '/our-products/roshen/',
        linkLabel: 'View Collection',
      },
      {
        id: 'world-julies',
        title: 'Golden Baked Biscuit & Cracker Selection',
        subtitle: "Julie's · Malaysia",
        category: 'Brand Showcases',
        image: ATMOSPHERIC_IMAGES.juliesWorld,
        aspect: 'landscape',
        surface: 'dark',
        linkPath: '/our-products/julies/',
        linkLabel: "View Julie's Collection",
      },
      {
        id: 'brand-portfolio-showcase',
        title: 'International FMCG Portfolio Showcase',
        subtitle: 'Confectionery, Biscuits, Beverages & Snacks',
        category: 'Brand Showcases',
        image: '/assets/aistudio/image_83756e52.webp',
        aspect: 'landscape',
        surface: 'cream',
        linkPath: '/our-products/',
        linkLabel: 'Explore Our Products',
      },
    ];

    const operations: GalleryItem[] = [
      {
        id: 'ops-warehouse',
        title: 'Hyderabad Import & Distribution Hub',
        subtitle: `${COMPANY_INFO.city}, ${COMPANY_INFO.state} · Pan-India Dispatch`,
        category: 'Operations & Trade',
        image: EDITORIAL_IMAGES.warehouseHero,
        aspect: 'landscape',
        surface: 'dark',
        linkPath: '/about-us/',
        linkLabel: 'About Ratan Impex',
      },
      {
        id: 'ops-retail',
        title: 'Modern Trade & Supermarket Aisles',
        subtitle: 'Retail Shelf Presence Across India',
        category: 'Operations & Trade',
        image: EDITORIAL_IMAGES.retailAisle,
        aspect: 'landscape',
        surface: 'dark',
        linkPath: '/our-products/',
        linkLabel: 'Browse Our Products',
      },
      {
        id: 'ops-horeca',
        title: 'HORECA & Café Beverage Counters',
        subtitle: 'Hospitality & Institutional Supply',
        category: 'Operations & Trade',
        image: EDITORIAL_IMAGES.horecaTable,
        aspect: 'landscape',
        surface: 'dark',
        linkPath: '/contact/?buyerType=horeca',
        linkLabel: 'HORECA Trade Enquiries',
      },
    ];

    return {
      campaignItems: campaigns,
      packagingItems: packaging,
      operationsItems: operations,
      allItems: [...campaigns, ...packaging, ...operations],
    };
  }, []);

  const visibleItems = useMemo(() => {
    if (selectedCategory === 'All') return allItems;
    if (selectedCategory === 'Brand Showcases') return campaignItems;
    if (selectedCategory === 'Product Packaging') return packagingItems;
    return operationsItems;
  }, [allItems, campaignItems, operationsItems, packagingItems, selectedCategory]);

  const shortlistedProductIds = useMemo(
    () => new Set(enquiryItems.map((i) => i.productId)),
    [enquiryItems],
  );

  const activeItem =
    activeIndex !== null && activeIndex >= 0 && activeIndex < visibleItems.length
      ? visibleItems[activeIndex]
      : null;

  const openLightboxById = useCallback(
    (itemId: string) => {
      const idx = visibleItems.findIndex((item) => item.id === itemId);
      if (idx >= 0) setActiveIndex(idx);
    },
    [visibleItems],
  );

  const showPrevPlate = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length,
    );
  }, [visibleItems.length]);

  const showNextPlate = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % visibleItems.length));
  }, [visibleItems.length]);

  useEffect(() => {
    setActiveIndex(null);
  }, [selectedCategory]);

  useEffect(() => {
    if (activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      else if (e.key === 'ArrowLeft') showPrevPlate();
      else if (e.key === 'ArrowRight') showNextPlate();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, showNextPlate, showPrevPlate]);

  const renderEditorialPlate = (
    item: GalleryItem,
    globalIdx: number,
    options: {
      spanClass?: string;
      aspectClass?: string;
      darkTheme?: boolean;
      eager?: boolean;
    } = {},
  ) => {
    const {
      spanClass = '',
      aspectClass = 'aspect-[4/3]',
      darkTheme = false,
      eager = false,
    } = options;
    const plateCode = `PL. ${String(globalIdx + 1).padStart(2, '0')}`;
    const isShortlisted = Boolean(
      item.catalogueProduct && shortlistedProductIds.has(item.catalogueProduct.id),
    );

    return (
      <article
        key={item.id}
        data-morph-id={globalIdx < 6 ? `gallery-card-${globalIdx}` : undefined}
        className={`group rounded-[1px] overflow-hidden flex flex-col transition-[transform,border-color,box-shadow] duration-250 hover:-translate-y-0.5 ${
          darkTheme
            ? 'bg-[#26201C] border border-[#B49A70]/30 hover:border-[#CDB994] text-[#FAF7F1] hover:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.65)]'
            : 'bg-[#FAF7F1] border border-[#28231F]/16 hover:border-[#651F2D]/55 text-[#28231F] hover:shadow-[0_20px_40px_-24px_rgba(40,35,31,0.22)]'
        } ${spanClass}`}
      >
        <button
          type="button"
          onClick={() => openLightboxById(item.id)}
          aria-label={`Inspect ${item.title}`}
          className={`relative w-full overflow-hidden cursor-pointer ${aspectClass} ${
            item.surface === 'light'
              ? 'bg-[#FFFFFF]'
              : item.surface === 'cream'
                ? 'bg-[#F4EFE5]'
                : 'bg-[#14110F]'
          }`}
        >
          <img
            src={item.image}
            alt={item.title}
            width={800}
            height={600}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            className={`w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
              item.surface === 'light'
                ? 'object-contain p-6 sm:p-7'
                : item.surface === 'cream'
                  ? 'object-contain p-4 sm:p-6'
                  : 'object-cover'
            }`}
          />
          <span
            aria-hidden="true"
            className={`absolute top-3.5 left-3.5 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] tabular-nums ${
              darkTheme
                ? 'bg-[#1D1916]/90 border border-[#B49A70]/45 text-[#E4D5BA]'
                : 'bg-[#FAF7F1]/94 border border-[#28231F]/16 text-[#28231F]'
            }`}
          >
            {plateCode}
          </span>
          <span
            aria-hidden="true"
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-[1px] bg-[#1D1916]/88 border border-[#B49A70]/45 text-[#FAF7F1] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
          >
            <Expand className="w-3.5 h-3.5" strokeWidth={1.6} />
          </span>
        </button>

        <div
          className={`p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4 border-t ${
            darkTheme ? 'border-[#B49A70]/22' : 'border-[#28231F]/12'
          }`}
        >
          <div className="space-y-1.5">
            <p
              className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                darkTheme ? 'text-[#CDB994]' : 'text-[#7A633E]'
              }`}
            >
              {item.category}
            </p>
            <h3
              className={`font-display font-normal leading-[1.15] text-[1.35rem] sm:text-[1.48rem] ${
                darkTheme ? 'text-[#FAF7F1]' : 'text-[#28231F]'
              }`}
            >
              {item.title}
            </h3>
            <p
              className={`type-meta ${
                darkTheme ? 'text-[#F4EFE5]/72' : 'text-[#645A52]'
              }`}
            >
              {item.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {item.linkPath && (
              <button
                type="button"
                onClick={() => onNavigate(item.linkPath!)}
                className={`inline-flex items-center gap-1.5 font-sans text-[11px] uppercase tracking-[0.15em] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  darkTheme
                    ? 'text-[#E4D5BA] hover:text-[#FAF7F1]'
                    : 'text-[#28231F] hover:text-[#651F2D]'
                }`}
              >
                <span>{item.linkLabel || 'Explore'}</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>
            )}

            {item.catalogueProduct && onAddToEnquiry && (
              <button
                type="button"
                onClick={() => onAddToEnquiry(item.catalogueProduct!, 1)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[1px] border font-sans text-[10px] font-semibold uppercase tracking-[0.13em] transition-colors cursor-pointer whitespace-nowrap ${
                  isShortlisted
                    ? 'bg-[#651F2D] border-[#651F2D] text-[#FAF7F1]'
                    : darkTheme
                      ? 'border-[#B49A70]/45 text-[#E4D5BA] hover:bg-[#B49A70] hover:text-[#1D1916]'
                      : 'border-[#28231F]/24 text-[#28231F] hover:bg-[#28231F] hover:text-[#FAF7F1]'
                }`}
              >
                {isShortlisted ? (
                  <>
                    <Check className="w-3 h-3" strokeWidth={2} />
                    <span>Shortlisted</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3 h-3" strokeWidth={1.8} />
                    <span>Shortlist</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="ri-page">
      {/* Porcelain Ivory Museum Exhibition Archive Masthead */}
      <section
        data-morph-id="gallery-header-bg"
        className="relative bg-[#F4EFE5] text-[#28231F] border-b border-[#28231F]/16 pt-12 sm:pt-16 lg:pt-20 pb-12 sm:pb-16"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-8">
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
              className="hover:text-[#651F2D] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true" className="text-[#B49A70]">/</span>
            <span className="text-[#28231F] font-medium">Gallery</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center gap-3.5">
                <span aria-hidden="true" className="w-7 h-px bg-[#B49A70]" />
                <p data-morph-id="gallery-eyebrow" className="type-kicker text-[#7A633E]">
                  Curated Visual Exhibition · Campaigns, Packaging &amp; Trade
                </p>
              </div>
              <h1
                data-morph-id="gallery-title"
                className="font-display font-normal text-[#28231F] text-[clamp(2.65rem,5.2vw,4.9rem)] leading-[0.94] tracking-[-0.028em]"
              >
                Ratan Impex{' '}
                <span className="italic text-[#651F2D]">Portfolio Gallery.</span>
              </h1>
            </div>

            <div className="lg:col-span-4 lg:border-l lg:border-[#28231F]/16 lg:pl-8 space-y-3">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#7A633E] tabular-nums">
                {allItems.length} Archival Plates · Hyderabad
              </p>
              <p className="type-body-sm text-[#645A52]">
                Inspect authentic brand visuals, studio packaging specimens, and distribution scenes
                connecting international food houses with businesses across India.
              </p>
            </div>
          </div>

          {/* Filter Tab Bar Integrated cleanly into Exhibition Masthead */}
          <div className="pt-6 border-t border-[#28231F]/14 flex flex-wrap items-center justify-between gap-4">
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Filter gallery by category"
            >
              {CATEGORIES.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[40px] px-4 py-2 rounded-[1px] font-sans text-[11px] uppercase tracking-[0.14em] whitespace-nowrap border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#651F2D] border-[#651F2D] text-[#FAF7F1] font-medium'
                        : 'bg-[#FAF7F1] border-[#28231F]/18 text-[#28231F] hover:border-[#651F2D] hover:text-[#651F2D]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#645A52] tabular-nums">
              Showing {visibleItems.length} {visibleItems.length === 1 ? 'plate' : 'plates'}
            </p>
          </div>
        </div>
      </section>

      {/* CURATED CHAPTER EXHIBITION WHEN VIEWING "ALL" */}
      {selectedCategory === 'All' ? (
        <>
          {/* CHAPTER I — BRAND SHOWCASES ON DEEP ESPRESSO GALLERY WALL */}
          <section
            aria-label="Brand Showcases Exhibition"
            className="py-16 sm:py-24 bg-[#1D1916] text-[#FAF7F1] border-b border-[#B49A70]/28"
          >
            <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#B49A70]/24">
                <div className="space-y-2">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#CDB994]">
                    Chapter I · Campaign &amp; Brand Showcases
                  </p>
                  <h2 className="font-display font-normal text-[clamp(2rem,3.4vw,3rem)] leading-[1.02] text-[#FAF7F1]">
                    Signature Brand <span className="italic text-[#E4D5BA]">Portfolios.</span>
                  </h2>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#F4EFE5]/65 tabular-nums">
                  {String(campaignItems.length).padStart(2, '0')} Plates
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6 sm:gap-8">
                {campaignItems.map((item, idx) => {
                  const isLead = idx === 0;
                  const isWide = idx === campaignItems.length - 1;
                  const spanClass = isLead
                    ? 'sm:col-span-2 lg:col-span-8'
                    : isWide
                      ? 'sm:col-span-2 lg:col-span-8'
                      : 'lg:col-span-4';
                  const aspectClass = isLead || isWide ? 'aspect-[16/9]' : 'aspect-[4/3]';
                  return renderEditorialPlate(item, idx, {
                    spanClass,
                    aspectClass,
                    darkTheme: true,
                    eager: idx < 3,
                  });
                })}
              </div>
            </div>
          </section>

          {/* CHAPTER II — AUTHENTIC PACKAGING SPECIMENS ON WARM IVORY */}
          <section
            aria-label="Authentic Product Packaging Archive"
            className="py-16 sm:py-24 bg-[#F4EFE5] text-[#28231F] border-b border-[#28231F]/14"
          >
            <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#28231F]/16">
                <div className="space-y-2">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#7A633E]">
                    Chapter II · Authentic Packaging Specimens
                  </p>
                  <h2 className="font-display font-normal text-[clamp(2rem,3.4vw,3rem)] leading-[1.02] text-[#28231F]">
                    Original Import <span className="italic text-[#651F2D]">Packaging.</span>
                  </h2>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#645A52] tabular-nums">
                  {String(packagingItems.length).padStart(2, '0')} Specimens
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6 sm:gap-8">
                {packagingItems.map((item, idx) => {
                  const isFeatureRow = idx % 7 === 0;
                  return renderEditorialPlate(item, campaignItems.length + idx, {
                    spanClass: isFeatureRow
                      ? 'sm:col-span-2 lg:col-span-6'
                      : 'lg:col-span-3',
                    aspectClass: isFeatureRow ? 'aspect-[16/10]' : 'aspect-[4/4]',
                    darkTheme: false,
                    eager: idx < 2,
                  });
                })}
              </div>
            </div>
          </section>

          {/* CHAPTER III — OPERATIONS & TRADE TRIPTYCH ON TRAVERTINE STONE */}
          <section
            aria-label="Operations and Trade Presence"
            className="py-16 sm:py-24 bg-[#E7DDCC] text-[#28231F]"
          >
            <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#28231F]/18">
                <div className="space-y-2">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#7A633E]">
                    Chapter III · Operations &amp; Indian Trade
                  </p>
                  <h2 className="font-display font-normal text-[clamp(2rem,3.4vw,3rem)] leading-[1.02] text-[#28231F]">
                    From Hyderabad Hub to{' '}
                    <span className="italic text-[#651F2D]">Indian Shelves.</span>
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/our-network/')}
                  className="ri-link-editorial self-start sm:self-auto cursor-pointer"
                >
                  <span>Inspect Distribution Network</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                {operationsItems.map((item, idx) =>
                  renderEditorialPlate(
                    item,
                    campaignItems.length + packagingItems.length + idx,
                    {
                      aspectClass: 'aspect-[4/3]',
                      darkTheme: false,
                    },
                  ),
                )}
              </div>
            </div>
          </section>
        </>
      ) : (
        /* FOCUSED FILTERED EXHIBITION VIEW */
        <section
          className={`py-14 sm:py-20 ${
            selectedCategory === 'Brand Showcases'
              ? 'bg-[#1D1916] text-[#FAF7F1]'
              : 'bg-[#F4EFE5] text-[#28231F]'
          }`}
        >
          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-6 sm:gap-8">
              {visibleItems.map((item, idx) => {
                const isLeadPlate = idx === 0 && visibleItems.length >= 3;
                return renderEditorialPlate(item, idx, {
                  spanClass: isLeadPlate
                    ? 'sm:col-span-2 lg:col-span-8'
                    : 'lg:col-span-4',
                  aspectClass: isLeadPlate ? 'aspect-[16/9]' : 'aspect-[4/3]',
                  darkTheme: selectedCategory === 'Brand Showcases',
                  eager: idx < 3,
                });
              })}
            </div>
          </div>
        </section>
      )}

      {/* Keyboard-Navigable Exhibition Lightbox Modal */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveIndex(null)}
          className="fixed inset-0 z-50 bg-[#14110F]/88 backdrop-blur-sm p-4 sm:p-8 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl bg-[#FAF7F1] rounded-[2px] overflow-hidden border border-[#B49A70]/65 shadow-[0_30px_70px_-20px_rgba(14,11,9,0.72)]"
          >
            {/* Top Bar: Plate Index + Keyboard Hint + Close */}
            <div className="px-5 py-3.5 bg-[#1D1916] text-[#FAF7F1] border-b border-[#B49A70]/28 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#CDB994] tabular-nums">
                <span>
                  Plate {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(visibleItems.length).padStart(2, '0')}
                </span>
                <span className="hidden sm:inline text-[#F4EFE5]/45">·</span>
                <span className="hidden sm:inline text-[#F4EFE5]/72">{activeItem.category}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={showPrevPlate}
                  aria-label="Previous gallery plate"
                  className="w-9 h-9 rounded-[1px] border border-[#B49A70]/38 hover:border-[#CDB994] text-[#FAF7F1] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.7} />
                </button>
                <button
                  type="button"
                  onClick={showNextPlate}
                  aria-label="Next gallery plate"
                  className="w-9 h-9 rounded-[1px] border border-[#B49A70]/38 hover:border-[#CDB994] text-[#FAF7F1] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.7} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  aria-label="Close image preview"
                  className="w-9 h-9 rounded-[1px] bg-[#651F2D] hover:bg-[#7A2738] text-[#FAF7F1] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" strokeWidth={1.7} />
                </button>
              </div>
            </div>

            <div
              className={`w-full max-h-[64vh] aspect-[16/10] flex items-center justify-center ${
                activeItem.surface === 'light'
                  ? 'bg-[#FFFFFF] p-6 sm:p-10'
                  : activeItem.surface === 'cream'
                    ? 'bg-[#F4EFE5] p-4 sm:p-6'
                    : 'bg-[#14110F]'
              }`}
            >
              <img
                src={activeItem.image}
                alt={activeItem.title}
                width={960}
                height={600}
                decoding="async"
                referrerPolicy="no-referrer"
                className="max-h-full max-w-full w-auto h-auto object-contain"
              />
            </div>

            <div className="p-5 sm:p-6 bg-[#F4EFE5] border-t border-[#B49A70]/36 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="type-kicker-sm text-[#7A633E]">{activeItem.category}</p>
                <h3 className="type-subsection-title text-[#28231F]">{activeItem.title}</h3>
                <p className="type-meta text-[#645A52]">{activeItem.subtitle}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
                {activeItem.catalogueProduct && onAddToEnquiry && (
                  <button
                    type="button"
                    onClick={() => onAddToEnquiry(activeItem.catalogueProduct!, 1)}
                    className="ri-btn-secondary"
                  >
                    {shortlistedProductIds.has(activeItem.catalogueProduct.id) ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#651F2D]" strokeWidth={2} />
                        <span>Shortlisted</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" strokeWidth={1.7} />
                        <span>Add to Shortlist</span>
                      </>
                    )}
                  </button>
                )}

                {activeItem.linkPath && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = activeItem.linkPath!;
                      setActiveIndex(null);
                      onNavigate(target);
                    }}
                    className="ri-btn-primary"
                  >
                    <span>{activeItem.linkLabel || 'View Details'}</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
