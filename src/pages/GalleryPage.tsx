import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Expand, X } from 'lucide-react';
import {
  ATMOSPHERIC_IMAGES,
  COMPANY_INFO,
  EDITORIAL_IMAGES,
  SEQUENCE_SHOWCASES,
} from '../data/brands';
import { CATALOGUE_PRODUCTS } from '../data/catalogue';

interface GalleryPageProps {
  onNavigate: (path: string) => void;
}

type GalleryCategory =
  | 'All'
  | 'Product Packaging'
  | 'Brand Showcases'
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
  'Product Packaging',
  'Brand Showcases',
  'Operations & Trade',
];

export function GalleryPage({ onNavigate }: GalleryPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('All');
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const items: GalleryItem[] = useMemo(() => {
    const productById = new Map(CATALOGUE_PRODUCTS.map((p) => [p.id, p]));
    const showcasedProductIds = new Set(
      SEQUENCE_SHOWCASES.map((seq) => `${seq.brandSlug}__${seq.productSlug}`),
    );
    const seenImages = new Set<string>(SEQUENCE_SHOWCASES.map((seq) => seq.keyframeSrc));

    const packagingItems: GalleryItem[] = FEATURED_PRODUCT_GALLERY_IDS.filter(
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
        subtitle: `${p.brandName} · ${p.country}`,
        category: 'Product Packaging',
        image: p.image as string,
        aspect: 'square',
        surface: 'light',
        linkPath: `/our-products/${p.brandSlug}/${p.slug}/`,
        linkLabel: 'View Product Details',
      }));

    const campaignItems: GalleryItem[] = [
      ...SEQUENCE_SHOWCASES.map((seq) => ({
        id: `seq-${seq.id}`,
        title: seq.productTitle,
        subtitle: `${seq.brandName} · Featured Brand Visual`,
        category: 'Brand Showcases' as const,
        image: seq.keyframeSrc,
        aspect: 'landscape' as const,
        surface: 'dark' as const,
        linkPath: `/our-products/${seq.brandSlug}/${seq.productSlug}/`,
        linkLabel: 'Explore Product',
      })),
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

    const operationsItems: GalleryItem[] = [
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
        linkPath: '/contact/',
        linkLabel: 'Trade Enquiries',
      },
    ];

    return [...campaignItems, ...packagingItems, ...operationsItems];
  }, []);

  const visibleItems =
    selectedCategory === 'All'
      ? items
      : items.filter((item) => item.category === selectedCategory);

  useEffect(() => {
    if (!activeItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeItem]);

  return (
    <div className="ri-page">
      {/* Architectural Deep Burgundy Header */}
      <section
        data-morph-id="gallery-header-bg"
        className="ri-page-header-dark -mt-16 sm:-mt-[74px] lg:-mt-[82px] pt-24 sm:pt-30 lg:pt-32 pb-14 sm:pb-18"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#F6EFE4]/84"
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
            <span className="text-[#DFC28D] font-medium">Gallery</span>
          </nav>

          <p data-morph-id="gallery-eyebrow" className="type-kicker text-[#DFC28D]">
            Visual Archive · Packaging, Brands &amp; Operations
          </p>
          <h1 data-morph-id="gallery-title" className="type-hero-page-title text-[#FFF9F0] max-w-3xl">
            Ratan Impex Portfolio Gallery.
          </h1>
          <p className="type-lead text-[#F6EFE4]/82 max-w-2xl">
            Inspect authentic packaging photography, brand visuals, and distribution scenes
            connecting international food houses with businesses across India.
          </p>
        </div>
      </section>

      {/* Filter Toolbar & Editorial Gallery Grid */}
      <section className="py-14 sm:py-22 bg-[#F6EFE4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#C49A52]/34">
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
                    className={`min-h-[40px] px-4 py-2 rounded-[4px] type-btn-sm whitespace-nowrap border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#5A1522] border-[#5A1522] text-[#FFF9F0]'
                        : 'bg-[#FFFDF9] border-[#C49A52]/40 text-[#231510] hover:border-[#5A1522]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <p className="type-meta text-[#5F5047] tabular-nums">
              Showing {visibleItems.length} {visibleItems.length === 1 ? 'visual' : 'visuals'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {visibleItems.map((item, idx) => (
              <article
                key={item.id}
                data-morph-id={idx < 6 ? `gallery-card-${idx}` : undefined}
                className="group bg-[#FFFDF9] border border-[#C49A52]/32 hover:border-[#C49A52]/80 rounded-[6px] overflow-hidden flex flex-col transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-24px_rgba(35,21,16,0.24)]"
              >
                <button
                  type="button"
                  onClick={() => setActiveItem(item)}
                  aria-label={`Inspect ${item.title}`}
                  className={`relative w-full aspect-[4/3] overflow-hidden cursor-pointer ${
                    item.surface === 'light'
                      ? 'bg-[#FFFFFF]'
                      : item.surface === 'cream'
                        ? 'bg-[#F6EFE4]'
                        : 'bg-[#231510]'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    width={400}
                    height={300}
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 390px"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`w-full h-full transition-transform duration-400 ease-out group-hover:scale-[1.03] ${
                      item.surface === 'light'
                        ? 'object-contain p-5'
                        : item.surface === 'cream'
                          ? 'object-contain p-3'
                          : 'object-cover'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-3 right-3 w-9 h-9 rounded-[4px] bg-[#FFFDF9]/94 border border-[#C49A52]/50 text-[#231510] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  >
                    <Expand className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </span>
                </button>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4 border-t border-[#C49A52]/24">
                  <div className="space-y-1.5">
                    <p className="type-kicker-sm text-[#7B1E2E]">{item.category}</p>
                    <h2 className="type-card-title text-[#231510]">{item.title}</h2>
                    <p className="type-meta text-[#5F5047]">{item.subtitle}</p>
                  </div>

                  {item.linkPath && (
                    <button
                      type="button"
                      onClick={() => onNavigate(item.linkPath!)}
                      className="inline-flex items-center gap-1.5 type-btn-sm whitespace-nowrap text-[#5A1522] hover:text-[#231510] transition-colors cursor-pointer self-start"
                    >
                      <span>{item.linkLabel || 'Explore'}</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveItem(null)}
          className="fixed inset-0 z-50 bg-[#1B090D]/80 backdrop-blur-sm p-4 sm:p-8 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-[#FFFDF9] rounded-[6px] overflow-hidden border border-[#C49A52]/65 shadow-[0_30px_70px_-20px_rgba(28,7,13,0.56)]"
          >
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label="Close image preview"
              className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-[4px] bg-[#5A1522] hover:bg-[#3D0D16] text-[#FFF9F0] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.7} />
            </button>

            <div
              className={`w-full max-h-[68vh] aspect-[16/10] flex items-center justify-center ${
                activeItem.surface === 'light'
                  ? 'bg-[#FFFFFF] p-6 sm:p-10'
                  : activeItem.surface === 'cream'
                    ? 'bg-[#F6EFE4] p-4 sm:p-6'
                    : 'bg-[#1D080D]'
              }`}
            >
              <img
                src={activeItem.image}
                alt={activeItem.title}
                width={800}
                height={600}
                decoding="async"
                referrerPolicy="no-referrer"
                className="max-h-full max-w-full w-auto h-auto object-contain"
              />
            </div>

            <div className="p-5 sm:p-6 bg-[#F6EFE4] border-t border-[#C49A52]/36 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="type-kicker-sm text-[#7B1E2E]">{activeItem.category}</p>
                <h3 className="type-subsection-title text-[#231510]">{activeItem.title}</h3>
                <p className="type-meta text-[#5F5047]">{activeItem.subtitle}</p>
              </div>

              {activeItem.linkPath && (
                <button
                  type="button"
                  onClick={() => {
                    const target = activeItem.linkPath!;
                    setActiveItem(null);
                    onNavigate(target);
                  }}
                  className="ri-btn-primary self-start sm:self-auto"
                >
                  <span>{activeItem.linkLabel || 'View Details'}</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
