import { useCallback, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  CinematicOpeningHero,
  type HeroExhibitionBridge,
} from '../components/CinematicOpeningHero';
import { CurvedSectionTransition } from '../components/CurvedSectionTransition';
import { HomepageIntroShowcase } from '../components/HomepageIntroShowcase';
import { RetailReachExhibition } from '../components/RetailReachExhibition';
import {
  VintageHangingGallery,
  type HangingGalleryHandoverBridge,
  type HangingSlotTarget,
} from '../components/VintageHangingGallery';
import {
  ScrollScrubItem,
  ScrollScrubMaskLine,
} from '../components/ScrollReveal';
import { trackQuoteRequestClick } from '../utils/analytics';
import {
  ALICAFE_LOGO_SRC,
  BIKA_LOGO_SRC,
  BrandLogoImage,
  KOKO_KRAFT_LOGO_SRC,
  MOMELTO_LOGO_SRC,
  NABIL_LOGO_SRC,
} from '../components/BrandLogoImage';
import {
  TOTAL_CATALOGUE_SKU_COUNT,
  getBrandSkuCount,
} from '../data/catalogueSummary';
import type { CatalogueProduct, EnquiryCartItem } from '../data/catalogue';
import editorialCacaoStillLifeImg from '../assets/images/editorial_cacao_stilllife_1798637625596.jpg';
import {
  gsap,
  useGsapReducedMotion,
  useGsapScrollScope,
} from '../utils/gsapMotion';

interface HomePageProps {
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
  onClearShortlist?: () => void;
  enquiryItems?: EnquiryCartItem[];
  onAddToEnquiry?: (product: CatalogueProduct, quantity?: number) => void;
  onUpdateEnquiryQty?: (productId: string, quantity: number) => void;
  onRemoveEnquiryItem?: (productId: string) => void;
  onOpenShortlist?: () => void;
}

const BRAND_PORTFOLIO = [
  {
    name: 'Chiko',
    slug: 'chiko',
    origin: 'Poland',
    logoSrc: '/assets/aistudio/image_eb966933.webp',
    sizeClass: 'max-h-[78px] sm:max-h-[92px] max-w-[82%]',
  },
  {
    name: 'Momelto',
    slug: 'momelto',
    origin: 'India',
    logoSrc: MOMELTO_LOGO_SRC,
    sizeClass: 'max-h-[76px] sm:max-h-[88px] max-w-[82%]',
  },
  {
    name: 'Roshen',
    slug: 'roshen',
    origin: 'Ukraine',
    logoSrc: '/assets/brands/roshen.webp',
    sizeClass: 'max-h-[42px] sm:max-h-[50px] max-w-[84%]',
  },
  {
    name: "Julie's",
    slug: 'julies',
    origin: 'Malaysia',
    logoSrc: '/assets/brands/julies.webp',
    sizeClass: 'max-h-[56px] sm:max-h-[66px] max-w-[84%]',
  },
  {
    name: 'Nabil',
    slug: 'nabil',
    origin: 'Oman',
    logoSrc: NABIL_LOGO_SRC,
    sizeClass: 'max-h-[68px] sm:max-h-[80px] max-w-[82%]',
  },
  {
    name: 'Koko Kraft',
    slug: 'koko-kraft',
    origin: 'Dubai (UAE)',
    logoSrc: KOKO_KRAFT_LOGO_SRC,
    sizeClass: 'max-h-[70px] sm:max-h-[82px] max-w-[82%]',
  },
  {
    name: 'Captain Dolphin',
    slug: 'captain-dolphin',
    origin: 'Malaysia',
    logoSrc: '/assets/brands/captain-dolphin.webp',
    sizeClass: 'max-h-[74px] sm:max-h-[86px] max-w-[82%]',
  },
  {
    name: 'Milami Fudge',
    slug: 'milami-fudge',
    origin: 'PRC',
    logoSrc: '/assets/brands/milami.webp',
    sizeClass: 'max-h-[70px] sm:max-h-[82px] max-w-[82%]',
  },
  {
    name: 'Bika',
    slug: 'bika',
    origin: 'Malaysia',
    logoSrc: BIKA_LOGO_SRC,
    sizeClass: 'max-h-[70px] sm:max-h-[82px] max-w-[84%]',
  },
  {
    name: 'Alicafé',
    slug: 'alicafe',
    origin: 'Malaysia',
    logoSrc: ALICAFE_LOGO_SRC,
    sizeClass: 'max-h-[64px] sm:max-h-[74px] max-w-[82%]',
  },
  {
    name: 'Coco Royal',
    slug: 'coco-royal',
    origin: 'Thailand',
    logoSrc: '/assets/brands/coco-royal.webp',
    sizeClass: 'max-h-[70px] sm:max-h-[82px] max-w-[82%]',
  },
  {
    name: 'Milami Jelly Drink',
    slug: 'milami-jelly-drink',
    origin: 'Thailand',
    logoSrc: '/assets/brands/milami.webp',
    sizeClass: 'max-h-[70px] sm:max-h-[82px] max-w-[82%]',
  },
] as const;

export function HomePage({
  onNavigate,
  shortlistedBrands,
}: HomePageProps) {
  const shortlistedBrandsRef = useRef(shortlistedBrands);
  shortlistedBrandsRef.current = shortlistedBrands;
  const reducedMotion = useGsapReducedMotion();

  const scrollTrackRef = useRef<HTMLDivElement | null>(null);
  const stickyStageRef = useRef<HTMLDivElement | null>(null);
  const galleryBackdropRef = useRef<HTMLDivElement | null>(null);
  const galleryCallbacksRef = useRef<{
    setHandoverProgress: (p: number) => void;
    measureTargets: (el: HTMLElement) => Map<string, HangingSlotTarget>;
  } | null>(null);
  const [galleryLayoutTick, setGalleryLayoutTick] = useState(0);

  const handoverBridge = useMemo<HangingGalleryHandoverBridge>(
    () => ({
      registerGalleryCallbacks: (callbacks) => {
        galleryCallbacksRef.current = callbacks;
        setGalleryLayoutTick((t) => t + 1);
        return () => {
          if (galleryCallbacksRef.current === callbacks) {
            galleryCallbacksRef.current = null;
          }
        };
      },
      onGalleryLayoutChange: () => {
        setGalleryLayoutTick((t) => t + 1);
      },
    }),
    [],
  );

  const exhibitionBridge = useMemo<HeroExhibitionBridge>(
    () => ({
      scrollTrackRef,
      stickyStageRef,
      galleryBackdropRef,
      setGalleryProgress: (p: number) => {
        galleryCallbacksRef.current?.setHandoverProgress(p);
      },
      measureGalleryTargets: (containerEl: HTMLElement) =>
        galleryCallbacksRef.current?.measureTargets(containerEl) ??
        new Map<string, HangingSlotTarget>(),
      galleryLayoutTick,
    }),
    [galleryLayoutTick],
  );

  const brandsSectionRef = useRef<HTMLElement | null>(null);
  const brandsExitWrapRef = useRef<HTMLDivElement | null>(null);
  const brandCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useGsapScrollScope(
    brandsSectionRef,
    () => {
      const sectionEl = brandsSectionRef.current;
      const exitWrapEl = brandsExitWrapRef.current;
      if (!sectionEl) return;

      if (exitWrapEl) {
        gsap.fromTo(
          exitWrapEl,
          { y: 0, scale: 1, opacity: 1 },
          {
            y: -28,
            scale: 0.972,
            opacity: 0.42,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionEl,
              start: 'bottom 90%',
              end: 'bottom 14%',
              scrub: 0.45,
            },
          },
        );
      }

      brandCardRefs.current.forEach((cardEl, index) => {
        if (!cardEl) return;
        const inner = cardEl.firstElementChild as HTMLElement | null;
        if (!inner) return;
        const colDelay = (index % 3) * 0.06;
        gsap.fromTo(
          inner,
          { y: 16, autoAlpha: 0.25 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.6,
            delay: colDelay,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: cardEl,
              start: 'top 92%',
              end: 'bottom 14%',
              toggleActions: 'play reverse play reverse',
            },
          },
        );
      });
    },
    [],
  );

  const brandSkuCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const brand of BRAND_PORTFOLIO) {
      map.set(brand.slug, getBrandSkuCount(brand.slug));
    }
    return map;
  }, []);

  const handleExplorePortfolio = useCallback(() => {
    onNavigate('/our-products/');
  }, [onNavigate]);

  const handleGetInTouch = useCallback(() => {
    trackQuoteRequestClick('hero_get_in_touch', shortlistedBrandsRef.current);
    onNavigate('/contact/');
  }, [onNavigate]);

  const handleSelectProduct = useCallback(
    (path: string) => {
      onNavigate(path);
    },
    [onNavigate],
  );

  return (
    <div className="relative bg-[#F4EFE5] text-[#28231F]">
      {/* SECTIONS 01 -> 02 — DIRECT SCROLL TRANSITION FROM HERO TO HANGING TASTING GALLERY */}
      {reducedMotion ? (
        <>
          <CinematicOpeningHero
            onExplorePortfolio={handleExplorePortfolio}
            onGetInTouch={handleGetInTouch}
            onSelectProduct={handleSelectProduct}
          />
          <CurvedSectionTransition variant="ivory-to-parchment" direction="left" fadeUpperEdge />
          <VintageHangingGallery onNavigate={onNavigate} />
        </>
      ) : (
        <div
          ref={scrollTrackRef}
          className="relative z-[6] h-[250svh] min-h-[1950px] sm:min-h-[2150px] lg:min-h-[2300px]"
        >
          <div
            ref={stickyStageRef}
            className="sticky top-0 w-full min-h-[100svh] overflow-x-clip bg-[linear-gradient(180deg,#F9F5EE_0%,#F6F1E8_74%,#F4EFE5_100%)]"
          >
            <div
              ref={galleryBackdropRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#EAE1D1_0%,#EAE0CF_48%,#E7DDCC_100%)] will-change-opacity"
            />
            <VintageHangingGallery
              onNavigate={onNavigate}
              handoverBridge={handoverBridge}
            />
            <CinematicOpeningHero
              onExplorePortfolio={handleExplorePortfolio}
              onGetInTouch={handleGetInTouch}
              onSelectProduct={handleSelectProduct}
              exhibitionBridge={exhibitionBridge}
            />
          </div>
        </div>
      )}

      {/* CURVED GRADIENT BLEND 02 — HANGING GALLERY (#E7DDCC) -> BRAND PORTFOLIO (#F4EFE5) */}
      <CurvedSectionTransition variant="sand-to-ivory" direction="right" />

      {/* SECTION 03 — MILANESE BRAND HOUSE DOSSIER & PORTFOLIO LEDGER */}
      <section
        ref={brandsSectionRef}
        id="our-brands"
        aria-label="Our Brand Portfolio"
        className="relative overflow-x-clip ri-section bg-[#F4EFE5]"
      >
        <div
          ref={brandsExitWrapRef}
          className="relative z-10 ri-container space-y-8 sm:space-y-12 will-change-transform"
        >
          {/* Broadsheet Asymmetric Header */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end pb-8 border-b border-[#28231F]/22">
            <div className="lg:col-span-8">
              <h2 className="type-section-title text-[#28231F]">
                <ScrollScrubMaskLine>
                  Curated Global Food &amp;
                </ScrollScrubMaskLine>{' '}
                <ScrollScrubMaskLine delay={0.12}>
                  Beverage Houses.
                </ScrollScrubMaskLine>
              </h2>
            </div>

            <ScrollScrubItem
              yFrom={18}
              className="lg:col-span-4 lg:flex lg:justify-end"
            >
              <div className="space-y-4 max-w-[38ch]">
                <p className="type-body-sm text-[#574C45]">
                  Select any international brand house to explore its full imported collection, or
                  browse all {TOTAL_CATALOGUE_SKU_COUNT} SKUs together.
                </p>
                <a
                  href="/our-products/?view=all"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/our-products/?view=all');
                  }}
                  className="ri-link-editorial"
                >
                  <span>Browse All {TOTAL_CATALOGUE_SKU_COUNT} Products</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                </a>
              </div>
            </ScrollScrubItem>
          </div>

          {/* Full-Width Architectural Brand House Logo Portfolio Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 border border-[#B49A70]/30 rounded-2xl overflow-hidden bg-[#FAF7F1] shadow-[0_24px_56px_-32px_rgba(40,35,31,0.22)]">
            {BRAND_PORTFOLIO.map((brand, index) => {
              const skuCount = brandSkuCounts.get(brand.slug) ?? 0;

              return (
                <div
                  key={brand.slug}
                  ref={(el) => {
                    brandCardRefs.current[index] = el;
                  }}
                  className="ri-card-cq flex flex-col border-r border-b border-[#28231F]/16 bg-[#FAF7F1]"
                >
                  <div className="flex-1 flex flex-col">
                    <a
                      data-morph-id={index < 8 ? `home-brand-card-${index}` : undefined}
                      href={`/our-products/${brand.slug}/`}
                      aria-label={`${brand.name} — Explore product collection`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/our-products/${brand.slug}/`);
                      }}
                      className="relative flex-1 group flex flex-col justify-between p-4 sm:p-6 lg:p-8 bg-[#FAF7F1] hover:bg-[#EFE8DB] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#651F2D]"
                    >
                      {/* Subtle Burgundy Editorial Edge Marker on Hover */}
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#651F2D] opacity-0 group-hover:opacity-100 transition-opacity duration-250"
                      />

                      {/* Prominent Centered Brand Logo Stage */}
                      <div className="h-28 sm:h-32 lg:h-36 w-full flex items-center justify-center my-4 sm:my-6">
                        <BrandLogoImage
                          src={brand.logoSrc}
                          alt={`${brand.name} logo`}
                          framedSizeClass={brand.sizeClass}
                          imgClassName={`w-auto h-auto ${brand.sizeClass} object-contain select-none`}
                          interactionClass="transition-transform duration-300 ease-out group-hover:scale-[1.05]"
                        />
                      </div>

                      {/* Editorial Brand Signature Footer */}
                      <div className="pt-4 border-t border-[#28231F]/10 flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <p className="ri-card-cq-title text-[#28231F] group-hover:text-[#651F2D] transition-colors truncate">
                            {brand.name}
                          </p>
                          <p className="mt-1 type-meta text-[#574C45] truncate">
                            {brand.origin} ·{' '}
                            {skuCount > 0
                              ? skuCount === 1
                                ? '1 SKU'
                                : `${skuCount} SKUs`
                              : 'On Request'}
                          </p>
                        </div>
                        <ArrowRight
                          className="w-4 h-4 text-[#7A633E] group-hover:text-[#651F2D] group-hover:translate-x-1 transition-[color,transform] duration-250 shrink-0 mb-1"
                          strokeWidth={1.6}
                        />
                      </div>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CURVED GRADIENT BLEND 03 — BRAND PORTFOLIO (#F4EFE5) -> ABOUT RATAN IMPEX (#FAF7F1) */}
      <CurvedSectionTransition variant="ivory-to-white" direction="left" />

      {/* SECTION 04 — ASYMMETRIC EDITORIAL HERITAGE SPREAD */}
      <section
        aria-label="About Ratan Impex distribution"
        className="relative overflow-x-clip ri-section bg-[#FAF7F1]"
      >
        <div className="relative z-10 ri-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-7">
              <HomepageIntroShowcase onNavigate={onNavigate} />
            </div>

            <div className="lg:col-span-5">
              <div className="p-4 bg-[#F4EFE5] border border-[#B49A70]/34 rounded-2xl shadow-[0_26px_58px_-30px_rgba(40,35,31,0.26)]">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#1D1916]">
                  <img
                    src={editorialCacaoStillLifeImg}
                    alt="Artisanal dark chocolate, roasted cacao, and almonds styled on Italian travertine stone"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 04B — FROM OUR CARTONS TO INDIA'S CARTS */}
      <RetailReachExhibition />
    </div>
  );
}
