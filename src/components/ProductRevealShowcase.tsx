import {
  useEffect,
  useRef,
  useState,
} from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { scrollyProducts, type ScrollyProduct } from '../data/scrollyProducts';
import { trackQuoteRequestClick } from '../utils/analytics';

interface ProductRevealShowcaseProps {
  onNavigate: (path: string) => void;
  shortlistedBrands: string[];
  onToggleShortlist: (brandName: string) => void;
}

interface SequencePalette {
  categoryLabel: string;
  bgColor: string;
  orbPrimary: string;
  orbSecondary: string;
}

const SEQUENCE_PALETTES: Record<string, SequencePalette> = {
  'coco-royal-red-grape': {
    categoryLabel: 'Beverages',
    bgColor: '#2D0B18',
    orbPrimary: 'rgba(182, 34, 78, 0.24)',
    orbSecondary: 'rgba(198, 164, 106, 0.16)',
  },
  'chiko-cream-fudge': {
    categoryLabel: 'Confectionery',
    bgColor: '#311610',
    orbPrimary: 'rgba(206, 142, 66, 0.22)',
    orbSecondary: 'rgba(66, 18, 31, 0.38)',
  },
  'julies-lemond-cheddar': {
    categoryLabel: 'Biscuits & Savoury',
    bgColor: '#2C170E',
    orbPrimary: 'rgba(217, 152, 54, 0.20)',
    orbSecondary: 'rgba(66, 18, 31, 0.42)',
  },
  'captain-dolphin-assorted-jelly': {
    categoryLabel: 'Confectionery & Jellies',
    bgColor: '#1F111E',
    orbPrimary: 'rgba(127, 224, 196, 0.16)',
    orbSecondary: 'rgba(198, 164, 106, 0.15)',
  },
};

const TARGET_FPS = 24;
const FRAME_INTERVAL_MS = 1000 / TARGET_FPS;
const KEYFRAME_STRIDE = 16;
const LOOKAHEAD_FRAMES = 20;
const MAX_CACHED_FRAMES_PER_SEQ = 60;
const MAX_CONCURRENT_FETCHES = 4;

export function ProductRevealShowcase({
  onNavigate,
  shortlistedBrands,
  onToggleShortlist,
}: ProductRevealShowcaseProps) {
  const sequences: ScrollyProduct[] = scrollyProducts;
  const seqCount = sequences.length;

  const [centeredIndex, setCenteredIndex] = useState<number>(0);
  const [isInViewport, setIsInViewport] = useState<boolean>(false);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Two seamless track copies [copy 0, copy 1], each holding seqCount canvas refs
  const canvasRefs = useRef<(HTMLCanvasElement | null)[][]>([
    new Array(seqCount).fill(null),
    new Array(seqCount).fill(null),
  ]);

  // Shared decoded frame image caches (keyed by sequence index so copy 0 & copy 1 share memory/requests)
  const cachesRef = useRef<Map<string, HTMLImageElement>[]>(
    sequences.map(() => new Map()),
  );
  const inFlightRef = useRef<Set<string>[]>(sequences.map(() => new Set()));
  const frameIndicesRef = useRef<number[]>(sequences.map(() => 0));
  const lastDrawnFrameRef = useRef<number[]>(sequences.map(() => -1));
  const offsetPxRef = useRef<number>(0);
  const tileWidthRef = useRef<number>(0);
  const viewportWidthRef = useRef<number>(1280);
  const centeredIndexRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(true);

  const setCanvasRef =
    (copyIdx: 0 | 1, seqIdx: number) => (el: HTMLCanvasElement | null) => {
      canvasRefs.current[copyIdx][seqIdx] = el;
    };

  // Observe reduced-motion preference & browser tab visibility
  useEffect(() => {
    isMountedRef.current = true;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => setReducedMotion(mql.matches);
    onMotionChange();
    mql.addEventListener?.('change', onMotionChange);

    const onVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      isMountedRef.current = false;
      mql.removeEventListener?.('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // Gate loading & playback until showcase nears viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setIsInViewport(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '320px 0px', threshold: 0.01 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Keep layout metrics (tile width & viewport width) accurate on resize without per-frame DOM reads
  useEffect(() => {
    const viewportEl = viewportRef.current;
    const trackEl = trackRef.current;
    if (!viewportEl || !trackEl) return;

    const measure = () => {
      viewportWidthRef.current = viewportEl.clientWidth || window.innerWidth || 1280;
      const firstTile = trackEl.firstElementChild as HTMLElement | null;
      if (firstTile) {
        const nextTileWidth = firstTile.getBoundingClientRect().width;
        if (nextTileWidth > 0) {
          tileWidthRef.current = nextTileWidth;
          const cycleWidth = nextTileWidth * seqCount;
          if (cycleWidth > 0 && offsetPxRef.current >= cycleWidth) {
            offsetPxRef.current = offsetPxRef.current % cycleWidth;
          }
        }
      }
    };

    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(viewportEl);
    ro?.observe(trackEl);
    window.addEventListener('orientationchange', measure);

    return () => {
      ro?.disconnect();
      window.removeEventListener('orientationchange', measure);
    };
  }, [seqCount]);

  // Draw a specific sequence frame (or nearest decoded frame) onto visible copy canvases
  const drawSequenceCanvas = (seqIdx: number, copyMask: number, force = false) => {
    const seq = sequences[seqIdx];
    const frames = seq.frames;
    const cache = cachesRef.current[seqIdx];
    const targetIdx = Math.max(0, Math.min(frameIndicesRef.current[seqIdx], frames.length - 1));

    let img = cache.get(frames[targetIdx]);
    const isExactReady = Boolean(img && img.complete && img.naturalWidth > 0);
    if (!isExactReady) {
      img = undefined;
      for (let offset = 1; offset < frames.length; offset++) {
        const prev = targetIdx - offset;
        const next = targetIdx + offset;
        if (prev >= 0) {
          const cand = cache.get(frames[prev]);
          if (cand && cand.complete && cand.naturalWidth > 0) {
            img = cand;
            break;
          }
        }
        if (next < frames.length) {
          const cand = cache.get(frames[next]);
          if (cand && cand.complete && cand.naturalWidth > 0) {
            img = cand;
            break;
          }
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let drew = false;

    for (const copyIdx of [0, 1] as const) {
      if ((copyMask & (1 << copyIdx)) === 0) continue;
      const canvas = canvasRefs.current[copyIdx][seqIdx];
      if (!canvas) continue;
      const displayW = canvas.clientWidth;
      const displayH = canvas.clientHeight;
      if (displayW === 0 || displayH === 0) continue;

      const targetW = Math.round(displayW * dpr);
      const targetH = Math.round(displayH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      } else if (!force && lastDrawnFrameRef.current[seqIdx] === targetIdx && isExactReady) {
        // Still redraw only if canvas hasn't rendered this frame yet
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) continue;

      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const scale = Math.max(targetW / iw, targetH / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (targetW - dw) / 2;
      const dy = (targetH - dh) / 2;

      ctx.drawImage(img, dx, dy, dw, dh);
      drew = true;
    }

    if (drew && isExactReady) {
      lastDrawnFrameRef.current[seqIdx] = targetIdx;
    }
  };

  // Preload priority sparse keyframes on approach, then maintain a bounded rolling lookahead window
  const ensureLookaheadLoaded = (seqIdx: number, startIdx: number) => {
    const seq = sequences[seqIdx];
    const frames = seq.frames;
    const cache = cachesRef.current[seqIdx];
    const inFlight = inFlightRef.current[seqIdx];

    // Prune non-keyframe entries far behind playhead to keep mobile memory bounded
    if (cache.size > MAX_CACHED_FRAMES_PER_SEQ) {
      for (let i = 0; i < frames.length; i++) {
        if (cache.size <= MAX_CACHED_FRAMES_PER_SEQ) break;
        if (i === 0 || i === frames.length - 1 || i % KEYFRAME_STRIDE === 0) continue;
        const distForward = (i - startIdx + frames.length) % frames.length;
        if (distForward > LOOKAHEAD_FRAMES + 6) {
          cache.delete(frames[i]);
        }
      }
    }

    const requestUrl = (url: string, frameIndex?: number) => {
      if (cache.has(url) || inFlight.has(url)) return;
      if (inFlight.size >= MAX_CONCURRENT_FETCHES) return;
      inFlight.add(url);
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        inFlight.delete(url);
        if (!isMountedRef.current) return;
        cache.set(url, img);
        if (frameIndex !== undefined && Math.abs(frameIndex - frameIndicesRef.current[seqIdx]) <= 2) {
          drawSequenceCanvas(seqIdx, 0b11, true);
        }
      };
      img.onerror = () => {
        inFlight.delete(url);
      };
      img.src = url;
    };

    // Priority: frame 0 + upcoming rolling window
    for (let step = 0; step <= LOOKAHEAD_FRAMES; step++) {
      if (inFlight.size >= MAX_CONCURRENT_FETCHES) break;
      const idx = (startIdx + step) % frames.length;
      requestUrl(frames[idx], idx);
    }
  };

  // Initial lightweight keyframe warm-up when approaching viewport
  useEffect(() => {
    if (!isInViewport) return;

    sequences.forEach((seq, seqIdx) => {
      const cache = cachesRef.current[seqIdx];
      const frames = seq.frames;
      const initialIndices = new Set<number>([0, frames.length - 1]);
      for (let i = 0; i < frames.length; i += KEYFRAME_STRIDE) {
        initialIndices.add(i);
      }

      initialIndices.forEach((idx) => {
        const url = frames[idx];
        if (cache.has(url)) return;
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (!isMountedRef.current) return;
          cache.set(url, img);
          if (idx === 0 || idx === frameIndicesRef.current[seqIdx]) {
            drawSequenceCanvas(seqIdx, 0b11, true);
          }
        };
        img.src = url;
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInViewport]);

  // Unified right-to-left horizontal track + 24fps chronological frame playback loop
  useEffect(() => {
    if (!isInViewport || isTabHidden || reducedMotion) return;

    let rafId = 0;
    let lastTimestamp = performance.now();
    let frameAccumulatorMs = 0;

    const tick = (now: number) => {
      const deltaMs = Math.min(now - lastTimestamp, 64);
      lastTimestamp = now;
      frameAccumulatorMs += deltaMs;

      const trackEl = trackRef.current;
      const tileW = tileWidthRef.current;
      const viewW = viewportWidthRef.current;
      const cycleW = tileW * seqCount;

      if (trackEl && tileW > 0 && cycleW > 0) {
        const speedPxPerSec = viewW < 640 ? 54 : 74;
        offsetPxRef.current += (speedPxPerSec * deltaMs) / 1000;
        if (offsetPxRef.current >= cycleW) {
          offsetPxRef.current -= cycleW;
        }
        trackEl.style.transform = `translate3d(${(-offsetPxRef.current).toFixed(2)}px, 0, 0)`;

        // Track which product sequence sits near center of viewport (throttled state updates)
        const centerOffset = (offsetPxRef.current + viewW * 0.5) % cycleW;
        const nextCentered = Math.floor(centerOffset / tileW) % seqCount;
        if (nextCentered !== centeredIndexRef.current) {
          centeredIndexRef.current = nextCentered;
          setCenteredIndex(nextCentered);
        }
      }

      if (frameAccumulatorMs >= FRAME_INTERVAL_MS) {
        const steps = Math.min(3, Math.floor(frameAccumulatorMs / FRAME_INTERVAL_MS));
        frameAccumulatorMs = frameAccumulatorMs % FRAME_INTERVAL_MS;

        for (let seqIdx = 0; seqIdx < seqCount; seqIdx++) {
          let copyMask = 0;
          if (tileW > 0) {
            for (const copyIdx of [0, 1] as const) {
              const left = (copyIdx * seqCount + seqIdx) * tileW - offsetPxRef.current;
              const right = left + tileW;
              if (right > -220 && left < viewW + 220) {
                copyMask |= 1 << copyIdx;
              }
            }
          } else {
            copyMask = 0b11;
          }

          if (copyMask !== 0) {
            const totalFrames = sequences[seqIdx].frames.length;
            const nextFrame = (frameIndicesRef.current[seqIdx] + steps) % totalFrames;
            frameIndicesRef.current[seqIdx] = nextFrame;
            ensureLookaheadLoaded(seqIdx, nextFrame);
            drawSequenceCanvas(seqIdx, copyMask);
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isInViewport, isTabHidden, reducedMotion, seqCount]);

  const activeSeq = sequences[centeredIndex] || sequences[0];
  const activePalette =
    SEQUENCE_PALETTES[activeSeq.id] || SEQUENCE_PALETTES['coco-royal-red-grape'];
  const isShortlisted = shortlistedBrands.includes(activeSeq.brandName);

  const renderTile = (seq: ScrollyProduct, seqIdx: number, copyIdx: 0 | 1) => (
    <div
      key={`${copyIdx}-${seq.id}`}
      role="button"
      tabIndex={copyIdx === 0 ? 0 : -1}
      aria-hidden={copyIdx === 1}
      aria-label={copyIdx === 0 ? `View ${seq.brandName} ${seq.name}` : undefined}
      onClick={() => onNavigate(`/our-products/${seq.brandSlug}/${seq.productSlug}/`)}
      onKeyDown={(e) => {
        if (copyIdx === 0 && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onNavigate(`/our-products/${seq.brandSlug}/${seq.productSlug}/`);
        }
      }}
      className="group relative shrink-0 w-[82vw] sm:w-[64vw] md:w-[52vw] lg:w-[44vw] max-w-[760px] aspect-video overflow-hidden bg-[#19060C] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C6A46A]"
    >
      {/* Zero-blank keyframe poster beneath active sequence canvas */}
      <img
        src={seq.keyframeSrc}
        alt={`${seq.brandName} — ${seq.name}`}
        loading="eager"
        decoding="async"
        draggable={false}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover select-none"
      />

      <canvas
        ref={setCanvasRef(copyIdx, seqIdx)}
        className="relative z-10 w-full h-full block pointer-events-none"
        aria-hidden="true"
      />

      {/* Subtle soft edge feathering so adjacent product sequences flow without hard cuts */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#19060C]/45 to-transparent z-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[#19060C]/45 to-transparent z-20"
      />
    </div>
  );

  return (
    <section
      id="product-showcase"
      ref={sectionRef}
      aria-label="Featured Ratan Impex product showcase"
      className="relative w-full overflow-x-clip py-14 sm:py-20 lg:py-24 text-[#F5EBDD] transition-colors duration-700"
      style={{ backgroundColor: activePalette.bgColor }}
    >
      {/* Adaptive Atmospheric Contrast Scrim & Subtle Rim Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_75%_at_50%_46%,transparent_32%,rgba(16,4,8,0.68)_100%)]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 right-[8%] w-[min(560px,80vw)] h-[360px] rounded-full blur-3xl opacity-55 transition-colors duration-700"
        style={{ backgroundColor: activePalette.orbPrimary }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[6%] w-[min(460px,70vw)] h-[280px] rounded-full blur-3xl opacity-45 transition-colors duration-700"
        style={{ backgroundColor: activePalette.orbSecondary }}
      />

      <div className="relative z-10 space-y-8 sm:space-y-10">
        {/* Clean Editorial Section Intro (Preserved) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
        </div>

        {/* Continuous Right-to-Left Horizontal Video-Frame Playback Track */}
        <div
          ref={viewportRef}
          className="relative w-full overflow-hidden touch-pan-y border-y border-[#C6A46A]/22 bg-[#19060C] shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
        >
          {/* Subtle viewport edge vignettes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#19060C]/75 to-transparent z-30"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#19060C]/75 to-transparent z-30"
          />

          <div
            ref={trackRef}
            className="flex flex-nowrap w-max items-stretch gap-0 will-change-transform"
          >
            {sequences.map((seq, idx) => renderTile(seq, idx, 0))}
            {sequences.map((seq, idx) => renderTile(seq, idx, 1))}
          </div>
        </div>

        {/* Synced Active Sequence Details & Direct Trade Actions (Preserved Typography & Actions) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-1">
            <div className="space-y-2 max-w-2xl">
              <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#C6A46A]">
                {activePalette.categoryLabel} · {activeSeq.brandName}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.015em] text-[#F5EBDD] leading-[1.12]">
                {activeSeq.name}
              </h3>
              <p className="font-sans text-sm sm:text-[15px] text-[#D8CBC4] leading-[1.68]">
                {activeSeq.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onNavigate(`/our-products/${activeSeq.brandSlug}/${activeSeq.productSlug}/`)
                }
                className="min-h-[42px] inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] font-sans text-xs sm:text-[13px] font-medium tracking-[0.03em] transition-colors duration-200 cursor-pointer whitespace-nowrap"
              >
                <span>See Pack Details</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>

              <button
                type="button"
                onClick={() => onNavigate(`/our-products/${activeSeq.brandSlug}/`)}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-transparent hover:bg-[#42121F]/70 border border-[#F5EBDD]/22 hover:border-[#C6A46A]/55 text-[#F5EBDD] font-sans text-xs sm:text-[13px] font-medium tracking-[0.02em] transition-colors duration-200 cursor-pointer whitespace-nowrap"
              >
                <span>More from {activeSeq.brandName}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  trackQuoteRequestClick('product_slider', [activeSeq.brandName]);
                  if (!isShortlisted) onToggleShortlist(activeSeq.brandName);
                  onNavigate(
                    `/enquire?brand=${encodeURIComponent(activeSeq.brandName)}&product=${encodeURIComponent(activeSeq.name)}`,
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
