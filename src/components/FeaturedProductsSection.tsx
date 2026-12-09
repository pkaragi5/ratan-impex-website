import { useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  CATALOGUE_PRODUCTS,
  type CatalogueProduct,
} from '../data/catalogue';

interface FeaturedProductsSectionProps {
  onNavigate: (path: string) => void;
}

/**
 * Curated selection of iconic Ratan Impex SKUs with verified studio packshots.
 * Every ID maps directly to an entry in CATALOGUE_PRODUCTS and links to its real PDP.
 */
const FEATURED_PRODUCT_IDS: readonly string[] = [
  'koko-kraft__choco-dunes-arabian-kunafa-chocolate',
  'roshen__special-dark-chocolate-brut-80',
  'julies__le-mond-cheddar-cheese-puff-sandwich',
  'coco-royal__red-grape-basil-seed-drink',
  'chiko__cream-fudge',
  'roshen__konafetto-hazelnut',
  'nabil__relish-oat-cookies-chocolate-chips-and-oats',
  'captain-dolphin__konjac-jelly-cup-mango',
  'milami__juicy-crush-mango',
  'bika__mix-n-shake-cheesy-cheese-balls',
];

const FEATURED_PRODUCTS: CatalogueProduct[] = FEATURED_PRODUCT_IDS.map((id) =>
  CATALOGUE_PRODUCTS.find((p) => p.id === id),
).filter((p): p is CatalogueProduct => Boolean(p && p.image));

export function FeaturedProductsSection({
  onNavigate,
}: FeaturedProductsSectionProps) {
  const railRef = useRef<HTMLDivElement | null>(null);

  const scrollRail = (direction: 'prev' | 'next') => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="featured-products"
      aria-label="Featured Products"
      className="py-20 sm:py-28 bg-white text-[#260B13]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header & Carousel Controls */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div className="space-y-2.5 max-w-xl">
            <p className="type-kicker text-[#9C7B42]">Curated Selection</p>
            <h2 className="type-section-title text-[#260B13]">
              Featured Products
            </h2>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-5">
            <a
              href="/our-products/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/our-products/');
              }}
              className="inline-flex items-center gap-2 font-sans text-xs font-medium uppercase tracking-[0.16em] text-[#42121F] hover:text-[#260B13] border-b border-[#42121F]/35 hover:border-[#260B13] pb-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A46A]"
            >
              <span>View Full Catalogue</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
            </a>

            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                aria-label="Scroll featured products left"
                onClick={() => scrollRail('prev')}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#E7DDD1] text-[#260B13] hover:border-[#42121F] hover:text-[#42121F] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A46A]"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                aria-label="Scroll featured products right"
                onClick={() => scrollRail('next')}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#E7DDD1] text-[#260B13] hover:border-[#42121F] hover:text-[#42121F] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A46A]"
              >
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Clean Horizontal Product Showcase */}
        <div
          ref={railRef}
          className="no-scrollbar flex gap-6 sm:gap-8 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {FEATURED_PRODUCTS.map((product) => {
            const productUrl = `/our-products/${product.brandSlug}/${product.slug}/`;
            return (
              <a
                key={product.id}
                href={productUrl}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(productUrl);
                }}
                className="group snap-start shrink-0 w-[72vw] sm:w-[272px] lg:w-[292px] flex flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A46A] rounded-sm"
              >
                {/* Open Warm Ivory Packshot Stage — Zero Boxy Borders */}
                <div className="relative aspect-[4/5] w-full bg-[#FAF7F2] group-hover:bg-[#F5EFE6] transition-colors duration-300 flex items-center justify-center p-7 sm:p-9 overflow-hidden">
                  <img
                    src={product.image ?? undefined}
                    alt={`${product.brandName} ${product.name}`}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain select-none transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.03]"
                    style={{
                      filter:
                        'drop-shadow(0 14px 18px rgba(38, 11, 19, 0.12)) drop-shadow(0 3px 5px rgba(38, 11, 19, 0.08))',
                    }}
                  />
                </div>

                {/* Restrained Editorial Metadata: Brand + Exact Product Name */}
                <div className="pt-4 sm:pt-5 space-y-1">
                  <p className="font-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[#9C7B42]">
                    {product.brandName}
                  </p>
                  <h3 className="font-display text-[20px] sm:text-[21px] font-medium leading-[1.24] text-[#260B13] group-hover:text-[#42121F] transition-colors duration-200">
                    {product.name}
                  </h3>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
