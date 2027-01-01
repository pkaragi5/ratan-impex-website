import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import {
  GsapReveal,
  ScrollTrigger,
  gsap,
  useGsapReducedMotion,
} from '../utils/gsapMotion';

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

function sampleStops(p: number, input: number[], output: number[]): number {
  if (p <= input[0]) return output[0];
  const last = input.length - 1;
  if (p >= input[last]) return output[last];
  for (let i = 0; i < last; i++) {
    const x0 = input[i];
    const x1 = input[i + 1];
    if (p >= x0 && p <= x1) {
      const span = x1 - x0;
      const t = span > 0 ? (p - x0) / span : 0;
      return output[i] + (output[i + 1] - output[i]) * t;
    }
  }
  return output[last];
}

function DivisionEditorialCardBody({ division }: { division: TeamDivisionItem }) {
  const Icon = division.icon;

  return (
    <div className="relative h-full flex flex-col justify-between p-6 sm:p-8 lg:p-12">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 left-2 w-2 h-2 border-t border-l border-[#B49A70]/65"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2 right-2 w-2 h-2 border-t border-r border-[#B49A70]/65"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-2 w-2 h-2 border-b border-l border-[#B49A70]/65"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2 w-2 h-2 border-b border-r border-[#B49A70]/65"
      />

      {/* Top Editorial Header Bar */}
      <div className="flex items-start sm:items-center justify-between gap-4 pb-4 sm:pb-6 border-b border-[#B49A70]/30">
        <span className="type-kicker-sm font-semibold text-[#574C45] min-w-0">
          {division.subtitle}
        </span>

        <span className="w-10 h-10 rounded-xl bg-[#F4EFE5] border border-[#B49A70]/42 flex items-center justify-center shrink-0 shadow-xs">
          <Icon className="w-4 h-4 text-[#28231F]" strokeWidth={1.6} />
        </span>
      </div>

      {/* Central Composition */}
      <div className="py-6 sm:py-8 space-y-4 max-w-[60ch]">
        <h3 className="type-subsection-title text-[#28231F]">
          {division.title}
        </h3>

        <p className="type-body text-[#28231F]/86 max-w-[54ch]">
          {division.description}
        </p>
      </div>

      {/* Bottom Core Focus Band */}
      <div className="pt-4 sm:pt-6 border-t border-[#B49A70]/30">
        <p className="type-meta text-[#574C45] leading-relaxed">
          <span className="font-semibold text-[#28231F]">Core Focus: </span>
          {division.focus}
        </p>
      </div>
    </div>
  );
}

function DesktopPinnedDivisionStack({ divisions }: { divisions: readonly TeamDivisionItem[] }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageWrapperRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const veilRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const applyProgress = useCallback(
    (p: number) => {
      const next = p < 0.17 ? 0 : p < 0.45 ? 1 : p < 0.73 ? 2 : 3;
      setActiveIndex((prev) => (prev === next ? prev : next));

      if (stageWrapperRef.current) {
        const relOpacity = sampleStops(p, [0, 0.9, 1], [1, 1, 0.36]);
        const relY = sampleStops(p, [0, 0.9, 1], [0, 0, -34]);
        const relScale = sampleStops(p, [0, 0.9, 1], [1, 1, 0.972]);
        stageWrapperRef.current.style.opacity = relOpacity.toFixed(3);
        stageWrapperRef.current.style.transform = `translate3d(0px, ${relY.toFixed(2)}px, 0px) scale(${relScale.toFixed(4)})`;
      }

      if (progressBarRef.current) {
        const barScale = sampleStops(p, [0, 0.87, 1], [0.06, 1, 1]);
        progressBarRef.current.style.transform = `scaleX(${barScale.toFixed(4)})`;
      }

      divisions.forEach((_, cardIdx) => {
        const kf = getCardKeyframes(cardIdx);
        const cardEl = cardRefs.current[cardIdx];
        const veilEl = veilRefs.current[cardIdx];
        if (cardEl) {
          const y = sampleStops(p, kf.input, kf.y);
          const scale = sampleStops(p, kf.input, kf.scale);
          const z = sampleStops(p, kf.input, kf.z);
          const rotateX = sampleStops(p, kf.input, kf.rotateX);
          const opacity = sampleStops(p, kf.input, kf.opacity);
          cardEl.style.transform = `translate3d(0px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) scale(${scale.toFixed(4)}) rotateX(${rotateX.toFixed(2)}deg)`;
          cardEl.style.opacity = opacity.toFixed(3);
        }
        if (veilEl) {
          const veil = sampleStops(p, kf.input, kf.veil);
          veilEl.style.opacity = veil.toFixed(3);
        }
      });
    },
    [divisions],
  );

  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;

    applyProgress(0);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: trackEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.45,
        onUpdate: (self) => {
          applyProgress(self.progress);
        },
      });
    }, trackEl);

    return () => ctx.revert();
  }, [applyProgress]);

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

  return (
    <div
      ref={trackRef}
      data-division-stack="pinned"
      className="relative h-[430vh] min-h-[2950px]"
    >
      <div className="sticky top-0 h-[100svh] overflow-clip flex flex-col justify-center pt-16 pb-8">
        <div
          ref={stageWrapperRef}
          className="w-full max-w-[980px] mx-auto flex flex-col will-change-transform"
        >
          {/* Editorial Chapter Index & Scroll Progress Thread */}
          <div className="mb-8 lg:mb-12 space-y-4">
            <div
              role="tablist"
              aria-label="Ratan Impex divisions"
              className="flex items-center justify-between gap-4 sm:gap-6"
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
                    className={`group flex items-baseline py-2 text-left transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#651F2D] rounded-[2px] whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'text-[#651F2D] font-semibold'
                        : 'text-[#574C45] hover:text-[#28231F] font-medium'
                    }`}
                  >
                    <span className="type-meta">{division.title}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative h-px w-full bg-[#B49A70]/28 overflow-hidden">
              <div
                ref={progressBarRef}
                className="absolute inset-0 origin-left bg-gradient-to-r from-[#28231F] via-[#651F2D] to-[#B49A70] will-change-transform"
              />
            </div>
          </div>

          {/* 3D Perspective Editorial Card Stage */}
          <div className="relative w-full min-h-[400px] lg:min-h-[432px] [perspective:1400px] [perspective-origin:50%_38%]">
            <div className="relative w-full min-h-[400px] lg:min-h-[432px] [transform-style:preserve-3d]">
              {divisions.map((division, cardIdx) => {
                const isActive = activeIndex === cardIdx;
                return (
                  <article
                    key={division.index}
                    ref={(el) => {
                      cardRefs.current[cardIdx] = el;
                    }}
                    data-morph-id={`team-panel-${cardIdx}`}
                    data-division-card={division.index}
                    aria-current={isActive ? 'step' : undefined}
                    style={{ zIndex: (cardIdx + 1) * 10 }}
                    className={`absolute inset-x-0 top-0 min-h-[400px] lg:min-h-[432px] rounded-2xl border border-[#B49A70]/48 bg-[linear-gradient(155deg,#FFFDF9_0%,#FAF7F1_44%,#F0E8DA_100%)] shadow-[inset_0_1px_0_rgba(255,253,249,0.94),0_34px_76px_-30px_rgba(29,25,22,0.24),0_10px_24px_-12px_rgba(29,25,22,0.12)] overflow-hidden will-change-transform [transform-origin:center_top] ${
                      isActive ? 'pointer-events-auto' : 'pointer-events-none'
                    }`}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FAF7F1] to-transparent opacity-90"
                    />
                    <DivisionEditorialCardBody division={division} />
                    <div
                      ref={(el) => {
                        veilRefs.current[cardIdx] = el;
                      }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[#1D1916]"
                    />
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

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
        <GsapReveal
          key={division.index}
          y={24}
          scale={0.98}
          delay={idx * 0.05}
        >
          <article
            data-morph-id={`team-panel-${idx}`}
            data-division-card={division.index}
            className="relative rounded-2xl border border-[#B49A70]/44 bg-[linear-gradient(155deg,#FFFDF9_0%,#FAF7F1_44%,#F0E8DA_100%)] shadow-[inset_0_1px_0_rgba(255,253,249,0.92),0_24px_54px_-28px_rgba(29,25,22,0.2),0_8px_20px_-12px_rgba(29,25,22,0.1)] overflow-hidden"
          >
            <DivisionEditorialCardBody division={division} />
          </article>
        </GsapReveal>
      ))}
    </div>
  );
}

export function DivisionStackShowcase({ divisions }: DivisionStackShowcaseProps) {
  const reducedMotion = useGsapReducedMotion();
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
