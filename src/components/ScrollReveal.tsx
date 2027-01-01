import { memo, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  useTransform,
  type MotionValue,
} from 'motion/react';
import {
  gsap,
  useGsapReducedMotion,
} from '../utils/gsapMotion';

export function usePrefersReducedMotion(): boolean {
  return useGsapReducedMotion();
}

function normalizeRange(range?: [number, number]): [number, number] {
  const start = range ? Math.max(0, Math.min(0.98, range[0])) : 0;
  const end = range ? Math.max(start + 0.02, Math.min(1, range[1])) : 1;
  return [start, end];
}

export interface ScrollScrubItemProps {
  progress?: MotionValue<number>;
  range?: [number, number];
  yFrom?: number;
  yTo?: number;
  xFrom?: number;
  xTo?: number;
  scaleFrom?: number;
  scaleTo?: number;
  opacityFrom?: number;
  opacityTo?: number;
  className?: string;
  children: ReactNode;
}

/**
 * GSAP ScrollTrigger scroll reveal container with smooth, reversible motion.
 * Supports optional MotionValue scrub progress for legacy callers while routing
 * standard scroll reveals cleanly through GSAP + ScrollTrigger.
 */
export const ScrollScrubItem = memo(function ScrollScrubItem({
  progress,
  range,
  yFrom = 24,
  yTo = 0,
  xFrom = 0,
  xTo = 0,
  scaleFrom = 1,
  scaleTo = 1,
  opacityFrom = 0.08,
  opacityTo = 1,
  className = '',
  children,
}: ScrollScrubItemProps) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = elRef.current;
    if (!el || reducedMotion) return;

    if (progress) {
      const [start, end] = normalizeRange(range);
      const apply = (latest: number) => {
        const raw = (latest - start) / Math.max(0.01, end - start);
        const t = raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
        const eased = 1 - Math.pow(1 - t, 2.2);
        const y = yFrom + (yTo - yFrom) * eased;
        const x = xFrom + (xTo - xFrom) * eased;
        const scale = scaleFrom + (scaleTo - scaleFrom) * eased;
        const opacity = opacityFrom + (opacityTo - opacityFrom) * eased;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
      };
      apply(progress.get());
      return progress.on('change', apply);
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          opacity: opacityFrom,
          y: yFrom,
          x: xFrom,
          scale: scaleFrom,
        },
        {
          opacity: opacityTo,
          y: yTo,
          x: xTo,
          scale: scaleTo,
          duration: 0.72,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            end: 'bottom 12%',
            toggleActions: 'play reverse play reverse',
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [
    opacityFrom,
    opacityTo,
    progress,
    range,
    reducedMotion,
    scaleFrom,
    scaleTo,
    xFrom,
    xTo,
    yFrom,
    yTo,
  ]);

  return (
    <div ref={elRef} className={className}>
      {children}
    </div>
  );
});

export interface ScrollScrubMaskLineProps {
  progress?: MotionValue<number>;
  range?: [number, number];
  delay?: number;
  className?: string;
  asBlock?: boolean;
  children: ReactNode;
}

/**
 * GSAP-powered typographic baseline reveal.
 */
export const ScrollScrubMaskLine = memo(function ScrollScrubMaskLine({
  progress,
  range,
  delay = 0,
  className = '',
  asBlock = true,
  children,
}: ScrollScrubMaskLineProps) {
  const innerRef = useRef<HTMLSpanElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = innerRef.current;
    if (!el || reducedMotion) return;

    if (progress) {
      const [start, end] = normalizeRange(range);
      const apply = (latest: number) => {
        const raw = (latest - start) / Math.max(0.01, end - start);
        const t = raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
        const eased = 1 - Math.pow(1 - t, 2.2);
        const yPct = (1 - eased) * 100;
        el.style.transform = `translate3d(0, ${yPct.toFixed(2)}%, 0)`;
        el.style.opacity = (0.05 + 0.95 * eased).toFixed(3);
      };
      apply(progress.get());
      return progress.on('change', apply);
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { yPercent: 100, opacity: 0.04 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          delay,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: 'top 90%',
            end: 'bottom 12%',
            toggleActions: 'play reverse play reverse',
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [delay, progress, range, reducedMotion]);

  if (reducedMotion) {
    return (
      <span className={`${asBlock ? 'block' : 'inline-block'} ${className}`}>
        {children}
      </span>
    );
  }

  return (
    <span
      className={`${asBlock ? 'block' : 'inline-block'} overflow-hidden pb-[0.08em] -mb-[0.08em] ${className}`}
    >
      <span ref={innerRef} className="block">
        {children}
      </span>
    </span>
  );
});

export interface ScrollScrubRuleProps {
  progress?: MotionValue<number>;
  range?: [number, number];
  className?: string;
}

/**
 * GSAP horizontal rule draw anchored left-to-right.
 */
export const ScrollScrubRule = memo(function ScrollScrubRule({
  progress,
  range,
  className = '',
}: ScrollScrubRuleProps) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = elRef.current;
    if (!el || reducedMotion) return;

    if (progress) {
      const [start, end] = normalizeRange(range);
      const apply = (latest: number) => {
        const raw = (latest - start) / Math.max(0.01, end - start);
        const t = raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
        const scale = 0.08 + 0.92 * t;
        el.style.transform = `scaleX(${scale.toFixed(4)})`;
        el.style.opacity = (0.25 + 0.75 * t).toFixed(3);
      };
      apply(progress.get());
      return progress.on('change', apply);
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scaleX: 0.08, opacity: 0.25, transformOrigin: 'left center' },
        {
          scaleX: 1,
          opacity: 1,
          duration: 0.7,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            end: 'bottom 15%',
            toggleActions: 'play reverse play reverse',
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [progress, range, reducedMotion]);

  return (
    <div
      ref={elRef}
      style={reducedMotion ? undefined : { transformOrigin: 'left center' }}
      className={className}
    />
  );
});

export interface ScrollScrubCounterProps {
  progress?: MotionValue<number>;
  range?: [number, number];
  from?: number;
  target: number;
  suffix?: string;
}

/**
 * GSAP ScrollTrigger-backed counter. Supports scrubbed progress or automatic
 * ScrollTrigger count-up with reverse playback.
 */
export const ScrollScrubCounter = memo(function ScrollScrubCounter({
  progress,
  range,
  from = 0,
  target,
  suffix = '',
}: ScrollScrubCounterProps) {
  const reducedMotion = usePrefersReducedMotion();
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    if (reducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    if (progress) {
      const [start, end] = normalizeRange(range);
      const updateValue = (latest: number) => {
        const raw = (latest - start) / Math.max(0.01, end - start);
        const t = raw <= 0 ? 0 : raw >= 1 ? 1 : raw;
        const eased = 1 - Math.pow(1 - t, 1.85);
        const current = Math.round(from + (target - from) * eased);
        const formatted = `${current}${suffix}`;
        if (el.textContent !== formatted) {
          el.textContent = formatted;
        }
      };
      updateValue(progress.get());
      return progress.on('change', updateValue);
    }

    const proxy = { value: from };
    el.textContent = `${from}${suffix}`;
    const ctx = gsap.context(() => {
      gsap.to(proxy, {
        value: target,
        duration: 1.05,
        ease: 'power3.out',
        onUpdate: () => {
          const next = `${Math.round(proxy.value)}${suffix}`;
          if (el.textContent !== next) el.textContent = next;
        },
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          end: 'bottom 10%',
          toggleActions: 'play reverse play reverse',
        },
      });
    }, el);

    return () => ctx.revert();
  }, [from, progress, range, reducedMotion, suffix, target]);

  return (
    <span ref={spanRef} data-hydrated={hydrated || undefined}>
      {reducedMotion ? `${target}${suffix}` : `${from}${suffix}`}
    </span>
  );
});

export { useTransform };
