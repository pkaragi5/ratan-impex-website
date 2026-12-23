import { useEffect, useRef, useState } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';
import showroomWideImg from '../assets/images/luxury_showroom_wide_1797654517220.webp';
import showroomVerticalImg from '../assets/images/luxury_showroom_vertical_1797654518913.webp';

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
  isHeroVisible?: boolean;
  onPlinthMetrics?: (metrics: ShowroomPlinthMetrics) => void;
}

const ARCHITECTURAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Exact normalized Y coordinate of the honed ivory-champagne marble plinth top plane
 * in luxury_showroom_wide (16:9) and luxury_showroom_vertical (9:16), plus plinth horizontal width ratio.
 */
const DESKTOP_IMG_ASPECT = 16 / 9;
const DESKTOP_POS_Y = 0.62;
const DESKTOP_PLINTH_TOP_IMG_Y = 0.667;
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
  isHeroVisible: _isHeroVisible = true,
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
            <picture className="block w-full h-full">
              <source media="(min-width: 768px)" srcSet={showroomWideImg} />
              <img
                src={showroomVerticalImg}
                alt=""
                width={1376}
                height={768}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                draggable={false}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                style={{
                  filter: 'contrast(1.07) saturate(0.95) brightness(0.95)',
                }}
                className="w-full h-full object-cover object-[50%_56%] md:object-[50%_62%] select-none"
              />
            </picture>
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

      {/* LAYER 2 — Subtle Entrance Depth Veil (Clears cleanly so natural American walnut grain stays razor-sharp) */}
      <motion.div
        initial={instant ? { opacity: 0.04 } : { opacity: 0.44 }}
        animate={{
          opacity: spotlightsLit ? 0.04 : doorsOpeningOrBeyond ? 0.16 : 0.44,
        }}
        transition={{
          duration: instant ? 0 : 1.15,
          ease: ARCHITECTURAL_EASE,
        }}
        className="absolute inset-0 bg-[#0D0604]"
      />

      {/* LAYER 3 — Restrained 3000K Directional Architectural Ceiling Spotlights (Zero Artificial Bloom) */}
      <div className="absolute inset-0">
        {/* Directional Warm 3000K Key Wash aligned cleanly to the central architectural downlights */}
        <motion.div
          initial={instant ? { opacity: 0.56 } : { opacity: 0.16 }}
          animate={{
            opacity: spotlightsLit ? 0.56 : doorsOpeningOrBeyond ? 0.3 : 0.16,
          }}
          transition={{
            duration: instant ? 0 : 1.1,
            ease: ARCHITECTURAL_EASE,
          }}
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 36% 48% at 50% 22%, rgba(255, 222, 172, 0.18) 0%, rgba(218, 174, 114, 0.06) 50%, rgba(16, 8, 5, 0) 80%)',
            mixBlendMode: 'soft-light',
          }}
        />

        {/* Subtle Secondary Flanking 3000K Downlight Cones over Left & Right Walnut Slats */}
        <motion.div
          initial={instant ? { opacity: 0.46 } : { opacity: 0.14 }}
          animate={{
            opacity: spotlightsLit ? 0.46 : doorsOpeningOrBeyond ? 0.24 : 0.14,
          }}
          transition={{
            duration: instant ? 0 : 1.15,
            ease: ARCHITECTURAL_EASE,
          }}
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 22% 44% at 28% 20%, rgba(255, 220, 168, 0.14) 0%, transparent 72%), radial-gradient(ellipse 22% 44% at 72% 20%, rgba(255, 220, 168, 0.14) 0%, transparent 72%)',
            mixBlendMode: 'soft-light',
          }}
        />
      </div>

      {/* LAYER 4 — Full-Frame Architectural Camera Framing: Top Soffit Depth & Natural Optical Vignette */}
      <div
        className="absolute inset-x-0 top-0 h-[124px] sm:h-[144px]"
        style={{
          background:
            'linear-gradient(180deg, rgba(14, 7, 4, 0.72) 0%, rgba(16, 8, 5, 0.32) 52%, rgba(16, 8, 5, 0) 100%)',
        }}
      />

      {/* Natural 35mm Full-Frame Lens Edge Falloff (No colored glows or artificial flares) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 84% 78% at 50% 48%, rgba(16, 8, 5, 0) 58%, rgba(10, 5, 3, 0.52) 100%)',
        }}
      />

      {/* Gentle Upper-Center Shadow Balance preserving walnut slat depth behind the engraved inscription */}
      <motion.div
        initial={instant ? { opacity: 1 } : { opacity: 0.35 }}
        animate={{ opacity: phase === 'brand' || isSettled ? 1 : 0.4 }}
        transition={{ duration: instant ? 0 : 1.05, ease: ARCHITECTURAL_EASE }}
        className="absolute inset-x-0 top-[76px] sm:top-[84px] lg:top-[92px] h-[38%] sm:h-[40%]"
        style={{
          background:
            'radial-gradient(ellipse 48% 66% at 50% 44%, rgba(14, 7, 4, 0.34) 0%, rgba(14, 7, 4, 0.12) 58%, rgba(14, 7, 4, 0) 100%)',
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
