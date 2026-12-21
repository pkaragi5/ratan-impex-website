import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { DistributionGlobe } from '../components/DistributionGlobe';
import {
  BRAND_ORIGIN_GROUPS,
  HYDERABAD_DESTINATION,
  type BrandOriginGroup,
} from '../data/distributionOrigins';
import { CountryFlag } from '../components/network/CountryFlag';
import { BrandLogoImage } from '../components/BrandLogoImage';
import { IndiaDistributionMap } from '../components/IndiaDistributionMap';
import { getCleanProductCutout } from '../utils/transparentCutout';

interface DistributionPageProps {
  onNavigate: (path: string) => void;
}

interface NetworkShowcaseItem {
  id: string;
  brand: string;
  name: string;
  originId: string;
  originLabel: string;
  src: string;
  productPath: string;
  enterSide: 'left' | 'right';
  revealDelay: number;
  packHeightClass: string;
}

const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const NETWORK_SHOWCASE_PRODUCTS: readonly NetworkShowcaseItem[] = [
  {
    id: 'chiko-fudge',
    brand: 'Chiko',
    name: 'Cream Fudge',
    originId: 'poland',
    originLabel: 'Poland',
    src: '/assets/hero/milami_cream_fudge.png',
    productPath: '/our-products/chiko/cream-fudge/',
    enterSide: 'left',
    revealDelay: 1.55,
    packHeightClass: 'h-[86px] sm:h-[98px] lg:h-[102px]',
  },
  {
    id: 'roshen-dark-56',
    brand: 'Roshen',
    name: 'Special Dark 56%',
    originId: 'ukraine',
    originLabel: 'Ukraine',
    src: '/products/roshen/special-dark-chocolate-brut-56.png',
    productPath: '/our-products/roshen/special-dark-chocolate-brut-56/',
    enterSide: 'left',
    revealDelay: 1.66,
    packHeightClass: 'h-[94px] sm:h-[106px] lg:h-[112px]',
  },
  {
    id: 'koko-kraft-dunes',
    brand: 'Koko Kraft',
    name: 'Choco Dunes Kunafa',
    originId: 'uae-dubai',
    originLabel: 'Dubai, UAE',
    src: '/products/koko-kraft/choco-dunes-pistachio-kunafa-milk-chocolate.png',
    productPath: '/our-products/koko-kraft/choco-dunes-pistachio-kunafa-milk-chocolate/',
    enterSide: 'left',
    revealDelay: 1.77,
    packHeightClass: 'h-[82px] sm:h-[92px] lg:h-[96px]',
  },
  {
    id: 'nabil-digestive',
    brand: 'Nabil',
    name: 'Digestive Original',
    originId: 'oman',
    originLabel: 'Oman',
    src: '/products/nahil/digestive-original-biscuits.png',
    productPath: '/our-products/nabil/digestive-original-biscuits/',
    enterSide: 'right',
    revealDelay: 1.58,
    packHeightClass: 'h-[84px] sm:h-[94px] lg:h-[98px]',
  },
  {
    id: 'julies-cheddar',
    brand: "Julie's",
    name: 'Le-Mond Cheddar',
    originId: 'malaysia',
    originLabel: 'Malaysia',
    src: '/assets/hero/julies_lemond_cheddar.png',
    productPath: '/our-products/julies/le-mond-cheddar-cheese-puff-sandwich/',
    enterSide: 'right',
    revealDelay: 1.69,
    packHeightClass: 'h-[90px] sm:h-[102px] lg:h-[106px]',
  },
  {
    id: 'captain-dolphin-pudding',
    brand: 'Captain Dolphin',
    name: 'Fruit Shape Pudding',
    originId: 'malaysia',
    originLabel: 'Malaysia',
    src: '/assets/hero/captain_dolphin_pudding.png',
    productPath: '/our-products/captain-dolphin/assorted-fruit-shape-pudding-nata-de-coco/',
    enterSide: 'right',
    revealDelay: 1.8,
    packHeightClass: 'h-[90px] sm:h-[102px] lg:h-[106px]',
  },
  {
    id: 'coco-royal-grape',
    brand: 'Coco Royal',
    name: 'Red Grape Basil Seed',
    originId: 'thailand',
    originLabel: 'Thailand',
    src: '/assets/hero/coco_royal_red_grape.png',
    productPath: '/our-products/coco-royal/red-grape-basil-seed-drink/',
    enterSide: 'right',
    revealDelay: 1.9,
    packHeightClass: 'h-[96px] sm:h-[110px] lg:h-[116px]',
  },
];

function OriginGlassPanel({
  origin,
  isSelected,
  isHovered,
  onSelect,
  onHover,
}: {
  origin: BrandOriginGroup;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const active = isSelected || isHovered;
  const brandCount = origin.brands.length;

  return (
    <button
      type="button"
      onClick={() => onSelect(origin.id)}
      onMouseEnter={() => onHover(origin.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(origin.id)}
      onBlur={() => onHover(null)}
      aria-pressed={isSelected}
      className={`group w-full min-h-[58px] text-left rounded-[8px] px-3.5 py-2.5 transition-all duration-200 cursor-pointer border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52] ${
        active
          ? 'border-[#E2BA70]/80 shadow-[0_12px_26px_-12px_rgba(12,2,4,0.85)]'
          : 'border-[#C49A52]/28 hover:border-[#C49A52]/60'
      }`}
      style={{
        background: active
          ? 'linear-gradient(155deg, rgba(96, 26, 40, 0.92) 0%, rgba(44, 10, 17, 0.96) 100%)'
          : 'linear-gradient(155deg, rgba(68, 17, 27, 0.78) 0%, rgba(36, 7, 13, 0.88) 100%)',
        boxShadow: active
          ? 'inset 0 1px 0 rgba(255, 240, 206, 0.24), 0 12px 26px -12px rgba(10, 2, 4, 0.82)'
          : 'inset 0 1px 0 rgba(255, 236, 198, 0.1)',
      }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2.5">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
          <CountryFlag countryId={origin.id} label={origin.shortLabel} className="w-5 h-3.5 sm:w-6 sm:h-4 shrink-0" />
          <div className="min-w-0">
            <p className="font-display text-[1rem] sm:text-[1.0625rem] leading-tight font-medium text-[#FFF8ED] group-hover:text-[#F6DDB0] transition-colors truncate">
              {origin.shortLabel}
            </p>
            <p className="hidden sm:block mt-0.5 font-sans text-[10.5px] tracking-[0.04em] text-[#EAD6C2]/74 truncate">
              {origin.regionLabel}
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 font-mono text-[10px] sm:text-[10.5px] font-medium tracking-[0.05em] tabular-nums ${
            active ? 'text-[#F4D189]' : 'text-[#C49A52]/90'
          }`}
        >
          <span className="sm:hidden font-sans text-[#EAD6C2]/72 mr-1.5">
            {origin.regionLabel} ·
          </span>
          {brandCount} {brandCount === 1 ? 'Brand' : 'Brands'}
        </span>
      </div>
    </button>
  );
}

function NetworkShowcaseProductCard({
  item,
  activeOriginId,
  prefersReducedMotion,
  onHoverOrigin,
  onNavigate,
}: {
  item: NetworkShowcaseItem;
  activeOriginId: string | null;
  prefersReducedMotion: boolean;
  onHoverOrigin: (id: string | null) => void;
  onNavigate: (path: string) => void;
}) {
  const [cleanSrc, setCleanSrc] = useState<string>(item.src);

  useEffect(() => {
    let cancelled = false;
    setCleanSrc(item.src);
    getCleanProductCutout(item.src).then((url) => {
      if (!cancelled) setCleanSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [item.src]);

  const isMatched = activeOriginId === item.originId;
  const isSubdued = activeOriginId !== null && !isMatched;
  const enterX = item.enterSide === 'left' ? -96 : 96;

  return (
    <motion.div
      initial={
        prefersReducedMotion
          ? { opacity: 1, x: 0, scale: 1 }
          : { opacity: 0, x: enterX, scale: 0.94 }
      }
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.85,
        delay: prefersReducedMotion ? 0 : item.revealDelay,
        ease: EDITORIAL_EASE,
      }}
      className="flex flex-col items-center min-w-0"
    >
      <a
        href={item.productPath}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(item.productPath);
        }}
        onMouseEnter={() => onHoverOrigin(item.originId)}
        onMouseLeave={() => onHoverOrigin(null)}
        onFocus={() => onHoverOrigin(item.originId)}
        onBlur={() => onHoverOrigin(null)}
        className={`group relative w-full flex flex-col items-center text-center pt-1 pb-2 px-1.5 rounded-[6px] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52] ${
          isSubdued ? 'opacity-45' : 'opacity-100'
        }`}
      >
        <div className={`relative w-full ${item.packHeightClass} flex items-end justify-center`}>
          <img
            src={cleanSrc}
            alt={`${item.brand} ${item.name} from ${item.originLabel}`}
            loading="eager"
            decoding="async"
            draggable={false}
            className={`max-h-full w-auto max-w-full object-contain object-bottom transition-transform duration-300 select-none ${
              isMatched ? '-translate-y-1.5 scale-[1.04]' : 'group-hover:-translate-y-1 group-hover:scale-[1.03]'
            }`}
            style={{
              filter:
                'drop-shadow(0 8px 14px rgba(12, 2, 4, 0.58)) drop-shadow(0 2px 4px rgba(12, 2, 4, 0.45))',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-0.5 inset-x-4 h-[6px] rounded-full blur-[3px]"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(10, 1, 3, 0.65) 0%, rgba(10, 1, 3, 0) 75%)',
            }}
          />
        </div>

        <div className="mt-2.5 w-full min-w-0 space-y-0.5">
          <p
            className={`font-sans text-[10px] font-medium uppercase tracking-[0.12em] truncate transition-colors ${
              isMatched ? 'text-[#F6D794]' : 'text-[#C49A52]/90 group-hover:text-[#E8C57B]'
            }`}
          >
            {item.originLabel}
          </p>
          <p className="font-display text-[14.5px] sm:text-[15px] font-medium leading-tight text-[#FFF8ED] group-hover:text-[#F6DDB0] truncate">
            {item.brand}
          </p>
          <p className="font-sans text-[11px] text-[#EAD6C2]/74 truncate">
            {item.name}
          </p>
        </div>
      </a>
    </motion.div>
  );
}

export function DistributionPage({ onNavigate }: DistributionPageProps) {
  const [selectedOriginId, setSelectedOriginId] = useState<string | null>(null);
  const [hoveredOriginId, setHoveredOriginId] = useState<string | null>(null);

  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  const activeOriginId = hoveredOriginId ?? selectedOriginId;

  const activeOrigin = useMemo(() => {
    if (!activeOriginId) return null;
    return BRAND_ORIGIN_GROUPS.find((o) => o.id === activeOriginId) ?? null;
  }, [activeOriginId]);

  const leftColumnOrigins = useMemo(() => BRAND_ORIGIN_GROUPS.slice(0, 3), []);
  const rightColumnOrigins = useMemo(() => BRAND_ORIGIN_GROUPS.slice(3, 6), []);

  const handleSelectOrigin = (originId: string | null) => {
    setSelectedOriginId((prev) => (originId && prev === originId ? null : originId));
  };

  return (
    <div className="ri-page">
      {/* SECTION 01 — INDIA-CENTRED GLOBAL PRODUCT SHOWCASE */}
      <section
        aria-label="India-Centred Global Sourcing Showcase"
        className="relative -mt-16 sm:-mt-[74px] lg:-mt-[82px] bg-[#3A1018] text-[#FFF8ED] border-b border-[#C49A52]/40 overflow-x-clip"
        style={{
          background:
            'radial-gradient(ellipse 76% 52% at 50% 44%, rgba(104, 24, 39, 0.56) 0%, rgba(58, 16, 24, 0.96) 56%, #23070D 100%)',
        }}
      >
        {/* Subtle Champagne Architectural Top Rim under Translucent Navbar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28"
          style={{
            background:
              'linear-gradient(180deg, rgba(246, 224, 186, 0.08) 0%, rgba(246, 224, 186, 0.02) 55%, transparent 100%)',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-22 sm:pt-24 lg:pt-[86px] pb-6 sm:pb-8 lg:pb-6 space-y-3 sm:space-y-3.5">
          {/* Editorial Top Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
            <div className="space-y-1.5 max-w-3xl">
              <p className="type-kicker text-[#E6C584]">Our Global Network</p>
              <h1 className="font-display font-medium text-[clamp(1.85rem,3.1vw,2.65rem)] leading-[1.08] tracking-[-0.015em] text-[#FFF9F0]">
                Global Brands. One Indian Destination.
              </h1>
              <p className="font-sans text-[13.5px] sm:text-[14.5px] leading-[1.55] text-[#F5EBDD]/84 max-w-2xl">
                Direct international sourcing across six nations converging at Ratan Impex&apos;s
                central distribution hub in {HYDERABAD_DESTINATION.fullLabel}.
              </p>
            </div>

            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 type-meta text-[#EAD6C2]/74 shrink-0"
            >
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="hover:text-[#F4D596] transition-colors"
              >
                Home
              </a>
              <span aria-hidden="true">/</span>
              <span className="text-[#E6C584] font-medium">Our Network</span>
            </nav>
          </div>

          {/* Balanced 3-Column Centre Composition: Subordinate Country Panels · Static India-Centred Globe · Subordinate Country Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-center">
            {/* Desktop Left Column */}
            <div className="hidden lg:flex lg:col-span-3 flex-col gap-2.5">
              {leftColumnOrigins.map((origin) => (
                <OriginGlassPanel
                  key={origin.id}
                  origin={origin}
                  isSelected={selectedOriginId === origin.id}
                  isHovered={hoveredOriginId === origin.id}
                  onSelect={handleSelectOrigin}
                  onHover={setHoveredOriginId}
                />
              ))}
            </div>

            {/* Static India-Centred Photorealistic 3D Globe */}
            <div className="lg:col-span-6">
              <DistributionGlobe
                selectedOriginId={selectedOriginId}
                hoveredOriginId={hoveredOriginId}
                onSelectOrigin={handleSelectOrigin}
                onHoverOrigin={setHoveredOriginId}
                onSelectBrand={(slug) => onNavigate(`/our-products/${slug}/`)}
              />
            </div>

            {/* Desktop Right Column */}
            <div className="hidden lg:flex lg:col-span-3 flex-col gap-2.5">
              {rightColumnOrigins.map((origin) => (
                <OriginGlassPanel
                  key={origin.id}
                  origin={origin}
                  isSelected={selectedOriginId === origin.id}
                  isHovered={hoveredOriginId === origin.id}
                  onSelect={handleSelectOrigin}
                  onHover={setHoveredOriginId}
                />
              ))}
            </div>

            {/* Mobile & Tablet Compact Country Grid (< lg) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 lg:hidden">
              {BRAND_ORIGIN_GROUPS.map((origin) => (
                <OriginGlassPanel
                  key={origin.id}
                  origin={origin}
                  isSelected={selectedOriginId === origin.id}
                  isHovered={hoveredOriginId === origin.id}
                  onSelect={handleSelectOrigin}
                  onHover={setHoveredOriginId}
                />
              ))}
            </div>
          </div>

          {/* Fixed-Min-Height Inline Brand Corridor Bar (Zero Layout Shift) */}
          <div
            aria-live="polite"
            className="min-h-[60px] rounded-[8px] border border-[#C49A52]/34 px-4 py-2.5 flex items-center justify-between gap-4 transition-colors duration-200"
            style={{
              background:
                'linear-gradient(160deg, rgba(72, 18, 29, 0.72) 0%, rgba(36, 7, 13, 0.86) 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255, 240, 206, 0.12)',
            }}
          >
            {activeOrigin ? (
              <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <CountryFlag
                    countryId={activeOrigin.id}
                    label={activeOrigin.countryLabel}
                    className="w-6 h-4 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-display text-[17px] font-medium text-[#FFF8ED] leading-tight truncate">
                      {activeOrigin.countryLabel}{' '}
                      <span className="font-sans text-[11px] font-normal tracking-[0.06em] text-[#E6C584] ml-1">
                        &rarr; Hyderabad, India
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeOrigin.brands.map(({ brand, productCount }) => (
                    <a
                      key={brand.slug}
                      href={`/our-products/${brand.slug}/`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/our-products/${brand.slug}/`);
                      }}
                      className="group inline-flex items-center gap-2.5 px-3 py-1.5 rounded-[6px] border border-[#C49A52]/40 hover:border-[#F0CC82]/80 bg-[#FFF9F0]/[0.07] hover:bg-[#FFF9F0]/[0.14] transition-all cursor-pointer"
                    >
                      {brand.logo ? (
                        <span className="w-9 h-6 rounded-[3px] bg-[#FFFFFF] px-1 py-0.5 flex items-center justify-center shrink-0">
                          <BrandLogoImage
                            src={brand.logo}
                            alt={`${brand.name} logo`}
                            framedSizeClass="h-5"
                            imgClassName="max-h-5 w-auto object-contain"
                          />
                        </span>
                      ) : null}
                      <span className="font-display text-[15px] font-medium text-[#FFF8ED] group-hover:text-[#F6DDB0] whitespace-nowrap">
                        {brand.name}
                      </span>
                      <span className="font-mono text-[10.5px] text-[#EAD6C2]/76 tabular-nums whitespace-nowrap">
                        {productCount} {productCount === 1 ? 'SKU' : 'SKUs'}
                      </span>
                      <ArrowRight
                        className="w-3.5 h-3.5 text-[#E6C584] transition-transform duration-200 group-hover:translate-x-0.5"
                        strokeWidth={1.6}
                      />
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <p className="font-sans text-[12.5px] text-[#F5EBDD]/84">
                  Hover or select any country panel or product below to inspect its trade route to Hyderabad.
                </p>
                <span className="font-mono text-[11px] tracking-[0.06em] text-[#E6C584] tabular-nums shrink-0">
                  6 Origin Markets · 9 Global Brands · 1 Hub
                </span>
              </div>
            )}
          </div>

          {/* Lower Choreographed Product Showcase Strip (Horizontal Left & Right Entry after Routes Settle) */}
          <div className="pt-2 border-t border-[#C49A52]/25">
            <div className="flex items-center justify-between gap-3 mb-2.5">
              <p className="font-sans text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#E6C584]">
                Featured Portfolio
              </p>
              <a
                href="/our-products/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/our-products/');
                }}
                className="inline-flex items-center gap-1.5 font-sans text-[11.5px] font-medium tracking-[0.06em] text-[#F5EBDD]/86 hover:text-[#F4D596] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View Full Catalogue</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </a>
            </div>

            <div className="grid grid-cols-2 min-[460px]:grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4 items-end">
              {NETWORK_SHOWCASE_PRODUCTS.map((item) => (
                <NetworkShowcaseProductCard
                  key={item.id}
                  item={item}
                  activeOriginId={activeOriginId}
                  prefersReducedMotion={prefersReducedMotion}
                  onHoverOrigin={setHoveredOriginId}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 02 — NATIONWIDE INDIA DISTRIBUTION NETWORK (Preserved) */}
      <section
        id="nationwide-distribution"
        aria-label="Reaching Businesses Across India"
        className="py-20 sm:py-28 bg-[#F5EBDD] text-[#25201C]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-14">
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <p className="type-kicker text-[#8B4937]">
              Reaching Businesses Across India
            </p>
            <h2 className="type-section-title text-[#54251F]">
              One Origin. Nationwide Reach.
            </h2>
            <p className="type-lead text-[#25201C]/85">
              From our headquarters in Hyderabad, Ratan Impex connects international FMCG brands
              with businesses across India through its distribution network.
            </p>
          </div>

          <IndiaDistributionMap />
        </div>
      </section>

      {/* SECTION 03 — TRADE ENQUIRY & PORTFOLIO BRIDGE (Preserved) */}
      <section className="py-18 sm:py-24 bg-[#FFFFFF] border-t border-[#C5A36A]/45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2.5 max-w-2xl">
            <p className="type-kicker text-[#8B4937]">
              Hyderabad Headquarters · Established 2009
            </p>
            <h2 className="type-subsection-title text-[#54251F]">
              Partner With Ratan Impex Across India
            </h2>
            <p className="type-body-sm text-[#25201C]/85">
              Explore individual brand product lines or speak directly with our Goshamahal,
              Hyderabad trade desk regarding wholesale stock availability and pricing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <a
              href="/our-products/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/our-products/');
              }}
              className="ri-btn-secondary"
            >
              <span>Browse Our Products</span>
            </a>
            <a
              href="/contact/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact/');
              }}
              className="ri-btn-primary"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
