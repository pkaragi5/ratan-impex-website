import { useEffect, useRef, useState } from 'react';
import type { SequenceShowcaseItem } from '../data/brands';

interface SequenceStageProps {
  sequences: SequenceShowcaseItem[];
  activeId: SequenceShowcaseItem['id'];
  onSelectSequence: (id: SequenceShowcaseItem['id']) => void;
}

export function SequenceStage({
  sequences,
  activeId,
  onSelectSequence,
}: SequenceStageProps) {
  const activeSeq = sequences.find((s) => s.id === activeId) || sequences[0];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const frameIndexRef = useRef<number>(0);
  const [hasCanvasPainted, setHasCanvasPainted] = useState(false);

  function renderCover(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    img: HTMLImageElement,
  ) {
    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) / 2;
    const dy = (ch - dh) / 2;
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frames = activeSeq.frames;
    const clamped = Math.max(0, Math.min(index, frames.length - 1));
    let img = cacheRef.current.get(frames[clamped]);

    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let offset = 1; offset < frames.length; offset++) {
        const prev = clamped - offset;
        const next = clamped + offset;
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

    if (!img || !img.complete || img.naturalWidth === 0) {
      const keyImg = cacheRef.current.get(activeSeq.keyframeSrc);
      if (keyImg && keyImg.complete && keyImg.naturalWidth > 0) {
        renderCover(ctx, canvas, keyImg);
        setHasCanvasPainted(true);
      }
      return;
    }

    renderCover(ctx, canvas, img);
    setHasCanvasPainted(true);
  };

  useEffect(() => {
    let cancelled = false;
    frameIndexRef.current = 0;
    setHasCanvasPainted(false);

    // Immediately clear previous product frame from canvas so zero remnants remain
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }

    const loadUrl = (url: string, priorityDraw?: boolean) => {
      const existing = cacheRef.current.get(url);
      if (existing && existing.complete) {
        if (!cancelled && priorityDraw) {
          drawFrame(frameIndexRef.current);
        }
        return Promise.resolve();
      }
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          cacheRef.current.set(url, img);
          if (!cancelled && priorityDraw) {
            drawFrame(frameIndexRef.current);
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = url;
      });
    };

    const loadSequence = async () => {
      await Promise.all([
        loadUrl(activeSeq.keyframeSrc, true),
        loadUrl(activeSeq.frames[0], true),
      ]);

      const batchSize = 12;
      for (let i = 0; i < activeSeq.frames.length; i += batchSize) {
        if (cancelled) break;
        const slice = activeSeq.frames.slice(i, i + batchSize);
        await Promise.all(slice.map((u) => loadUrl(u)));
      }
    };

    loadSequence();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSeq.id]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const frameIntervalMs = 1000 / 24;

    const step = (now: number) => {
      const delta = now - lastTime;
      if (delta >= frameIntervalMs) {
        lastTime = now - (delta % frameIntervalMs);
        const next = (frameIndexRef.current + 1) % activeSeq.frames.length;
        frameIndexRef.current = next;
        drawFrame(next);
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSeq.id]);

  return (
    <div className="space-y-4">
      <div
        className="relative w-full aspect-video rounded-lg overflow-hidden border border-[#C6A46A]/25 shadow-2xl"
        style={{ backgroundColor: activeSeq.surfaceTint }}
      >
        {!hasCanvasPainted && (
          <img
            key={activeSeq.keyframeSrc}
            src={activeSeq.keyframeSrc}
            alt={`${activeSeq.brandName} ${activeSeq.productTitle}`}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className="relative z-10 w-full h-full block"
          aria-label={`${activeSeq.brandName} ${activeSeq.productTitle} product sequence`}
        />
      </div>

      {sequences.length > 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {sequences.map((seq) => {
            const isSelected = seq.id === activeSeq.id;
            return (
              <button
                key={seq.id}
                type="button"
                onClick={() => onSelectSequence(seq.id)}
                className={`text-left px-3.5 py-2.5 rounded-sm border transition-colors duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-[#260B13] text-[#F5EBDD] border-[#C6A46A]'
                    : 'bg-white text-[#260B13] border-[#E7DDD1] hover:border-[#C6A46A] hover:bg-[#FAF7F2]'
                }`}
              >
                <span
                  className={`block type-kicker-sm ${
                    isSelected ? 'text-[#C6A46A]' : 'text-[#9C7B42]'
                  }`}
                >
                  {seq.brandName}
                </span>
                <span className="block type-btn truncate mt-0.5">
                  {seq.productTitle}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
