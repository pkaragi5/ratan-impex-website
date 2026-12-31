import { useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';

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
  scrollProgress: MotionValue<number>;
  reducedMotion: boolean;
}

function PortraitExhibitFrame({
  person,
  offsetVariant,
  scrollProgress,
  reducedMotion,
}: PortraitExhibitCardProps) {
  const isPrimary = offsetVariant === 'primary';
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, lightX: 50, lightY: 25, hovered: false });

  // Restrained, reversible vertical depth travel synced to page scroll
  const parallaxY = useTransform(
    scrollProgress,
    [0, 0.5, 1],
    isPrimary ? [22, 0, -24] : [48, 0, -16],
  );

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

  const imageRevealDelay = isPrimary ? 0.05 : 0.18;
  const nameRevealDelay = isPrimary ? 0.14 : 0.27;
  const quoteRevealDelay = isPrimary ? 0.22 : 0.35;

  return (
    <motion.figure
      data-person-id={person.id}
      style={reducedMotion ? undefined : { y: parallaxY }}
      className={`w-full ${
        isPrimary
          ? 'max-w-[360px] sm:max-w-[400px] lg:max-w-[375px] mx-auto lg:mx-0'
          : 'max-w-[335px] sm:max-w-[375px] lg:max-w-[345px] mx-auto lg:ml-auto lg:mr-0 lg:mt-16 xl:mt-18'
      }`}
    >
      {/* Portrait Architectural Frame with 3D Perspective Tilt & Lighting */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 28, scale: 0.972 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: false, amount: 0.08 }}
        transition={{
          duration: 0.72,
          delay: imageRevealDelay,
          ease: [0.16, 1, 0.3, 1],
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetPointer}
        style={{ perspective: '1200px' }}
        className="group relative"
      >
        <div
          className="relative p-3 sm:p-4 bg-[#FAF7F1] border border-[#B49A70]/55 rounded-[2px] shadow-[0_32px_72px_-24px_rgba(0,0,0,0.68),0_10px_24px_-12px_rgba(0,0,0,0.45)] group-hover:border-[#CDB994] transition-[border-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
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
            className="pointer-events-none absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t border-l border-[#B49A70]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t border-r border-[#B49A70]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b border-l border-[#B49A70]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b border-r border-[#B49A70]/75"
          />

          {/* Natural Aspect-Ratio Aperture — Zero Face Cropping */}
          <div
            className={`relative w-full ${person.aspectClass} overflow-hidden rounded-[1px] bg-[#E7DDCC]`}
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

            {/* Subtle Edge Vignette for Depth Without Altering Face */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_rgba(29,25,22,0.12)]"
            />

            {/* Restrained Natural Hover Light Sheen */}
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
      </motion.div>

      {/* Editorial Name & Leadership Quote */}
      <figcaption className="mt-6 sm:mt-7 space-y-3 px-0.5">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{
            duration: 0.54,
            delay: nameRevealDelay,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="space-y-2.5"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CDB994]">
            {isPrimary ? 'Portrait I · Leadership' : 'Portrait II · Leadership'}
          </p>
          <h3 className="font-display font-normal text-[#FAF7F1] text-[1.95rem] sm:text-[2.35rem] leading-[1.06] tracking-[0.04em]">
            {person.displayName}
          </h3>
          <div
            aria-hidden="true"
            className="w-12 h-px bg-gradient-to-r from-[#CDB994] to-[#B49A70]/25"
          />
        </motion.div>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{
            duration: 0.56,
            delay: quoteRevealDelay,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="ri-hanging-quote font-display italic font-normal text-[#E4D5BA] text-[1.15rem] sm:text-[1.28rem] leading-[1.52] max-w-[34ch]"
        >
          {person.editorialQuote}
        </motion.p>
      </figcaption>
    </motion.figure>
  );
}

/**
 * Architectural Portrait Exhibition featuring Tanish Jain and Kamlesh Jain.
 * Bridges the dark burgundy page header into warm ivory with reversible
 * scroll-driven reveals, restrained 3D perspective depth, and generous negative space.
 */
export function TeamPortraitExhibition() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion() ?? false;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Smooth champagne thread scale synced to scroll
  const bridgeScaleX = useTransform(scrollYProgress, [0.12, 0.45], [0.35, 1]);
  const bridgeOpacity = useTransform(scrollYProgress, [0.08, 0.38, 0.88], [0.2, 0.92, 0.35]);

  const [tanish, kamlesh] = FEATURED_TEAM_PORTRAITS;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="people-behind-ratan-impex-heading"
      className="relative overflow-hidden bg-[#1D1916] text-[#FAF7F1] border-y border-[#B49A70]/30"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20 pb-20 sm:pb-28">
        {/* Editorial Section Opening */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl space-y-3 pb-10 sm:pb-12 lg:pb-14"
        >
          <div className="flex items-center gap-3.5">
            <span aria-hidden="true" className="w-7 h-px bg-[#B49A70]" />
            <p className="type-kicker text-[#CDB994]">The People Behind Ratan Impex</p>
          </div>
          <h2
            id="people-behind-ratan-impex-heading"
            className="font-display font-normal text-[#FAF7F1] text-[clamp(2.1rem,3.7vw,3.25rem)] leading-[1.06] tracking-[-0.018em] text-balance"
          >
            Stewardship Built on{' '}
            <span className="italic text-[#E4D5BA]">Partnership &amp; Trust.</span>
          </h2>
          <div
            aria-hidden="true"
            className="w-20 h-px bg-gradient-to-r from-[#CDB994] to-[#B49A70]/15"
          />
        </motion.div>

        {/* Asymmetric Two-Person Editorial Exhibition */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-start">
          {/* Desktop Antique-Brass Visual Bridge Connecting Both Portraits */}
          <motion.div
            aria-hidden="true"
            style={
              prefersReduced
                ? undefined
                : { scaleX: bridgeScaleX, opacity: bridgeOpacity }
            }
            className="hidden lg:flex pointer-events-none absolute top-[36%] left-[28%] right-[24%] z-0 items-center justify-center origin-left"
          >
            <span className="flex-1 h-px bg-gradient-to-r from-[#B49A70]/25 via-[#CDB994]/75 to-[#B49A70]/40" />
            <span className="w-2 h-2 rotate-45 border border-[#CDB994] bg-[#1D1916] mx-2.5 shrink-0" />
            <span className="flex-1 h-px bg-gradient-to-r from-[#B49A70]/40 via-[#CDB994]/75 to-[#B49A70]/25" />
          </motion.div>

          {/* Left Feature Column — Tanish Jain (Larger & Elevated) */}
          <div className="relative z-10 lg:col-span-6">
            <PortraitExhibitFrame
              person={tanish}
              offsetVariant="primary"
              scrollProgress={scrollYProgress}
              reducedMotion={prefersReduced}
            />
          </div>

          {/* Mobile Vertical Antique-Brass Connector */}
          <div
            aria-hidden="true"
            className="lg:hidden flex flex-col items-center justify-center py-1"
          >
            <span className="w-px h-7 bg-gradient-to-b from-[#B49A70]/20 to-[#CDB994]/75" />
            <span className="w-2 h-2 rotate-45 border border-[#CDB994] bg-[#1D1916] my-1.5" />
            <span className="w-px h-7 bg-gradient-to-b from-[#CDB994]/75 to-[#B49A70]/20" />
          </div>

          {/* Right Offset Column — Kamlesh Jain (Slightly Offset Downward & Distinct Proportions) */}
          <div className="relative z-10 lg:col-span-5 lg:col-start-8">
            <PortraitExhibitFrame
              person={kamlesh}
              offsetVariant="secondary"
              scrollProgress={scrollYProgress}
              reducedMotion={prefersReduced}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
