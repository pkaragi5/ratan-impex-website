import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import {
  BRAND_ORIGIN_GROUPS,
  HYDERABAD_DESTINATION,
  type BrandOriginGroup,
} from '../data/distributionOrigins';
import { CountryFlag } from '../components/network/CountryFlag';

const LazyDistributionGlobe = lazy(() =>
  import('../components/DistributionGlobe').then((m) => ({
    default: m.DistributionGlobe,
  })),
);

const LazyIndiaDistributionMap = lazy(() =>
  import('../components/IndiaDistributionMap').then((m) => ({
    default: m.IndiaDistributionMap,
  })),
);

function GlobeStageFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading interactive 3D global sourcing globe"
      className="relative w-full h-[345px] min-[390px]:h-[365px] sm:h-[520px] lg:h-[600px] xl:h-[620px] flex items-center justify-center overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="w-[248px] h-[248px] sm:w-[370px] sm:h-[370px] lg:w-[440px] lg:h-[440px] rounded-full border border-[#C49A52]/35"
        style={{
          background:
            'radial-gradient(circle at 36% 34%, rgba(72, 118, 174, 0.34) 0%, rgba(36, 56, 86, 0.32) 48%, rgba(26, 8, 14, 0.56) 100%)',
          boxShadow:
            '0 0 64px -18px rgba(126, 184, 246, 0.22), inset 0 0 36px rgba(196, 154, 82, 0.14)',
        }}
      />
    </div>
  );
}

interface DistributionPageProps {
  onNavigate: (path: string) => void;
}

const PANEL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function FloatingCountryGlassPanel({
  origin,
  isPinned,
  anchorSide,
  prefersReducedMotion,
  onClose,
  onNavigate,
}: {
  origin: BrandOriginGroup;
  isPinned: boolean;
  anchorSide: 'left' | 'right';
  prefersReducedMotion: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
}) {
  const desktopSideClass =
    anchorSide === 'left'
      ? 'lg:left-2 xl:left-4 lg:right-auto'
      : 'lg:right-2 xl:right-4 lg:left-auto';

  return (
    <motion.aside
      key={origin.id}
      data-country-glass-panel
      aria-label={`${origin.countryLabel} sourced brands`}
      initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: PANEL_EASE }}
      className={`z-30 mt-3 mx-auto w-full max-w-[336px] lg:mt-0 lg:mx-0 lg:w-[264px] xl:w-[280px] lg:absolute lg:top-1/2 lg:-translate-y-1/2 ${desktopSideClass} rounded-[10px] border border-[#C49A52]/55 px-4 py-3.5 text-left backdrop-blur-[6px] ${
        isPinned ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      style={{
        background:
          'linear-gradient(158deg, rgba(68, 18, 29, 0.88) 0%, rgba(33, 8, 14, 0.94) 100%)',
        boxShadow:
          'inset 0 1px 0 rgba(255, 240, 206, 0.18), 0 18px 38px -14px rgba(10, 2, 4, 0.82)',
      }}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <CountryFlag
            countryId={origin.id}
            label={origin.countryLabel}
            className="w-6 h-4 shrink-0"
          />
          <div className="min-w-0">
            <h2 className="font-display text-[1.1875rem] leading-[1.15] font-medium text-[#FFF9F0] truncate">
              {origin.countryLabel}
            </h2>
            <p className="mt-0.5 font-sans text-[10.5px] uppercase tracking-[0.14em] text-[#E6C584]/85 truncate">
              {origin.regionLabel}
            </p>
          </div>
        </div>

        {isPinned ? (
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${origin.countryLabel} details`}
            className="shrink-0 -mr-1 -mt-1 p-1.5 rounded-[6px] text-[#EAD6C2]/75 hover:text-[#FFF8ED] hover:bg-[#FFF9F0]/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52]"
          >
            <X className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        ) : null}
      </div>

      <div
        aria-hidden="true"
        className="my-3 h-px w-full"
        style={{
          background:
            'linear-gradient(90deg, rgba(196, 154, 82, 0.45) 0%, rgba(196, 154, 82, 0.12) 100%)',
        }}
      />

      <p className="font-sans text-[10px] font-medium uppercase tracking-[0.16em] text-[#EAD6C2]/68 mb-2">
        Brands Sourced
      </p>

      <ul className="space-y-1.5">
        {origin.brands.map(({ brand }) => (
          <li key={brand.slug}>
            {isPinned ? (
              <a
                href={`/our-products/${brand.slug}/`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/our-products/${brand.slug}/`);
                }}
                className="group flex items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 -mx-1 border border-transparent hover:border-[#C49A52]/40 hover:bg-[#FFF9F0]/[0.07] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52]"
              >
                <span className="font-display text-[1rem] font-medium text-[#FFF8ED] group-hover:text-[#F6DDB0] transition-colors truncate">
                  {brand.name}
                </span>
                <ArrowRight
                  className="w-3.5 h-3.5 shrink-0 text-[#C49A52] transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.6}
                />
              </a>
            ) : (
              <div className="flex items-center justify-between gap-2 px-1 py-1">
                <span className="font-display text-[1rem] font-medium text-[#FFF8ED] truncate">
                  {brand.name}
                </span>
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-[#C49A52]/80 shrink-0"
                />
              </div>
            )}
          </li>
        ))}
      </ul>
    </motion.aside>
  );
}

export function DistributionPage({ onNavigate }: DistributionPageProps) {
  const [selectedOriginId, setSelectedOriginId] = useState<string | null>(null);
  const [hoveredOriginId, setHoveredOriginId] = useState<string | null>(null);
  const [panelSide, setPanelSide] = useState<'left' | 'right'>('right');
  const [shouldLoadGlobe, setShouldLoadGlobe] = useState<boolean>(false);
  const [shouldLoadIndiaMap, setShouldLoadIndiaMap] = useState<boolean>(false);
  const globeStageRef = useRef<HTMLDivElement | null>(null);
  const indiaMapContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const globeEl = globeStageRef.current;
    if (!globeEl || typeof IntersectionObserver === 'undefined') {
      setShouldLoadGlobe(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadGlobe(true);
          io.disconnect();
        }
      },
      { rootMargin: '240px 0px' },
    );
    io.observe(globeEl);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const mapEl = indiaMapContainerRef.current;
    if (!mapEl || typeof IntersectionObserver === 'undefined') {
      setShouldLoadIndiaMap(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadIndiaMap(true);
          io.disconnect();
        }
      },
      { rootMargin: '320px 0px' },
    );
    io.observe(mapEl);
    return () => io.disconnect();
  }, []);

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

  const handleHoverOrigin = useCallback(
    (originId: string | null, anchorSide?: 'left' | 'right') => {
      setHoveredOriginId(originId);
      if (originId && anchorSide) {
        setPanelSide(anchorSide);
      }
    },
    [],
  );

  const handleSelectOrigin = useCallback(
    (originId: string | null, anchorSide?: 'left' | 'right') => {
      setSelectedOriginId((prev) => (originId && prev === originId ? null : originId));
      if (originId && anchorSide) {
        setPanelSide(anchorSide);
      }
    },
    [],
  );

  const handleSelectBrand = useCallback(
    (slug: string) => {
      onNavigate(`/our-products/${slug}/`);
    },
    [onNavigate],
  );

  const handleClosePanel = useCallback(() => {
    setSelectedOriginId(null);
    setHoveredOriginId(null);
  }, []);

  useEffect(() => {
    if (!selectedOriginId) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClosePanel();
      }
    };

    const onOutsidePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest('[data-network-globe-stage]') ||
        target.closest('[data-country-glass-panel]')
      ) {
        return;
      }
      handleClosePanel();
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onOutsidePointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onOutsidePointerDown);
    };
  }, [selectedOriginId, handleClosePanel]);

  return (
    <div className="ri-page">
      {/* SECTION 01 — INTERACTIVE ROTATING GLOBAL SOURCING SHOWCASE */}
      <section
        aria-label="Global Sourcing Network"
        className="relative -mt-16 sm:-mt-[74px] lg:-mt-[82px] bg-[#351017] text-[#FFF8ED] border-b border-[#C49A52]/38 overflow-x-clip"
        style={{
          background:
            'radial-gradient(ellipse 72% 56% at 50% 52%, rgba(108, 25, 41, 0.54) 0%, rgba(53, 16, 23, 0.96) 56%, #21070C 100%)',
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

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 lg:pt-[90px] pb-10 sm:pb-14 lg:pb-16">
          {/* Editorial Top Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-2.5 lg:gap-3">
            <div className="space-y-1.5 max-w-3xl">
              <p className="type-kicker text-[#E6C584]">Our Global Network</p>
              <h1 className="font-display font-medium text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1.08] tracking-[-0.015em] text-[#FFF9F0]">
                Global Brands. One Indian Destination.
              </h1>
              <p className="font-sans text-[13px] sm:text-[14.5px] leading-[1.5] sm:leading-[1.55] text-[#F5EBDD]/82 max-w-2xl">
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

          {/* Uncluttered Centered Rotating 3D Globe Stage + Dynamic Floating Country Glass Panel */}
          <div className="relative mt-3 sm:mt-6 lg:mt-8 flex flex-col items-center justify-center">
            <div
              ref={globeStageRef}
              data-network-globe-stage
              className="relative w-full max-w-[640px] mx-auto"
            >
              {shouldLoadGlobe ? (
                <Suspense fallback={<GlobeStageFallback />}>
                  <LazyDistributionGlobe
                    selectedOriginId={selectedOriginId}
                    hoveredOriginId={hoveredOriginId}
                    onSelectOrigin={handleSelectOrigin}
                    onHoverOrigin={handleHoverOrigin}
                    onSelectBrand={handleSelectBrand}
                  />
                </Suspense>
              ) : (
                <GlobeStageFallback />
              )}
            </div>

            <AnimatePresence mode="wait">
              {activeOrigin ? (
                <FloatingCountryGlassPanel
                  key={activeOrigin.id}
                  origin={activeOrigin}
                  isPinned={selectedOriginId === activeOrigin.id}
                  anchorSide={panelSide}
                  prefersReducedMotion={prefersReducedMotion}
                  onClose={handleClosePanel}
                  onNavigate={onNavigate}
                />
              ) : null}
            </AnimatePresence>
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

          <div ref={indiaMapContainerRef} className="min-h-[520px]">
            {shouldLoadIndiaMap ? (
              <Suspense
                fallback={
                  <div
                    aria-busy="true"
                    className="min-h-[520px] rounded-[12px] border border-[#C5A36A]/30 bg-[#EFE2CE]/60"
                  />
                }
              >
                <LazyIndiaDistributionMap />
              </Suspense>
            ) : (
              <div
                aria-hidden="true"
                className="min-h-[520px] rounded-[12px] border border-[#C5A36A]/30 bg-[#EFE2CE]/40"
              />
            )}
          </div>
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
