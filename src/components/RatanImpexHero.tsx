import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { BRANDS } from '../data/brands';
import { HERO_SHOWCASE_FRAMES } from '../data/heroShowcaseFrames';

const HERO_TARGET_FPS = 24;
const HERO_FRAME_INTERVAL_MS = 1000 / HERO_TARGET_FPS;
const HERO_KEYFRAME_STRIDE = 8;
const HERO_LOOKAHEAD_FRAMES = 24;
const HERO_MAX_CONCURRENT_FETCHES = 4;

interface RatanImpexHeroProps {
  onExplorePortfolio: () => void;
  onGetInTouch: () => void;
  onSelectBrand: (slug: string) => void;
}

export function RatanImpexHero({
  onExplorePortfolio,
  onGetInTouch,
  onSelectBrand,
}: RatanImpexHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLParagraphElement | null>(null);
  const signatureRef = useRef<HTMLParagraphElement | null>(null);
  const copyRef = useRef<HTMLParagraphElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const footerStripRef = useRef<HTMLDivElement | null>(null);
  const ambientGlowRef = useRef<HTMLDivElement | null>(null);

  const cacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const inFlightRef = useRef<Set<string>>(new Set());
  const frameIndexRef = useRef<number>(0);
  const lastDrawnFrameRef = useRef<number>(-1);
  const isMountedRef = useRef<boolean>(true);

  const [isInViewport, setIsInViewport] = useState<boolean>(true);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    isMountedRef.current = true;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);

    const onVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      isMountedRef.current = false;
      mq.removeEventListener('change', onChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // Pause hero frame animation whenever scrolled below fold
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsInViewport(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '160px 0px', threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const drawHeroFrame = useCallback((force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const displayW = canvas.clientWidth;
    const displayH = canvas.clientHeight;
    if (displayW === 0 || displayH === 0) return;

    const cache = cacheRef.current;
    const targetIdx = Math.max(
      0,
      Math.min(frameIndexRef.current, HERO_SHOWCASE_FRAMES.length - 1),
    );

    let img = cache.get(HERO_SHOWCASE_FRAMES[targetIdx]);
    const isExactReady = Boolean(img && img.complete && img.naturalWidth > 0);
    if (!isExactReady) {
      img = undefined;
      for (let offset = 1; offset < HERO_SHOWCASE_FRAMES.length; offset++) {
        const prev = targetIdx - offset;
        const next = targetIdx + offset;
        if (prev >= 0) {
          const cand = cache.get(HERO_SHOWCASE_FRAMES[prev]);
          if (cand && cand.complete && cand.naturalWidth > 0) {
            img = cand;
            break;
          }
        }
        if (next < HERO_SHOWCASE_FRAMES.length) {
          const cand = cache.get(HERO_SHOWCASE_FRAMES[next]);
          if (cand && cand.complete && cand.naturalWidth > 0) {
            img = cand;
            break;
          }
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const targetW = Math.round(displayW * dpr);
    const targetH = Math.round(displayH * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    } else if (!force && lastDrawnFrameRef.current === targetIdx && isExactReady) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(targetW / iw, targetH / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (targetW - dw) * 0.5;
    const dy = (targetH - dh) * 0.46;

    ctx.drawImage(img, dx, dy, dw, dh);
    if (isExactReady) {
      lastDrawnFrameRef.current = targetIdx;
    }
  }, []);

  const ensureLookaheadLoaded = useCallback(
    (startIdx: number) => {
      const cache = cacheRef.current;
      const inFlight = inFlightRef.current;
      const total = HERO_SHOWCASE_FRAMES.length;

      for (let step = 0; step <= HERO_LOOKAHEAD_FRAMES; step++) {
        if (inFlight.size >= HERO_MAX_CONCURRENT_FETCHES) break;
        const idx = (startIdx + step) % total;
        const url = HERO_SHOWCASE_FRAMES[idx];
        if (cache.has(url) || inFlight.has(url)) continue;

        inFlight.add(url);
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          inFlight.delete(url);
          if (!isMountedRef.current) return;
          cache.set(url, img);
          if (Math.abs(idx - frameIndexRef.current) <= 2) {
            drawHeroFrame(true);
          }
        };
        img.onerror = () => {
          inFlight.delete(url);
        };
        img.src = url;
      }
    },
    [drawHeroFrame],
  );

  // Warm sparse keyframes right away so first paint transitions seamlessly into loop
  useEffect(() => {
    const cache = cacheRef.current;
    const total = HERO_SHOWCASE_FRAMES.length;
    const initialIndices = new Set<number>([0]);

    if (!reducedMotion) {
      for (let i = 0; i < total; i += HERO_KEYFRAME_STRIDE) {
        initialIndices.add(i);
      }
    }

    initialIndices.forEach((idx) => {
      const url = HERO_SHOWCASE_FRAMES[idx];
      if (cache.has(url)) return;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (!isMountedRef.current) return;
        cache.set(url, img);
        if (idx === frameIndexRef.current || idx === 0) {
          drawHeroFrame(true);
        }
      };
      img.src = url;
    });
  }, [drawHeroFrame, reducedMotion]);

  // Keep canvas scaled cleanly on viewport / orientation change
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      drawHeroFrame(true);
    });
    ro.observe(hero);
    return () => ro.disconnect();
  }, [drawHeroFrame]);

  // Smooth continuous 24fps background playback loop
  useEffect(() => {
    if (!isInViewport || isTabHidden || reducedMotion) return;

    let rafId = 0;
    let lastTime = performance.now();
    let accumulatorMs = 0;

    const tick = (now: number) => {
      const deltaMs = Math.min(now - lastTime, 80);
      lastTime = now;
      accumulatorMs += deltaMs;

      if (accumulatorMs >= HERO_FRAME_INTERVAL_MS) {
        const steps = Math.min(3, Math.floor(accumulatorMs / HERO_FRAME_INTERVAL_MS));
        accumulatorMs = accumulatorMs % HERO_FRAME_INTERVAL_MS;

        const nextIdx = (frameIndexRef.current + steps) % HERO_SHOWCASE_FRAMES.length;
        frameIndexRef.current = nextIdx;
        ensureLookaheadLoaded(nextIdx);
        drawHeroFrame(false);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInViewport, isTabHidden, reducedMotion, ensureLookaheadLoaded, drawHeroFrame]);

  // Restrained, unhurried editorial entrance & gentle background breathing
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

      if (wordmarkRef.current) {
        tl.fromTo(
          wordmarkRef.current,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 1.0 },
        );
      }

      if (dividerRef.current) {
        tl.fromTo(
          dividerRef.current,
          { autoAlpha: 0, scaleX: 0.4 },
          { autoAlpha: 1, scaleX: 1, duration: 0.8 },
          '-=0.6',
        );
      }

      if (headlineRef.current) {
        tl.fromTo(
          headlineRef.current,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.95 },
          '-=0.55',
        );
      }

      if (signatureRef.current) {
        tl.fromTo(
          signatureRef.current,
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.9 },
          '-=0.55',
        );
      }

      if (copyRef.current) {
        tl.fromTo(
          copyRef.current,
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.85 },
          '-=0.55',
        );
      }

      if (ctaRef.current) {
        tl.fromTo(
          ctaRef.current,
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.8 },
          '-=0.55',
        );
      }

      if (footerStripRef.current) {
        tl.fromTo(
          footerStripRef.current,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.8 },
          '-=0.55',
        );
      }

      if (ambientGlowRef.current) {
        gsap.to(ambientGlowRef.current, {
          opacity: 0.72,
          duration: 7,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={heroRef}
      aria-label="Ratan Impex Pvt. Ltd. introduction"
      className="relative min-h-[100dvh] supports-[height:100svh]:min-h-[100svh] w-full overflow-x-clip overflow-y-hidden flex flex-col justify-between pt-24 pb-6 sm:pt-28 sm:pb-8 md:pt-32 md:pb-10 bg-[#260B13] text-[#F5EBDD]"
    >
      {/* Full-Bleed Top-Down Product Photoshoot Background Showcase */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        {/* Zero-blank immediate first-frame poster */}
        <img
          src={HERO_SHOWCASE_FRAMES[0]}
          alt=""
          loading="eager"
          decoding="async"
          fetchPriority="high"
          draggable={false}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-[50%_46%] select-none"
        />

        {/* Continuous 24fps flat-lay frame sequence canvas */}
        <canvas
          ref={canvasRef}
          className="relative z-[1] w-full h-full block pointer-events-none"
        />

        {/* Subtle Burgundy Editorial Harmonization Wash */}
        <div className="absolute inset-0 z-[2] bg-[#260B13]/28" />

        {/* Focused Center Radial Burgundy Contrast Scrim (preserves perimeter packaging while keeping center text sharp) */}
        <div
          className="absolute inset-0 z-[3]"
          style={{
            background:
              'radial-gradient(ellipse 66% 58% at 50% 48%, rgba(22, 5, 10, 0.86) 0%, rgba(30, 8, 15, 0.74) 40%, rgba(38, 11, 19, 0.34) 72%, rgba(20, 4, 9, 0.46) 100%)',
          }}
        />

        {/* Top Header Clearance & Bottom Portfolio Bar Contrast Gradients */}
        <div className="absolute inset-x-0 top-0 h-32 z-[4] bg-gradient-to-b from-[#1A050B]/70 via-[#1A050B]/28 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-44 z-[4] bg-gradient-to-t from-[#16040A]/92 via-[#260B13]/62 to-transparent" />

        {/* Subtle Atmospheric Champagne Rim Lighting */}
        <div
          ref={ambientGlowRef}
          className="absolute top-[18%] left-1/2 -translate-x-1/2 w-[min(860px,95vw)] h-[360px] rounded-full opacity-45 blur-3xl z-[5]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(198, 164, 106, 0.1) 0%, rgba(66, 18, 31, 0.16) 48%, transparent 74%)',
          }}
        />
      </div>

      {/* Central Luxury Editorial Typography Composition */}
      <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 lg:px-12 w-full my-auto py-6 sm:py-10 md:py-12">
        <div className="max-w-3xl mx-auto flex flex-col items-center text-center drop-shadow-[0_3px_22px_rgba(14,3,7,0.82)]">
          {/* Calligraphic Company Wordmark & Subtle Uppercase Serif Entity Suffix */}
          <div ref={wordmarkRef} className="w-full flex flex-col items-center">
            <h1
              className="font-calligraphy font-normal tracking-[0.015em] text-[#EAD09E] leading-[1.06] whitespace-nowrap pt-1 pb-1"
              style={{
                fontSize: 'clamp(3.35rem, 8.8vw, 7rem)',
                textWrap: 'unset',
              }}
            >
              Ratan Impex
            </h1>
            <p className="mt-2 sm:mt-2.5 pl-[0.42em] font-display text-[11px] sm:text-[13px] font-medium uppercase tracking-[0.42em] text-[#F5EBDD]/85">
              Pvt. Ltd.
            </p>
          </div>

          {/* Intentional Editorial Pause */}
          <div
            ref={dividerRef}
            aria-hidden="true"
            className="my-6 sm:my-7 mx-auto w-12 h-px bg-[#C6A46A]/45"
          />

          {/* High-Contrast Editorial Serif Tagline */}
          <p
            ref={headlineRef}
            className="font-display font-normal tracking-[0.015em] leading-[1.28] text-[#F5EBDD] mx-auto max-w-xl"
            style={{ fontSize: 'clamp(1.35rem, 2.35vw, 1.95rem)' }}
          >
            <span className="block">Good Products.</span>
            <span className="block mt-0.5">Good Partnerships.</span>
          </p>

          {/* Luxury Calligraphic Signature Tagline */}
          <p
            ref={signatureRef}
            className="mt-3 sm:mt-3.5 font-calligraphy font-normal tracking-[0.015em] leading-[1.15] text-[#EAD09E] mx-auto pt-0.5 pb-0.5"
            style={{ fontSize: 'clamp(1.95rem, 3.4vw, 2.85rem)' }}
          >
            That&apos;s How We Grow.
          </p>

          {/* Refined Minimalist Sans-Serif Supporting Copy */}
          <p
            ref={copyRef}
            className="mt-5 sm:mt-6 font-sans text-[13.5px] sm:text-[15px] font-normal text-[#F5EBDD]/88 max-w-[46ch] mx-auto leading-[1.8] tracking-[0.008em]"
          >
            Bringing together confectionery, biscuits and beverages from brands around the world,
            and making them available to businesses across India.
          </p>

          {/* Understated CTAs (Preserved) */}
          <div
            ref={ctaRef}
            className="mt-7 sm:mt-9 w-full flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 max-w-md sm:max-w-lg mx-auto"
          >
            <button
              type="button"
              onClick={onExplorePortfolio}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] font-sans text-[13px] sm:text-sm font-medium tracking-[0.04em] transition-colors duration-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Explore Our Brands</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.4} />
            </button>

            <button
              type="button"
              onClick={onGetInTouch}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-sm bg-transparent hover:bg-[#42121F]/65 border border-[#F5EBDD]/25 hover:border-[#C6A46A]/60 text-[#F5EBDD] font-sans text-[13px] sm:text-sm font-medium tracking-[0.04em] transition-colors duration-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Get in Touch</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quiet Editorial Portfolio Bar */}
      <div
        ref={footerStripRef}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-5 border-t border-[#F5EBDD]/10 flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4"
      >
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1.5 sm:gap-x-4 font-sans text-xs sm:text-[13px] text-[#D8CBC4]/80">
          <span className="text-[#C6A46A] font-medium tracking-[0.03em]">Our Brands</span>
          <span aria-hidden="true" className="text-[#F5EBDD]/20">
            ·
          </span>
          {BRANDS.map((brand, idx) => (
            <span key={brand.slug} className="inline-flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => onSelectBrand(brand.slug)}
                className="font-normal hover:text-[#F5EBDD] transition-colors duration-300 cursor-pointer whitespace-nowrap"
              >
                {brand.name}
              </button>
              {idx < BRANDS.length - 1 && (
                <span aria-hidden="true" className="text-[#F5EBDD]/20">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={onExplorePortfolio}
          className="inline-flex items-center gap-2 font-sans text-xs font-normal tracking-[0.04em] text-[#D8CBC4]/80 hover:text-[#C6A46A] transition-colors duration-300 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Scroll to explore</span>
          <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.35} />
        </button>
      </div>
    </section>
  );
}
