import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, X } from 'lucide-react';
import {
  CINEMATIC_HERO_PRODUCTS,
  type CinematicHeroProduct,
} from '../data/cinematicHeroProducts';
import {
  createFreightContainerScene,
  type FreightContainerController,
  type HeroViewportMode,
} from './hero3d/freightContainerScene';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export interface RatanImpexHeroProps {
  onExplorePortfolio?: () => void;
  onGetInTouch?: () => void;
  onSelectProduct?: (productPath: string) => void;
}

type CinematicStage = 'arrival' | 'opening' | 'reveal' | 'brand' | 'settled';

const MOBILE_CHAPTERS: readonly { id: CinematicStage; label: string; progress: number }[] = [
  { id: 'arrival', label: '01 Arrival', progress: 0.08 },
  { id: 'opening', label: '02 Opening', progress: 0.42 },
  { id: 'settled', label: '03 Exhibition', progress: 1.0 },
] as const;

function detectViewportMode(): HeroViewportMode {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth < 768) return 'mobile';
  if (window.innerWidth < 1100) return 'tablet';
  return 'desktop';
}

function getStageForProgress(p: number): CinematicStage {
  if (p < 0.22) return 'arrival';
  if (p < 0.48) return 'opening';
  if (p < 0.78) return 'reveal';
  if (p < 0.94) return 'brand';
  return 'settled';
}

export function RatanImpexHero({
  onExplorePortfolio,
  onGetInTouch,
  onSelectProduct,
}: RatanImpexHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stagePinRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<FreightContainerController | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const mobileTweenRef = useRef<gsap.core.Tween | null>(null);
  const mobileProgressProxyRef = useRef<{ value: number }>({ value: 0 });

  const [viewportMode, setViewportMode] = useState<HeroViewportMode>(() => detectViewportMode());
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const [sceneReady, setSceneReady] = useState<boolean>(false);
  const [stage, setStage] = useState<CinematicStage>(() =>
    prefersReducedMotion ? 'settled' : 'arrival',
  );
  const [inspectedProduct, setInspectedProduct] = useState<CinematicHeroProduct | null>(null);

  const stageRef = useRef<CinematicStage>(stage);
  stageRef.current = stage;

  const isMobile = viewportMode === 'mobile';
  const useFallbackView = webglFailed || prefersReducedMotion;

  const visibleFallbackProducts = useMemo(() => {
    if (isMobile) return CINEMATIC_HERO_PRODUCTS.filter((p) => p.showOnMobile);
    if (viewportMode === 'tablet') return CINEMATIC_HERO_PRODUCTS.filter((p) => p.showOnTablet);
    return CINEMATIC_HERO_PRODUCTS;
  }, [isMobile, viewportMode]);

  // Listen for viewport tier changes and reduced-motion updates
  useEffect(() => {
    const handleResize = () => {
      const next = detectViewportMode();
      setViewportMode((prev) => (prev === next ? prev : next));
    };
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    mq.addEventListener('change', handleMotionChange);
    return () => {
      window.removeEventListener('resize', handleResize);
      mq.removeEventListener('change', handleMotionChange);
    };
  }, []);

  const handleOpenProduct = useCallback(
    (product: CinematicHeroProduct) => {
      onSelectProduct?.(product.productPath);
    },
    [onSelectProduct],
  );

  // ============================================================================
  // 1. INITIALIZE THREE.JS FREIGHT CONTAINER SCENE
  // ============================================================================
  useEffect(() => {
    if (useFallbackView) return;
    const host = canvasHostRef.current;
    if (!host) return;

    setSceneReady(false);
    setInspectedProduct(null);

    const controller = createFreightContainerScene({
      container: host,
      products: CINEMATIC_HERO_PRODUCTS,
      viewportMode,
      reducedMotion: prefersReducedMotion,
      onInspectProduct: (product) => {
        setInspectedProduct(product);
      },
      onSelectProduct: (product) => {
        onSelectProduct?.(product.productPath);
      },
      onReady: () => {
        setSceneReady(true);
      },
      onWebGLFailed: () => {
        setWebglFailed(true);
      },
    });

    controllerRef.current = controller;

    return () => {
      controllerRef.current = null;
      controller?.dispose();
    };
  }, [useFallbackView, viewportMode, prefersReducedMotion, onSelectProduct]);

  // ============================================================================
  // 2. PAUSE WEBGL AUTOMATICALLY WHEN OFFSCREEN OR TAB HIDDEN
  // ============================================================================
  useEffect(() => {
    if (useFallbackView) return;
    const target = sectionRef.current;
    if (!target) return;

    let inView = true;
    const syncVisibility = () => {
      const tabVisible = document.visibilityState !== 'hidden';
      controllerRef.current?.setVisible(inView && tabVisible);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        syncVisibility();
      },
      { rootMargin: '120px 0px 120px 0px', threshold: 0.01 },
    );
    observer.observe(target);

    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, [useFallbackView, viewportMode]);

  // ============================================================================
  // 3. GSAP SCROLLTRIGGER TIMELINE (DESKTOP & TABLET)
  // ============================================================================
  useEffect(() => {
    if (useFallbackView || isMobile) return;
    const pinEl = stagePinRef.current;
    if (!pinEl) return;

    const scrollDistance = viewportMode === 'desktop' ? 2400 : 1650;

    const st = ScrollTrigger.create({
      trigger: pinEl,
      start: 'top top',
      end: `+=${scrollDistance}`,
      pin: true,
      scrub: 0.72,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        controllerRef.current?.setScrollProgress(p);

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${Math.max(0.02, p).toFixed(4)})`;
        }

        const nextStage = getStageForProgress(p);
        if (nextStage !== stageRef.current) {
          stageRef.current = nextStage;
          setStage(nextStage);
          if (p < 0.7) {
            setInspectedProduct(null);
          }
        }
      },
    });

    scrollTriggerRef.current = st;

    return () => {
      scrollTriggerRef.current = null;
      st.kill();
    };
  }, [useFallbackView, isMobile, viewportMode]);

  // Ensure ScrollTrigger layout metrics stay synced on initial mount and viewport changes
  useEffect(() => {
    if (useFallbackView || isMobile) return;
    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [useFallbackView, isMobile, viewportMode]);

  // ============================================================================
  // 4. MOBILE CINEMATIC AUTO-REVEAL (NON-TRAPPING, TAP-TO-SCRUB CHAPTERS)
  // ============================================================================
  const animateMobileToProgress = useCallback((target: number, duration = 1.6) => {
    mobileTweenRef.current?.kill();
    mobileTweenRef.current = gsap.to(mobileProgressProxyRef.current, {
      value: target,
      duration,
      ease: 'power2.inOut',
      onUpdate: () => {
        const p = mobileProgressProxyRef.current.value;
        controllerRef.current?.setScrollProgress(p);
        const nextStage = getStageForProgress(p);
        if (nextStage !== stageRef.current) {
          stageRef.current = nextStage;
          setStage(nextStage);
        }
      },
    });
  }, []);

  useEffect(() => {
    if (useFallbackView || !isMobile || !sceneReady) return;

    mobileProgressProxyRef.current.value = 0.04;
    controllerRef.current?.setScrollProgress(0.04);
    const timer = window.setTimeout(() => {
      animateMobileToProgress(1, 2.2);
    }, 180);

    return () => {
      window.clearTimeout(timer);
      mobileTweenRef.current?.kill();
    };
  }, [useFallbackView, isMobile, sceneReady, animateMobileToProgress]);

  const handleSkipSequence = useCallback(() => {
    const st = scrollTriggerRef.current;
    if (st) {
      window.scrollTo({ top: Math.max(0, st.end - 12), behavior: 'smooth' });
    }
  }, []);

  const handleDismissInspection = useCallback(() => {
    setInspectedProduct(null);
    controllerRef.current?.setSelectedProductId(null);
  }, []);

  const showBrandReveal = stage === 'brand' || stage === 'settled';
  const showInteractiveHint = showBrandReveal && !inspectedProduct;

  // ============================================================================
  // FALLBACK VIEW (Reduced Motion or Non-WebGL Environments)
  // ============================================================================
  if (useFallbackView) {
    return (
      <section
        ref={sectionRef}
        id="hero"
        aria-label="Ratan Impex International Import and Distribution Showcase"
        className="relative overflow-hidden bg-[#140709] text-[#F6EFE4] pt-[96px] sm:pt-[112px] pb-16 sm:pb-24 border-b border-[#C49A52]/25"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_65%,rgba(123,30,46,0.34),rgba(20,7,9,0.96)_76%)]"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <p className="font-sans text-[11px] sm:text-xs font-medium tracking-[0.28em] uppercase text-[#D8B472]">
              RATAN IMPEX PVT. LTD.
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-medium leading-[1.08] tracking-[-0.01em] text-[#FBF5EA]">
              A World of Brands. One Trusted Destination.
            </h1>
            <p className="font-sans text-sm sm:text-base text-[#E6D5BF]/85 max-w-2xl mx-auto leading-relaxed">
              Bringing established international confectionery, biscuits and beverage brands to
              businesses across India.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onExplorePortfolio}
                className="inline-flex items-center gap-2.5 bg-[#C49A52] hover:bg-[#D4AD67] text-[#1A0A0B] font-sans text-xs font-semibold tracking-[0.18em] uppercase px-6 py-3.5 transition-colors cursor-pointer"
              >
                Explore Our Products
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onGetInTouch}
                className="inline-flex items-center gap-2.5 bg-[#230B10] hover:bg-[#311017] text-[#F6EFE4] border border-[#C49A52]/55 font-sans text-xs font-semibold tracking-[0.18em] uppercase px-6 py-3.5 transition-colors cursor-pointer"
              >
                Partner With Us
              </button>
            </div>
          </div>

          <div className="border border-[#C49A52]/28 bg-[#1B090C] p-6 sm:p-8 lg:p-10">
            <div className="flex items-center justify-between border-b border-[#C49A52]/22 pb-4 mb-7">
              <span className="font-sans text-[11px] tracking-[0.24em] uppercase text-[#D8B472]">
                International Sourcing Exhibition
              </span>
              <span className="font-sans text-[11px] tracking-[0.18em] uppercase text-[#E6D5BF]/65">
                Hyderabad Central Hub
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 sm:gap-7">
              {visibleFallbackProducts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOpenProduct(item)}
                  className="group flex flex-col items-center text-center bg-[#140709] border border-[#C49A52]/20 hover:border-[#C49A52]/65 p-4 transition-colors cursor-pointer"
                >
                  <div className="h-36 sm:h-44 w-full flex items-center justify-center bg-[#FAF6F0] p-3 mb-3">
                    <img
                      src={item.imageSrc}
                      alt={`${item.brandName} ${item.productName}`}
                      width={item.intrinsicWidth}
                      height={item.intrinsicHeight}
                      loading="eager"
                      className="max-h-full max-w-[90%] object-contain transition-transform duration-300 group-hover:-translate-y-1"
                    />
                  </div>
                  <div className="w-full pt-3 border-t border-[#C49A52]/18 space-y-1">
                    <p className="font-display text-base text-[#FBF5EA] leading-snug line-clamp-1">
                      {item.productName}
                    </p>
                    <p className="font-sans text-[11px] tracking-[0.12em] uppercase text-[#D8B472]/85">
                      {item.brandName} · {item.country}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ============================================================================
  // MOBILE 3D EXPERIENCE (Compact, Touch-Friendly, Zero Scroll-Pinning Trap)
  // ============================================================================
  if (isMobile) {
    return (
      <section
        ref={sectionRef}
        id="hero"
        aria-label="Ratan Impex International Freight Exhibition"
        className="relative bg-[#130709] text-[#F6EFE4] pt-[74px] border-b border-[#C49A52]/30"
      >
        {/* Interactive 3D Container Canvas */}
        <div className="relative w-full h-[54svh] min-h-[360px] max-h-[470px] overflow-hidden bg-[#130709]">
          <div ref={canvasHostRef} className="absolute inset-0" />

          {/* Subtle scene state label */}
          <div className="pointer-events-none absolute top-3.5 inset-x-4 flex items-center justify-between">
            <span className="font-sans text-[10px] tracking-[0.24em] uppercase text-[#DFC086]/90 bg-[#140709]/85 px-2.5 py-1 border border-[#C49A52]/25">
              International Sourcing
            </span>
            {stage === 'settled' && !inspectedProduct && (
              <span className="font-sans text-[10px] tracking-[0.16em] uppercase text-[#E6D5BF]/75 bg-[#140709]/85 px-2.5 py-1 border border-[#C49A52]/20">
                Tap a product
              </span>
            )}
          </div>

          {/* Mobile Interactive Product Inspection Plaque (solid surface, zero backdrop-blur) */}
          {inspectedProduct && (
            <div className="absolute inset-x-3 bottom-3 z-20 bg-[#1A080B] border border-[#C49A52]/55 px-4 py-3 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display text-base text-[#FBF5EA] leading-tight truncate">
                    {inspectedProduct.productName}
                  </p>
                  <p className="font-sans text-[11px] tracking-[0.1em] uppercase text-[#D8B472] mt-0.5 truncate">
                    {inspectedProduct.brandName} · {inspectedProduct.category} ·{' '}
                    {inspectedProduct.country}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDismissInspection}
                  aria-label="Close product preview"
                  className="text-[#E6D5BF]/70 hover:text-[#FBF5EA] p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-2.5 pt-2.5 border-t border-[#C49A52]/22 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => handleOpenProduct(inspectedProduct)}
                  className="inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold tracking-[0.18em] uppercase text-[#DFC086] hover:text-[#FBF5EA] cursor-pointer"
                >
                  View Product
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {!sceneReady && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#130709]"
            />
          )}
        </div>

        {/* Clean Chapter Replay Controls */}
        <div className="border-y border-[#C49A52]/22 bg-[#18090C] px-4 py-2.5 flex items-center justify-center gap-5">
          {MOBILE_CHAPTERS.map((chap) => {
            const active =
              (chap.id === 'arrival' && stage === 'arrival') ||
              (chap.id === 'opening' && (stage === 'opening' || stage === 'reveal')) ||
              (chap.id === 'settled' && (stage === 'brand' || stage === 'settled'));
            return (
              <button
                key={chap.id}
                type="button"
                onClick={() => animateMobileToProgress(chap.progress, 1.5)}
                className={`font-sans text-[10px] tracking-[0.2em] uppercase pb-0.5 border-b transition-colors cursor-pointer ${
                  active
                    ? 'text-[#DFC086] border-[#C49A52]'
                    : 'text-[#E6D5BF]/55 border-transparent hover:text-[#F6EFE4]'
                }`}
              >
                {chap.label}
              </button>
            );
          })}
        </div>

        {/* Integrated Semantic Brand Reveal Band (Zero Product Overlap) */}
        <div className="px-5 py-8 text-center space-y-4 bg-[#140709]">
          <p className="font-sans text-[11px] font-medium tracking-[0.28em] uppercase text-[#D8B472]">
            RATAN IMPEX PVT. LTD.
          </p>
          <h1 className="font-display text-[32px] font-medium leading-[1.1] tracking-[-0.01em] text-[#FBF5EA]">
            A World of Brands. One Trusted Destination.
          </h1>
          <p className="font-sans text-sm text-[#E6D5BF]/85 leading-relaxed max-w-md mx-auto">
            Bringing established international confectionery, biscuits and beverage brands to
            businesses across India.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onExplorePortfolio}
              className="inline-flex items-center justify-center gap-2 bg-[#C49A52] hover:bg-[#D4AD67] text-[#1A0A0B] font-sans text-xs font-semibold tracking-[0.18em] uppercase px-6 py-3.5 transition-colors cursor-pointer"
            >
              Explore Our Products
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onGetInTouch}
              className="inline-flex items-center justify-center gap-2 bg-[#230B10] hover:bg-[#311017] text-[#F6EFE4] border border-[#C49A52]/55 font-sans text-xs font-semibold tracking-[0.18em] uppercase px-6 py-3.5 transition-colors cursor-pointer"
            >
              Partner With Us
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ============================================================================
  // DESKTOP & TABLET CINEMATIC SCROLL-CONTROLLED 3D HERO
  // ============================================================================
  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Ratan Impex International Freight Exhibition"
      className="relative bg-[#130709] text-[#F6EFE4]"
    >
      {/* GSAP ScrollTrigger Pinned Full-Viewport Stage */}
      <div
        ref={stagePinRef}
        className="relative w-full h-screen min-h-[640px] max-h-[1080px] overflow-hidden bg-[#130709]"
      >
        {/* Three.js WebGL Viewport */}
        <div ref={canvasHostRef} className="absolute inset-0 z-0" />

        {/* Subtle Architectural Top/Bottom Vignette Framing (zero blur, pure gradient) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 z-10 bg-gradient-to-b from-[#130709]/85 via-[#130709]/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 z-10 bg-gradient-to-t from-[#130709]/90 via-[#130709]/30 to-transparent"
        />

        {/* Immediate Canvas Reveal */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 bg-[#130709] transition-opacity duration-200 ${
            sceneReady ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* ====================================================================
            SCENES 01–03: QUIET ARCHITECTURAL STORY LABELS (Zero Clutter)
           ==================================================================== */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-[94px] lg:top-[104px] z-20 flex flex-col items-center text-center px-6 transition-all duration-700 ${
            showBrandReveal ? 'opacity-0 -translate-y-4' : 'opacity-100 translate-y-0'
          }`}
        >
          <p className="font-sans text-[11px] tracking-[0.34em] uppercase text-[#DFC086]/90">
            {stage === 'arrival'
              ? 'INTERNATIONAL SOURCING'
              : stage === 'opening'
                ? 'GLOBAL ORIGINS · HYDERABAD CENTRAL HUB'
                : 'CURATED INTERNATIONAL PORTFOLIO'}
          </p>
          <div className="mt-3 h-px w-14 bg-[#C49A52]/45" />
        </div>

        {/* ====================================================================
            SCENES 04–05: INTEGRATED ARCHITECTURAL BRAND REVEAL
            Anchored cleanly in upper 40% while 3D container frames lower 52%
           ==================================================================== */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-[82px] lg:top-[92px] z-20 px-6 transition-all duration-700 ease-out ${
            showBrandReveal
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-5'
          }`}
        >
          <div className="max-w-4xl mx-auto text-center space-y-3 lg:space-y-3.5">
            <p className="font-sans text-[11px] lg:text-xs font-medium tracking-[0.3em] uppercase text-[#DFC086]">
              RATAN IMPEX PVT. LTD.
            </p>
            <h1 className="font-display text-4xl lg:text-[52px] xl:text-[58px] font-medium leading-[1.06] tracking-[-0.012em] text-[#FBF5EA] [text-shadow:0_2px_24px_rgba(19,7,9,0.85)]">
              A World of Brands. One Trusted Destination.
            </h1>
            <p className="font-sans text-sm lg:text-[15px] text-[#E6D5BF]/90 max-w-2xl mx-auto leading-relaxed">
              Bringing established international confectionery, biscuits and beverage brands to
              businesses across India.
            </p>
            <div
              className={`flex items-center justify-center gap-3.5 pt-1.5 ${
                showBrandReveal ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <button
                type="button"
                onClick={onExplorePortfolio}
                className="inline-flex items-center gap-2.5 bg-[#C49A52] hover:bg-[#D5AE68] text-[#1A0A0B] font-sans text-[11px] lg:text-xs font-semibold tracking-[0.2em] uppercase px-6 py-3 transition-colors cursor-pointer shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
              >
                Explore Our Products
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onGetInTouch}
                className="inline-flex items-center gap-2.5 bg-[#1D090D] hover:bg-[#2E0F15] text-[#F6EFE4] border border-[#C49A52]/60 font-sans text-[11px] lg:text-xs font-semibold tracking-[0.2em] uppercase px-6 py-3 transition-colors cursor-pointer"
              >
                Partner With Us
              </button>
            </div>
          </div>
        </div>

        {/* ====================================================================
            BOTTOM-CENTER: SCROLL CUE (Scene 01) OR PRODUCT INSPECTION PLAQUE
           ==================================================================== */}
        {/* Scene 01 gentle scroll invitation */}
        <div
          className={`pointer-events-none absolute bottom-7 inset-x-0 z-20 flex flex-col items-center gap-2 transition-opacity duration-500 ${
            stage === 'arrival' ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <span className="font-sans text-[10px] tracking-[0.28em] uppercase text-[#DFC086]/80">
            Scroll to Open
          </span>
          <ArrowDown className="w-3.5 h-3.5 text-[#C49A52] animate-bounce" aria-hidden="true" />
        </div>

        {/* Scene 04–05 subtle interactive prompt before hovering a product */}
        <div
          className={`pointer-events-none absolute bottom-6 inset-x-0 z-20 flex justify-center transition-opacity duration-500 ${
            showInteractiveHint ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#E6D5BF]/70">
            Hover or click any product to inspect
          </p>
        </div>

        {/* Minimal Verified Product Inspection Plaque (solid surface, zero backdrop-blur) */}
        {inspectedProduct && (
          <div className="pointer-events-auto absolute bottom-5 left-1/2 -translate-x-1/2 z-30 w-max max-w-[90vw] bg-[#19080B] border border-[#C49A52]/60 px-6 py-3.5 shadow-[0_18px_46px_rgba(0,0,0,0.65)]">
            <div className="flex items-center gap-6">
              <div className="text-left">
                <p className="font-display text-lg text-[#FBF5EA] leading-tight">
                  {inspectedProduct.productName}
                </p>
                <p className="font-sans text-[11px] tracking-[0.14em] uppercase text-[#DFC086] mt-0.5">
                  {inspectedProduct.brandName} · {inspectedProduct.category} ·{' '}
                  {inspectedProduct.country}
                </p>
              </div>
              <div className="h-7 w-px bg-[#C49A52]/30" aria-hidden="true" />
              <button
                type="button"
                onClick={() => handleOpenProduct(inspectedProduct)}
                className="inline-flex items-center gap-2 font-sans text-[11px] font-semibold tracking-[0.2em] uppercase text-[#FBF5EA] hover:text-[#DFC086] transition-colors whitespace-nowrap cursor-pointer"
              >
                View Product
                <ArrowRight className="w-3.5 h-3.5 text-[#C49A52]" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Restrained Skip Sequence Control (Never traps returning/B2B visitors) */}
        {!showBrandReveal && (
          <button
            type="button"
            onClick={handleSkipSequence}
            className="pointer-events-auto absolute bottom-6 right-6 z-30 font-sans text-[10px] tracking-[0.22em] uppercase text-[#E6D5BF]/70 hover:text-[#DFC086] border-b border-[#C49A52]/35 hover:border-[#C49A52] pb-0.5 transition-colors cursor-pointer"
          >
            Skip Sequence
          </button>
        )}

        {/* Hairline Architectural Scroll Progress Indicator at Very Bottom Edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] z-30 bg-[#C49A52]/15"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#C49A52]/80"
            style={{ transform: 'scaleX(0.02)' }}
          />
        </div>
      </div>
    </section>
  );
}
