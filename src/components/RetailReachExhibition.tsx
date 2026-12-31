import { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { usePrefersReducedMotion } from './ScrollReveal';
import miniatureSupermarketImg from '../assets/images/miniature_supermarket_1798657858833.jpg';
import miniatureEcommerceImg from '../assets/images/miniature_ecommerce_1798657860199.jpg';
import miniatureNeighbourhoodImg from '../assets/images/miniature_neighbourhood_store_1798657861343.jpg';
import miniatureAirportRetailImg from '../assets/images/miniature_airport_retail_1798657861292.jpg';

interface RetailEnvironmentScene {
  id: string;
  index: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  /** Scroll runway progress [start, end] over which this scene transitions from poised to fully revealed */
  revealRange: readonly [number, number];
  /** Target scroll progress stop when a visitor clicks this station on the progress rail */
  scrollStop: number;
}

const RETAIL_SCENES: readonly RetailEnvironmentScene[] = [
  {
    id: 'supermarkets',
    index: '01',
    title: 'Supermarkets',
    description: 'Modern supermarkets and hypermarkets.',
    imageSrc: miniatureSupermarketImg,
    imageAlt:
      'Isometric 3D architectural miniature of a contemporary Indian supermarket with stocked FMCG aisles and shoppers',
    revealRange: [0.0, 0.14],
    scrollStop: 0.12,
  },
  {
    id: 'ecommerce',
    index: '02',
    title: 'E-commerce & Quick Commerce',
    description: 'Online retail platforms and quick-commerce channels.',
    imageSrc: miniatureEcommerceImg,
    imageAlt:
      'Isometric 3D architectural miniature of an Indian e-commerce and quick-commerce fulfilment hub with stocked racks and delivery scooters',
    revealRange: [0.14, 0.38],
    scrollStop: 0.39,
  },
  {
    id: 'neighbourhood-stores',
    index: '03',
    title: 'Neighbourhood Stores',
    description: 'Local grocery and convenience stores.',
    imageSrc: miniatureNeighbourhoodImg,
    imageAlt:
      'Isometric 3D architectural miniature of an Indian neighbourhood kirana store with stocked wooden shelves and local counter activity',
    revealRange: [0.38, 0.62],
    scrollStop: 0.63,
  },
  {
    id: 'airport-retail',
    index: '04',
    title: 'Airport Retail',
    description: "Travel retail outlets at India's airports.",
    imageSrc: miniatureAirportRetailImg,
    imageAlt:
      'Isometric 3D architectural miniature of a glass-fronted Indian airport travel retail boutique with travellers',
    revealRange: [0.62, 0.84],
    scrollStop: 0.9,
  },
] as const;

function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

/**
 * Derive the current active stage index (0..3) and how many scenes are revealed (1..4)
 * directly from live scroll progress p in [0, 1].
 */
function getStageFromProgress(p: number): { activeIndex: number; revealedCount: number } {
  if (p >= 0.62) return { activeIndex: 3, revealedCount: 4 };
  if (p >= 0.38) return { activeIndex: 2, revealedCount: 3 };
  if (p >= 0.14) return { activeIndex: 1, revealedCount: 2 };
  return { activeIndex: 0, revealedCount: 1 };
}

interface PinnedMiniaturePlateProps {
  scene: RetailEnvironmentScene;
  sceneIndex: number;
  scrollProgress: MotionValue<number>;
  isActive: boolean;
  isRevealed: boolean;
  isHovered: boolean;
  onHoverChange: (index: number | null) => void;
  onSelectStation: (index: number) => void;
}

/**
 * Single desktop architectural miniature column synchronised strictly to live scrollProgress.
 * - Scene 01 begins immediately crisp and visible (opacity 1).
 * - Upcoming scenes (02-04) remain clearly legible in a poised architectural preview (opacity 0.56,
 *   labels 0.78) and smoothly rise to full 1.0 clarity as scroll progresses.
 * - Once revealed, every scene and its label remain at full 1.0 clarity permanently while scrolling
 *   forward, and reverse smoothly when scrolling backward.
 */
function PinnedMiniaturePlate({
  scene,
  sceneIndex,
  scrollProgress,
  isActive,
  isRevealed,
  isHovered,
  onHoverChange,
  onSelectStation,
}: PinnedMiniaturePlateProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [start, end] = scene.revealRange;
  const isFirst = sceneIndex === 0;

  // High-clarity opacity floor: never invisible or washed out; stays permanently 1.0 once revealed
  const dioramaOpacity = useTransform(
    scrollProgress,
    isFirst ? [0, 0.08] : [start, end],
    isFirst ? [0.96, 1] : [0.56, 1],
  );

  // Deliberate vertical architectural rise onto the shared limestone bench
  const dioramaY = useTransform(
    scrollProgress,
    isFirst ? [0, end, 0.9, 1] : [start, end, 0.9, 1],
    isFirst ? [10, 0, -2, -2] : [30, 0, -1, 0],
  );

  // Subtle active emphasis scale without ever shrinking previously revealed scenes below 1.0
  const dioramaScale = useTransform(
    scrollProgress,
    isFirst
      ? [0, end, 0.34, 0.88]
      : [start, end, Math.min(0.95, end + 0.16), 0.98],
    isFirst ? [1.0, 1.025, 1.0, 1.0] : [0.965, 1.025, 1.0, 1.0],
  );

  // Realistic grounded contact shadow expanding cleanly beneath the travertine plinth
  const shadowOpacity = useTransform(
    scrollProgress,
    isFirst ? [0, end] : [start, end],
    isFirst ? [0.85, 1] : [0.48, 1],
  );
  const shadowScaleX = useTransform(
    scrollProgress,
    isFirst ? [0, end] : [start, end],
    isFirst ? [0.96, 1] : [0.84, 1],
  );

  // Editorial label opacity stays highly readable (0.78 -> 1.0) throughout the entire animation
  const labelOpacity = useTransform(
    scrollProgress,
    isFirst ? [0, 0.06] : [start, end],
    isFirst ? [1, 1] : [0.78, 1],
  );
  const labelY = useTransform(
    scrollProgress,
    isFirst ? [0, 0.08] : [start, end],
    isFirst ? [0, 0] : [8, 0],
  );

  // Synchronised antique-brass to burgundy progress fill across this column's rail segment
  const segmentFillScaleX = useTransform(
    scrollProgress,
    isFirst ? [0, end] : [start, end],
    isFirst ? [0.35, 1] : [0, 1],
  );

  const isHighlighted = isActive || isHovered;

  return (
    <article
      onMouseEnter={() => onHoverChange(sceneIndex)}
      onMouseLeave={() => onHoverChange(null)}
      onFocus={() => onHoverChange(sceneIndex)}
      onBlur={() => onHoverChange(null)}
      className="group relative flex flex-col items-stretch focus-within:outline-none"
    >
      {/* Subtle overhead museum spotlight pool intensifying cleanly on the active or hovered scene */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-8 inset-x-1 h-[68%] z-0 transition-opacity duration-300 ${
          isHighlighted ? 'opacity-100' : isRevealed ? 'opacity-55' : 'opacity-20'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 68% 64% at 50% 30%, rgba(255,253,246,0.68) 0%, rgba(244,231,206,0.18) 54%, rgba(243,236,223,0) 82%)',
        }}
      />

      {/* 3D Isometric Miniature Maquette Container (compositor-only transforms, NO CSS opacity transition fighting!) */}
      <div className="px-1.5 xl:px-3 pb-3.5 xl:pb-4 flex justify-center">
        <motion.div
          style={{
            opacity: dioramaOpacity,
            y: dioramaY,
            scale: dioramaScale,
          }}
          className="relative z-10 w-full aspect-square max-w-[332px] xl:max-w-[356px] flex items-center justify-center will-change-transform"
        >
          {/* Multi-layer grounded architectural contact shadow on the warm limestone surface */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: shadowOpacity, scaleX: shadowScaleX }}
            className="pointer-events-none absolute bottom-[4.5%] left-1/2 -translate-x-1/2 w-[78%] h-[24px] rounded-full bg-[#2A1D12]/[0.19] blur-[14px]"
          />
          <motion.div
            aria-hidden="true"
            style={{ opacity: shadowOpacity, scaleX: shadowScaleX }}
            className="pointer-events-none absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[56%] h-[10px] rounded-full bg-[#1C120B]/[0.16] blur-[5px]"
          />

          {!imgFailed ? (
            <img
              src={scene.imageSrc}
              alt={scene.imageAlt}
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setImgFailed(true)}
              className={`relative z-10 w-full h-full object-contain select-none ri-miniature-feather contrast-[1.045] saturate-[1.04] brightness-[0.995] transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isHovered ? '-translate-y-1.5 scale-[1.025]' : 'translate-y-0 scale-100'
              }`}
            />
          ) : (
            <div className="relative z-10 w-[84%] aspect-square bg-[#EAE1D0] border border-[#9B7E4F]/50 flex flex-col items-center justify-center p-6 text-center">
              <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#651F2D]">
                {scene.index}
              </span>
              <span className="mt-2 font-display text-[22px] font-medium text-[#1E1814]">
                {scene.title}
              </span>
            </div>
          )}
        </motion.div>
      </div>

      {/* Connected Horizontal Antique-Brass & Burgundy Progress Rail with Precision Station Node */}
      <div className="relative z-20 w-full h-5 flex items-center">
        {/* Continuous base antique-brass track */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1.5px] bg-[#9B7E4F]/32"
        />
        {/* Scroll-synchronised antique-brass to burgundy progress fill */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: segmentFillScaleX, transformOrigin: '0% 50%' }}
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-[#8E7042] via-[#7A3538] to-[#651F2D] will-change-transform"
        />
        {/* Clearly identifiable interactive station marker aligned directly over each category label */}
        <button
          type="button"
          onClick={() => onSelectStation(sceneIndex)}
          aria-label={`Jump to ${scene.index} — ${scene.title}`}
          className="relative z-10 ml-3 xl:ml-4 w-5 h-5 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#651F2D]"
        >
          <span
            className={`block rounded-full transition-all duration-300 ${
              isHighlighted
                ? 'w-3 h-3 bg-[#651F2D] ring-4 ring-[#B49A70]/40 shadow-[0_0_0_1px_#651F2D]'
                : isRevealed
                  ? 'w-2.5 h-2.5 bg-[#8E7042] border border-[#651F2D]/65'
                  : 'w-2.5 h-2.5 bg-[#F3ECDF] border-[1.5px] border-[#8E7042]'
            }`}
          />
        </button>
      </div>

      {/* High-Contrast Dark Espresso Category Label & Description */}
      <motion.div
        style={{ opacity: labelOpacity, y: labelY }}
        className="relative z-20 w-full pt-3 xl:pt-3.5 px-3 xl:px-4 text-left will-change-transform"
      >
        <div className="flex items-center gap-2.5">
          <span
            className={`font-mono text-[11px] font-semibold tracking-[0.2em] tabular-nums transition-colors duration-250 ${
              isHighlighted
                ? 'text-[#651F2D]'
                : isRevealed
                  ? 'text-[#651F2D]/90'
                  : 'text-[#6E5532]'
            }`}
          >
            {scene.index}
          </span>
          <span
            aria-hidden="true"
            className={`h-[1.5px] transition-all duration-300 ${
              isHighlighted
                ? 'w-8 bg-[#651F2D]'
                : isRevealed
                  ? 'w-6 bg-[#8E7042]/75'
                  : 'w-5 bg-[#9B7E4F]/55'
            }`}
          />
        </div>

        <h3
          className={`mt-2 font-display text-[21px] xl:text-[24px] font-medium leading-[1.12] tracking-[-0.014em] transition-colors duration-250 ${
            isHighlighted ? 'text-[#651F2D]' : 'text-[#1E1814]'
          }`}
        >
          {scene.title}
        </h3>

        <p className="mt-1.5 font-sans text-[13.5px] font-normal leading-[1.52] text-[#3D332C] max-w-[28ch]">
          {scene.description}
        </p>
      </motion.div>
    </article>
  );
}

interface MobileVerticalPlateProps {
  scene: RetailEnvironmentScene;
  sceneIndex: number;
  isLast: boolean;
  reducedMotion: boolean;
}

/**
 * Clean vertical architectural sequence for mobile and tablet screens (< 1024px)
 * and reduced-motion views. Never shrinks the desktop horizontal layout and keeps
 * every scene & label sharp and permanently visible once scrolled into view.
 */
function MobileVerticalPlate({
  scene,
  sceneIndex,
  isLast,
  reducedMotion,
}: MobileVerticalPlateProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.article
      initial={reducedMotion ? false : { opacity: 0.35, y: 24, scale: 0.97 }}
      whileInView={reducedMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={
        reducedMotion
          ? undefined
          : {
              duration: 0.6,
              ease: [0.22, 1, 0.36, 1],
            }
      }
      className="relative pl-7 sm:pl-9 pb-10 sm:pb-12 last:pb-0"
    >
      {/* Vertical antique-brass & burgundy progress spine connecting the four vertical scenes */}
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute left-[7px] top-5 bottom-0 w-[1.5px] bg-gradient-to-b from-[#651F2D]/70 via-[#9B7E4F]/55 to-[#9B7E4F]/30"
        />
      )}
      <span
        aria-hidden="true"
        className="absolute left-0 top-3 w-4 h-4 rounded-full bg-[#F3ECDF] border-2 border-[#651F2D] flex items-center justify-center"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#651F2D]" />
      </span>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-center">
        <div className="md:col-span-6 relative w-full max-w-[340px] mx-auto md:mx-0 aspect-square flex items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[5%] left-1/2 -translate-x-1/2 w-[76%] h-[20px] rounded-full bg-[#2A1D12]/[0.18] blur-[12px]"
          />
          {!imgFailed ? (
            <img
              src={scene.imageSrc}
              alt={scene.imageAlt}
              loading={sceneIndex === 0 ? 'eager' : 'lazy'}
              decoding="async"
              referrerPolicy="no-referrer"
              draggable={false}
              onError={() => setImgFailed(true)}
              className="relative z-10 w-full h-full object-contain select-none ri-miniature-feather contrast-[1.045] saturate-[1.04] brightness-[0.995]"
            />
          ) : (
            <div className="relative z-10 w-[84%] aspect-square bg-[#EAE1D0] border border-[#9B7E4F]/50 flex flex-col items-center justify-center p-6 text-center">
              <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#651F2D]">
                {scene.index}
              </span>
              <span className="mt-2 font-display text-[22px] font-medium text-[#1E1814]">
                {scene.title}
              </span>
            </div>
          )}
        </div>

        <div className="md:col-span-6 pt-3 md:pt-0 border-t md:border-t-0 md:border-l border-[#9B7E4F]/40 md:pl-7">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#651F2D] tabular-nums">
              {scene.index}
            </span>
            <span aria-hidden="true" className="w-6 h-[1.5px] bg-[#9B7E4F]/70" />
          </div>
          <h3 className="mt-2 font-display text-[25px] sm:text-[27px] font-medium leading-[1.12] tracking-[-0.015em] text-[#1E1814]">
            {scene.title}
          </h3>
          <p className="mt-2 font-sans text-[14.5px] leading-[1.58] text-[#3D332C] max-w-[38ch]">
            {scene.description}
          </p>
        </div>
      </div>
    </motion.article>
  );
}

/**
 * Self-contained architectural miniature exhibition illustrating Ratan Impex's
 * Indian retail reach: "From our cartons to India's carts."
 */
export function RetailReachExhibition() {
  const reducedMotion = usePrefersReducedMotion();
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const scrollProgress = useMotionValue(0);

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [stageState, setStageState] = useState<{
    activeIndex: number;
    revealedCount: number;
  }>({ activeIndex: 0, revealedCount: 1 });
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const usePinnedDesktop = isDesktop && !reducedMotion;

  // Deterministic, layout-resilient scroll measurement synchronised directly to the pinned runway
  useEffect(() => {
    if (!usePinnedDesktop) {
      scrollProgress.set(1);
      setStageState({ activeIndex: 3, revealedCount: 4 });
      return;
    }

    let rafId = 0;

    const measureScrollProgress = () => {
      rafId = 0;
      const runway = runwayRef.current;
      if (!runway) return;

      const rect = runway.getBoundingClientRect();
      const scrollableDistance = Math.max(1, runway.offsetHeight - window.innerHeight);
      const rawProgress = clamp01(-rect.top / scrollableDistance);

      scrollProgress.set(rawProgress);

      const nextStage = getStageFromProgress(rawProgress);
      setStageState((prev) =>
        prev.activeIndex === nextStage.activeIndex &&
        prev.revealedCount === nextStage.revealedCount
          ? prev
          : nextStage,
      );
    };

    const scheduleMeasure = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(measureScrollProgress);
      }
    };

    measureScrollProgress();
    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && runwayRef.current) {
      ro = new ResizeObserver(scheduleMeasure);
      ro.observe(runwayRef.current);
    }

    return () => {
      window.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
      ro?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [scrollProgress, usePinnedDesktop]);

  // Subtle ambient showroom daylight gliding across the four miniatures as scroll advances
  const ambientLightX = useTransform(scrollProgress, [0, 0.84], ['-32%', '32%']);

  const handleJumpToScene = useCallback(
    (sceneIndex: number) => {
      const runway = runwayRef.current;
      const targetScene = RETAIL_SCENES[sceneIndex];
      if (!runway || !targetScene || !usePinnedDesktop) return;

      const rect = runway.getBoundingClientRect();
      const runwayTop = window.scrollY + rect.top;
      const scrollableDistance = Math.max(0, runway.offsetHeight - window.innerHeight);
      const targetScrollY = runwayTop + scrollableDistance * targetScene.scrollStop;

      window.scrollTo({
        top: targetScrollY,
        behavior: 'smooth',
      });
    },
    [usePinnedDesktop],
  );

  const editorialMasthead = (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10 items-end pb-5 lg:pb-6 border-b border-[#9B7E4F]/42">
      <div className="lg:col-span-7 space-y-2">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="w-7 h-[1.5px] bg-[#651F2D] shrink-0" />
          <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#651F2D]">
            Retail Reach · Indian Distribution Landscape
          </p>
        </div>

        <h2 className="font-display font-normal text-[#1E1814] text-[clamp(2.25rem,4.1vw,3.85rem)] leading-[0.98] tracking-[-0.025em] [text-wrap:balance]">
          <span className="block">From our cartons</span>
          <span className="block">
            to <span className="italic text-[#651F2D]">India&apos;s carts.</span>
          </span>
        </h2>
      </div>

      <div className="lg:col-span-5 lg:flex lg:justify-end">
        <p className="font-sans text-[14.5px] sm:text-[15.5px] leading-[1.64] text-[#3D332C] max-w-[44ch]">
          Connecting international confectionery, biscuits, beverages and snacks with
          consumers across India&apos;s diverse retail landscape.
        </p>
      </div>
    </div>
  );

  return (
    <section
      id="retail-reach"
      aria-label="From our cartons to India's carts — Retail Reach Exhibition"
      className="relative overflow-x-clip bg-[#F3ECDF] text-[#1E1814]"
    >
      {/* Seamless soft top transition feathering from the ivory monograph spread (#FAF7F1) above */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 z-[1]"
        style={{
          background:
            'linear-gradient(180deg, #FAF7F1 0%, rgba(250,247,241,0.58) 46%, rgba(243,236,223,0) 100%)',
        }}
      />

      {/* Subtle warm limestone surface grain */}
      <div
        aria-hidden="true"
        className="ri-vintage-paper-grain pointer-events-none absolute inset-0 z-[1] opacity-[0.035] mix-blend-multiply"
      />

      {usePinnedDesktop ? (
        /* ======================================================================
           DESKTOP PINNED SCROLL-DRIVEN HORIZONTAL MINIATURE EXHIBITION
           ====================================================================== */
        <div
          ref={runwayRef}
          className="relative z-10 h-[250svh] min-h-[1900px]"
        >
          <div className="sticky top-0 min-h-[100svh] flex flex-col justify-center overflow-x-clip pt-[84px] xl:pt-[92px] pb-7 xl:pb-9">
            {/* Restrained directional gallery daylight gliding smoothly across the exhibition */}
            <motion.div
              aria-hidden="true"
              style={{ x: ambientLightX }}
              className="pointer-events-none absolute inset-0 z-0 will-change-transform"
            >
              <div
                className="w-full h-full"
                style={{
                  background:
                    'radial-gradient(ellipse 48% 58% at 50% 48%, rgba(255,253,245,0.52) 0%, rgba(245,233,208,0.16) 48%, rgba(243,236,223,0) 78%)',
                }}
              />
            </motion.div>

            {/* Subtle warm limestone exhibition bench band anchoring the four scenes together */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] z-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(235,224,205,0) 0%, rgba(232,220,199,0.45) 55%, rgba(226,213,190,0.68) 100%)',
              }}
            />

            <div className="relative z-10 max-w-[1440px] mx-auto w-full px-7 xl:px-12 flex flex-col justify-between gap-5 xl:gap-7">
              {/* 1. Editorial Introduction */}
              {editorialMasthead}

              {/* 2. Connected Horizontal Four-Scene Miniature Landscape + Synchronised Progress Rail */}
              <div className="relative pt-1">
                <div className="grid grid-cols-4 gap-0 items-start">
                  {RETAIL_SCENES.map((scene, idx) => (
                    <PinnedMiniaturePlate
                      key={scene.id}
                      scene={scene}
                      sceneIndex={idx}
                      scrollProgress={scrollProgress}
                      isActive={stageState.activeIndex === idx}
                      isRevealed={idx < stageState.revealedCount}
                      isHovered={hoveredIndex === idx}
                      onHoverChange={setHoveredIndex}
                      onSelectStation={handleJumpToScene}
                    />
                  ))}
                </div>
              </div>

              {/* 3. Interactive Four-Position Progress Legend & Synchronised Scroll Cue */}
              <div className="pt-3.5 border-t border-[#9B7E4F]/38 flex items-center justify-between gap-6">
                <div
                  role="group"
                  aria-label="Retail environment progress positions"
                  className="flex items-center gap-5 xl:gap-7"
                >
                  {RETAIL_SCENES.map((scene, idx) => {
                    const isRevealed = idx < stageState.revealedCount;
                    const isCurrent = idx === stageState.activeIndex;
                    return (
                      <button
                        key={scene.id}
                        type="button"
                        onClick={() => handleJumpToScene(idx)}
                        aria-current={isCurrent ? 'step' : undefined}
                        className={`inline-flex items-center gap-2 py-1 border-b-[1.5px] text-left transition-colors duration-250 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#651F2D] whitespace-nowrap shrink-0 ${
                          isCurrent
                            ? 'border-[#651F2D] text-[#651F2D] font-semibold'
                            : isRevealed
                              ? 'border-[#9B7E4F]/55 text-[#1E1814] font-medium hover:text-[#651F2D] hover:border-[#651F2D]'
                              : 'border-transparent text-[#5C4B38] font-normal hover:text-[#1E1814]'
                        }`}
                      >
                        <span className="font-mono text-[10.5px] tracking-[0.16em] tabular-nums">
                          {scene.index}
                        </span>
                        <span className="font-sans text-[11.5px] tracking-[0.02em]">
                          {scene.title}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#651F2D] tabular-nums whitespace-nowrap shrink-0">
                  {stageState.revealedCount < 4
                    ? `0${stageState.revealedCount} / 04 Revealed · Scroll to continue`
                    : '04 / 04 · All Environments Revealed'}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : reducedMotion && isDesktop ? (
        /* ======================================================================
           DESKTOP REDUCED-MOTION: FULL FOUR-SCENE CONNECTED LANDSCAPE AT 100%
           ====================================================================== */
        <div
          ref={runwayRef}
          className="relative z-10 max-w-[1440px] mx-auto px-7 xl:px-12 py-20 xl:py-24 space-y-10"
        >
          {editorialMasthead}

          <div className="grid grid-cols-4 gap-0 items-start">
            {RETAIL_SCENES.map((scene, idx) => (
              <PinnedMiniaturePlate
                key={scene.id}
                scene={scene}
                sceneIndex={idx}
                scrollProgress={scrollProgress}
                isActive={hoveredIndex === idx}
                isRevealed
                isHovered={hoveredIndex === idx}
                onHoverChange={setHoveredIndex}
                onSelectStation={() => setHoveredIndex(idx)}
              />
            ))}
          </div>
        </div>
      ) : (
        /* ======================================================================
           MOBILE & TABLET: CLEAN VERTICAL ARCHITECTURAL SEQUENCE
           ====================================================================== */
        <div
          ref={runwayRef}
          className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 py-16 sm:py-20 space-y-10 sm:space-y-12"
        >
          {editorialMasthead}

          <div className="flex flex-col">
            {RETAIL_SCENES.map((scene, idx) => (
              <MobileVerticalPlate
                key={scene.id}
                scene={scene}
                sceneIndex={idx}
                isLast={idx === RETAIL_SCENES.length - 1}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
