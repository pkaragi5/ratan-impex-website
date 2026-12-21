import { useEffect, useRef, useState } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';
import showroomWideImg from '../assets/images/luxury_showroom_wide_1797654517220.jpg';
import showroomVerticalImg from '../assets/images/luxury_showroom_vertical_1797654518913.jpg';

export type ShowroomPhase =
  | 'closed'
  | 'seam-glow'
  | 'opening'
  | 'products'
  | 'brand'
  | 'settled';

export const SHOWROOM_ASSETS = {
  desktop: showroomWideImg,
  mobile: showroomVerticalImg,
} as const;

export interface ShowroomPlinthMetrics {
  /** Exact pixel distance from the bottom of the stage container to the ivory marble plinth top surface */
  plinthBottomPx: number;
  /** Exact pixel width of the marble display plinth span */
  plinthWidthPx: number;
  /** True when mobile vertical showroom composition is active (<768px) */
  isMobile: boolean;
}

interface ShowroomStageProps {
  phase: ShowroomPhase;
  skipIntro: boolean;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  scrollProgress: MotionValue<number>;
  prefersReducedMotion: boolean;
  onPlinthMetrics?: (metrics: ShowroomPlinthMetrics) => void;
}

const ARCHITECTURAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Exact normalized Y coordinate of the honed ivory-champagne marble plinth top plane
 * in luxury_showroom_wide (16:9) and luxury_showroom_vertical (9:16), plus plinth horizontal width ratio.
 */
const DESKTOP_IMG_ASPECT = 16 / 9;
const DESKTOP_POS_Y = 0.62;
const DESKTOP_PLINTH_TOP_IMG_Y = 0.656;
const DESKTOP_PLINTH_WIDTH_RATIO = 0.66;

const MOBILE_IMG_ASPECT = 9 / 16;
const MOBILE_POS_Y = 0.56;
const MOBILE_PLINTH_TOP_IMG_Y = 0.648;
const MOBILE_PLINTH_WIDTH_RATIO = 0.9;

function computePlinthMetrics(width: number, height: number): ShowroomPlinthMetrics {
  const isMobile = width < 768;
  const imgAspect = isMobile ? MOBILE_IMG_ASPECT : DESKTOP_IMG_ASPECT;
  const posY = isMobile ? MOBILE_POS_Y : DESKTOP_POS_Y;
  const plinthImgY = isMobile ? MOBILE_PLINTH_TOP_IMG_Y : DESKTOP_PLINTH_TOP_IMG_Y;
  const widthRatio = isMobile ? MOBILE_PLINTH_WIDTH_RATIO : DESKTOP_PLINTH_WIDTH_RATIO;

  const contAspect = width / Math.max(1, height);
  let renderedW: number;
  let renderedH: number;
  let offsetY: number;

  if (contAspect > imgAspect) {
    renderedW = width;
    renderedH = width / imgAspect;
    offsetY = (height - renderedH) * posY;
  } else {
    renderedH = height;
    renderedW = height * imgAspect;
    offsetY = 0;
  }

  const plinthTopFromTop = offsetY + plinthImgY * renderedH;
  const plinthBottomPx = Math.max(48, Math.round(height - plinthTopFromTop));
  const plinthWidthPx = Math.min(width * 0.94, Math.round(renderedW * widthRatio));

  return { plinthBottomPx, plinthWidthPx, isMobile };
}

export function ShowroomStage({
  phase,
  skipIntro,
  mouseX,
  mouseY,
  scrollProgress,
  prefersReducedMotion,
  onPlinthMetrics,
}: ShowroomStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  // Measure container & keep product placement pixel-locked to the ivory marble plinth surface
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !onPlinthMetrics) return;

    const report = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        onPlinthMetrics(computePlinthMetrics(rect.width, rect.height));
      }
    };

    report();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(report);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', report, { passive: true });
    return () => window.removeEventListener('resize', report);
  }, [onPlinthMetrics]);

  // Scene 5 — Restrained architectural camera parallax (zero exaggerated tilt or shake)
  const bgParallaxX = useTransform(mouseX, [-0.5, 0.5], prefersReducedMotion ? [0, 0] : [9, -9]);
  const bgParallaxY = useTransform(mouseY, [-0.5, 0.5], prefersReducedMotion ? [0, 0] : [5, -5]);
  const scrollDriftY = useTransform(scrollProgress, [0, 1], [0, prefersReducedMotion ? 0 : 38]);

  const instant = skipIntro || prefersReducedMotion;
  const doorsOpeningOrBeyond =
    phase === 'opening' ||
    phase === 'products' ||
    phase === 'brand' ||
    phase === 'settled' ||
    instant;
  const spotlightsLit =
    phase === 'products' ||
    phase === 'brand' ||
    phase === 'settled' ||
    instant;
  const isSettled = phase === 'settled' || instant;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0E0705]"
    >
      {/* LAYER 1 — Architectural Fluted Dark Walnut Wall & Honed Ivory-Champagne Marble Plinth */}
      <motion.div
        style={{
          x: bgParallaxX,
          y: bgParallaxY,
        }}
        className="absolute -inset-6 will-change-transform"
      >
        {/* Subtle Forward Camera Dolly Push-In as the Double Doors Open into the Showroom (2.5–4.5s) */}
        <motion.div
          style={{ y: scrollDriftY }}
          initial={instant ? { scale: 1.015 } : { scale: 0.96 }}
          animate={
            doorsOpeningOrBeyond
              ? { scale: 1.015 }
              : { scale: 0.96 }
          }
          transition={{
            duration: instant ? 0 : 2.55,
            ease: ARCHITECTURAL_EASE,
          }}
          className="relative w-full h-full will-change-transform"
        >
          {!imgFailed ? (
            <>
              {/* Desktop 16:9 Architectural Luxury Showroom */}
              <img
                src={showroomWideImg}
                alt=""
                loading="eager"
                fetchPriority="high"
                decoding="async"
                draggable={false}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                style={{
                  filter: 'contrast(1.05) saturate(1.04) brightness(0.98)',
                }}
                className="hidden md:block w-full h-full object-cover object-[50%_62%] select-none"
              />
              {/* Mobile 9:16 Vertical Architectural Luxury Showroom */}
              <img
                src={showroomVerticalImg}
                alt=""
                loading="eager"
                fetchPriority="high"
                decoding="async"
                draggable={false}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                style={{
                  filter: 'contrast(1.05) saturate(1.04) brightness(0.98)',
                }}
                className="block md:hidden w-full h-full object-cover object-[50%_56%] select-none"
              />
            </>
          ) : (
            /* Graceful Architectural Fallback (fluted dark walnut & warm ivory stone plinth) */
            <div className="relative w-full h-full bg-[#190D08]">
              <div
                className="absolute inset-0 opacity-65"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, rgba(44,24,16,0.95) 0px, rgba(44,24,16,0.95) 8px, rgba(16,8,5,0.98) 8px, rgba(16,8,5,0.98) 12px)',
                }}
              />
              <div
                className="absolute inset-x-[8%] md:inset-x-[16%] bottom-[12%] h-[22%] border-t-2 border-[#C49A52]/70"
                style={{
                  background:
                    'linear-gradient(180deg, #EFE5D6 0%, #DFD0BA 45%, #CFC0A8 100%)',
                }}
              />
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* LAYER 2 — Subtle Atmospheric Depth Veil (Lifts as doors swing open, clears fully when spotlights ignite) */}
      <motion.div
        initial={instant ? { opacity: 0.06 } : { opacity: 0.46 }}
        animate={{
          opacity: spotlightsLit ? 0.06 : doorsOpeningOrBeyond ? 0.18 : 0.46,
        }}
        transition={{
          duration: instant ? 0 : 1.15,
          ease: ARCHITECTURAL_EASE,
        }}
        className="absolute inset-0 bg-[#0D0604]"
      />

      {/* LAYER 3 — Warm Architectural Gallery Spotlights Illuminating at 4.0–5.5s as Products Enter */}
      <div
        className={`absolute inset-0 ${
          isSettled && !prefersReducedMotion ? 'ri-showroom-light-breath' : ''
        }`}
      >
        {/* Spotlight Bank 1 — Left Architectural Walnut Wing & Left Plinth */}
        <motion.div
          initial={instant ? { opacity: 0.78 } : { opacity: 0.24 }}
          animate={{
            opacity: spotlightsLit ? 0.78 : doorsOpeningOrBeyond ? 0.42 : 0.24,
          }}
          transition={{
            duration: instant ? 0 : 1.05,
            delay: instant ? 0 : spotlightsLit ? 0.08 : 0,
            ease: ARCHITECTURAL_EASE,
          }}
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 30% 62% at 26% 18%, rgba(255, 224, 174, 0.28) 0%, rgba(226, 176, 108, 0.1) 42%, rgba(18, 9, 5, 0) 76%)',
            mixBlendMode: 'screen',
          }}
        />

        {/* Spotlight Bank 2 — Right Architectural Walnut Wing & Right Plinth */}
        <motion.div
          initial={instant ? { opacity: 0.78 } : { opacity: 0.24 }}
          animate={{
            opacity: spotlightsLit ? 0.78 : doorsOpeningOrBeyond ? 0.42 : 0.24,
          }}
          transition={{
            duration: instant ? 0 : 1.05,
            delay: instant ? 0 : spotlightsLit ? 0.18 : 0,
            ease: ARCHITECTURAL_EASE,
          }}
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 30% 62% at 74% 18%, rgba(255, 224, 174, 0.28) 0%, rgba(226, 176, 108, 0.1) 42%, rgba(18, 9, 5, 0) 76%)',
            mixBlendMode: 'screen',
          }}
        />

        {/* Spotlight Bank 3 — Central Gallery Key Light focusing onto Center Walnut Wall & Ivory Marble Platform */}
        <motion.div
          initial={instant ? { opacity: 0.96 } : { opacity: 0.36 }}
          animate={{
            opacity: spotlightsLit ? 0.96 : doorsOpeningOrBeyond ? 0.58 : 0.36,
          }}
          transition={{
            duration: instant ? 0 : 1.1,
            delay: instant ? 0 : 0.02,
            ease: ARCHITECTURAL_EASE,
          }}
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 42% 68% at 50% 24%, rgba(255, 232, 192, 0.32) 0%, rgba(232, 184, 114, 0.12) 45%, rgba(18, 9, 5, 0) 78%)',
            mixBlendMode: 'screen',
          }}
        />

        {/* Focused Warm Stone Reflection Bloom across the Honed Ivory-Champagne Marble Plinth Top */}
        <motion.div
          initial={instant ? { opacity: 0.9 } : { opacity: 0.2 }}
          animate={{
            opacity: spotlightsLit ? 0.9 : doorsOpeningOrBeyond ? 0.45 : 0.2,
          }}
          transition={{
            duration: instant ? 0 : 1.15,
            delay: instant ? 0 : spotlightsLit ? 0.14 : 0,
            ease: ARCHITECTURAL_EASE,
          }}
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 44% 12% at 50% 66%, rgba(255, 242, 218, 0.34) 0%, rgba(226, 184, 120, 0.12) 52%, rgba(226, 184, 120, 0) 80%)',
            mixBlendMode: 'screen',
          }}
        />
      </div>

      {/* LAYER 4 — Architectural Framing: Deep Espresso Top Soffit Blend, Subtle Burgundy Recess & Corner Vignette */}
      <div
        className="absolute inset-x-0 top-0 h-[140px] sm:h-[160px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(16, 8, 5, 0.84) 0%, rgba(18, 9, 6, 0.42) 52%, rgba(18, 9, 6, 0) 100%)',
        }}
      />

      {/* Discreet Ratan Impex Deep Burgundy Architectural Accent Glow tucked into outer left/right wall pilasters */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 26% 52% at 4% 48%, rgba(109, 24, 37, 0.24) 0%, transparent 72%), radial-gradient(ellipse 26% 52% at 96% 48%, rgba(109, 24, 37, 0.24) 0%, transparent 72%), radial-gradient(ellipse 76% 70% at 50% 46%, rgba(18, 9, 5, 0) 54%, rgba(12, 6, 4, 0.62) 100%)',
        }}
      />

      {/* Soft Upper-Center Walnut Contrast Bed ensuring crisp WCAG AA+ readability for RATAN IMPEX serif typography */}
      <motion.div
        initial={instant ? { opacity: 1 } : { opacity: 0.35 }}
        animate={{ opacity: phase === 'brand' || isSettled ? 1 : 0.4 }}
        transition={{ duration: instant ? 0 : 0.9, ease: ARCHITECTURAL_EASE }}
        className="absolute inset-x-0 top-[68px] sm:top-[76px] lg:top-[82px] h-[44%] sm:h-[46%]"
        style={{
          background:
            'radial-gradient(ellipse 56% 74% at 50% 42%, rgba(18, 9, 6, 0.52) 0%, rgba(18, 9, 6, 0.22) 58%, rgba(18, 9, 6, 0) 100%)',
        }}
      />

      {/* Clean Architectural Champagne Horizon Dissolve into Section 02 Vintage Hanging Gallery (#F5EAD8) */}
      <div
        className="absolute inset-x-0 bottom-0 h-14 sm:h-16"
        style={{
          background:
            'linear-gradient(180deg, rgba(245, 234, 216, 0) 0%, rgba(245, 234, 216, 0.38) 68%, #F5EAD8 100%)',
        }}
      />
    </div>
  );
}
