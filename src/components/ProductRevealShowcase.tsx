import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import gsap from 'gsap';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { SHOWCASE_SLIDES, type ShowcaseSlide } from '../data/showcaseSlides';
import { trackQuoteRequestClick } from '../utils/analytics';

interface ProductRevealShowcaseProps {
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
}

const DISPLAY_HOLD_MS = 1450;
const REDUCED_HOLD_MS = 3800;

export function ProductRevealShowcase({
  onNavigate,
  shortlistedBrands,
  onToggleShortlist,
}: ProductRevealShowcaseProps) {
  const totalSlides = SHOWCASE_SLIDES.length;

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [slideKey, setSlideKey] = useState<number>(0);
  const [isInViewport, setIsInViewport] = useState<boolean>(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  const sectionRef = useRef<HTMLElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const visualWrapRef = useRef<HTMLDivElement | null>(null);
  const packagingImgRef = useRef<HTMLImageElement | null>(null);
  const copyWrapRef = useRef<HTMLDivElement | null>(null);
  const ambientOrbRef = useRef<HTMLDivElement | null>(null);

  const activeIndexRef = useRef<number>(0);
  const isAnimatingRef = useRef<boolean>(false);
  const activeTweenRef = useRef<gsap.core.Tween | gsap.core.Timeline | null>(null);
  const preloadedRef = useRef<Set<string>>(new Set());

  activeIndexRef.current = activeIndex;

  // Observe reduced-motion preference & browser tab visibility
  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => setReducedMotion(mql.matches);
    onMotionChange();
    mql.addEventListener?.('change', onMotionChange);

    const onVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      mql.removeEventListener?.('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // Start automatic loop as soon as the showcase enters the viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsInViewport(true);
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Preload current and upcoming product assets cleanly for zero-flicker fast cycling
  useEffect(() => {
    const preloadUrl = (url: string) => {
      if (!url || preloadedRef.current.has(url)) return;
      preloadedRef.current.add(url);
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
    };

    const indices = [
      activeIndex,
      (activeIndex + 1) % totalSlides,
      (activeIndex + 2) % totalSlides,
    ];

    for (const idx of indices) {
      const slide = SHOWCASE_SLIDES[idx];
      preloadUrl(slide.packagingImage);
      preloadUrl(slide.ingredientImage);
    }
  }, [activeIndex, totalSlides]);

  // Subtle ambient background breathing light
  useEffect(() => {
    const orb = ambientOrbRef.current;
    if (!orb || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        orb,
        { opacity: 0.45, scale: 0.96 },
        {
          opacity: 0.8,
          scale: 1.04,
          duration: 4.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Fast, fluid outgoing -> incoming product transition (~480ms total)
  const advanceSlide = useCallback(() => {
    if (isAnimatingRef.current) return;

    const nextIdx = (activeIndexRef.current + 1) % totalSlides;
    activeTweenRef.current?.kill();
    isAnimatingRef.current = true;

    const visualEl = visualWrapRef.current;
    const copyEl = copyWrapRef.current;
    const backdropEl = backdropRef.current;

    const commitNext = () => {
      setActiveIndex(nextIdx);
      setSlideKey((k) => k + 1);
    };

    if (reducedMotion || (!visualEl && !copyEl)) {
      const targets = [visualEl, copyEl, backdropEl].filter(Boolean);
      activeTweenRef.current = gsap.to(targets, {
        opacity: 0,
        duration: 0.18,
        ease: 'power1.in',
        onComplete: commitNext,
      });
      return;
    }

    const outTl = gsap.timeline({ onComplete: commitNext });

    if (visualEl) {
      outTl.to(
        visualEl,
        {
          opacity: 0,
          x: -24,
          scale: 0.97,
          duration: 0.18,
          ease: 'power2.in',
        },
        0,
      );
    }

    if (copyEl) {
      outTl.to(
        copyEl,
        {
          opacity: 0,
          x: -14,
          duration: 0.16,
          ease: 'power2.in',
        },
        0,
      );
    }

    if (backdropEl) {
      outTl.to(
        backdropEl,
        {
          opacity: 0.25,
          duration: 0.18,
          ease: 'power2.in',
        },
        0,
      );
    }

    activeTweenRef.current = outTl;
  }, [reducedMotion, totalSlides]);

  // Immediate smooth incoming entrance after new slide commits
  useLayoutEffect(() => {
    if (slideKey === 0) return;

    const visualEl = visualWrapRef.current;
    const packagingEl = packagingImgRef.current;
    const copyEl = copyWrapRef.current;
    const backdropEl = backdropRef.current;

    if (!visualEl && !copyEl) {
      isAnimatingRef.current = false;
      return;
    }

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        const tl = gsap.timeline({
          onComplete: () => {
            isAnimatingRef.current = false;
          },
        });
        if (backdropEl) tl.fromTo(backdropEl, { opacity: 0.45 }, { opacity: 1, duration: 0.2 }, 0);
        if (visualEl) tl.fromTo(visualEl, { opacity: 0, x: 0, scale: 1 }, { opacity: 1, duration: 0.2 }, 0);
        if (copyEl) tl.fromTo(copyEl, { opacity: 0, x: 0 }, { opacity: 1, duration: 0.2 }, 0);
        activeTweenRef.current = tl;
        return;
      }

      const inTl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => {
          isAnimatingRef.current = false;
        },
      });

      if (backdropEl) {
        inTl.fromTo(
          backdropEl,
          { opacity: 0.25, scale: 1.03 },
          { opacity: 1, scale: 1, duration: 0.34 },
          0,
        );
      }

      if (visualEl) {
        inTl.fromTo(
          visualEl,
          { opacity: 0, x: 26, scale: 0.97 },
          { opacity: 1, x: 0, scale: 1, duration: 0.32 },
          0,
        );
      }

      if (packagingEl) {
        inTl.fromTo(
          packagingEl,
          { scale: 0.96, y: 6 },
          { scale: 1, y: 0, duration: 0.32, ease: 'power2.out' },
          0.02,
        );
      }

      if (copyEl) {
        inTl.fromTo(
          copyEl,
          { opacity: 0, x: 16 },
          { opacity: 1, x: 0, duration: 0.28 },
          0.04,
        );
      }

      activeTweenRef.current = inTl;
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [slideKey, reducedMotion]);

  // Continuous uninterrupted automatic cycle once visible (pauses only when tab is backgrounded)
  useEffect(() => {
    if (!isInViewport || isTabHidden) return;

    const holdDuration = reducedMotion ? REDUCED_HOLD_MS : DISPLAY_HOLD_MS;
    const timer = window.setTimeout(() => {
      advanceSlide();
    }, holdDuration);

    return () => window.clearTimeout(timer);
  }, [isInViewport, isTabHidden, activeIndex, slideKey, reducedMotion, advanceSlide]);

  useEffect(() => {
    return () => {
      activeTweenRef.current?.kill();
    };
  }, []);

  const handleImageError = (src: string) => {
    setFailedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  const activeSlide: ShowcaseSlide =
    SHOWCASE_SLIDES[activeIndex] || SHOWCASE_SLIDES[0];
  const isShortlisted = shortlistedBrands.includes(activeSlide.brandName);
  const hasIngredientImg = !failedSrcs[activeSlide.ingredientImage];
  const hasPackagingImg = !failedSrcs[activeSlide.packagingImage];
  const packagingIsPhoto =
    activeSlide.packagingImage.endsWith('.jpg') ||
    activeSlide.packagingImage.endsWith('.jpeg');

  return (
    <section
      id="product-showcase"
      ref={sectionRef}
      aria-label="Featured Ratan Impex product showcase"
      className="relative w-full overflow-x-clip py-14 sm:py-20 lg:py-24 text-[#F5EBDD] transition-colors duration-500"
      style={{ backgroundColor: activeSlide.bgColor }}
    >
      {/* Adaptive Atmospheric Contrast Scrim & Subtle Rim Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_75%_at_50%_46%,transparent_32%,rgba(16,4,8,0.68)_100%)]"
      />

      <div
        ref={ambientOrbRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 right-[8%] w-[min(560px,80vw)] h-[360px] rounded-full blur-3xl opacity-55 transition-colors duration-500"
        style={{ backgroundColor: activeSlide.orbPrimary }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[6%] w-[min(460px,70vw)] h-[280px] rounded-full blur-3xl opacity-45 transition-colors duration-500"
        style={{ backgroundColor: activeSlide.orbSecondary }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* Clean Editorial Section Intro */}
        <div className="pb-6 border-b border-[#F5EBDD]/12 space-y-2 max-w-2xl">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-[#C6A46A]">
            Portfolio Showcase · Featured Selection
          </p>
          <h2 className="font-display text-3xl sm:text-[42px] font-medium tracking-[-0.015em] text-[#F5EBDD] leading-[1.08]">
            Good Products. Worth Discovering.
          </h2>
          <p className="font-sans text-sm sm:text-[15px] text-[#D8CBC4] leading-[1.68]">
            From everyday favourites to something a little different, explore the brands and
            products we bring to businesses across India.
          </p>
        </div>

        {/* Continuous Automatic Product Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 lg:gap-12 items-center">
          {/* Dominant Campaign Packaging Frame (Zero Layout Shift) */}
          <div className="lg:col-span-7">
            <div
              onClick={() =>
                onNavigate(`/our-products/${activeSlide.brandSlug}/${activeSlide.productSlug}/`)
              }
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onNavigate(
                    `/our-products/${activeSlide.brandSlug}/${activeSlide.productSlug}/`,
                  );
                }
              }}
              aria-label={`View ${activeSlide.brandName} ${activeSlide.title}`}
              className="group relative w-full h-[290px] sm:h-[390px] lg:h-[470px] rounded-lg overflow-hidden border border-[#C6A46A]/24 bg-[#19060C] shadow-[0_28px_70px_rgba(0,0,0,0.52)] cursor-pointer select-none"
            >
              {/* Supporting Ingredient / Atmosphere Layer */}
              <div
                ref={backdropRef}
                className="pointer-events-none absolute inset-0 overflow-hidden"
              >
                {hasIngredientImg && (
                  <img
                    key={`bg-${activeSlide.id}`}
                    src={activeSlide.ingredientImage}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    onError={() => handleImageError(activeSlide.ingredientImage)}
                    className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                      activeSlide.hasPackagingCutout
                        ? 'opacity-28 saturate-[0.78]'
                        : 'opacity-40 saturate-[0.85]'
                    }`}
                  />
                )}

                <div
                  className="absolute inset-0"
                  style={{
                    background: activeSlide.hasPackagingCutout
                      ? 'radial-gradient(ellipse 72% 72% at 50% 48%, rgba(38,11,19,0.28) 0%, rgba(20,5,10,0.92) 100%)'
                      : 'linear-gradient(180deg, rgba(24,6,12,0.34) 0%, rgba(20,5,10,0.88) 100%)',
                  }}
                />
              </div>

              {/* Focused Studio Spotlight Halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${activeSlide.orbPrimary} 0%, transparent 68%)`,
                }}
              />

              {/* Subtle Hairline Inset Frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 sm:inset-4 rounded-sm border border-[#F5EBDD]/10 z-20"
              />

              {/* Prominent Packaging Visual */}
              <div
                ref={visualWrapRef}
                className="relative z-10 w-full h-full flex items-center justify-center"
              >
                {hasPackagingImg && !packagingIsPhoto ? (
                  <div className="relative w-full h-full flex items-center justify-center p-6 sm:p-10 lg:p-12">
                    {/* Grounded Studio Pedestal Shadow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-7 sm:bottom-10 left-1/2 -translate-x-1/2 w-[52%] h-7 rounded-full blur-2xl bg-black/75"
                    />
                    <img
                      ref={packagingImgRef}
                      key={`fg-${activeSlide.id}`}
                      src={activeSlide.packagingImage}
                      alt={`${activeSlide.brandName} — ${activeSlide.title}`}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      onError={() => handleImageError(activeSlide.packagingImage)}
                      className="relative z-10 max-h-full max-w-full w-auto h-auto object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.62)] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                ) : hasPackagingImg ? (
                  <img
                    ref={packagingImgRef}
                    key={`fg-${activeSlide.id}`}
                    src={activeSlide.packagingImage}
                    alt={`${activeSlide.brandName} — ${activeSlide.title}`}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    onError={() => handleImageError(activeSlide.packagingImage)}
                    className="w-full h-full object-cover opacity-85 transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                ) : null}
              </div>

              {activeSlide.packPending && (
                <div className="pointer-events-none absolute bottom-5 left-5 right-5 sm:bottom-6 sm:left-7 sm:right-7 z-20 border-l-2 border-[#C6A46A]/80 pl-3 py-0.5 bg-[#19060C]/75 backdrop-blur-sm">
                  <p className="font-sans text-[11px] text-[#F5EBDD]/90">
                    Ingredient & range visual · Supplied pack photography awaited
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Product Campaign Story & Direct Brand/Enquiry Actions */}
          <div ref={copyWrapRef} className="lg:col-span-5 space-y-5 sm:space-y-6">
            <div className="space-y-2.5">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
                {activeSlide.categoryLabel} · {activeSlide.brandName}
              </p>

              <h3 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-medium tracking-[-0.015em] text-[#F5EBDD] leading-[1.08]">
                {activeSlide.title}
              </h3>

              <p className="font-sans text-[14.5px] sm:text-base text-[#D8CBC4] leading-[1.72] max-w-[44ch]">
                {activeSlide.description}
              </p>
            </div>

            <p className="font-sans text-xs text-[#C6A46A]/88 tracking-[0.03em] border-l border-[#C6A46A]/40 pl-3">
              {activeSlide.notes.join(' · ')}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    `/our-products/${activeSlide.brandSlug}/${activeSlide.productSlug}/`,
                  )
                }
                className="min-h-[42px] inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] font-sans text-xs sm:text-[13px] font-medium tracking-[0.03em] transition-colors duration-200 cursor-pointer whitespace-nowrap"
              >
                <span>See Pack Details</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={() => onNavigate(`/our-products/${activeSlide.brandSlug}/`)}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-transparent hover:bg-[#42121F]/70 border border-[#F5EBDD]/22 hover:border-[#C6A46A]/55 text-[#F5EBDD] font-sans text-xs sm:text-[13px] font-medium tracking-[0.02em] transition-colors duration-200 cursor-pointer whitespace-nowrap"
              >
                <span>More from {activeSlide.brandName}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  trackQuoteRequestClick('product_slider', [activeSlide.brandName]);
                  if (!isShortlisted) onToggleShortlist(activeSlide.brandName);
                  onNavigate(
                    `/enquire?brand=${encodeURIComponent(activeSlide.brandName)}&product=${encodeURIComponent(activeSlide.enquiryProductName)}`,
                  );
                }}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2.5 rounded-sm text-[#D8CBC4] hover:text-[#F5EBDD] font-sans text-xs sm:text-[13px] font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap"
              >
                {isShortlisted ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#C6A46A]" strokeWidth={1.6} />
                    <span>Shortlisted · Enquire</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>Ask About Stock</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
