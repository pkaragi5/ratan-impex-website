import { useEffect, useRef, useState } from 'react';
import { useScroll } from 'motion/react';
import type { ScrollyProduct } from '../data/scrollyProducts';
import { ProductTextOverlays } from './ProductTextOverlays';

interface ProductBottleScrollProps {
  product: ScrollyProduct;
}

export function ProductBottleScroll({ product }: ProductBottleScrollProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const currentFrameRef = useRef<number>(0);
  const lastDrawnIdxRef = useRef<number>(-1);
  const lastDrawnExactRef = useRef<boolean>(false);
  const rafRef = useRef<number>(0);
  const [isApproaching, setIsApproaching] = useState<boolean>(false);
  const [hasCanvasPainted, setHasCanvasPainted] = useState<boolean>(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const drawFrame = (targetIdx: number, force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frames = product.frames;
    const clamped = Math.max(0, Math.min(targetIdx, frames.length - 1));
    currentFrameRef.current = clamped;

    const exactImg = cacheRef.current.get(frames[clamped]);
    const isExactReady = Boolean(exactImg && exactImg.complete && exactImg.naturalWidth > 0);

    if (
      !force &&
      clamped === lastDrawnIdxRef.current &&
      (lastDrawnExactRef.current || !isExactReady)
    ) {
      return;
    }

    // Pick exact decoded frame or nearest decoded frame so canvas never blanks
    let img: HTMLImageElement | undefined = isExactReady ? exactImg : undefined;
    if (!img) {
      for (let offset = 1; offset < frames.length; offset++) {
        const prevIdx = clamped - offset;
        const nextIdx = clamped + offset;
        if (prevIdx >= 0) {
          const candidate = cacheRef.current.get(frames[prevIdx]);
          if (candidate && candidate.complete && candidate.naturalWidth > 0) {
            img = candidate;
            break;
          }
        }
        if (nextIdx < frames.length) {
          const candidate = cacheRef.current.get(frames[nextIdx]);
          if (candidate && candidate.complete && candidate.naturalWidth > 0) {
            img = candidate;
            break;
          }
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const displayW = canvas.clientWidth;
    const displayH = canvas.clientHeight;
    if (displayW === 0 || displayH === 0) return;

    const targetW = Math.round(displayW * dpr);
    const targetH = Math.round(displayH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    // Contain framing keeps 100% of packaging visible on portrait mobile and desktop screens
    const scale = Math.min(targetW / iw, targetH / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (targetW - dw) / 2;
    const dy = (targetH - dh) / 2;

    ctx.clearRect(0, 0, targetW, targetH);
    ctx.drawImage(img, dx, dy, dw, dh);
    lastDrawnIdxRef.current = clamped;
    lastDrawnExactRef.current = isExactReady;
    setHasCanvasPainted(true);
  };

  // Prioritize dense sequence preloading when showcase approaches viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsApproaching(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIsApproaching(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [product.id]);

  // Phase 1: Essential keyframes immediately
  useEffect(() => {
    let cancelled = false;
    currentFrameRef.current = 0;
    lastDrawnIdxRef.current = -1;
    lastDrawnExactRef.current = false;
    setHasCanvasPainted(false);

    // Clear previous product frame immediately so zero remnants linger during product switch
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }

    const frames = product.frames;
    const loadImage = (url: string, idx: number, forceDraw?: boolean) => {
      const existing = cacheRef.current.get(url);
      if (existing && existing.complete && existing.naturalWidth > 0) {
        if (!cancelled && (forceDraw || idx === currentFrameRef.current)) {
          drawFrame(currentFrameRef.current, true);
        }
        return Promise.resolve();
      }

      return new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (cancelled) return resolve();
          cacheRef.current.set(url, img);
          if (forceDraw || idx === currentFrameRef.current) {
            drawFrame(currentFrameRef.current, true);
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = url;
      });
    };

    const preloadPriority = async () => {
      const prioritySet = new Set<number>([0, frames.length - 1]);
      for (let i = 0; i < frames.length; i += 10) {
        prioritySet.add(i);
      }
      await Promise.all(
        Array.from(prioritySet).map((idx) =>
          loadImage(frames[idx], idx, idx === 0 || idx === frames.length - 1),
        ),
      );
    };

    preloadPriority();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafRef.current);
      cacheRef.current.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  // Phase 2: Stream remaining dense frames cleanly when in or near viewport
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

    const stream = async () => {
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
                if (idx === currentFrameRef.current) {
                  drawFrame(currentFrameRef.current, true);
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

    stream();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isApproaching, product.id]);

  // Subscribe to Motion scrollYProgress + ResizeObserver + orientationchange
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      drawFrame(product.frames.length - 1, true);
      return;
    }

    const unsubscribe = scrollYProgress.on('change', (latest) => {
      const idx = Math.round(latest * (product.frames.length - 1));
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        drawFrame(idx, false);
      });
    });

    const handleResize = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        drawFrame(currentFrameRef.current, true);
      });
    };

    const canvas = canvasRef.current;
    const resizeObserver = canvas ? new ResizeObserver(handleResize) : null;
    if (canvas && resizeObserver) {
      resizeObserver.observe(canvas);
    }
    window.addEventListener('orientationchange', handleResize);

    return () => {
      unsubscribe();
      resizeObserver?.disconnect();
      window.removeEventListener('orientationchange', handleResize);
      cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id, scrollYProgress]);

  return (
    <section
      ref={containerRef}
      aria-label={`${product.name} scrollytelling showcase`}
      className="relative h-[380vh] md:h-[480vh] touch-pan-y"
      style={{ background: product.gradient }}
    >
      <div className="sticky top-0 h-[100dvh] supports-[height:100svh]:h-[100svh] w-full overflow-hidden touch-pan-y flex items-center justify-center">
        {/* Instant base image shown strictly until the first canvas frame paints */}
        {!hasCanvasPainted && (
          <img
            key={product.frames[0]}
            src={product.frames[0]}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-contain"
          />
        )}

        <canvas
          ref={canvasRef}
          className="relative z-10 w-full h-full block"
          aria-label={`Interactive scroll sequence for ${product.name}`}
        />

        <ProductTextOverlays product={product} scrollYProgress={scrollYProgress} />
      </div>
    </section>
  );
}
