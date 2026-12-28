import {
  memo,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  motion,
  useTransform,
  type MotionValue,
} from 'motion/react';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

function normalizeRange(range?: [number, number]): [number, number] {
  const start = range ? Math.max(0, Math.min(0.98, range[0])) : 0;
  const end = range ? Math.max(start + 0.02, Math.min(1, range[1])) : 1;
  return [start, end];
}

export interface ScrollScrubItemProps {
  progress: MotionValue<number>;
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
 * Continuous scroll-driven motion wrapper bound directly to a MotionValue<number>.
 * Zero React re-renders per scroll frame; cleanly reverses when scrolling upward.
 */
export const ScrollScrubItem = memo(function ScrollScrubItem({
  progress,
  range,
  yFrom = 26,
  yTo = 0,
  xFrom = 0,
  xTo = 0,
  scaleFrom = 1,
  scaleTo = 1,
  opacityFrom = 0.06,
  opacityTo = 1,
  className = '',
  children,
}: ScrollScrubItemProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [start, end] = normalizeRange(range);
  const mid = start + (end - start) * 0.45;

  const y = useTransform(progress, [start, end], [yFrom, yTo]);
  const x = useTransform(progress, [start, end], [xFrom, xTo]);
  const scale = useTransform(progress, [start, end], [scaleFrom, scaleTo]);
  const opacity = useTransform(
    progress,
    [start, mid, end],
    [opacityFrom, opacityFrom + (opacityTo - opacityFrom) * 0.72, opacityTo],
  );

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div style={{ y, x, scale, opacity }} className={className}>
      {children}
    </motion.div>
  );
});

export interface ScrollScrubMaskLineProps {
  progress: MotionValue<number>;
  range?: [number, number];
  className?: string;
  asBlock?: boolean;
  children: ReactNode;
}

/**
 * Continuous scroll-scrubbed upward typography baseline unmask.
 * Smoothly translates text from below its clip boundary in 1:1 lockstep with scroll.
 */
export const ScrollScrubMaskLine = memo(function ScrollScrubMaskLine({
  progress,
  range,
  className = '',
  asBlock = true,
  children,
}: ScrollScrubMaskLineProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [start, end] = normalizeRange(range);
  const quarter = start + (end - start) * 0.25;

  const y = useTransform(progress, [start, end], ['108%', '0%']);
  const opacity = useTransform(progress, [start, quarter, end], [0.04, 0.88, 1]);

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
      <motion.span style={{ display: 'block', y, opacity }}>
        {children}
      </motion.span>
    </span>
  );
});

export interface ScrollScrubRuleProps {
  progress: MotionValue<number>;
  range?: [number, number];
  className?: string;
}

/**
 * Continuous horizontal hairline draw anchored left-to-right from scroll progress.
 */
export const ScrollScrubRule = memo(function ScrollScrubRule({
  progress,
  range,
  className = '',
}: ScrollScrubRuleProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [start, end] = normalizeRange(range);

  const scaleX = useTransform(progress, [start, end], [0.08, 1]);
  const opacity = useTransform(progress, [start, end], [0.25, 1]);

  if (reducedMotion) {
    return <div className={className} />;
  }

  return (
    <motion.div
      style={{ scaleX, opacity, transformOrigin: 'left center' }}
      className={className}
    />
  );
});

export interface ScrollScrubCounterProps {
  progress: MotionValue<number>;
  range?: [number, number];
  from?: number;
  target: number;
  suffix?: string;
}

/**
 * Numeric counter whose value scrubs directly from scroll progress without React state churn.
 * Automatically updates DOM textContent on scroll forward or backward.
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
  const [start, end] = normalizeRange(range);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    if (reducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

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
    const unsubscribe = progress.on('change', updateValue);
    return () => unsubscribe();
  }, [end, from, progress, reducedMotion, start, suffix, target]);

  return (
    <span ref={spanRef}>
      {reducedMotion ? `${target}${suffix}` : `${from}${suffix}`}
    </span>
  );
});
