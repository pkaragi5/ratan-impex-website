import { useCallback, useEffect, useRef, useState } from 'react';
import { GsapReveal, ScrollTrigger, gsap, useGsapReducedMotion } from '../utils/gsapMotion';
import miniatureSupermarketImg from '../assets/images/miniature_supermarket_1798657858833.jpg';
import miniatureEcommerceImg from '../assets/images/miniature_ecommerce_1798657860199.jpg';
import miniatureNeighbourhoodImg from '../assets/images/miniature_neighbourhood_store_1798657861343.jpg';
import miniatureAirportRetailImg from '../assets/images/miniature_airport_retail_1798657861292.jpg';

interface RetailEnvironmentScene {
  id: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  revealRange: readonly [number, number];
  scrollStop: number;
}

const RETAIL_SCENES: readonly RetailEnvironmentScene[] = [
  {
    id: 'supermarkets',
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
    title: 'Airport Retail',
    description: "Travel retail outlets at India's airports.",
    imageSrc: miniatureAirportRetailImg,
    imageAlt:
      'Isometric 3D architectural miniature of a glass-fronted Indian airport travel retail boutique with travellers',
    revealRange: [0.62, 0.84],
    scrollStop: 0.9,
  },
] as const;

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

function getStageFromProgress(p: number): { activeIndex: number; revealedCount: number } {
  if (p >= 0.62) return { activeIndex: 3, revealedCount: 4 };
  if (p >= 0.38) return { activeIndex: 2, revealedCount: 3 };
  if (p >= 0.14) return { activeIndex: 1, revealedCount: 2 };
  return { activeIndex: 0, revealedCount: 1 };
}

interface PlateDomRefs {
  diorama: HTMLDivElement | null;
  shadow1: HTMLDivElement | null;
  shadow2: HTMLDivElement | null;
  segmentFill: HTMLDivElement | null;
  label: HTMLDivElement | null;
}

interface PinnedMiniaturePlateProps {
  scene: RetailEnvironmentScene;
  sceneIndex: number;
  isActive: boolean;
  isRevealed: boolean;
  isHovered: boolean;
  onHoverChange: (index: number | null) => void;
  onSelectStation: (index: number) => void;
  registerRefs: (index: number, refs: Partial<PlateDomRefs>) => void;
}

function PinnedMiniaturePlate({
  scene,
  sceneIndex,
  isActive,
  isRevealed,
  isHovered,
  onHoverChange,
  onSelectStation,
  registerRefs,
}: PinnedMiniaturePlateProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isHighlighted = isActive || isHovered;

  return (
    <article
      onMouseEnter={() => onHoverChange(sceneIndex)}
      onMouseLeave={() => onHoverChange(null)}
      onFocus={() => onHoverChange(sceneIndex)}
      onBlur={() => onHoverChange(null)}
      className="group relative flex flex-col items-stretch"
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-6 inset-x-1 h-[64%] z-0 transition-opacity duration-300 ${
          isHighlighted ? 'opacity-100' : isRevealed ? 'opacity-55' : 'opacity-20'
        }`}
        style={{
          background:
            'radial-gradient(ellipse 68% 64% at 50% 30%, rgba(255,253,246,0.68) 0%, rgba(244,231,206,0.18) 54%, rgba(243,236,223,0) 82%)',
        }}
      />

      <div className="px-3 xl:px-4 pb-2 flex justify-center [perspective:1100px]">
        <div
          ref={(el) => registerRefs(sceneIndex, { diorama: el })}
          className="relative z-10 w-full aspect-square max-w-[200px] xl:max-w-[228px] flex items-center justify-center will-change-transform [transform-style:preserve-3d]"
        >
          <div
            ref={(el) => registerRefs(sceneIndex, { shadow1: el })}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[4.5%] left-1/2 -translate-x-1/2 w-[78%] h-[24px] rounded-full bg-[#2A1D12]/[0.19] blur-[14px]"
          />
          <div
            ref={(el) => registerRefs(sceneIndex, { shadow2: el })}
            aria-hidden="true"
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
                isHovered ? '-translate-y-2 scale-[1.032]' : 'translate-y-0 scale-100'
              }`}
            />
          ) : (
            <div className="relative z-10 w-[84%] aspect-square rounded-2xl bg-[#EAE1D0] border border-[#9B7E4F]/50 flex flex-col items-center justify-center p-6 text-center">
              <span className="type-card-title text-[#28231F]">{scene.title}</span>
            </div>
          )}
        </div>
      </div>

      {/* Connected Horizontal Antique-Brass & Burgundy Progress Rail */}
      <div className="relative z-20 w-full h-6 flex items-center">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1.5px] bg-[#9B7E4F]/32"
        />
        <div
          ref={(el) => registerRefs(sceneIndex, { segmentFill: el })}
          aria-hidden="true"
          style={{ transformOrigin: '0% 50%' }}
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-[#8E7042] via-[#7A3538] to-[#651F2D] will-change-transform"
        />
        <button
          type="button"
          onClick={() => onSelectStation(sceneIndex)}
          aria-label={`Jump to ${scene.title}`}
          className="relative z-10 ml-4 w-6 h-6 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#651F2D]"
        >
          <span
            className={`block rounded-full transition-[width,height,background-color,box-shadow] duration-300 ${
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
      <div
        ref={(el) => registerRefs(sceneIndex, { label: el })}
        className="relative z-20 w-full pt-2 px-4 text-left will-change-transform"
      >
        <h3
          className={`type-card-title transition-colors duration-250 ${
            isHighlighted ? 'text-[#651F2D]' : 'text-[#28231F]'
          }`}
        >
          {scene.title}
        </h3>

        <p className="mt-2 type-body-sm text-[#574C45] max-w-[32ch]">
          {scene.description}
        </p>
      </div>
    </article>
  );
}

function MobileVerticalPlate({
  scene,
  sceneIndex,
  isLast,
}: {
  scene: RetailEnvironmentScene;
  sceneIndex: number;
  isLast: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <GsapReveal
      y={22}
      scale={0.975}
      className="relative pl-8 pb-12 last:pb-0"
    >
      <article>
        {!isLast && (
          <span
            aria-hidden="true"
            className="absolute left-[7px] top-6 bottom-0 w-[1.5px] bg-gradient-to-b from-[#651F2D]/70 via-[#9B7E4F]/55 to-[#9B7E4F]/30"
          />
        )}
        <span
          aria-hidden="true"
          className="absolute left-0 top-4 w-4 h-4 rounded-full bg-[#F3ECDF] border-2 border-[#651F2D] flex items-center justify-center"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#651F2D]" />
        </span>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center">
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
              <div className="relative z-10 w-[84%] aspect-square rounded-2xl bg-[#EAE1D0] border border-[#9B7E4F]/50 flex flex-col items-center justify-center p-6 text-center">
                <span className="type-card-title text-[#28231F]">{scene.title}</span>
              </div>
            )}
          </div>

          <div className="md:col-span-6 pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-[#9B7E4F]/40 md:pl-8">
            <h3 className="type-subsection-title text-[#28231F]">
              {scene.title}
            </h3>
            <p className="mt-2 type-body-sm text-[#574C45] max-w-[38ch]">
              {scene.description}
            </p>
          </div>
        </div>
      </article>
    </GsapReveal>
  );
}

/**
 * Self-contained architectural miniature exhibition illustrating Ratan Impex's
 * Indian retail reach: "From our cartons to India's carts."
 */
export function RetailReachExhibition() {
  const reducedMotion = useGsapReducedMotion();
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const ambientLightRef = useRef<HTMLDivElement | null>(null);
  const plateRefsMap = useRef<Map<number, PlateDomRefs>>(new Map());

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

  const registerRefs = useCallback((index: number, patch: Partial<PlateDomRefs>) => {
    const existing = plateRefsMap.current.get(index) ?? {
      diorama: null,
      shadow1: null,
      shadow2: null,
      segmentFill: null,
      label: null,
    };
    plateRefsMap.current.set(index, { ...existing, ...patch });
  }, []);

  const applyProgress = useCallback((p: number) => {
    if (ambientLightRef.current) {
      const lx = sampleStops(p, [0, 0.84], [-32, 32]);
      ambientLightRef.current.style.transform = `translate3d(${lx.toFixed(2)}%, 0px, 0px)`;
    }

    RETAIL_SCENES.forEach((scene, idx) => {
      const refs = plateRefsMap.current.get(idx);
      if (!refs) return;
      const [start, end] = scene.revealRange;
      const isFirst = idx === 0;

      if (refs.diorama) {
        const dOp = sampleStops(
          p,
          isFirst ? [0, 0.08] : [start, end],
          isFirst ? [0.96, 1] : [0.56, 1],
        );
        const dY = sampleStops(
          p,
          isFirst ? [0, end, 0.9, 1] : [start, end, 0.9, 1],
          isFirst ? [10, 0, 0, 0] : [30, 0, 0, 0],
        );
        const dScale = sampleStops(
          p,
          isFirst
            ? [0, end, 0.34, 0.88]
            : [start, end, Math.min(0.95, end + 0.16), 0.98],
          isFirst ? [1.0, 1.025, 1.0, 1.0] : [0.965, 1.025, 1.0, 1.0],
        );
        refs.diorama.style.opacity = dOp.toFixed(3);
        refs.diorama.style.transform = `translate3d(0px, ${dY.toFixed(2)}px, 0px) scale(${dScale.toFixed(4)})`;
      }

      const shOp = sampleStops(
        p,
        isFirst ? [0, end] : [start, end],
        isFirst ? [0.85, 1] : [0.48, 1],
      );
      const shSx = sampleStops(
        p,
        isFirst ? [0, end] : [start, end],
        isFirst ? [0.96, 1] : [0.84, 1],
      );
      if (refs.shadow1) {
        refs.shadow1.style.opacity = shOp.toFixed(3);
        refs.shadow1.style.transform = `translateX(-50%) scaleX(${shSx.toFixed(4)})`;
      }
      if (refs.shadow2) {
        refs.shadow2.style.opacity = shOp.toFixed(3);
        refs.shadow2.style.transform = `translateX(-50%) scaleX(${shSx.toFixed(4)})`;
      }

      if (refs.label) {
        const lOp = sampleStops(
          p,
          isFirst ? [0, 0.06] : [start, end],
          isFirst ? [1, 1] : [0.78, 1],
        );
        const lY = sampleStops(
          p,
          isFirst ? [0, 0.08] : [start, end],
          isFirst ? [0, 0] : [8, 0],
        );
        refs.label.style.opacity = lOp.toFixed(3);
        refs.label.style.transform = `translate3d(0px, ${lY.toFixed(2)}px, 0px)`;
      }

      if (refs.segmentFill) {
        const sFill = sampleStops(
          p,
          isFirst ? [0, end] : [start, end],
          isFirst ? [0.35, 1] : [0, 1],
        );
        refs.segmentFill.style.transform = `translateY(-50%) scaleX(${sFill.toFixed(4)})`;
      }
    });

    const nextStage = getStageFromProgress(p);
    setStageState((prev) =>
      prev.activeIndex === nextStage.activeIndex &&
      prev.revealedCount === nextStage.revealedCount
        ? prev
        : nextStage,
    );
  }, []);

  useEffect(() => {
    if (!usePinnedDesktop) {
      applyProgress(1);
      setStageState({ activeIndex: 3, revealedCount: 4 });
      return;
    }

    const runway = runwayRef.current;
    if (!runway) return;

    applyProgress(0);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: runway,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.45,
        onUpdate: (self) => {
          applyProgress(self.progress);
        },
      });
    }, runway);

    return () => ctx.revert();
  }, [applyProgress, usePinnedDesktop]);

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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-end pb-6 border-b border-[#9B7E4F]/42">
      <div className="lg:col-span-7">
        <h2 className="type-section-title text-[#28231F]">
          <span className="block">From our cartons</span>
          <span className="block">
            to <span className="italic text-[#651F2D]">India&apos;s carts.</span>
          </span>
        </h2>
      </div>

      <div className="lg:col-span-5 lg:flex lg:justify-end">
        <p className="type-lead text-[#574C45] max-w-[44ch]">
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
      className="relative overflow-x-clip bg-[#F3ECDF] text-[#28231F]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 z-[1]"
        style={{
          background:
            'linear-gradient(180deg, #FAF7F1 0%, rgba(250,247,241,0.58) 46%, rgba(243,236,223,0) 100%)',
        }}
      />

      <div
        aria-hidden="true"
        className="ri-vintage-paper-grain pointer-events-none absolute inset-0 z-[1] opacity-[0.035] mix-blend-multiply"
      />

      {usePinnedDesktop ? (
        <div
          ref={runwayRef}
          className="relative z-10 h-[250svh] min-h-[1900px]"
        >
          <div className="sticky top-0 min-h-[100svh] flex flex-col justify-center overflow-x-clip pt-16 pb-8">
            <div
              ref={ambientLightRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 will-change-transform"
            >
              <div
                className="w-full h-full"
                style={{
                  background:
                    'radial-gradient(ellipse 48% 58% at 50% 48%, rgba(255,253,245,0.52) 0%, rgba(245,233,208,0.16) 48%, rgba(243,236,223,0) 78%)',
                }}
              />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] z-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(235,224,205,0) 0%, rgba(232,220,199,0.45) 55%, rgba(226,213,190,0.68) 100%)',
              }}
            />

            <div className="relative z-10 ri-container flex flex-col justify-between gap-6">
              {editorialMasthead}

              <div className="relative pt-2">
                <div className="grid grid-cols-4 gap-0 items-start">
                  {RETAIL_SCENES.map((scene, idx) => (
                    <PinnedMiniaturePlate
                      key={scene.id}
                      scene={scene}
                      sceneIndex={idx}
                      isActive={stageState.activeIndex === idx}
                      isRevealed={idx < stageState.revealedCount}
                      isHovered={hoveredIndex === idx}
                      onHoverChange={setHoveredIndex}
                      onSelectStation={handleJumpToScene}
                      registerRefs={registerRefs}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#9B7E4F]/38 flex items-center justify-between gap-6">
                <div
                  role="group"
                  aria-label="Retail environment progress positions"
                  className="flex flex-wrap items-center gap-6 xl:gap-8"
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
                        className={`inline-flex items-center py-2 border-b-[1.5px] text-left transition-colors duration-250 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#651F2D] whitespace-nowrap shrink-0 ${
                          isCurrent
                            ? 'border-[#651F2D] text-[#651F2D] font-semibold'
                            : isRevealed
                              ? 'border-[#9B7E4F]/55 text-[#28231F] font-medium hover:text-[#651F2D] hover:border-[#651F2D]'
                              : 'border-transparent text-[#574C45] font-medium hover:text-[#28231F]'
                        }`}
                      >
                        <span className="type-meta font-medium">
                          {scene.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : reducedMotion && isDesktop ? (
        <div
          ref={runwayRef}
          className="relative z-10 ri-container ri-section space-y-8"
        >
          {editorialMasthead}

          <div className="grid grid-cols-4 gap-0 items-start">
            {RETAIL_SCENES.map((scene, idx) => (
              <PinnedMiniaturePlate
                key={scene.id}
                scene={scene}
                sceneIndex={idx}
                isActive={hoveredIndex === idx}
                isRevealed
                isHovered={hoveredIndex === idx}
                onHoverChange={setHoveredIndex}
                onSelectStation={() => setHoveredIndex(idx)}
                registerRefs={registerRefs}
              />
            ))}
          </div>
        </div>
      ) : (
        <div
          ref={runwayRef}
          className="relative z-10 ri-container ri-section-compact space-y-8 sm:space-y-12"
        >
          {editorialMasthead}

          <div className="flex flex-col">
            {RETAIL_SCENES.map((scene, idx) => (
              <MobileVerticalPlate
                key={scene.id}
                scene={scene}
                sceneIndex={idx}
                isLast={idx === RETAIL_SCENES.length - 1}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
