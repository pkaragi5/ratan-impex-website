import type React from 'react';

let reducedMotionQuery: MediaQueryList | null = null;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  if (!reducedMotionQuery) {
    reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  }
  return reducedMotionQuery.matches;
}

/**
 * Lightweight, zero-rerender pointer tracking for Apple-inspired Liquid Glass surfaces.
 * Updates CSS custom properties (--lg-x, --lg-y, --lg-active) directly on the element
 * for fine mouse pointers only, keeping touch interactions clean and compositor-friendly.
 */
export function handleLiquidGlassPointerMove(e: React.PointerEvent<HTMLElement>): void {
  if (e.pointerType !== 'mouse' || prefersReducedMotion()) return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
  const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));

  el.style.setProperty('--lg-x', `${x.toFixed(1)}%`);
  el.style.setProperty('--lg-y', `${y.toFixed(1)}%`);
  el.style.setProperty('--lg-active', '1');
}

export function handleLiquidGlassPointerLeave(e: React.PointerEvent<HTMLElement>): void {
  const el = e.currentTarget;
  el.style.setProperty('--lg-active', '0');
  el.style.setProperty('--lg-x', '50%');
  el.style.setProperty('--lg-y', '0%');
}

export const liquidGlassPointerProps = {
  onPointerMove: handleLiquidGlassPointerMove,
  onPointerLeave: handleLiquidGlassPointerLeave,
} as const;
