import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { usePrefersReducedMotion } from './ScrollReveal';

export interface TeamDivisionItem {
  readonly index: string;
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
  readonly focus: string;
  readonly icon: ComponentType<{ className?: string; strokeWidth?: number }>;
}

interface DivisionStackShowcaseProps {
  divisions: readonly TeamDivisionItem[];
}

/**
 * Scroll progress anchor targets for each of the four divisions so interactive
 * chapter controls scroll directly to the card's focal rest plane.
 */
const FOCAL_SCROLL_TARGETS = [0.02, 0.31, 0.59, 0.87] as const;

function useIsDesktopStage(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(min-width: 768px)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

interface CardKeyframes {
  input: number[];
  y: number[];
  scale: number[];
  z: number[];
  rotateX: number[];
  opacity: number[];
  veil: number[];
}

/**
 * Physical panel keyframes across scroll progress [0..1].
 * Active and stacked panels remain 100% opaque (depth is conveyed via scale,
 * translateZ, restrained rotateX, and a subtle receding shadow veil) so text
 * from rear cards never bleeds through the front card.
 */
function getCardKeyframes(cardIdx: number): CardKeyframes {
  if (cardIdx === 0) {
    return {
      input: [0, 0.06, 0.28, 0.34, 0.56, 0.62, 0.84, 0.9, 1],
      y: [0, 0, -32, -32, -62, -62, -90, -90, -112],
      scale: [1, 1, 0.94, 0.94, 0.885, 0.885, 0.835, 0.835, 0.81],
      z: [0, 0, -85, -85, -165, -165, -240, -240, -275],
      rotateX: [0, 0, -2.2, -2.2, -3.4, -3.4, -4.2, -4.2, -1.8],
      opacity: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      veil: [0, 0, 0.055, 0.055, 0.11, 0.11, 0.165, 0.165, 0.2],
    };
  }

  if (cardIdx === 1) {
    return {
      input: [0, 0.06, 0.11, 0.28, 0.34, 0.56, 0.62, 0.84, 0.9, 1],
      y: [460, 460, 315, 0, 0, -32, -32, -62, -62, -82],
      scale: [0.96, 0.96, 0.974, 1, 1, 0.94, 0.94, 0.885, 0.885, 0.86],
      z: [30, 30, 20, 0, 0, -85, -85, -165, -165, -195],
      rotateX: [3.2, 3.2, 2.1, 0, 0, -2.2, -2.2, -3.4, -3.4, -1.4],
      opacity: [0, 0, 1, 1, 1, 1, 1, 1, 1, 1],
      veil: [0, 0, 0, 0, 0, 0.055, 0.055, 0.11, 0.11, 0.145],
    };
  }

  if (cardIdx === 2) {
    return {
      input: [0, 0.34, 0.39, 0.56, 0.62, 0.84, 0.9, 1],
      y: [460, 460, 315, 0, 0, -32, -32, -52],
      scale: [0.96, 0.96, 0.974, 1, 1, 0.94, 0.94, 0.915],
      z: [30, 30, 20, 0, 0, -85, -85, -115],
      rotateX: [3.2, 3.2, 2.1, 0, 0, -2.2, -2.2, -0.9],
      opacity: [0, 0, 1, 1, 1, 1, 1, 1],
      veil: [0, 0, 0, 0, 0, 0.055, 0.055, 0.09],
    };
  }

  return {
    input: [0, 0.62, 0.67, 0.84, 0.9, 1],
    y: [460, 460, 315, 0, 0, -18],
    scale: [0.96, 0.96, 0.974, 1, 1, 0.97],
    z: [30, 30, 20, 0, 0, -32],
    rotateX: [3.2, 3.2, 2.1, 0, 0, -0.4],
    opacity: [0, 0, 1, 1, 1, 1],
    veil: [0, 0, 0, 0, 0, 0.03],
  };
}

interface DivisionEditorialCardBodyProps {
  division: TeamDivisionItem;
}

function DivisionEditorialCardBody({
  division,
}: DivisionEditorialCardBodyProps) {
  const Icon = division.icon;

  return (
    <div className="relative h-full flex flex-col justify-between p-7 sm:p-10 lg:p-12">
      {/* Precision Antique-Brass Corner Hairlines */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[#B49A70]/65"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-[#B49A70]/65"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-[#B49A70]/65"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-[#B49A70]/65"
      />

      {/* Top Editorial Header Bar */}
      <div className="flex items-start sm:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-[#B49A70]/30">
        <span className="type-kicker-sm font-semibold text-[#645A52] min-w-0">
          {division.subtitle}
        </span>

        <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#F4EFE5] border border-[#B49A70]/42 flex items-center justify-center shrink-0 shadow-xs">
          <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-[#28231F]" strokeWidth={1.6} />
        </span>
      </div>

      {/* Central Composition */}
      <div className="py-6 sm:py-8 lg:py-10 space-y-4 sm:space-y-5 max-w-[60ch]">
        <h3 className="type-subsection-title text-[#28231F]">
          {division.title}
        </h3>

        <p className="type-body text-[#28231F]/86 max-w-[54ch]">
          {division.description}
        </p>
      </div>

      {/* Bottom Core Focus Band */}
      <div className="pt-5 sm:pt-6 border-t border-[#B49A70]/30">
        <p className="type-meta text-[#645A52] leading-relaxed">
          <span className="font-semibold text-[#28231F]">Core Focus: </span>
          {division.focus}
        </p>
      </div>
    </div>
  );
}

interface StackedDivisionCardProps {
  division: TeamDivisionItem;
  cardIdx: number;
  scrollYProgress: MotionValue<number>;
  isActive: boolean;
}

function StackedDivisionCard({
  division,
  cardIdx,
  scrollYProgress,
  isActive,
}: StackedDivisionCardProps) {
  const kf = getCardKeyframes(cardIdx);

  const y = useTransform(scrollYProgress, kf.input, kf.y);
  const scale = useTransform(scrollYProgress, kf.input, kf.scale);
  const z = useTransform(scrollYProgress, kf.input, kf.z);
  const rotateX = useTransform(scrollYProgress, kf.input, kf.rotateX);
  const opacity = useTransform(scrollYProgress, kf.input, kf.opacity);
  const veilOpacity = useTransform(scrollYProgress, kf.input, kf.veil);

  return (
    <motion.article
      data-morph-id={`team-panel-${cardIdx}`}
      data-division-card={division.index}
      aria-current={isActive ? 'step' : undefined}
      style={{
        y,
        scale,
        z,
        rotateX,
        opacity,
        zIndex: (cardIdx + 1) * 10,
      }}
      className={`absolute inset-x-0 top-0 min-h-[395px] lg:min-h-[438px] rounded-2xl border border-[#B49A70]/48 bg-[linear-gradient(155deg,#FFFDF9_0%,#FAF7F1_44%,#F0E8DA_100%)] shadow-[inset_0_1px_0_rgba(255,253,249,0.94),0_34px_76px_-30px_rgba(29,25,22,0.24),0_10px_24px_-12px_rgba(29,25,22,0.12)] overflow-hidden will-change-transform [transform-origin:center_top] ${
        isActive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Subtle Top Lighting Rim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FAF7F1] to-transparent opacity-90"
      />

      <DivisionEditorialCardBody division={division} />

      {/* Physical Depth Shadow Veil as Panel Recedes Behind Incoming Card */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: veilOpacity }}
        className="pointer-events-none absolute inset-0 bg-[#1D1916]"
      />
    </motion.article>
  );
}

interface DesktopPinnedDivisionStackProps {
  divisions: readonly TeamDivisionItem[];
}

function DesktopPinnedDivisionStack({ divisions }: DesktopPinnedDivisionStackProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    const syncActive = (p: number) => {
      const next = p < 0.17 ? 0 : p < 0.45 ? 1 : p < 0.73 ? 2 : 3;
      setActiveIndex((prev) => (prev === next ? prev : next));
    };
    syncActive(scrollYProgress.get());
    return scrollYProgress.on('change', syncActive);
  }, [scrollYProgress]);

  const scrollToDivision = useCallback((idx: number) => {
    const trackEl = trackRef.current;
    if (!trackEl) return;
    const rect = trackEl.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const scrollable = Math.max(1, trackEl.offsetHeight - window.innerHeight);
    const targetProgress = FOCAL_SCROLL_TARGETS[idx] ?? 0;
    window.scrollTo({
      top: Math.round(trackTop + scrollable * targetProgress),
      behavior: 'smooth',
    });
  }, []);

  // Unified final-stage exit: fades and gently lifts the entire composite stack
  // together as one continuous scene with zero inner card bleed-through
  const stageReleaseOpacity = useTransform(scrollYProgress, [0, 0.9, 1], [1, 1, 0.36]);
  const stageReleaseY = useTransform(scrollYProgress, [0.9, 1], [0, -34]);
  const stageReleaseScale = useTransform(scrollYProgress, [0.9, 1], [1, 0.972]);
  const progressScaleX = useTransform(scrollYProgress, [0, 0.87], [0.06, 1]);

  return (
    <div
      ref={trackRef}
      data-division-stack="pinned"
      className="relative h-[430vh] min-h-[2950px]"
    >
      <div className="sticky top-0 h-[100svh] overflow-clip flex flex-col justify-center pt-[76px] lg:pt-[84px] pb-8">
        <motion.div
          style={{
            opacity: stageReleaseOpacity,
            y: stageReleaseY,
            scale: stageReleaseScale,
          }}
          className="w-full max-w-[980px] mx-auto flex flex-col will-change-transform"
        >
          {/* Quiet Editorial Chapter Index & Scroll Progress Thread */}
          <div className="mb-10 lg:mb-14 space-y-3">
            <div
              role="tablist"
              aria-label="Ratan Impex divisions"
              className="flex items-center justify-between gap-3 sm:gap-5"
            >
              {divisions.map((division, idx) => {
                const isSelected = activeIndex === idx;
                return (
                  <button
                    key={division.index}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => scrollToDivision(idx)}
                    className={`group flex items-baseline py-1.5 text-left transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B49A70] rounded-[2px] whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'text-[#651F2D] font-semibold'
                        : 'text-[#645A52]/80 hover:text-[#28231F] font-medium'
                    }`}
                  >
                    <span className="type-meta">
                      {division.title}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative h-px w-full bg-[#B49A70]/28 overflow-hidden">
              <motion.div
                style={{ scaleX: progressScaleX }}
                className="absolute inset-0 origin-left bg-gradient-to-r from-[#28231F] via-[#651F2D] to-[#B49A70]"
              />
            </div>
          </div>

          {/* 3D Perspective Editorial Card Stage */}
          <div className="relative w-full min-h-[395px] lg:min-h-[438px] [perspective:1400px] [perspective-origin:50%_38%]">
            <div className="relative w-full min-h-[395px] lg:min-h-[438px] [transform-style:preserve-3d]">
              {divisions.map((division, idx) => (
                <StackedDivisionCard
                  key={division.index}
                  division={division}
                  cardIdx={idx}
                  scrollYProgress={scrollYProgress}
                  isActive={activeIndex === idx}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/**
 * Responsive vertical editorial card sequence for mobile viewports and
 * users with prefers-reduced-motion enabled.
 */
function VerticalDivisionSequence({
  divisions,
  reducedMotion,
}: {
  divisions: readonly TeamDivisionItem[];
  reducedMotion: boolean;
}) {
  return (
    <div
      data-division-stack={reducedMotion ? 'reduced-motion' : 'mobile'}
      className="max-w-[980px] mx-auto space-y-6"
    >
      {divisions.map((division, idx) => (
        <motion.article
          key={division.index}
          data-morph-id={`team-panel-${idx}`}
          data-division-card={division.index}
          initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
          whileInView={reducedMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{
            duration: 0.58,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative rounded-2xl border border-[#B49A70]/44 bg-[linear-gradient(155deg,#FFFDF9_0%,#FAF7F1_44%,#F0E8DA_100%)] shadow-[inset_0_1px_0_rgba(255,253,249,0.92),0_24px_54px_-28px_rgba(29,25,22,0.2),0_8px_20px_-12px_rgba(29,25,22,0.1)] overflow-hidden"
        >
          <DivisionEditorialCardBody division={division} />
        </motion.article>
      ))}
    </div>
  );
}

export function DivisionStackShowcase({ divisions }: DivisionStackShowcaseProps) {
  const reducedMotion = usePrefersReducedMotion();
  const isDesktop = useIsDesktopStage();

  if (reducedMotion || !isDesktop) {
    return (
      <VerticalDivisionSequence
        divisions={divisions}
        reducedMotion={reducedMotion}
      />
    );
  }

  return <DesktopPinnedDivisionStack divisions={divisions} />;
}
