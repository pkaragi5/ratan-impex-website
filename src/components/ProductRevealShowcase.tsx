import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { scrollyProducts, type ScrollyProduct } from '../data/scrollyProducts';
import { trackQuoteRequestClick, trackScrollyProductSwitch } from '../utils/analytics';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

interface ProductRevealShowcaseProps {
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
}

interface ChapterVisualTheme {
  bg: string;
  topBridge: string;
  orbPrimary: string;
  orbSecondary: string;
  ingredientLabels: [string, string, string];
  accentBorder: string;
}

const CHAPTER_THEMES: ChapterVisualTheme[] = [
  {
    bg: '#260B13',
    topBridge: '#260B13',
    orbPrimary: 'rgba(66, 18, 31, 0.55)',
    orbSecondary: 'rgba(198, 164, 106, 0.16)',
    ingredientLabels: ['Red Grape', 'Basil Seeds', 'Botanical Splash'],
    accentBorder: 'rgba(198, 164, 106, 0.25)',
  },
  {
    bg: '#341510',
    topBridge: '#260B13',
    orbPrimary: 'rgba(198, 164, 106, 0.18)',
    orbSecondary: 'rgba(66, 18, 31, 0.45)',
    ingredientLabels: ['Golden Caramel', 'Cream Fudge', 'Polish Recipe'],
    accentBorder: 'rgba(198, 164, 106, 0.25)',
  },
  {
    bg: '#2D1B0F',
    topBridge: '#341510',
    orbPrimary: 'rgba(198, 164, 106, 0.2)',
    orbSecondary: 'rgba(66, 18, 31, 0.42)',
    ingredientLabels: ['Cheddar Cream', 'Flaky Puff Biscuits', '10 Convenience Packs'],
    accentBorder: 'rgba(198, 164, 106, 0.25)',
  },
  {
    bg: '#1E1A20',
    topBridge: '#2D1B0F',
    orbPrimary: 'rgba(66, 18, 31, 0.48)',
    orbSecondary: 'rgba(198, 164, 106, 0.18)',
    ingredientLabels: ['Orange · Grape · Lychee', 'Mango & Strawberry', 'Nata de Coco Jellies'],
    accentBorder: 'rgba(198, 164, 106, 0.25)',
  },
];

interface SequenceCanvasHandle {
  setProgress: (p: number) => void;
}

const ProductSequenceCanvas = forwardRef<
  SequenceCanvasHandle,
  {
    product: ScrollyProduct;
    onReadyForRefresh?: () => void;
  }
>(function ProductSequenceCanvas({ product, onReadyForRefresh }, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const progressRef = useRef<number>(0);
  const lastDrawnIdxRef = useRef<number>(-1);
  const lastDrawnExactRef = useRef<boolean>(false);
  const rafIdRef = useRef<number>(0);
  const [isApproaching, setIsApproaching] = useState<boolean>(false);

  const syncCanvasDimensions = () => {
    const canvas = canvasRef.current;
    if (!canvas) return false;
    const displayW = canvas.clientWidth;
    const displayH = canvas.clientHeight;
    if (displayW === 0 || displayH === 0) return false;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(displayW * dpr);
    const targetH = Math.round(displayH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      return true;
    }
    return false;
  };

  const renderFrame = (force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frames = product.frames;
    const targetIdx = Math.max(
      0,
      Math.min(Math.round(progressRef.current * (frames.length - 1)), frames.length - 1),
    );

    const exactImg = cacheRef.current.get(frames[targetIdx]);
    const isExactReady = Boolean(exactImg && exactImg.complete && exactImg.naturalWidth > 0);

    // Skip redundant canvas draws when the active integer frame is unchanged and already exact
    if (
      !force &&
      targetIdx === lastDrawnIdxRef.current &&
      (lastDrawnExactRef.current || !isExactReady)
    ) {
      return;
    }

    let img: HTMLImageElement | undefined = isExactReady ? exactImg : undefined;
    if (!img) {
      for (let offset = 1; offset < frames.length; offset++) {
        const prev = targetIdx - offset;
        const next = targetIdx + offset;
        if (prev >= 0) {
          const cand = cacheRef.current.get(frames[prev]);
          if (cand && cand.complete && cand.naturalWidth > 0) {
            img = cand;
            break;
          }
        }
        if (next < frames.length) {
          const cand = cacheRef.current.get(frames[next]);
          if (cand && cand.complete && cand.naturalWidth > 0) {
            img = cand;
            break;
          }
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    syncCanvasDimensions();
    const cw = canvas.width;
    const ch = canvas.height;
    if (cw === 0 || ch === 0) return;

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    // Contain math ensures 100% of the supplied 16:9 product frame is always shown whole
    const scale = Math.min(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) / 2;
    const dy = (ch - dh) / 2;

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
    lastDrawnIdxRef.current = targetIdx;
    lastDrawnExactRef.current = isExactReady;
  };

  const scheduleDraw = (force = false) => {
    cancelAnimationFrame(rafIdRef.current);
    rafIdRef.current = requestAnimationFrame(() => {
      renderFrame(force);
    });
  };

  useImperativeHandle(ref, () => ({
    setProgress: (p: number) => {
      const clamped = Math.max(0, Math.min(1, p));
      progressRef.current = clamped;
      scheduleDraw(false);
    },
  }));

  // Observe canvas size & device orientation to keep sharp DPR scaling
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResizeOrOrientation = () => {
      if (syncCanvasDimensions()) {
        scheduleDraw(true);
      } else {
        scheduleDraw(true);
      }
    };

    const resizeObserver = new ResizeObserver(handleResizeOrOrientation);
    resizeObserver.observe(canvas);
    window.addEventListener('orientationchange', handleResizeOrOrientation);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('orientationchange', handleResizeOrOrientation);
      cancelAnimationFrame(rafIdRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  // Prioritize full-sequence streaming when chapter nears the viewport
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof IntersectionObserver === 'undefined') {
      setIsApproaching(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsApproaching(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px 0px' },
    );

    observer.observe(canvas);
    return () => observer.disconnect();
  }, [product.id]);

  // Load essential keyframes first, then stream dense frames cleanly
  useEffect(() => {
    let cancelled = false;
    progressRef.current = 0;
    lastDrawnIdxRef.current = -1;
    lastDrawnExactRef.current = false;

    const frames = product.frames;
    const priorityIndices = new Set<number>([0, frames.length - 1]);
    for (let i = 0; i < frames.length; i += 10) {
      priorityIndices.add(i);
    }

    const loadUrl = (url: string, idx: number, forceRedrawOnPriority?: boolean) => {
      const existing = cacheRef.current.get(url);
      if (existing && existing.complete && existing.naturalWidth > 0) {
        if (forceRedrawOnPriority && !cancelled) scheduleDraw(true);
        return Promise.resolve();
      }
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (cancelled) return resolve();
          cacheRef.current.set(url, img);
          const currentTargetIdx = Math.max(
            0,
            Math.min(
              Math.round(progressRef.current * (frames.length - 1)),
              frames.length - 1,
            ),
          );
          if (forceRedrawOnPriority || idx === currentTargetIdx) {
            scheduleDraw(true);
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = url;
      });
    };

    const runPriority = async () => {
      await Promise.all(
        Array.from(priorityIndices).map((i) =>
          loadUrl(frames[i], i, i === 0 || i === frames.length - 1),
        ),
      );
      if (!cancelled) {
        scheduleDraw(true);
        onReadyForRefresh?.();
      }
    };

    runPriority();
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafIdRef.current);
      cacheRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  // Stream remaining dense frames once chapter is approaching or visible
  useEffect(() => {
    if (!isApproaching) return;
    let cancelled = false;
    const frames = product.frames;
    const remaining: number[] = [];
    for (let i = 0; i < frames.length; i++) {
      if (!cacheRef.current.has(frames[i])) {
        remaining.push(i);
      }
    }

    const streamRest = async () => {
      const batchSize = 10;
      for (let i = 0; i < remaining.length; i += batchSize) {
        if (cancelled) break;
        const batch = remaining.slice(i, i + batchSize);
        await Promise.all(
          batch.map((idx) => {
            const url = frames[idx];
            if (cacheRef.current.has(url)) return Promise.resolve();
            return new Promise<void>((resolve) => {
              const img = new Image();
              img.decoding = 'async';
              img.onload = () => {
                if (cancelled) return resolve();
                cacheRef.current.set(url, img);
                const currentTargetIdx = Math.max(
                  0,
                  Math.min(
                    Math.round(progressRef.current * (frames.length - 1)),
                    frames.length - 1,
                  ),
                );
                if (idx === currentTargetIdx) {
                  scheduleDraw(true);
                }
                resolve();
              };
              img.onerror = () => resolve();
              img.src = url;
            });
          }),
        );
      }
    };

    streamRest();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isApproaching, product.id]);

  return (
    <canvas
      ref={canvasRef}
      width={1280}
      height={720}
      className="relative z-10 w-full h-full block"
      aria-label={`${product.brandName} ${product.name} animated showcase`}
    />
  );
});

interface ProductChapterProps {
  product: ScrollyProduct;
  index: number;
  total: number;
  isLast: boolean;
  theme: ChapterVisualTheme;
  isShortlisted: boolean;
  onNavigate: (path: string) => void;
  onToggleShortlist: (brandName: string) => void;
  onJumpToChapter: (idx: number) => void;
  registerTrigger: (idx: number, st: ScrollTrigger | null) => void;
  scheduleRefresh: () => void;
}

function ProductChapter({
  product,
  index,
  total,
  isLast,
  theme,
  isShortlisted,
  onNavigate,
  onToggleShortlist,
  onJumpToChapter,
  registerTrigger,
  scheduleRefresh,
}: ProductChapterProps) {
  const chapterRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);
  const ingredientLeftRef = useRef<HTMLDivElement | null>(null);
  const ingredientRightRef = useRef<HTMLDivElement | null>(null);
  const ingredientRingRef = useRef<SVGSVGElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<SequenceCanvasHandle | null>(null);

  useEffect(() => {
    const chapterEl = chapterRef.current;
    const viewportEl = viewportRef.current;
    const cardEl = cardRef.current;
    const textEl = textRef.current;
    if (!chapterEl || !viewportEl || !cardEl || !textEl) return;

    const ctx = gsap.context(() => {
      // Explicit 0% reset for every single chapter before ScrollTrigger attaches
      gsap.set(cardEl, { autoAlpha: 0.94, scale: 0.88, y: 24 });
      gsap.set(textEl, { autoAlpha: 0, y: 28 });
      if (ingredientLeftRef.current) {
        gsap.set(ingredientLeftRef.current, { autoAlpha: 0, scale: 0.65, x: -32, y: 24 });
      }
      if (ingredientRightRef.current) {
        gsap.set(ingredientRightRef.current, { autoAlpha: 0, scale: 0.65, x: 32, y: -24 });
      }
      if (ingredientRingRef.current) {
        gsap.set(ingredientRingRef.current, { autoAlpha: 0, scale: 0.72, rotate: -24 });
      }
      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, { scaleX: 0 });
      }
      canvasRef.current?.setProgress(0);

      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: {
          trigger: chapterEl,
          start: 'top top',
          end: () => (window.innerWidth < 768 ? '+=180%' : '+=240%'),
          pin: viewportEl,
          pinSpacing: true,
          scrub: 0.55,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          fastScrollEnd: true,
          onEnter: () => {
            canvasRef.current?.setProgress(0);
          },
          onEnterBack: () => {
            canvasRef.current?.setProgress(1);
          },
          onLeave: () => {
            canvasRef.current?.setProgress(1);
          },
          onLeaveBack: () => {
            canvasRef.current?.setProgress(0);
          },
          onUpdate: (self) => {
            // Strictly local 0 -> 1 progress for THIS chapter only
            const localProgress = self.progress;
            // Scrub all frames from 0% to 100% between local 3% and 70%, then hold final hero packaging frame
            const frameProgress = Math.max(0, Math.min(1, (localProgress - 0.03) / 0.67));
            canvasRef.current?.setProgress(frameProgress);

            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.02, localProgress)})`;
            }
          },
        },
      });

      registerTrigger(index, tl.scrollTrigger || null);

      // Phase 1 (0 -> 22): Entrance from center & independent ingredient entry
      tl.fromTo(
        cardEl,
        { autoAlpha: 0.94, scale: 0.88, y: 24 },
        { autoAlpha: 1, scale: 1, y: 0, duration: 22, ease: 'power2.out' },
        0,
      );

      if (ingredientLeftRef.current) {
        tl.fromTo(
          ingredientLeftRef.current,
          { autoAlpha: 0, scale: 0.65, x: -32, y: 24 },
          { autoAlpha: 0.85, scale: 1, x: 0, y: -10, duration: 24 },
          2,
        );
      }

      if (ingredientRightRef.current) {
        tl.fromTo(
          ingredientRightRef.current,
          { autoAlpha: 0, scale: 0.65, x: 32, y: -24 },
          { autoAlpha: 0.8, scale: 1, x: 0, y: 12, duration: 24 },
          4,
        );
      }

      if (ingredientRingRef.current) {
        tl.fromTo(
          ingredientRingRef.current,
          { autoAlpha: 0, scale: 0.72, rotate: -24 },
          { autoAlpha: 0.45, scale: 1, rotate: 18, duration: 50, ease: 'none' },
          4,
        );
      }

      // Phase 2 (20 -> 42): Product title, description, and CTAs animate into place
      tl.fromTo(
        textEl,
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, duration: 22, ease: 'power2.out' },
        20,
      );

      // Subtle continuous drift during reveal & hold (26 -> 84)
      if (ingredientLeftRef.current) {
        tl.to(
          ingredientLeftRef.current,
          { y: -24, x: 8, duration: 58, ease: 'sine.inOut' },
          26,
        );
      }
      if (ingredientRightRef.current) {
        tl.to(
          ingredientRightRef.current,
          { y: 24, x: -8, duration: 58, ease: 'sine.inOut' },
          26,
        );
      }

      // Phase 3 (70 -> 85): Hold finished composition at 100% reveal
      // Phase 4 (85 -> 100): Smooth exit for earlier chapters; hold full completion for final chapter
      if (!isLast) {
        tl.to(
          cardEl,
          { autoAlpha: 0, scale: 0.92, y: -26, duration: 15, ease: 'power2.in' },
          85,
        );
        tl.to(
          textEl,
          { autoAlpha: 0, y: -20, duration: 13, ease: 'power2.in' },
          85,
        );
        if (ingredientLeftRef.current) {
          tl.to(
            ingredientLeftRef.current,
            { autoAlpha: 0, scale: 0.75, y: -44, duration: 14, ease: 'power2.in' },
            85,
          );
        }
        if (ingredientRightRef.current) {
          tl.to(
            ingredientRightRef.current,
            { autoAlpha: 0, scale: 0.75, y: 44, duration: 14, ease: 'power2.in' },
            85,
          );
        }
        if (ingredientRingRef.current) {
          tl.to(
            ingredientRingRef.current,
            { autoAlpha: 0, scale: 1.12, duration: 14, ease: 'power2.in' },
            85,
          );
        }
      } else {
        tl.to(cardEl, { scale: 1, duration: 15 }, 85);
      }
    }, chapterRef);

    return () => {
      registerTrigger(index, null);
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id, index, isLast]);

  return (
    <article
      ref={chapterRef}
      aria-label={`Chapter ${index + 1}: ${product.brandName} ${product.name}`}
      className="relative w-full touch-pan-y"
      style={{
        background: `linear-gradient(180deg, ${theme.topBridge} 0%, ${theme.bg} 12%, ${theme.bg} 100%)`,
      }}
    >
      <div
        ref={viewportRef}
        className="relative h-[100dvh] supports-[height:100svh]:h-[100svh] w-full overflow-hidden touch-pan-y text-[#F5EBDD] flex flex-col justify-between"
      >
        {/* Atmospheric Radial Contrast Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,rgba(16,4,8,0.62)_100%)]"
        />

        {/* Subtle Chapter Ambient Glows */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-10">
          <div
            ref={ingredientLeftRef}
            className="absolute left-[4%] sm:left-[6%] top-[18%] sm:top-[22%] w-36 h-36 sm:w-64 sm:h-64 rounded-full blur-3xl opacity-45"
            style={{ backgroundColor: theme.orbPrimary }}
          />
          <div
            ref={ingredientRightRef}
            className="absolute right-[8%] sm:right-[26%] bottom-[12%] sm:bottom-[14%] w-40 h-40 sm:w-72 sm:h-72 rounded-full blur-3xl opacity-40"
            style={{ backgroundColor: theme.orbSecondary }}
          />
        </div>

        {/* Chapter Header Bar */}
        <div className="relative z-30 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 pt-[74px] sm:pt-20 pb-2 sm:pb-3 flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-6 shrink-0">
          <div className="space-y-0.5 flex items-center justify-between gap-3 md:block">
            <p className="font-sans text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
              Featured Products · {String(index + 1).padStart(2, '0')} of{' '}
              {String(total).padStart(2, '0')}
            </p>
            <p className="font-sans text-xs sm:text-sm font-normal text-[#D8CBC4] truncate max-w-[165px] sm:max-w-none">
              {product.brandName} — {product.name}
            </p>
          </div>

          {/* Mobile & Desktop Chapter Switcher Tabs */}
          <div
            role="tablist"
            aria-label="Jump to product chapter"
            className="flex items-center gap-1 bg-[#1C070E]/55 border border-[#F5EBDD]/12 rounded-sm p-1 overflow-x-auto max-w-full"
          >
            {scrollyProducts.map((item, tabIdx) => {
              const isCurrent = tabIdx === index;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => onJumpToChapter(tabIdx)}
                  className={`px-2.5 sm:px-3 py-1.5 min-h-[34px] sm:min-h-[32px] rounded-sm text-[11px] sm:text-xs font-medium tracking-[0.02em] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                    isCurrent
                      ? 'bg-[#C6A46A] text-[#260B13]'
                      : 'text-[#D8CBC4] hover:text-[#F5EBDD] hover:bg-[#F5EBDD]/10'
                  }`}
                >
                  <span className="font-mono tabular-nums mr-1.5 opacity-80">
                    {String(tabIdx + 1).padStart(2, '0')}
                  </span>
                  {item.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-Frame Split Cinema Stage */}
        <div className="relative z-20 flex-1 min-h-0 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 pb-2 sm:pb-6 flex items-center">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-6 lg:gap-10 items-center w-full">
            {/* Full-Frame 16:9 Product Sequence Viewport */}
            <div className="lg:col-span-8 flex items-center justify-center">
              <div
                ref={cardRef}
                className="relative w-full max-w-[min(100%,calc(30svh*16/9))] sm:max-w-[min(100%,calc(42svh*16/9))] lg:max-w-[min(100%,calc(64vh*16/9))] aspect-video rounded-md sm:rounded-lg overflow-hidden bg-black/35 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
                style={{ border: `1px solid ${theme.accentBorder}` }}
              >
                <img
                  src={product.frames[0]}
                  alt={`${product.brandName} ${product.name}`}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-contain"
                />
                <ProductSequenceCanvas
                  ref={canvasRef}
                  product={product}
                  onReadyForRefresh={scheduleRefresh}
                />
              </div>
            </div>

            {/* Chapter Editorial Story & Action Column */}
            <div ref={textRef} className="lg:col-span-4 space-y-2.5 sm:space-y-4">
              <div className="space-y-1 sm:space-y-2.5">
                <p className="font-sans text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
                  {String(index + 1).padStart(2, '0')} · {product.brandName}
                </p>
                <h2 className="font-display text-2xl sm:text-4xl xl:text-[44px] font-medium tracking-[-0.015em] text-[#F5EBDD] leading-[1.08]">
                  {product.name}
                </h2>
                <p className="font-sans text-[13px] sm:text-sm xl:text-[15px] text-[#D8CBC4] leading-[1.6] sm:leading-[1.7] line-clamp-3 sm:line-clamp-none">
                  {product.detailsSection.description}
                </p>
              </div>

              <p className="font-sans text-[11px] sm:text-xs text-[#C6A46A]/85 tracking-[0.02em]">
                {theme.ingredientLabels.join(' · ')}
              </p>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-1 sm:pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(`/brands/${product.brandSlug}/${product.productSlug}/`)
                  }
                  className="min-h-[40px] sm:min-h-[42px] inline-flex items-center gap-1.5 sm:gap-2 px-4 py-2 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] font-sans text-xs font-medium tracking-[0.03em] transition-colors duration-200 cursor-pointer whitespace-nowrap"
                >
                  <span>See Pack Details</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.4} />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate(`/brands/${product.brandSlug}/`)}
                  className="min-h-[40px] sm:min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-transparent hover:bg-[#42121F]/70 border border-[#F5EBDD]/20 hover:border-[#C6A46A]/55 text-[#F5EBDD] font-sans text-xs font-medium tracking-[0.02em] transition-colors duration-200 cursor-pointer whitespace-nowrap"
                >
                  <span>More from {product.brandName}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    trackQuoteRequestClick('scroll_showcase', [product.brandName]);
                    if (!isShortlisted) onToggleShortlist(product.brandName);
                    onNavigate(
                      `/enquire?brand=${encodeURIComponent(product.brandName)}&product=${encodeURIComponent(product.name)}`,
                    );
                  }}
                  className="min-h-[40px] sm:min-h-[42px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-sm text-[#D8CBC4] hover:text-[#F5EBDD] font-sans text-xs font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap"
                >
                  {isShortlisted ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#C6A46A]" strokeWidth={1.5} />
                      <span>Shortlisted</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>Ask About Stock</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Independent Chapter Scroll Progress Bar */}
        <div className="relative z-30 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-10 pb-3.5 sm:pb-5 shrink-0">
          <div className="h-px w-full bg-[#F5EBDD]/15 overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#C6A46A]"
              style={{ transform: 'scaleX(0.02)' }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductRevealShowcase({
  onNavigate,
  shortlistedBrands,
  onToggleShortlist,
}: ProductRevealShowcaseProps) {
  const chapterTriggersRef = useRef<Array<ScrollTrigger | null>>([]);
  const refreshTimeoutRef = useRef<number | null>(null);
  const lastViewportWidthRef = useRef<number>(
    typeof window !== 'undefined' ? window.innerWidth : 0,
  );

  // Only render simplified static view when user explicitly prefers reduced motion
  const [isSimplified, setIsSimplified] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const checkMode = () => setIsSimplified(mql.matches);
    checkMode();
    mql.addEventListener?.('change', checkMode);
    return () => mql.removeEventListener?.('change', checkMode);
  }, []);

  const scheduleRefresh = () => {
    if (refreshTimeoutRef.current !== null) {
      window.clearTimeout(refreshTimeoutRef.current);
    }
    refreshTimeoutRef.current = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 140);
  };

  useEffect(() => {
    if (isSimplified) return;

    const handleLoad = () => ScrollTrigger.refresh();
    const handleOrientation = () => {
      lastViewportWidthRef.current = window.innerWidth;
      scheduleRefresh();
    };
    const handleWidthResize = () => {
      // Ignore mobile vertical URL-bar height-only resizes to prevent scroll jitter
      if (Math.abs(window.innerWidth - lastViewportWidthRef.current) > 2) {
        lastViewportWidthRef.current = window.innerWidth;
        scheduleRefresh();
      }
    };

    window.addEventListener('load', handleLoad);
    window.addEventListener('orientationchange', handleOrientation);
    window.addEventListener('resize', handleWidthResize);
    document.fonts?.ready?.then(() => {
      ScrollTrigger.refresh();
    });

    const initialTimer = window.setTimeout(() => ScrollTrigger.refresh(), 200);

    return () => {
      window.removeEventListener('load', handleLoad);
      window.removeEventListener('orientationchange', handleOrientation);
      window.removeEventListener('resize', handleWidthResize);
      window.clearTimeout(initialTimer);
      if (refreshTimeoutRef.current !== null) {
        window.clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, [isSimplified]);

  const registerTrigger = (idx: number, st: ScrollTrigger | null) => {
    chapterTriggersRef.current[idx] = st;
  };

  const handleJumpToChapter = (idx: number) => {
    const item = scrollyProducts[idx];
    if (item) {
      trackScrollyProductSwitch(item.id, item.name, 'pill');
    }
    const st = chapterTriggersRef.current[idx];
    if (!st) return;
    // Land on the completed hero composition hold phase (74% local progress)
    const targetY = st.start + (st.end - st.start) * 0.74;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  if (isSimplified) {
    return (
      <section
        id="product-showcase"
        aria-label="Featured imported products showcase"
        className="py-16 sm:py-20 bg-[#260B13] text-[#F5EBDD]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
              Featured Products
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.015em]">
              A closer look at a few products we supply.
            </h2>
          </div>

          <div className="space-y-8">
            {scrollyProducts.map((product, idx) => {
              const isShortlisted = shortlistedBrands.includes(product.brandName);
              return (
                <article
                  key={product.id}
                  className="rounded-lg border border-[#F5EBDD]/12 overflow-hidden bg-[#42121F]/40"
                >
                  <div className="aspect-video w-full bg-black/30 overflow-hidden">
                    <img
                      src={product.keyframeSrc}
                      alt={`${product.brandName} ${product.name}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="space-y-1.5">
                      <p className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#C6A46A]">
                        0{idx + 1}. {product.brandName}
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.01em] text-[#F5EBDD]">
                        {product.name}
                      </h3>
                      <p className="font-sans text-sm text-[#D8CBC4] leading-[1.68]">
                        {product.detailsSection.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate(`/brands/${product.brandSlug}/${product.productSlug}/`)
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-[#C6A46A] text-[#260B13] font-sans text-xs font-medium tracking-[0.03em] cursor-pointer"
                      >
                        <span>View Product</span>
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.4} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onNavigate(`/brands/${product.brandSlug}/`)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-transparent border border-[#F5EBDD]/20 text-[#F5EBDD] font-sans text-xs font-medium cursor-pointer"
                      >
                        <span>More from {product.brandName}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleShortlist(product.brandName)}
                        className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-sm text-[#D8CBC4] hover:text-[#F5EBDD] font-sans text-xs font-medium cursor-pointer"
                      >
                        {isShortlisted ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#C6A46A]" strokeWidth={1.5} />
                            <span>Shortlisted</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>Enquire</span>
                          </>
                        )}
                      </button>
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

  return (
    <section
      id="product-showcase"
      aria-label="Scroll-driven product reveal chapters"
      className="relative w-full overflow-x-clip"
    >
      {scrollyProducts.map((product, idx) => (
        <ProductChapter
          key={product.id}
          product={product}
          index={idx}
          total={scrollyProducts.length}
          isLast={idx === scrollyProducts.length - 1}
          theme={CHAPTER_THEMES[idx] || CHAPTER_THEMES[0]}
          isShortlisted={shortlistedBrands.includes(product.brandName)}
          onNavigate={onNavigate}
          onToggleShortlist={onToggleShortlist}
          onJumpToChapter={handleJumpToChapter}
          registerTrigger={registerTrigger}
          scheduleRefresh={scheduleRefresh}
        />
      ))}
    </section>
  );
}
