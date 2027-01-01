import { useRef, useState } from 'react';
import {
  GsapReveal,
  gsap,
  useGsapReducedMotion,
  useGsapScrollScope,
} from '../utils/gsapMotion';

export interface FeaturedTeamPortrait {
  id: 'tanish-jain' | 'kamlesh-jain';
  displayName: string;
  editorialQuote: string;
  imageSrc: string;
  imageAlt: string;
  intrinsicWidth: number;
  intrinsicHeight: number;
  aspectClass: string;
  objectPositionClass: string;
}

/**
 * Explicit individual portrait slot mapping for Tanish Jain and Kamlesh Jain.
 * Original portrait photographs are rendered unmodified at their natural aspect ratios.
 */
export const FEATURED_TEAM_PORTRAITS: readonly [
  FeaturedTeamPortrait,
  FeaturedTeamPortrait,
] = [
  {
    id: 'tanish-jain',
    displayName: 'TANISH JAIN',
    editorialQuote: '“Every great partnership begins with a vision.”',
    imageSrc: '/assets/aistudio/image_a95df815.png',
    imageAlt: 'Portrait of Tanish Jain',
    intrinsicWidth: 1677,
    intrinsicHeight: 2515,
    aspectClass: 'aspect-[1677/2515]',
    objectPositionClass: 'object-[50%_12%]',
  },
  {
    id: 'kamlesh-jain',
    displayName: 'KAMLESH JAIN',
    editorialQuote: '“Strong relationships are the foundation of lasting growth.”',
    imageSrc: '/assets/aistudio/image_5e3d1748.png',
    imageAlt: 'Portrait of Kamlesh Jain',
    intrinsicWidth: 1152,
    intrinsicHeight: 1536,
    aspectClass: 'aspect-[1152/1536]',
    objectPositionClass: 'object-[50%_16%]',
  },
] as const;

interface PortraitExhibitCardProps {
  person: FeaturedTeamPortrait;
  offsetVariant: 'primary' | 'secondary';
  reducedMotion: boolean;
  figureRef: (el: HTMLElement | null) => void;
}

function PortraitExhibitFrame({
  person,
  offsetVariant,
  reducedMotion,
  figureRef,
}: PortraitExhibitCardProps) {
  const isPrimary = offsetVariant === 'primary';
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, lightX: 50, lightY: 25, hovered: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - ny) * 5.2,
      ry: (nx - 0.5) * 6.4,
      lightX: Math.round(nx * 100),
      lightY: Math.round(ny * 100),
      hovered: true,
    });
  };

  const resetPointer = () => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, hovered: false }));
  };

  const imageRevealDelay = isPrimary ? 0.05 : 0.16;
  const nameRevealDelay = isPrimary ? 0.12 : 0.24;
  const quoteRevealDelay = isPrimary ? 0.18 : 0.3;

  return (
    <figure
      ref={figureRef}
      data-person-id={person.id}
      className={`w-full will-change-transform ${
        isPrimary
          ? 'max-w-[360px] sm:max-w-[400px] lg:max-w-[375px] mx-auto lg:mx-0'
          : 'max-w-[335px] sm:max-w-[375px] lg:max-w-[345px] mx-auto lg:ml-auto lg:mr-0 lg:mt-16'
      }`}
    >
      {/* Portrait Architectural Frame with 3D Perspective Tilt & Lighting */}
      <GsapReveal
        y={24}
        scale={0.975}
        delay={imageRevealDelay}
        start="top 90%"
        className="group relative"
      >
        <div
          onPointerMove={handlePointerMove}
          onPointerLeave={resetPointer}
          style={{ perspective: '1200px' }}
        >
          <div
            className="relative p-4 bg-[#FAF7F1] border border-[#B49A70]/55 rounded-2xl shadow-[0_32px_72px_-24px_rgba(24,18,14,0.68),0_10px_24px_-12px_rgba(24,18,14,0.44)] group-hover:border-[#CDB994] transition-[border-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
            style={
              reducedMotion
                ? undefined
                : {
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                    transformStyle: 'preserve-3d',
                  }
            }
          >
            {/* Precision Antique-Brass Corner Accents */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 left-2 w-2 h-2 border-t border-l border-[#B49A70]/75 rounded-tl-sm"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2 right-2 w-2 h-2 border-t border-r border-[#B49A70]/75 rounded-tr-sm"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-2 w-2 h-2 border-b border-l border-[#B49A70]/75 rounded-bl-sm"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 right-2 w-2 h-2 border-b border-r border-[#B49A70]/75 rounded-br-sm"
            />

            {/* Natural Aspect-Ratio Aperture — Zero Face Cropping */}
            <div
              className={`relative w-full ${person.aspectClass} overflow-hidden rounded-xl bg-[#E7DDCC]`}
            >
              <img
                src={person.imageSrc}
                alt={person.imageAlt}
                width={person.intrinsicWidth}
                height={person.intrinsicHeight}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                draggable={false}
                className={`w-full h-full object-cover ${person.objectPositionClass} block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.032]`}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_rgba(29,25,22,0.12)]"
              />

              {!reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{
                    opacity: tilt.hovered ? 0.22 : 0,
                    background: `radial-gradient(420px circle at ${tilt.lightX}% ${tilt.lightY}%, rgba(250, 247, 241, 0.52) 0%, rgba(180, 154, 112, 0.12) 42%, transparent 74%)`,
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </GsapReveal>

      {/* Editorial Name & Leadership Quote */}
      <figcaption className="mt-6 space-y-4">
        <GsapReveal y={14} delay={nameRevealDelay} className="space-y-2">
          <h3 className="type-subsection-title text-[#FAF7F1] tracking-[0.04em]">
            {person.displayName}
          </h3>
          <div
            aria-hidden="true"
            className="w-12 h-px bg-gradient-to-r from-[#CDB994] to-[#B49A70]/25"
          />
        </GsapReveal>

        <GsapReveal y={12} delay={quoteRevealDelay}>
          <p className="ri-hanging-quote font-display italic font-normal text-[#E4D5BA] type-lead max-w-[34ch]">
            {person.editorialQuote}
          </p>
        </GsapReveal>
      </figcaption>
    </figure>
  );
}

/**
 * Architectural Portrait Exhibition featuring Tanish Jain and Kamlesh Jain.
 */
export function TeamPortraitExhibition() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bridgeRef = useRef<HTMLDivElement | null>(null);
  const figureRefs = useRef<(HTMLElement | null)[]>([]);
  const prefersReduced = useGsapReducedMotion();

  useGsapScrollScope(
    sectionRef,
    () => {
      const sectionEl = sectionRef.current;
      if (!sectionEl) return;

      if (bridgeRef.current) {
        gsap.fromTo(
          bridgeRef.current,
          { scaleX: 0.35, opacity: 0.25 },
          {
            scaleX: 1,
            opacity: 0.92,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionEl,
              start: 'top 80%',
              end: 'center 42%',
              scrub: 0.5,
            },
          },
        );
      }

      const [primaryFig, secondaryFig] = figureRefs.current;
      if (primaryFig) {
        gsap.fromTo(
          primaryFig,
          { y: 20 },
          {
            y: -20,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionEl,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.55,
            },
          },
        );
      }
      if (secondaryFig) {
        gsap.fromTo(
          secondaryFig,
          { y: 42 },
          {
            y: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionEl,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.55,
            },
          },
        );
      }
    },
    [],
  );

  const [tanish, kamlesh] = FEATURED_TEAM_PORTRAITS;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="people-behind-ratan-impex-heading"
      className="relative overflow-hidden bg-[#1D1916] text-[#FAF7F1] border-y border-[#B49A70]/30"
    >
      <div className="ri-container ri-section-compact">
        {/* Editorial Section Opening */}
        <GsapReveal y={18} className="max-w-3xl space-y-4 pb-8 sm:pb-12">
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="w-8 h-px bg-[#B49A70]" />
            <p className="type-kicker text-[#CDB994]">The People Behind Ratan Impex</p>
          </div>
          <h2
            id="people-behind-ratan-impex-heading"
            className="type-section-title text-[#FAF7F1]"
          >
            Stewardship Built on{' '}
            <span className="italic text-[#E4D5BA]">Partnership &amp; Trust.</span>
          </h2>
          <div
            aria-hidden="true"
            className="w-24 h-px bg-gradient-to-r from-[#CDB994] to-[#B49A70]/15"
          />
        </GsapReveal>

        {/* Asymmetric Two-Person Editorial Exhibition */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-start">
          {/* Desktop Antique-Brass Visual Bridge Connecting Both Portraits */}
          <div
            ref={bridgeRef}
            aria-hidden="true"
            className="hidden lg:flex pointer-events-none absolute top-[36%] left-[28%] right-[24%] z-0 items-center justify-center origin-left will-change-transform"
          >
            <span className="flex-1 h-px bg-gradient-to-r from-[#B49A70]/25 via-[#CDB994]/75 to-[#B49A70]/40" />
            <span className="w-2 h-2 rotate-45 border border-[#CDB994] bg-[#1D1916] mx-2 shrink-0" />
            <span className="flex-1 h-px bg-gradient-to-r from-[#B49A70]/40 via-[#CDB994]/75 to-[#B49A70]/25" />
          </div>

          {/* Left Feature Column — Tanish Jain */}
          <div className="relative z-10 lg:col-span-6">
            <PortraitExhibitFrame
              person={tanish}
              offsetVariant="primary"
              reducedMotion={prefersReduced}
              figureRef={(el) => {
                figureRefs.current[0] = el;
              }}
            />
          </div>

          {/* Mobile Vertical Antique-Brass Connector */}
          <div
            aria-hidden="true"
            className="lg:hidden flex flex-col items-center justify-center py-2"
          >
            <span className="w-px h-8 bg-gradient-to-b from-[#B49A70]/20 to-[#CDB994]/75" />
            <span className="w-2 h-2 rotate-45 border border-[#CDB994] bg-[#1D1916] my-2" />
            <span className="w-px h-8 bg-gradient-to-b from-[#CDB994]/75 to-[#B49A70]/20" />
          </div>

          {/* Right Offset Column — Kamlesh Jain */}
          <div className="relative z-10 lg:col-span-5 lg:col-start-8">
            <PortraitExhibitFrame
              person={kamlesh}
              offsetVariant="secondary"
              reducedMotion={prefersReduced}
              figureRef={(el) => {
                figureRefs.current[1] = el;
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
