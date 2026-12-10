import { useEffect, useState } from 'react';

interface RatanImpexHeroProps {
  onExplorePortfolio?: () => void;
  onGetInTouch?: () => void;
}

interface HeroBrandBanner {
  id: string;
  alt: string;
  src: string;
  fallbackBg: string;
}

const HERO_BRAND_BANNERS: readonly HeroBrandBanner[] = [
  {
    id: 'alicafe',
    alt: 'Alicafé Instant Coffee — Rich Aroma, Bold Taste: Salted Caramel, French Roast Cappuccino, and Creamy White Coffee',
    src: '/assets/aistudio/image_2b09a844.png',
    fallbackBg: '#5e0a07',
  },
  {
    id: 'captain-dolphin',
    alt: 'Captain Dolphin — Fun & Fruity Jelly Treats: Magic Balls, Konjac Jelly, and Pudding with Nata De Coco',
    src: '/assets/aistudio/image_f9110eda.png',
    fallbackBg: '#a6142e',
  },
  {
    id: 'choco-dunes',
    alt: 'Choco Dunes — Arabian Kunafa Chocolate: A rich blend of buttery kunafa and premium chocolate',
    src: '/assets/aistudio/image_3b13d6e1.png',
    fallbackBg: '#242b10',
  },
  {
    id: 'julies',
    alt: "Julie's — Irresistible Biscuit Delights: Le-mond Lemon, Wheat Crackers, and Banana Sandwich",
    src: '/assets/aistudio/image_a5b6b22b.png',
    fallbackBg: '#fdf2df',
  },
  {
    id: 'roshen',
    alt: 'Roshen — A World of Chocolate: Konafetto, Bubble Caramel Chocolate, and Special 56% True Dark Chocolate',
    src: '/assets/aistudio/image_e5a451c5.png',
    fallbackBg: '#fdf2e6',
  },
] as const;

const SLIDE_DURATION_MS = 5500;
const CROSSFADE_DURATION_MS = 800;

export function RatanImpexHero(_props: RatanImpexHeroProps) {
  const [slideState, setSlideState] = useState<{
    activeIndex: number;
    previousIndex: number | null;
  }>({ activeIndex: 0, previousIndex: null });

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Respect user reduced-motion preference live
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    setPrefersReducedMotion(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  // Preload all 5 hero banners eagerly so transitions are instant with zero flash
  useEffect(() => {
    HERO_BRAND_BANNERS.forEach((banner) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = banner.src;
    });
  }, []);

  // Clear outgoing slide once the crossfade completes
  useEffect(() => {
    if (slideState.previousIndex === null) return;
    const clearId = window.setTimeout(
      () =>
        setSlideState((prev) =>
          prev.previousIndex === null ? prev : { ...prev, previousIndex: null },
        ),
      prefersReducedMotion ? 0 : CROSSFADE_DURATION_MS + 60,
    );
    return () => window.clearTimeout(clearId);
  }, [slideState.previousIndex, prefersReducedMotion]);

  // Automatic continuous carousel progression pausing cleanly when tab is hidden
  useEffect(() => {
    let timerId: number | null = null;

    const clearTimer = () => {
      if (timerId !== null) {
        window.clearInterval(timerId);
        timerId = null;
      }
    };

    const startTimer = () => {
      clearTimer();
      if (document.hidden) return;
      timerId = window.setInterval(() => {
        setSlideState((prev) => ({
          activeIndex: (prev.activeIndex + 1) % HERO_BRAND_BANNERS.length,
          previousIndex: prev.activeIndex,
        }));
      }, SLIDE_DURATION_MS);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        clearTimer();
      } else {
        startTimer();
      }
    };

    startTimer();
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearTimer();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const { activeIndex, previousIndex } = slideState;

  return (
    <section
      aria-label="Ratan Impex International Brand Showcase"
      className="relative w-full max-w-none m-0 px-0 overflow-hidden pt-16 sm:pt-[74px] lg:pt-[82px] bg-[#FAF7F2]"
    >
      <h1 className="sr-only">
        Ratan Impex Pvt. Ltd. — International Confectionery, Biscuits and Beverages
      </h1>

      {/* Dedicated full-width 16:9 media stage: spans 100% viewport width edge-to-edge with zero side gaps, blur, or cropping */}
      <div
        style={{ aspectRatio: '1672 / 941' }}
        className="relative w-full max-w-none overflow-hidden bg-[#5e0a07]"
      >
        {HERO_BRAND_BANNERS.map((banner, index) => {
          const isActive = index === activeIndex;
          const isOutgoing = index === previousIndex && !isActive;

          const zClass = isActive ? 'z-20' : isOutgoing ? 'z-10' : 'z-0';
          const opacityClass = isActive || isOutgoing ? 'opacity-100' : 'opacity-0';

          return (
            <div
              key={banner.id}
              aria-hidden={!isActive}
              style={{
                backgroundColor: banner.fallbackBg,
                transition:
                  isActive && previousIndex !== null && !prefersReducedMotion
                    ? `opacity ${CROSSFADE_DURATION_MS}ms ease-in-out`
                    : 'none',
              }}
              className={`absolute inset-0 w-full h-full pointer-events-none select-none will-change-[opacity] ${zClass} ${opacityClass}`}
            >
              <img
                src={banner.src}
                alt={banner.alt}
                width={1672}
                height={941}
                loading="eager"
                fetchPriority={index === 0 ? 'high' : 'auto'}
                decoding="async"
                draggable={false}
                className="w-full h-auto block pointer-events-none select-none"
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
