import { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { ArrowDown, ArrowRight, Building2, Clock, Globe2, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { COMPANY_INFO, MANDATORY_PLACEHOLDERS } from '../data/company';
import { TOTAL_CATALOGUE_SKU_COUNT } from '../data/catalogueSummary';
import { EDITORIAL_IMAGES } from '../data/brands';
import { EDITORIAL_SHOWCASE_PRODUCTS } from '../data/editorialShowcaseProducts';
import { trackEmailClick, trackPhoneClick } from '../utils/analytics';
import editorialTradeSalonImg from '../assets/images/editorial_trade_salon_1798637627353.jpg';

/**
 * Curated subset of 6 genuine Ratan Impex product cutouts arranged asymmetrically
 * on outer architectural orbits so the centered/left editorial headline remains
 * 100% legible at every viewport width.
 */
const HERO_EXHIBITION_ITEMS = [
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[0], // Roshen Konafetto 1kg
    desktopClass: 'hidden md:block top-[18%] right-[6%] lg:right-[8%] w-[132px] lg:w-[172px]',
    mobileClass: 'hidden',
    depth: 1.0,
    driftX: 110,
    driftY: -70,
    baseRotate: -4,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[1], // Coco Royal Papaya
    desktopClass: 'hidden lg:block bottom-[11%] right-[19%] w-[112px] xl:w-[138px]',
    mobileClass: 'block bottom-[14%] right-[4%] w-[72px] opacity-85',
    depth: 0.78,
    driftX: 84,
    driftY: 64,
    baseRotate: 5,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[3], // Roshen Special 56%
    desktopClass: 'hidden md:block bottom-[13%] right-[4%] lg:right-[5%] w-[94px] lg:w-[122px]',
    mobileClass: 'block bottom-[15%] left-[5%] w-[64px] opacity-85',
    depth: 0.9,
    driftX: 120,
    driftY: 92,
    baseRotate: -6,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[4], // Julie's Le-Mond
    desktopClass: 'hidden md:block top-[15%] right-[24%] lg:right-[26%] w-[142px] lg:w-[176px]',
    mobileClass: 'hidden',
    depth: 0.62,
    driftX: 48,
    driftY: -96,
    baseRotate: -8,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[6], // Chiko Cream Fudge
    desktopClass: 'hidden xl:block top-[42%] right-[21%] w-[114px]',
    mobileClass: 'hidden',
    depth: 0.86,
    driftX: 95,
    driftY: 18,
    baseRotate: 5,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[2], // Nabil Digestive
    desktopClass: 'hidden lg:block bottom-[14%] right-[30%] xl:right-[32%] w-[144px] xl:w-[168px]',
    mobileClass: 'hidden',
    depth: 0.72,
    driftX: 64,
    driftY: 74,
    baseRotate: -3.5,
  },
] as const;

interface FloatingProductLayerProps {
  item: (typeof HERO_EXHIBITION_ITEMS)[number];
  scrollProgress: MotionValue<number>;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  reducedMotion: boolean;
}

function FloatingProductLayer({
  item,
  scrollProgress,
  mouseX,
  mouseY,
  reducedMotion,
}: FloatingProductLayerProps) {
  const scrollX = useTransform(scrollProgress, [0, 0.85], [0, item.driftX]);
  const scrollY = useTransform(scrollProgress, [0, 0.85], [0, item.driftY]);
  const scrollRotate = useTransform(
    scrollProgress,
    [0, 0.85],
    [item.baseRotate, item.baseRotate + (item.driftX > 0 ? 7 : -7)],
  );
  const scrollOpacity = useTransform(scrollProgress, [0, 0.55, 0.92], [1, 0.88, 0]);
  const pointerX = useTransform(mouseX, (v) => v * 16 * item.depth);
  const pointerY = useTransform(mouseY, (v) => v * 12 * item.depth);

  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute ${item.desktopClass} will-change-transform`}
      style={
        reducedMotion
          ? { rotate: item.baseRotate }
          : {
              x: scrollX,
              y: scrollY,
              rotate: scrollRotate,
              opacity: scrollOpacity,
              transformStyle: 'preserve-3d',
            }
      }
    >
      <motion.div
        style={reducedMotion ? undefined : { x: pointerX, y: pointerY }}
        className="relative"
      >
        <img
          src={item.product.imageSrc}
          alt=""
          width={item.product.intrinsicWidth}
          height={item.product.intrinsicHeight}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-auto object-contain block"
          style={{
            filter: 'drop-shadow(0 26px 34px rgba(14, 11, 9, 0.58))',
          }}
        />
      </motion.div>
    </motion.div>
  );
}

interface MobileFloatingProductProps {
  item: (typeof HERO_EXHIBITION_ITEMS)[number];
  scrollProgress: MotionValue<number>;
  reducedMotion: boolean;
}

function MobileFloatingProduct({
  item,
  scrollProgress,
  reducedMotion,
}: MobileFloatingProductProps) {
  const scrollOpacity = useTransform(scrollProgress, [0, 0.75], [0.9, 0]);
  const scrollY = useTransform(scrollProgress, [0, 0.75], [0, 32]);

  if (item.mobileClass === 'hidden') return null;

  return (
    <motion.div
      aria-hidden="true"
      className={`md:hidden pointer-events-none select-none absolute ${item.mobileClass}`}
      style={
        reducedMotion
          ? { rotate: item.baseRotate }
          : { rotate: item.baseRotate, opacity: scrollOpacity, y: scrollY }
      }
    >
      <img
        src={item.product.imageSrc}
        alt=""
        width={item.product.intrinsicWidth}
        height={item.product.intrinsicHeight}
        loading="eager"
        decoding="async"
        referrerPolicy="no-referrer"
        draggable={false}
        className="w-full h-auto object-contain block"
        style={{
          filter: 'drop-shadow(0 16px 22px rgba(14, 11, 9, 0.52))',
        }}
      />
    </motion.div>
  );
}

/**
 * CHAPTER 1 — OPENING HERO
 * Full-screen deep burgundy exhibition opening with cursor-responsive 3D depth
 * and continuous scroll-linked parting into Our Story.
 */
export function AboutOpeningHero({
  onNavigate,
  onScrollToStory,
}: {
  onNavigate: (path: string) => void;
  onScrollToStory: () => void;
}) {
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion() ?? false;

  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const mouseX = useSpring(rawMouseX, { stiffness: 90, damping: 24, mass: 0.6 });
  const mouseY = useSpring(rawMouseY, { stiffness: 90, damping: 24, mass: 0.6 });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const headlineY = useTransform(scrollYProgress, [0, 0.85], [0, -48]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.68, 0.95], [1, 0.9, 0.18]);
  const gridScale = useTransform(scrollYProgress, [0, 1], [1, 1.04]);

  useEffect(() => {
    if (prefersReduced) return;
    const isCoarse =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) return;

    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      rawMouseX.set(nx);
      rawMouseY.set(ny);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [prefersReduced, rawMouseX, rawMouseY]);

  return (
    <section
      ref={heroRef}
      data-morph-id="about-header-bg"
      aria-label="About Ratan Impex Opening"
      className="relative -mt-16 sm:-mt-[74px] lg:-mt-[82px] min-h-[100svh] flex flex-col justify-between pt-28 sm:pt-34 lg:pt-36 pb-12 sm:pb-16 bg-[#1B1714] text-[#FAF7F1] overflow-hidden"
      style={{ perspective: '1100px' }}
    >
      {/* Right-Hand Architectural Milanese Heritage Showroom Backdrop */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { scale: gridScale }}
        className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-[54%] z-0 overflow-hidden will-change-transform"
      >
        <img
          src={editorialTradeSalonImg}
          alt=""
          loading="eager"
          decoding="async"
          draggable={false}
          className="w-full h-full object-cover object-center opacity-55 md:opacity-75 select-none"
        />
        {/* Sculpted chiaroscuro veil blending seamlessly into Espresso left monograph */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#1B1714_0%,rgba(27,23,20,0.86)_24%,rgba(27,23,20,0.34)_68%,rgba(27,23,20,0.48)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(27,23,20,0.58)_0%,rgba(27,23,20,0.12)_38%,rgba(27,23,20,0.72)_100%)]" />
      </motion.div>

      {/* Architectural Vertical Divider Datum */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute top-[68px] bottom-0 left-[46%] w-px bg-[#B49A70]/22 z-[2]"
      />

      {/* Depth Product Ensemble staged in front of architectural showroom */}
      <div className="absolute inset-0 z-[5] pointer-events-none">
        {HERO_EXHIBITION_ITEMS.map((item) => (
          <FloatingProductLayer
            key={`desktop-${item.product.id}`}
            item={item}
            scrollProgress={scrollYProgress}
            mouseX={mouseX}
            mouseY={mouseY}
            reducedMotion={prefersReduced}
          />
        ))}
        {HERO_EXHIBITION_ITEMS.map((item) => (
          <MobileFloatingProduct
            key={`mobile-${item.product.id}`}
            item={item}
            scrollProgress={scrollYProgress}
            reducedMotion={prefersReduced}
          />
        ))}
      </div>

      {/* Left Editorial Monograph Column */}
      <motion.div
        style={
          prefersReduced
            ? undefined
            : { y: headlineY, opacity: headlineOpacity }
        }
        className="relative z-10 max-w-[1440px] mx-auto w-full px-5 sm:px-8 lg:px-12 my-auto pt-4 pb-24 sm:py-10"
      >
        <div className="max-w-xl lg:max-w-[44%] space-y-6 sm:space-y-7">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2.5 type-meta text-[#F4EFE5]/78"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#CDB994] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B49A70] rounded-[1px]"
            >
              Home
            </a>
            <span aria-hidden="true" className="text-[#B49A70]/60">/</span>
            <span className="text-[#CDB994] font-medium">About Us</span>
          </nav>

          <div className="flex items-center gap-3.5">
            <span aria-hidden="true" className="w-7 h-px bg-[#B49A70]" />
            <p data-morph-id="about-eyebrow" className="type-kicker text-[#CDB994]">
              About Ratan Impex · Founded in {COMPANY_INFO.foundedYear}
            </p>
          </div>

          <h1
            data-morph-id="about-title"
            className="font-display font-normal text-[#FAF7F1] text-[clamp(2.7rem,5.4vw,5rem)] leading-[0.94] tracking-[-0.028em]"
          >
            Bringing Global Brands{' '}
            <span className="italic text-[#E4D5BA]">Closer to India.</span>
          </h1>

          <div className="w-full max-w-[260px] h-px bg-[#B49A70]/35" aria-hidden="true" />

          <p
            data-morph-id="about-lead"
            className="type-lead text-[#F4EFE5]/86 max-w-[46ch]"
          >
            Founded in {COMPANY_INFO.foundedYear}, {COMPANY_INFO.legalName} has built its business
            around bringing recognised international FMCG brands to the Indian market from our
            headquarters in {COMPANY_INFO.city}.
          </p>
        </div>
      </motion.div>

      {/* Bottom Exhibition Baseline + Scroll Cue */}
      <div className="relative z-10 max-w-[1440px] mx-auto w-full px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4 pt-4 border-t border-[#B49A70]/22">
        <button
          type="button"
          onClick={onScrollToStory}
          className="inline-flex items-center gap-3 type-kicker-sm text-[#CDB994] hover:text-[#FAF7F1] transition-colors cursor-pointer py-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B49A70] rounded-[1px]"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="w-3.5 h-3.5 animate-bounce" strokeWidth={1.6} aria-hidden="true" />
        </button>

        <span className="hidden sm:inline font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#F4EFE5]/72">
          House Dossier · {COMPANY_INFO.city}, {COMPANY_INFO.country}
        </span>
      </div>
    </section>
  );
}

/**
 * CHAPTER 2 — OUR STORY (BUILT ON LASTING PARTNERSHIPS SINCE 2009)
 * Unboxed editorial storytelling with oversized animated 2009 anchor, traveling champagne-gold
 * hairline, progressive paragraphs, and scroll-linked brand/operations imagery.
 */
export function AboutStorySection() {
  const storyRef = useRef<HTMLElement | null>(null);
  const yearAnchorRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion() ?? false;
  const yearInView = useInView(yearAnchorRef, { amount: 0.35 });
  const [displayYear, setDisplayYear] = useState<number>(COMPANY_INFO.foundedYear);

  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ['start 0.85', 'end 0.35'],
  });

  const goldRuleScaleY = useTransform(scrollYProgress, [0, 0.92], [0.06, 1]);
  const showcaseY = useTransform(scrollYProgress, [0, 0.7], [18, -16]);
  const p1Opacity = useTransform(scrollYProgress, [0.05, 0.25], [0.42, 1]);
  const p1Y = useTransform(scrollYProgress, [0.05, 0.28], [16, 0]);
  const p2Opacity = useTransform(scrollYProgress, [0.24, 0.46], [0.42, 1]);
  const p2Y = useTransform(scrollYProgress, [0.24, 0.48], [18, 0]);
  const p3Opacity = useTransform(scrollYProgress, [0.44, 0.68], [0.42, 1]);
  const p3Y = useTransform(scrollYProgress, [0.44, 0.7], [18, 0]);
  const companionParallax = useTransform(scrollYProgress, [0.2, 0.95], [26, -24]);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayYear(COMPANY_INFO.foundedYear);
      return;
    }
    if (!yearInView) {
      setDisplayYear(1998);
      return;
    }
    const controls = animate(1998, COMPANY_INFO.foundedYear, {
      duration: 1.05,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplayYear(Math.round(latest)),
    });
    return () => controls.stop();
  }, [yearInView, prefersReduced]);

  return (
    <section
      id="our-story"
      ref={storyRef}
      aria-labelledby="about-story-heading"
      className="relative pt-14 sm:pt-18 lg:pt-20 pb-20 sm:pb-26 lg:pb-32 bg-[#F4EFE5] text-[#28231F] overflow-x-clip"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 space-y-16 sm:space-y-22">
        {/* Story Prologue: Editorial Heading + Portfolio Showcase Companion */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end pb-12 border-b border-[#B49A70]/34">
          <div className="lg:col-span-6 space-y-4">
            <p className="type-kicker text-[#7A633E]">Our Story</p>
            <h2
              id="about-story-heading"
              className="type-section-title text-[#28231F] max-w-[18ch]"
            >
              Built on lasting partnerships since {COMPANY_INFO.foundedYear}.
            </h2>
            <div
              data-morph-id="about-rule"
              className="w-28 h-px bg-[#B49A70]/75"
              aria-hidden="true"
            />
          </div>

          <motion.div
            style={prefersReduced ? undefined : { y: showcaseY }}
            className="lg:col-span-6"
          >
            <figure
              data-morph-id="about-portfolio-frame"
              className="relative overflow-hidden rounded-[2px] border border-[#B49A70]/36 bg-[#FAF7F1] p-3"
            >
              <img
                src="/assets/aistudio/image_83756e52.webp"
                srcSet="/assets/aistudio/image_83756e52-640w.webp 640w, /assets/aistudio/image_83756e52.webp 1200w"
                sizes="(max-width: 1024px) 92vw, 44vw"
                alt="Ratan Impex international product portfolio showcase"
                width={1200}
                height={401}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain block rounded-[1px]"
              />
            </figure>
          </motion.div>
        </div>

        {/* Asymmetric Editorial Chronology: Oversized 2009 Anchor + Unboxed Narrative Flow */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Typographic Milestone Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            <div ref={yearAnchorRef} className="space-y-2">
              <p className="type-kicker-sm text-[#7A633E]">Year Established</p>
              <p
                aria-label={`Founded in ${COMPANY_INFO.foundedYear}`}
                className="font-display font-normal text-[#651F2D] text-[clamp(4.4rem,8.5vw,6.85rem)] leading-[0.88] tracking-[-0.03em] tabular-nums"
              >
                {displayYear}
              </p>
              <div className="pt-3 flex items-center gap-3">
                <span className="w-10 h-px bg-[#B49A70]" aria-hidden="true" />
                <span className="type-meta text-[#645A52]">
                  {COMPANY_INFO.city} · {COMPANY_INFO.state}
                </span>
              </div>
            </div>

            {/* Secondary Brand & Supply Chain Companion */}
            <motion.figure
              style={prefersReduced ? undefined : { y: companionParallax }}
              className="hidden lg:block overflow-hidden rounded-[2px] border border-[#B49A70]/30 bg-[#28231F]"
            >
              <img
                src={EDITORIAL_IMAGES.warehouseHero}
                alt="Ratan Impex warehousing and distribution operations in Hyderabad"
                width={800}
                height={533}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full aspect-[4/3] object-cover block"
              />
            </motion.figure>
          </div>

          {/* Right Narrative Reading Column with Traveling Brass Line */}
          <div className="lg:col-span-8 relative pl-6 sm:pl-10">
            {/* Background hairline track */}
            <div
              aria-hidden="true"
              className="absolute left-0 top-2 bottom-2 w-px bg-[#B49A70]/22"
            />
            {/* Active scroll-drawn antique-brass line */}
            <motion.div
              aria-hidden="true"
              style={
                prefersReduced
                  ? { scaleY: 1, transformOrigin: 'top' }
                  : { scaleY: goldRuleScaleY, transformOrigin: 'top' }
              }
              className="absolute left-0 top-2 bottom-2 w-[1.5px] bg-[#B49A70]"
            />

            <div className="space-y-12 sm:space-y-16">
              <motion.div
                style={prefersReduced ? undefined : { opacity: p1Opacity, y: p1Y }}
                className="space-y-4 pb-10 border-b border-[#B49A70]/24"
              >
                <p className="type-kicker-sm text-[#7A633E]">01 · Brand Portfolio &amp; Market</p>
                <p className="font-display text-[1.45rem] sm:text-[1.72rem] leading-[1.42] tracking-[-0.008em] text-[#28231F] max-w-[46ch]">
                  Headquartered in Hyderabad, we specialise in the marketing, brand development, and
                  distribution of global confectionery, biscuits, and beverages. Over the years, we
                  have continued to strengthen our distribution capabilities and build lasting
                  relationships with the brands and businesses we work with.
                </p>
              </motion.div>

              <motion.div
                style={prefersReduced ? undefined : { opacity: p2Opacity, y: p2Y }}
                className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pb-10 border-b border-[#B49A70]/24"
              >
                <div className="md:col-span-7 space-y-3">
                  <p className="type-kicker-sm text-[#7A633E]">02 · Nationwide Operations</p>
                  <p className="type-body text-[#28231F]/86 leading-[1.82] max-w-[56ch]">
                    Behind our operations is an experienced team working across sales, marketing,
                    supply chain, and logistics, ensuring that our products reach retail chains,
                    wholesalers, and regional trade partners across India.
                  </p>
                </div>
                <div className="md:col-span-5">
                  <div className="overflow-hidden rounded-[2px] border border-[#B49A70]/30 bg-[#28231F]">
                    <img
                      src={EDITORIAL_IMAGES.retailAisle}
                      alt="International packaged food retail presence across India"
                      width={720}
                      height={540}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full aspect-[4/3] object-cover block"
                    />
                  </div>
                </div>
              </motion.div>

              <motion.div
                style={prefersReduced ? undefined : { opacity: p3Opacity, y: p3Y }}
                className="space-y-3"
              >
                <p className="type-kicker-sm text-[#7A633E]">03 · Distribution Philosophy</p>
                <p className="font-display italic text-[1.55rem] sm:text-[1.88rem] leading-[1.38] text-[#651F2D] max-w-[44ch]">
                  We believe that good products deserve the right market, the right distribution, and
                  the right partnerships. That&apos;s what drives us forward.
                </p>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Verified Heritage & Scale Progression Ledger */}
        <div className="pt-10 border-t border-[#28231F]/16 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#28231F]/14 bg-[#FAF7F1] border border-[#28231F]/12">
          <div className="p-6 sm:p-7 space-y-2.5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#7A633E]">
              Foundation · {COMPANY_INFO.foundedYear}
            </p>
            <h3 className="font-display text-[24px] font-normal text-[#28231F] leading-snug">
              Established in Hyderabad
            </h3>
            <p className="type-body-sm text-[#645A52]">
              Built from Goshamahal, Hyderabad with a single focus on dependable international food
              and beverage trade across India.
            </p>
          </div>

          <div className="p-6 sm:p-7 space-y-2.5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#7A633E] tabular-nums">
              Curated Portfolio · 12 Houses
            </p>
            <h3 className="font-display text-[24px] font-normal text-[#28231F] leading-snug">
              {TOTAL_CATALOGUE_SKU_COUNT} Authentic SKUs
            </h3>
            <p className="type-body-sm text-[#645A52]">
              Spanning Poland, Ukraine, Oman, Dubai (UAE), Malaysia, Thailand, PRC, and India across
              confectionery, biscuits, desserts, snacks, and beverages.
            </p>
          </div>

          <div className="p-6 sm:p-7 space-y-2.5">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#7A633E]">
              National Representation
            </p>
            <h3 className="font-display text-[24px] font-normal text-[#28231F] leading-snug">
              HQ &amp; Regional Offices
            </h3>
            <p className="type-body-sm text-[#645A52]">
              National headquarters in Hyderabad supported by regional trade offices in Ahmedabad,
              Mumbai, and Bangalore serving 25+ states.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * CHAPTER 2B — MUTED BURGUNDY EDITORIAL BAND: FOR INTERNATIONAL BRAND PARTNERS
 * Presents Ratan Impex's verified brand stewardship advantages to global FMCG principals.
 */
export function AboutInternationalPartnersBand({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  return (
    <section
      aria-labelledby="about-brand-partners-heading"
      className="relative py-20 sm:py-26 lg:py-28 bg-[#651F2D] text-[#FAF7F1] border-y border-[#4E1622] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-9 border-b border-[#FAF7F1]/20">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-3.5">
              <span aria-hidden="true" className="w-7 h-px bg-[#CDB994]" />
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#E4D5BA]">
                For International Brand Partners
              </p>
            </div>
            <h2
              id="about-brand-partners-heading"
              className="font-display font-normal text-[clamp(2.15rem,4vw,3.5rem)] leading-[0.98] tracking-[-0.022em] text-[#FAF7F1]"
            >
              Disciplined Stewardship for{' '}
              <span className="italic text-[#E4D5BA]">Global FMCG Houses.</span>
            </h2>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <p className="text-[15px] leading-[1.68] text-[#FAF7F1]/84">
              Entering or scaling in India demands more than container clearance. We represent every
              principal with structured category placement, transparent compliance, and enduring
              channel partnerships.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/contact/?buyerType=brand-partner')}
              className="inline-flex items-center gap-2.5 min-h-[46px] px-6 py-3 bg-[#FAF7F1] hover:bg-[#EFE7DA] text-[#1D1916] font-sans text-[11px] font-semibold uppercase tracking-[0.17em] transition-colors cursor-pointer"
            >
              <span>Initiate Brand Partnership</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.7} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3 border-t border-[#FAF7F1]/20 pt-5">
            <div className="flex items-center gap-2.5 text-[#E4D5BA]">
              <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span className="font-mono text-[10.5px] uppercase tracking-[0.16em]">
                01 · Regulatory Governance
              </span>
            </div>
            <h3 className="font-display text-[23px] font-normal text-[#FAF7F1]">
              FSSAI-Licensed Import Discipline
            </h3>
            <p className="text-[13.5px] leading-[1.65] text-[#FAF7F1]/78">
              Licensed under FSSAI {COMPANY_INFO.fssaiNumber}, managing compliant documentation,
              labelling coordination, and structured inventory stewardship from arrival to shelf.
            </p>
          </div>

          <div className="space-y-3 border-t border-[#FAF7F1]/20 pt-5">
            <div className="flex items-center gap-2.5 text-[#E4D5BA]">
              <Building2 className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span className="font-mono text-[10.5px] uppercase tracking-[0.16em]">
                02 · Multi-City Presence
              </span>
            </div>
            <h3 className="font-display text-[23px] font-normal text-[#FAF7F1]">
              Pan-India Channel Penetration
            </h3>
            <p className="text-[13.5px] leading-[1.65] text-[#FAF7F1]/78">
              Coordinated from our Hyderabad headquarters alongside regional offices in Ahmedabad,
              Mumbai, and Bangalore—reaching 150+ distributor partners across 25+ states.
            </p>
          </div>

          <div className="space-y-3 border-t border-[#FAF7F1]/20 pt-5">
            <div className="flex items-center gap-2.5 text-[#E4D5BA]">
              <Globe2 className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span className="font-mono text-[10.5px] uppercase tracking-[0.16em]">
                03 · Brand Development
              </span>
            </div>
            <h3 className="font-display text-[23px] font-normal text-[#FAF7F1]">
              Long-Term Shelf Equity
            </h3>
            <p className="text-[13.5px] leading-[1.65] text-[#FAF7F1]/78">
              Dedicated sales, marketing, and supply-chain teams placing international ranges across
              modern supermarkets, gourmet stores, wholesale clusters, and HORECA accounts.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * CHAPTER 3 — NATIONAL HEADQUARTERS (HYDERABAD OFFICE & TRADE DESK)
 * Architectural coordinate composition and interactive verified contact installation.
 */
export function AboutHeadquartersSection() {
  const hqRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: hqRef,
    offset: ['start 0.88', 'center 0.5'],
  });

  const panelY = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const panelOpacity = useTransform(scrollYProgress, [0, 0.75], [0.55, 1]);

  return (
    <section
      ref={hqRef}
      aria-labelledby="about-hq-heading"
      className="py-18 sm:py-24 lg:py-28 bg-[#E7DDCC] border-y border-[#B49A70]/32 text-[#28231F]"
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14">
        <motion.div
          data-morph-id="about-hq-card"
          style={prefersReduced ? undefined : { y: panelY, opacity: panelOpacity }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start"
        >
          <div className="lg:col-span-4 space-y-4">
            <p className="type-kicker text-[#7A633E]">National Headquarters</p>
            <h2 id="about-hq-heading" className="type-section-title text-[#28231F]">
              Hyderabad Office &amp; Trade Desk
            </h2>
            <div className="w-20 h-px bg-[#B49A70]/75" aria-hidden="true" />
          </div>

          <div className="lg:col-span-8">

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
              <div className="pt-1 border-t border-[#B49A70]/36 space-y-2">
                <div className="pt-4 flex items-center gap-2.5 text-[#7A633E]">
                  <MapPin className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span className="type-kicker-sm">Address</span>
                </div>
                <div className="type-body-sm text-[#28231F]/86 leading-[1.72]">
                  <p>{COMPANY_INFO.addressLines[0]}</p>
                  <p>{COMPANY_INFO.addressLines[1]}</p>
                </div>
              </div>

              <div className="pt-1 border-t border-[#B49A70]/36 space-y-2">
                <div className="pt-4 flex items-center gap-2.5 text-[#7A633E]">
                  <Clock className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span className="type-kicker-sm">Business Hours</span>
                </div>
                <p className="type-body-sm text-[#28231F]/86 leading-[1.72]">
                  {COMPANY_INFO.businessHours}
                </p>
              </div>

              <div className="pt-1 border-t border-[#B49A70]/36 space-y-2">
                <div className="pt-4 flex items-center gap-2.5 text-[#7A633E]">
                  <Phone className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span className="type-kicker-sm">Telephone</span>
                </div>
                <a
                  href={COMPANY_INFO.phoneHref}
                  onClick={() => trackPhoneClick('about_page')}
                  className="inline-block font-display text-[1.35rem] font-medium text-[#28231F] hover:text-[#651F2D] tabular-nums underline decoration-[#B49A70]/55 underline-offset-4 hover:decoration-[#651F2D] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B49A70] rounded-[2px]"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </div>

              <div className="pt-1 border-t border-[#B49A70]/36 space-y-2">
                <div className="pt-4 flex items-center gap-2.5 text-[#7A633E]">
                  <Mail className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span className="type-kicker-sm">Email</span>
                </div>
                <a
                  href={COMPANY_INFO.emailHref}
                  onClick={() => trackEmailClick('about_page')}
                  className="inline-block type-body text-[#28231F] hover:text-[#651F2D] underline decoration-[#B49A70]/55 underline-offset-4 hover:decoration-[#651F2D] break-all transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B49A70] rounded-[2px]"
                >
                  {COMPANY_INFO.email}
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/**
 * CHAPTER 4 — REGULATORY RECORD (STATUTORY & DISTRIBUTION DISCLOSURES)
 * Sculptural deep burgundy numerical installation replacing static table boxes.
 */
function AnimatedStatDisplay({
  value,
  isFssai,
  inView,
  reducedMotion,
}: {
  value: string;
  isFssai: boolean;
  inView: boolean;
  reducedMotion: boolean;
}) {
  const numericMatch = value.match(/^(\d+)(\+?)$/);
  const targetNum = numericMatch ? parseInt(numericMatch[1], 10) : 0;
  const suffix = numericMatch ? numericMatch[2] : '';
  const [count, setCount] = useState<number>(isFssai ? 0 : targetNum);

  useEffect(() => {
    if (isFssai) return;
    if (reducedMotion) {
      setCount(targetNum);
      return;
    }
    if (!inView) {
      setCount(0);
      return;
    }
    const ctrl = animate(0, targetNum, {
      duration: 1.15,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setCount(Math.round(latest)),
    });
    return () => ctrl.stop();
  }, [inView, isFssai, reducedMotion, targetNum]);

  if (isFssai) {
    return (
      <span className="font-mono text-[clamp(1.45rem,2.45vw,2.15rem)] font-medium tracking-[0.06em] text-[#FAF7F1] tabular-nums break-all">
        {value}
      </span>
    );
  }

  return (
    <span className="font-display font-normal text-[clamp(3.3rem,6vw,5.25rem)] leading-[0.95] tracking-[-0.02em] text-[#FAF7F1] tabular-nums">
      {count}
      {suffix}
    </span>
  );
}

export function AboutStatutoryInstallation() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion() ?? false;
  const inView = useInView(sectionRef, { amount: 0.25 });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.85', 'center 0.5'],
  });
  const revealY = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const revealOpacity = useTransform(scrollYProgress, [0, 0.72], [0.55, 1]);

  return (
    <section
      ref={sectionRef}
      data-morph-id="about-ledger"
      aria-labelledby="about-statutory-heading"
      className="relative py-20 sm:py-28 lg:py-32 text-[#FAF7F1] overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #1D1916 0%, #28231F 50%, #1B1714 100%)',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 space-y-14 sm:space-y-18">
        <motion.div
          style={prefersReduced ? undefined : { y: revealY, opacity: revealOpacity }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#B49A70]/30"
        >
          <div className="space-y-3">
            <p className="type-kicker text-[#CDB994]">Statutory Record</p>
            <h2 id="about-statutory-heading" className="type-section-title text-[#FAF7F1]">
              Regulatory &amp; Distribution Disclosures
            </h2>
          </div>
          <p className="type-lead text-[#F4EFE5]/82 max-w-md">
            Confirmed statutory registration and pan-India distribution scale.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#B49A70]/28">
          {MANDATORY_PLACEHOLDERS.map((item, idx) => {
            const isFssai = item.label === 'FSSAI Number';
            return (
              <motion.div
                key={item.label}
                style={
                  prefersReduced
                    ? undefined
                    : { y: revealY, opacity: revealOpacity }
                }
                className={`py-8 md:py-4 flex flex-col justify-between gap-6 ${
                  idx === 0
                    ? 'md:pr-8 lg:pr-10'
                    : idx === 1
                      ? 'md:px-8 lg:px-10'
                      : 'md:pl-8 lg:pl-10'
                }`}
              >
                <div className="space-y-1.5">
                  <p className="type-kicker-sm text-[#CDB994]">{item.label}</p>
                  <p className="type-meta text-[#F4EFE5]/76">{item.scope}</p>
                </div>

                <div className="pt-2">
                  <AnimatedStatDisplay
                    value={item.value}
                    isFssai={isFssai}
                    inView={inView}
                    reducedMotion={prefersReduced}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Fine bottom antique-brass accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#B49A70]/50 to-transparent"
      />
    </section>
  );
}
