import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, MessageCircle } from 'lucide-react';
import {
  ATMOSPHERIC_IMAGES,
  COMPANY_INFO,
  getProductBySlugs,
} from '../data/brands';
import {
  trackQuoteRequestClick,
  trackWhatsAppClick,
} from '../utils/analytics';

export type DiscoveryCategoryId =
  | 'biscuits'
  | 'chocolates-sweets'
  | 'beverages'
  | 'jellies';

interface DiscoveryProductRef {
  brandSlug: string;
  productSlug: string;
  imageSrc: string;
  isCutout?: boolean;
  packPending?: boolean;
  badgeText?: string;
}

interface DiscoveryCategory {
  id: DiscoveryCategoryId;
  label: string;
  headline: string;
  summary: string;
  items: DiscoveryProductRef[];
}

const DISCOVERY_CATEGORIES: DiscoveryCategory[] = [
  {
    id: 'biscuits',
    label: 'Biscuits',
    headline: 'Crisp Tea-Time Biscuits & Flaky Sandwiches',
    summary:
      "Golden puff sandwiches and butter crackers from Julie's — suited for supermarket biscuit aisles, tea counters and gifting hampers.",
    items: [
      {
        brandSlug: 'julies',
        productSlug: 'le-mond-cheddar-cheese-puff-sandwich',
        imageSrc: '/assets/hero/julies_lemond_cheddar.png',
        isCutout: true,
        badgeText: '180g · 10 Convenience Packs',
      },
      {
        brandSlug: 'julies',
        productSlug: 'le-mond-lemon-puff-sandwich',
        imageSrc: ATMOSPHERIC_IMAGES.juliesWorld,
        packPending: true,
      },
      {
        brandSlug: 'julies',
        productSlug: 'butter-crackers',
        imageSrc: ATMOSPHERIC_IMAGES.juliesWorld,
        packPending: true,
      },
    ],
  },
  {
    id: 'chocolates-sweets',
    label: 'Chocolates & Sweets',
    headline: 'Cream Fudge, Toffees & Filled Wafer Sticks',
    summary:
      'Polish dairy cream fudge alongside Roshen caramel toffees, fruit-filled chews, rolled wafers and chocolate bars.',
    items: [
      {
        brandSlug: 'chiko',
        productSlug: 'cream-fudge',
        imageSrc: '/assets/hero/milami_cream_fudge.png',
        isCutout: true,
        badgeText: 'Made in Poland · Window Pouch',
      },
      {
        brandSlug: 'roshen',
        productSlug: 'milky-splash',
        imageSrc: '/assets/hero/roshen_confectionery.png',
        isCutout: true,
        packPending: true,
        badgeText: 'Roshen Range Visual',
      },
      {
        brandSlug: 'roshen',
        productSlug: 'minky-binky',
        imageSrc: ATMOSPHERIC_IMAGES.roshenWorld,
        packPending: true,
      },
      {
        brandSlug: 'roshen',
        productSlug: 'candy-nut',
        imageSrc: ATMOSPHERIC_IMAGES.roshenWorld,
        packPending: true,
      },
      {
        brandSlug: 'roshen',
        productSlug: 'konafetto-wafers',
        imageSrc: ATMOSPHERIC_IMAGES.roshenWorld,
        packPending: true,
      },
      {
        brandSlug: 'roshen',
        productSlug: 'chopped-almonds',
        imageSrc: ATMOSPHERIC_IMAGES.roshenWorld,
        packPending: true,
      },
    ],
  },
  {
    id: 'beverages',
    label: 'Beverages',
    headline: 'Chilled Basil Seed Drinks & Tropical Juices',
    summary:
      'Coco Royal bottled basil seed drinks and coconut milk with nata de coco, paired with Milami Juicy Crush fruit flavours.',
    items: [
      {
        brandSlug: 'coco-royal',
        productSlug: 'red-grape-basil-seed-drink',
        imageSrc: '/assets/hero/coco_royal_red_grape.png',
        isCutout: true,
        badgeText: 'Clear Glass Bottle · Basil Seeds',
      },
      {
        brandSlug: 'coco-royal',
        productSlug: 'lychee-basil-seed-drink',
        imageSrc: ATMOSPHERIC_IMAGES.milamiWorld,
        packPending: true,
      },
      {
        brandSlug: 'coco-royal',
        productSlug: 'pineapple-basil-seed-drink',
        imageSrc: ATMOSPHERIC_IMAGES.milamiWorld,
        packPending: true,
      },
      {
        brandSlug: 'coco-royal',
        productSlug: 'coconut-milk-drink-nata-de-coco',
        imageSrc: ATMOSPHERIC_IMAGES.milamiWorld,
        packPending: true,
      },
      {
        brandSlug: 'milami',
        productSlug: 'juicy-crush-grape',
        imageSrc: '/assets/hero/milami_juicy_crush.png',
        isCutout: true,
        packPending: true,
        badgeText: 'Milami Range Visual',
      },
      {
        brandSlug: 'milami',
        productSlug: 'juicy-crush-lychee',
        imageSrc: ATMOSPHERIC_IMAGES.milamiWorld,
        packPending: true,
      },
      {
        brandSlug: 'milami',
        productSlug: 'juicy-crush-mango',
        imageSrc: ATMOSPHERIC_IMAGES.milamiWorld,
        packPending: true,
      },
    ],
  },
  {
    id: 'jellies',
    label: 'Jellies',
    headline: 'Fruit Pudding Cups, Nata de Coco & Konjac Jelly',
    summary:
      'Captain Dolphin display-ready assorted fruit jelly trays, fruit-shaped puddings and grape konjac pouches built for snack aisles.',
    items: [
      {
        brandSlug: 'captain-dolphin',
        productSlug: 'assorted-fruit-shape-pudding-nata-de-coco',
        imageSrc: '/assets/hero/captain_dolphin_pudding.png',
        isCutout: true,
        badgeText: 'Assorted Fruit Pudding Cups',
      },
      {
        brandSlug: 'captain-dolphin',
        productSlug: 'assorted-jelly-with-nata-de-coco',
        imageSrc: '/assets/aistudio/ezgif-frame-149_7bdaa5b1.jpg',
        badgeText: 'Supplied Display Tray',
      },
      {
        brandSlug: 'captain-dolphin',
        productSlug: 'konjac-jelly-grape',
        imageSrc: ATMOSPHERIC_IMAGES.captainDolphinWorld,
        packPending: true,
      },
    ],
  },
];

interface ExploreProductsSectionProps {
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
}

export function ExploreProductsSection({
  onNavigate,
  shortlistedBrands,
  onToggleShortlist,
}: ExploreProductsSectionProps) {
  const [activeCatId, setActiveCatId] = useState<DiscoveryCategoryId>('biscuits');
  const gridRef = useRef<HTMLDivElement | null>(null);

  const activeCategory =
    DISCOVERY_CATEGORIES.find((cat) => cat.id === activeCatId) ||
    DISCOVERY_CATEGORIES[0];

  const resolvedProducts = activeCategory.items
    .map((item) => {
      const match = getProductBySlugs(item.brandSlug, item.productSlug);
      if (!match) return null;
      return {
        ...item,
        brand: match.brand,
        variant: match.variant,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  useEffect(() => {
    const container = gridRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const cards = container.querySelectorAll('[data-discovery-card]');
      gsap.fromTo(
        cards,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.045,
          ease: 'power2.out',
        },
      );
    }, gridRef);

    return () => ctx.revert();
  }, [activeCatId]);

  const handleRequestInformation = (brandName: string, productName: string) => {
    trackQuoteRequestClick('explore_products_section', [brandName]);
    if (!shortlistedBrands.includes(brandName)) {
      onToggleShortlist(brandName);
    }
    onNavigate(
      `/enquire?brand=${encodeURIComponent(brandName)}&product=${encodeURIComponent(productName)}`,
    );
  };

  return (
    <section
      id="explore-products"
      aria-label="Explore Our Products by Category"
      className="py-20 sm:py-28 bg-[#FAF7F2] border-t border-[#E7DDD1]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header + Category Navigation */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 border-b border-[#E7DDD1]">
          <div className="space-y-3 max-w-2xl">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
              Category Discovery
            </p>
            <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.015em] text-[#260B13] leading-[1.08]">
              Explore Our Products
            </h2>
            <p className="font-sans text-base text-[#260B13]/75 leading-[1.72]">
              Browse our confirmed international range by category — inspect packaging details, view
              product pages or request trade information directly.
            </p>
          </div>

          {/* Interactive Category Selector */}
          <div
            role="tablist"
            aria-label="Product categories"
            className="flex flex-wrap items-center gap-2"
          >
            {DISCOVERY_CATEGORIES.map((category) => {
              const isActive = category.id === activeCatId;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCatId(category.id)}
                  className={`min-h-[42px] px-4 sm:px-5 py-2.5 rounded-sm font-sans text-xs sm:text-[13px] font-medium tracking-[0.03em] transition-all duration-200 cursor-pointer whitespace-nowrap border ${
                    isActive
                      ? 'bg-[#42121F] text-[#F5EBDD] border-[#42121F] shadow-sm'
                      : 'bg-white text-[#260B13]/80 border-[#E2D6C8] hover:border-[#C6A46A] hover:text-[#260B13]'
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Intro Strip */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="font-display text-2xl sm:text-[30px] font-medium tracking-[-0.01em] text-[#260B13]">
              {activeCategory.headline}
            </h3>
            <p className="font-sans text-sm sm:text-[15px] text-[#260B13]/72 leading-[1.7]">
              {activeCategory.summary}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/our-products/')}
            className="inline-flex items-center gap-1.5 font-sans text-xs sm:text-sm font-medium text-[#42121F] hover:text-[#260B13] transition-colors cursor-pointer self-start md:self-auto whitespace-nowrap"
          >
            <span>Browse All Brand Collections</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.4} />
          </button>
        </div>

        {/* Category Product Showcase Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8"
        >
          {resolvedProducts.map((entry, idx) => {
            const { brand, variant, imageSrc, isCutout, packPending, badgeText } = entry;
            const detailUrl = `/our-products/${brand.slug}/${variant.slug}`;
            const whatsappUrl = `${COMPANY_INFO.whatsappHref}?text=${encodeURIComponent(
              `Hello Ratan Impex Pvt. Ltd., I would like product details and wholesale pricing for ${brand.name} — ${variant.name}.`,
            )}`;
            const isLeadItem = idx === 0;

            return (
              <article
                key={variant.id}
                data-discovery-card
                className={`group flex flex-col justify-between bg-white border border-[#E7DDD1] hover:border-[#C6A46A]/75 rounded-lg overflow-hidden transition-colors duration-300 ${
                  isLeadItem && resolvedProducts.length >= 2
                    ? 'md:col-span-2 lg:col-span-1'
                    : ''
                }`}
              >
                <div>
                  {/* Sharp, Aspect-Locked Visual Frame (Zero CLS) */}
                  <a
                    href={detailUrl}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(detailUrl);
                    }}
                    className={`relative block w-full aspect-[4/3] overflow-hidden ${
                      isCutout
                        ? 'bg-[#260B13]'
                        : 'bg-[#19060C]'
                    }`}
                  >
                    {isCutout ? (
                      <>
                        <div
                          aria-hidden="true"
                          className="absolute inset-0"
                          style={{
                            background:
                              'radial-gradient(circle at 50% 48%, rgba(66,18,31,0.85) 0%, rgba(25,6,12,0.98) 100%)',
                          }}
                        />
                        <img
                          src={imageSrc}
                          alt={`${brand.name} — ${variant.name}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="relative z-10 w-full h-full object-contain p-7 sm:p-8 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      </>
                    ) : (
                      <>
                        <img
                          src={imageSrc}
                          alt={`${brand.name} — ${variant.name}`}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
                            packPending ? 'opacity-80' : 'opacity-95'
                          }`}
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#19060C]/70 via-transparent to-transparent"
                        />
                      </>
                    )}

                    {/* Subtle Top-Left Brand Label */}
                    <span className="absolute top-3.5 left-3.5 z-20 px-2.5 py-1 rounded-sm bg-[#260B13]/85 backdrop-blur-sm border border-[#C6A46A]/35 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[#F5EBDD]">
                      {brand.name}
                    </span>

                    {/* Honest Caption Only When Confirmed or Pack Pending */}
                    {(badgeText || packPending) && (
                      <span className="absolute bottom-3 left-3.5 right-3.5 z-20 font-sans text-[11px] text-[#F5EBDD]/90 truncate">
                        {badgeText || 'Pack photo [ADD] · Atmospheric range visual'}
                      </span>
                    )}
                  </a>

                  {/* Product Editorial Body */}
                  <div className="p-6 space-y-2.5">
                    <p className="font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[#9C7B42]">
                      {activeCategory.label}
                    </p>
                    <h4 className="font-display text-2xl font-medium tracking-[-0.01em] text-[#260B13] leading-[1.2]">
                      <a
                        href={detailUrl}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(detailUrl);
                        }}
                        className="hover:text-[#42121F] transition-colors"
                      >
                        {variant.name}
                      </a>
                    </h4>
                    <p className="font-sans text-sm text-[#260B13]/72 leading-[1.68]">
                      {variant.description}
                    </p>
                  </div>
                </div>

                {/* Action Bar: View Details + Request Info + WhatsApp */}
                <div className="px-6 pb-6 pt-3 border-t border-[#F0E8DE] flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate(detailUrl)}
                    className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-[#42121F] hover:text-[#260B13] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>View Product Details</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleRequestInformation(brand.name, variant.name)}
                      className="px-3 py-1.5 rounded-sm bg-[#FAF7F2] hover:bg-[#EFE7DC] border border-[#E2D6C8] hover:border-[#C6A46A] font-sans text-xs font-medium text-[#260B13] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Request Information
                    </button>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Enquire on WhatsApp about ${variant.name}`}
                      onClick={() =>
                        trackWhatsAppClick('explore_products', `${brand.name} - ${variant.name}`)
                      }
                      className="inline-flex items-center justify-center w-8 h-8 rounded-sm border border-[#E2D6C8] hover:border-[#42121F] text-[#42121F] hover:bg-[#42121F] hover:text-[#F5EBDD] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
