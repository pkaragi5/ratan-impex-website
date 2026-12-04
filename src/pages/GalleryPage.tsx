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
  surface: 'light' | 'dark';
  linkPath?: string;
  linkLabel?: string;
}

const FEATURED_PRODUCT_GALLERY_IDS = [
  'chiko__cream-fudge',
  'roshen__milky-splash',
  'roshen__candy-nut',
  'roshen__aerated-bubble-milk-chocolate',
  'roshen__special-dark-chocolate-brut-80',
  'roshen__konafetto-hazelnut',
  'julies__le-mond-cheddar-cheese-puff-sandwich',
  'julies__peanut-butter-sandwich',
  'julies__oat-25-ten-grains',
  'nahil__digestive-original-biscuits',
  'nahil__nutgestive-almond-and-cashew-biscuits',
  'captain-dolphin__assorted-jelly-with-nata-de-coco',
  'captain-dolphin__assorted-fruit-shape-pudding-nata-de-coco',
  'captain-dolphin__konjac-jelly-cup-mango',
  'koko-kraft__choco-dunes-arabian-kunafa-chocolate',
  'koko-kraft__luxury-pistachio-royal-treat',
  'bika__mix-n-shake-cheesy-cheese-rings',
  'coco-royal__red-grape-basil-seed-drink',
  'coco-royal__coconut-milk-drink-with-nata-de-coco-original',
  'milami__juicy-crush-mango',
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

    const packagingItems: GalleryItem[] = FEATURED_PRODUCT_GALLERY_IDS.map((id) =>
      productById.get(id),
    )
      .filter((p): p is NonNullable<typeof p> => Boolean(p && p.image))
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
        subtitle: `${seq.brandName} · Featured Product Reveal`,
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
        image: '/assets/hero/roshen_confectionery.png',
        aspect: 'landscape',
        surface: 'dark',
        linkPath: '/our-products/roshen/',
        linkLabel: 'View Roshen Collection',
      },
      {
        id: 'cutout-milami',
        title: 'Milami Juicy Crush Range',
        subtitle: 'Milami · Thailand',
        category: 'Brand Showcases',
        image: '/assets/hero/milami_juicy_crush.png',
        aspect: 'landscape',
        surface: 'dark',
        linkPath: '/our-products/milami/',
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
        id: 'ops-fleet',
        title: 'Nationwide Logistics & Dispatch Fleet',
        subtitle: 'Supply Chain & Scheduled Replenishment',
        category: 'Operations & Trade',
        image: EDITORIAL_IMAGES.coldChainFleet,
        aspect: 'landscape',
        surface: 'dark',
        linkPath: '/contact/',
        linkLabel: 'Discuss Distribution',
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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeItem]);

  return (
    <div className="bg-white text-[#260B13]">
      {/* Header */}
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
            <span className="text-[#C6A46A]">Gallery</span>
          </nav>

          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
            Visual Portfolio · Brands &amp; Operations
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-[-0.015em] leading-[1.08] max-w-3xl text-balance">
            Ratan Impex Portfolio Gallery.
          </h1>
          <p className="font-sans text-base sm:text-lg text-[#D8CBC4] max-w-2xl leading-[1.7]">
            Explore packaging photography, featured brand campaigns, and distribution operations
            connecting international FMCG brands with businesses across India.
          </p>
        </div>
      </section>

      {/* Filter Bar & Visual Grid */}
      <section className="py-14 sm:py-20 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E7DDD1]">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter gallery by category">
              {CATEGORIES.map((category) => {
                const isSelected = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[40px] px-4 py-2 rounded-sm font-sans text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#42121F] text-[#F5EBDD]'
                        : 'bg-white text-[#260B13]/75 border border-[#E7DDD1] hover:border-[#C6A46A] hover:text-[#260B13]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <p className="font-sans text-xs text-[#260B13]/60 tabular-nums">
              Showing {visibleItems.length} visual{visibleItems.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {visibleItems.map((item) => (
              <article
                key={item.id}
                className="group bg-white border border-[#E7DDD1] hover:border-[#C6A46A]/80 rounded-lg overflow-hidden flex flex-col transition-colors duration-200"
              >
                <button
                  type="button"
                  onClick={() => setActiveItem(item)}
                  aria-label={`Inspect ${item.title}`}
                  className={`relative w-full aspect-[4/3] overflow-hidden cursor-pointer ${
                    item.surface === 'light' ? 'bg-white' : 'bg-[#19060C]'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                      item.surface === 'light' ? 'object-contain p-5' : 'object-cover'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-3 right-3 w-8 h-8 rounded-sm bg-[#260B13]/75 text-[#F5EBDD] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  >
                    <Expand className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </span>
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4 border-t border-[#EFE7DC]">
                  <div className="space-y-1">
                    <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#9C7B42]">
                      {item.category}
                    </p>
                    <h2 className="font-display text-xl font-medium tracking-[-0.01em] text-[#260B13] leading-[1.22]">
                      {item.title}
                    </h2>
                    <p className="font-sans text-xs text-[#260B13]/68">{item.subtitle}</p>
                  </div>

                  {item.linkPath && (
                    <button
                      type="button"
                      onClick={() => onNavigate(item.linkPath!)}
                      className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[#42121F] hover:text-[#260B13] transition-colors cursor-pointer self-start"
                    >
                      <span>{item.linkLabel || 'Explore'}</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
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
          className="fixed inset-0 z-50 bg-[#14040A]/85 backdrop-blur-sm p-4 sm:p-8 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-white rounded-lg overflow-hidden border border-[#C6A46A]/35 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label="Close image preview"
              className="absolute top-3 right-3 z-10 w-10 h-10 rounded-sm bg-[#260B13]/85 hover:bg-[#260B13] text-[#F5EBDD] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.6} />
            </button>

            <div
              className={`w-full max-h-[70vh] aspect-[16/10] flex items-center justify-center ${
                activeItem.surface === 'light' ? 'bg-white p-6 sm:p-10' : 'bg-[#19060C]'
              }`}
            >
              <img
                src={activeItem.image}
                alt={activeItem.title}
                referrerPolicy="no-referrer"
                className="max-h-full max-w-full w-auto h-auto object-contain"
              />
            </div>

            <div className="p-5 sm:p-6 bg-[#FAF7F2] border-t border-[#E7DDD1] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#9C7B42]">
                  {activeItem.category}
                </p>
                <h3 className="font-display text-2xl font-medium text-[#260B13]">
                  {activeItem.title}
                </h3>
                <p className="font-sans text-xs text-[#260B13]/70">{activeItem.subtitle}</p>
              </div>

              {activeItem.linkPath && (
                <button
                  type="button"
                  onClick={() => {
                    const target = activeItem.linkPath!;
                    setActiveItem(null);
                    onNavigate(target);
                  }}
                  className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#42121F] hover:bg-[#260B13] text-[#F5EBDD] font-sans text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
                >
                  <span>{activeItem.linkLabel || 'View Details'}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
