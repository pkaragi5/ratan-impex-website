import {
  createElement,
  useEffect,
  useRef,
  useState,
  type DependencyList,
  type ReactNode,
  type RefObject,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({
    ignoreMobileResize: true,
  });
}

export { gsap, ScrollTrigger };

export function useGsapReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Safely schedules a ScrollTrigger refresh after route switches or layout updates.
 */
export function refreshScrollTriggers(): void {
  if (typeof window === 'undefined') return;
  window.requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
}

/**
 * Scopes GSAP ScrollTrigger timelines cleanly to a container ref with automatic
 * cleanup on unmount and immediate final-state parity when reduced motion is enabled.
 */
export function useGsapScrollScope(
  scopeRef: RefObject<HTMLElement | null>,
  setup: (ctx: gsap.Context) => void,
  deps: DependencyList = [],
): void {
  const reducedMotion = useGsapReducedMotion();

  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope || reducedMotion) return;

    const ctx = gsap.context((self) => {
      setup(self);
    }, scope);

    return () => {
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, ...deps]);
}

export interface GsapRevealProps {
  children: ReactNode;
  className?: string;
  y?: number;
  x?: number;
  scale?: number;
  duration?: number;
  delay?: number;
  start?: string;
  end?: string;
  scrub?: boolean | number;
  reversible?: boolean;
  /** Keep true for hero / above-the-fold sections so initial load never stalls at opacity 0 */
  immediate?: boolean;
}

/**
 * Unified GSAP ScrollTrigger reveal container.
 * Uses reversible scroll triggers by default (`play reverse play reverse`) so scrolling
 * forward reveals elements smoothly and scrolling back reverses cleanly.
 */
export function GsapReveal({
  children,
  className = '',
  y = 24,
  x = 0,
  scale = 1,
  duration = 0.72,
  delay = 0,
  start = 'top 88%',
  end = 'bottom 12%',
  scrub = false,
  reversible = true,
  immediate = false,
}: GsapRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useGsapReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion || immediate) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          opacity: 0,
          y,
          x,
          scale,
        },
        {
          opacity: 1,
          y: 0,
          x: 0,
          scale: 1,
          duration,
          delay,
          ease: 'power3.out',
          clearProps: scrub ? undefined : 'transform',
          scrollTrigger: {
            trigger: el,
            start,
            end,
            scrub,
            toggleActions: reversible
              ? 'play reverse play reverse'
              : 'play none none none',
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [delay, duration, end, immediate, reducedMotion, reversible, scale, scrub, start, x, y]);

  return createElement('div', { ref, className }, children);
}

export interface GsapRuleDrawProps {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
  start?: string;
  end?: string;
  scrub?: boolean | number;
}

/**
 * Architectural antique-brass rule line animated with GSAP ScrollTrigger.
 */
export function GsapRuleDraw({
  className = '',
  orientation = 'horizontal',
  start = 'top 90%',
  end = 'bottom 30%',
  scrub = 0.45,
}: GsapRuleDrawProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useGsapReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      if (orientation === 'horizontal') {
        gsap.fromTo(
          el,
          { scaleX: 0.08, opacity: 0.25, transformOrigin: 'left center' },
          {
            scaleX: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start,
              end,
              scrub,
            },
          },
        );
      } else {
        gsap.fromTo(
          el,
          { scaleY: 0.06, opacity: 0.3, transformOrigin: 'top center' },
          {
            scaleY: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: 'top 84%',
              end: 'bottom 38%',
              scrub,
            },
          },
        );
      }
    }, el);

    return () => ctx.revert();
  }, [end, orientation, reducedMotion, scrub, start]);

  return createElement('div', { ref, 'aria-hidden': true, className });
}

export interface GsapCounterProps {
  from?: number;
  target: number;
  suffix?: string;
  duration?: number;
  start?: string;
  className?: string;
}

/**
 * ScrollTrigger-driven numeric counter that counts up on enter and reverses cleanly.
 */
export function GsapCounter({
  from = 0,
  target,
  suffix = '',
  duration = 1.05,
  start = 'top 86%',
  className = '',
}: GsapCounterProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const reducedMotion = useGsapReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const proxy = { value: from };
    el.textContent = `${from}${suffix}`;

    const ctx = gsap.context(() => {
      gsap.to(proxy, {
        value: target,
        duration,
        ease: 'power3.out',
        onUpdate: () => {
          const next = `${Math.round(proxy.value)}${suffix}`;
          if (el.textContent !== next) {
            el.textContent = next;
          }
        },
        scrollTrigger: {
          trigger: el,
          start,
          end: 'bottom 10%',
          toggleActions: 'play reverse play reverse',
        },
      });
    }, el);

    return () => ctx.revert();
  }, [duration, from, reducedMotion, start, suffix, target]);

  return createElement(
    'span',
    { ref, className },
    reducedMotion ? `${target}${suffix}` : `${from}${suffix}`,
  );
}
