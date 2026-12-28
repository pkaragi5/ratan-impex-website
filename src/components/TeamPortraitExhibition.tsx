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
          className="relative p-3 sm:p-4 bg-[#FFFDF9] border border-[#C49A52]/48 rounded-[5px] shadow-[0_30px_68px_-28px_rgba(35,21,16,0.34),0_8px_22px_-12px_rgba(90,21,34,0.16)] group-hover:border-[#C49A52]/85 group-hover:shadow-[0_38px_82px_-28px_rgba(35,21,16,0.42),0_12px_28px_-12px_rgba(90,21,34,0.2)] transition-[border-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
          style={
            reducedMotion
              ? undefined
              : {
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transformStyle: 'preserve-3d',
                }
          }
        >
          {/* Precision Champagne-Gold Corner Accents */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 left-1.5 w-2.5 h-2.5 border-t border-l border-[#C49A52]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 right-1.5 w-2.5 h-2.5 border-t border-r border-[#C49A52]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 left-1.5 w-2.5 h-2.5 border-b border-l border-[#C49A52]/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 right-1.5 w-2.5 h-2.5 border-b border-r border-[#C49A52]/75"
          />

          {/* Natural Aspect-Ratio Aperture — Zero Face Cropping */}
          <div
            className={`relative w-full ${person.aspectClass} overflow-hidden rounded-[2px] bg-[#EFE4D3]`}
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
              className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_rgba(29,8,13,0.12)]"
            />

            {/* Restrained Natural Hover Light Sheen */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  opacity: tilt.hovered ? 0.22 : 0,
                  background: `radial-gradient(420px circle at ${tilt.lightX}% ${tilt.lightY}%, rgba(255, 249, 240, 0.55) 0%, rgba(196, 154, 82, 0.12) 42%, transparent 74%)`,
                }}
              />
            )}
          </div>
        </div>
      </motion.div>

      {/* Editorial Name & Suggested Design Line */}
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
          <h3 className="font-display font-medium text-[#231510] text-[1.85rem] sm:text-[2.25rem] leading-[1.08] tracking-[0.05em]">
            {person.displayName}
          </h3>
          <div
            aria-hidden="true"
            className="w-12 h-px bg-gradient-to-r from-[#C49A52] to-[#C49A52]/20"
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
          className="ri-hanging-quote font-display italic font-normal text-[#5F5047] text-[1.15rem] sm:text-[1.28rem] leading-[1.52] max-w-[34ch]"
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

  // Smooth burgundy-to-ivory architectural transition opacity & champagne thread scale
  const burgundyThresholdOpacity = useTransform(scrollYProgress, [0, 0.34, 0.72], [0.95, 0.52, 0.12]);
  const bridgeScaleX = useTransform(scrollYProgress, [0.12, 0.45], [0.35, 1]);
  const bridgeOpacity = useTransform(scrollYProgress, [0.08, 0.38, 0.88], [0.2, 0.92, 0.35]);

  const [tanish, kamlesh] = FEATURED_TEAM_PORTRAITS;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="people-behind-ratan-impex-heading"
      className="relative overflow-hidden bg-[#F6EFE4] border-b border-[#C49A52]/32"
    >
      {/* Subtle Scroll-Linked Burgundy-to-Ivory Architectural Transition Curtain */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { opacity: burgundyThresholdOpacity }}
        className="pointer-events-none h-16 sm:h-24 w-full"
      >
        <div
          className="w-full h-full"
          style={{
            background:
              'linear-gradient(180deg, #1D080D 0%, #43111C 26%, rgba(90, 21, 34, 0.28) 58%, rgba(246, 239, 228, 0) 100%)',
          }}
        />
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 pb-16 sm:pb-24">
        {/* Editorial Section Opening */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl space-y-3 pb-8 sm:pb-10 lg:pb-12"
        >
          <p className="type-kicker text-[#7B1E2E]">The People Behind Ratan Impex</p>
          <h2
            id="people-behind-ratan-impex-heading"
            className="font-display font-medium text-[#231510] text-[clamp(2rem,3.6vw,3.15rem)] leading-[1.06] tracking-[-0.016em] text-balance"
          >
            Stewardship Built on Partnership &amp; Trust.
          </h2>
          <div
            aria-hidden="true"
            className="w-20 h-px bg-gradient-to-r from-[#C49A52] to-[#C49A52]/15"
          />
        </motion.div>

        {/* Asymmetric Two-Person Editorial Exhibition */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-start">
          {/* Desktop Champagne-Gold Visual Bridge Connecting Both Portraits */}
          <motion.div
            aria-hidden="true"
            style={
              prefersReduced
                ? undefined
                : { scaleX: bridgeScaleX, opacity: bridgeOpacity }
            }
            className="hidden lg:flex pointer-events-none absolute top-[36%] left-[28%] right-[24%] z-0 items-center justify-center origin-left"
          >
            <span className="flex-1 h-px bg-gradient-to-r from-[#C49A52]/25 via-[#C49A52]/75 to-[#C49A52]/40" />
            <span className="w-2 h-2 rotate-45 border border-[#C49A52] bg-[#F6EFE4] mx-2.5 shrink-0" />
            <span className="flex-1 h-px bg-gradient-to-r from-[#C49A52]/40 via-[#C49A52]/75 to-[#C49A52]/25" />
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

          {/* Mobile Vertical Champagne-Gold Connector */}
          <div
            aria-hidden="true"
            className="lg:hidden flex flex-col items-center justify-center py-1"
          >
            <span className="w-px h-7 bg-gradient-to-b from-[#C49A52]/20 to-[#C49A52]/75" />
            <span className="w-2 h-2 rotate-45 border border-[#C49A52] bg-[#F6EFE4] my-1.5" />
            <span className="w-px h-7 bg-gradient-to-b from-[#C49A52]/75 to-[#C49A52]/20" />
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
