import { useEffect, useRef } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Building2,
  Clock,
  Globe2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { COMPANY_INFO, EDITORIAL_IMAGES, MANDATORY_PLACEHOLDERS } from '../data/company';
import { TOTAL_CATALOGUE_SKU_COUNT } from '../data/catalogueSummary';
import { EDITORIAL_SHOWCASE_PRODUCTS } from '../data/editorialShowcaseProducts';
import { trackEmailClick, trackPhoneClick } from '../utils/analytics';
import editorialTradeSalonImg from '../assets/images/editorial_trade_salon_1798637627353.jpg';
import {
  GsapCounter,
  GsapReveal,
  GsapRuleDraw,
  gsap,
  useGsapReducedMotion,
  useGsapScrollScope,
} from '../utils/gsapMotion';

/**
 * Curated subset of 6 genuine Ratan Impex product cutouts arranged asymmetrically
 * on outer architectural orbits so the centered/left editorial headline remains
 * 100% legible at every viewport width.
 */
const HERO_EXHIBITION_ITEMS = [
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[0],
    desktopClass: 'hidden md:block top-[18%] right-[6%] lg:right-[8%] w-[132px] lg:w-[172px]',
    mobileClass: 'hidden',
    depth: 1.0,
    driftX: 110,
    driftY: -70,
    baseRotate: -4,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[1],
    desktopClass: 'hidden lg:block bottom-[11%] right-[19%] w-[112px] xl:w-[138px]',
    mobileClass: 'block bottom-[14%] right-[4%] w-[72px] opacity-85',
    depth: 0.78,
    driftX: 84,
    driftY: 64,
    baseRotate: 5,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[3],
    desktopClass: 'hidden md:block bottom-[13%] right-[4%] lg:right-[5%] w-[94px] lg:w-[122px]',
    mobileClass: 'block bottom-[15%] left-[5%] w-[64px] opacity-85',
    depth: 0.9,
    driftX: 120,
    driftY: 92,
    baseRotate: -6,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[4],
    desktopClass: 'hidden md:block top-[15%] right-[24%] lg:right-[26%] w-[142px] lg:w-[176px]',
    mobileClass: 'hidden',
    depth: 0.62,
    driftX: 48,
    driftY: -96,
    baseRotate: -8,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[6],
    desktopClass: 'hidden xl:block top-[42%] right-[21%] w-[114px]',
    mobileClass: 'hidden',
    depth: 0.86,
    driftX: 95,
    driftY: 18,
    baseRotate: 5,
  },
  {
    product: EDITORIAL_SHOWCASE_PRODUCTS[2],
    desktopClass: 'hidden lg:block bottom-[14%] right-[30%] xl:right-[32%] w-[144px] xl:w-[168px]',
    mobileClass: 'hidden',
    depth: 0.72,
    driftX: 64,
    driftY: 74,
    baseRotate: -3.5,
  },
] as const;

/**
 * CHAPTER 1 — OPENING HERO
 * Full-screen architectural exhibition opening with cursor-responsive 3D depth
 * and GSAP ScrollTrigger parting into Our Story.
 */
export function AboutOpeningHero({
  onNavigate,
  onScrollToStory,
}: {
  onNavigate: (path: string) => void;
  onScrollToStory: () => void;
}) {
  const heroRef = useRef<HTMLElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLDivElement | null>(null);
  const desktopOrbitRefs = useRef<(HTMLDivElement | null)[]>([]);
  const desktopTiltRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileOrbitRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prefersReduced = useGsapReducedMotion();

  useGsapScrollScope(
    heroRef,
    () => {
      const heroEl = heroRef.current;
      if (!heroEl) return;

      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { scale: 1 },
          {
            scale: 1.05,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.5,
            },
          },
        );
      }

      if (headlineRef.current) {
        gsap.fromTo(
          headlineRef.current,
          { y: 0, opacity: 1 },
          {
            y: -48,
            opacity: 0.2,
            ease: 'none',
            scrollTrigger: {
              trigger: heroEl,
              start: 'top top',
              end: '85% top',
              scrub: 0.45,
            },
          },
        );
      }

      HERO_EXHIBITION_ITEMS.forEach((item, idx) => {
        const el = desktopOrbitRefs.current[idx];
        if (el) {
          gsap.fromTo(
            el,
            { x: 0, y: 0, rotation: item.baseRotate, opacity: 1 },
            {
              x: item.driftX,
              y: item.driftY,
              rotation: item.baseRotate + (item.driftX > 0 ? 7 : -7),
              opacity: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: heroEl,
                start: 'top top',
                end: '88% top',
                scrub: 0.55,
              },
            },
          );
        }

        const mEl = mobileOrbitRefs.current[idx];
        if (mEl) {
          gsap.fromTo(
            mEl,
            { y: 0, rotation: item.baseRotate, opacity: 0.9 },
            {
              y: 32,
              opacity: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: heroEl,
                start: 'top top',
                end: '75% top',
                scrub: 0.5,
              },
            },
          );
        }
      });
    },
    [],
  );

  // Subtle hardware-accelerated pointer parallax on desktop
  useEffect(() => {
    if (prefersReduced) return;
    const isCoarse =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) return;

    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      HERO_EXHIBITION_ITEMS.forEach((item, idx) => {
        const target = desktopTiltRefs.current[idx];
        if (!target) return;
        gsap.to(target, {
          x: nx * 16 * item.depth,
          y: ny * 12 * item.depth,
          duration: 0.55,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [prefersReduced]);

  return (
    <section
      ref={heroRef}
      data-morph-id="about-header-bg"
      aria-label="About Ratan Impex Opening"
      className="relative -mt-16 min-h-[100svh] flex flex-col justify-between pt-24 sm:pt-32 pb-12 sm:pb-16 bg-[#1B1714] text-[#FAF7F1] overflow-hidden"
      style={{ perspective: '1100px' }}
    >
      {/* Right-Hand Architectural Milanese Heritage Showroom Backdrop */}
      <div
        ref={backdropRef}
        aria-hidden="true"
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
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#1B1714_0%,rgba(27,23,20,0.86)_24%,rgba(27,23,20,0.34)_68%,rgba(27,23,20,0.48)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(27,23,20,0.58)_0%,rgba(27,23,20,0.12)_38%,rgba(27,23,20,0.72)_100%)]" />
      </div>

      {/* Architectural Vertical Divider Datum */}
      <div
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute top-16 bottom-0 left-[46%] w-px bg-[#B49A70]/22 z-[2]"
      />

      {/* Depth Product Ensemble staged in front of architectural showroom */}
      <div className="absolute inset-0 z-[5] pointer-events-none">
        {HERO_EXHIBITION_ITEMS.map((item, idx) => (
          <div
            key={`desktop-${item.product.id}`}
            ref={(el) => {
              desktopOrbitRefs.current[idx] = el;
            }}
            aria-hidden="true"
            style={{
              transform: `rotate(${item.baseRotate}deg)`,
              transformStyle: 'preserve-3d',
            }}
            className={`pointer-events-none select-none absolute ${item.desktopClass} will-change-transform`}
          >
            <div
              ref={(el) => {
                desktopTiltRefs.current[idx] = el;
              }}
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
            </div>
          </div>
        ))}

        {HERO_EXHIBITION_ITEMS.map((item, idx) =>
          item.mobileClass === 'hidden' ? null : (
            <div
              key={`mobile-${item.product.id}`}
              ref={(el) => {
                mobileOrbitRefs.current[idx] = el;
              }}
              aria-hidden="true"
              style={{ transform: `rotate(${item.baseRotate}deg)` }}
              className={`md:hidden pointer-events-none select-none absolute ${item.mobileClass}`}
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
            </div>
          ),
        )}
      </div>

      {/* Left Editorial Monograph Column */}
      <div
        ref={headlineRef}
        className="relative z-10 ri-container my-auto pt-4 pb-24 sm:py-8 will-change-transform"
      >
        <div className="max-w-xl lg:max-w-[44%] space-y-4 sm:space-y-6">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 type-meta text-[#E7DDCC]"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#E4D5BA] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E4D5BA] rounded-[1px]"
            >
              Home
            </a>
            <span aria-hidden="true" className="text-[#B49A70]/60">/</span>
            <span className="text-[#E4D5BA] font-medium">Who We Are</span>
          </nav>

          <h1
            data-morph-id="about-title"
            className="type-display-hero text-[#FAF7F1]"
          >
            Bringing Global Brands{' '}
            <span className="italic text-[#E4D5BA]">Closer to India.</span>
          </h1>

          <div className="w-full max-w-[260px] h-px bg-[#B49A70]/35" aria-hidden="true" />

          <p
            data-morph-id="about-lead"
            className="type-lead text-[#F4EFE5]/88 max-w-[46ch]"
          >
            Founded in {COMPANY_INFO.foundedYear}, {COMPANY_INFO.legalName} has built its business
            around bringing recognised international FMCG brands to the Indian market from our
            headquarters in {COMPANY_INFO.city}.
          </p>
        </div>
      </div>

      {/* Bottom Exhibition Baseline + Scroll Cue */}
      <div className="relative z-10 ri-container flex items-center justify-between gap-4 pt-4 border-t border-[#B49A70]/22">
        <button
          type="button"
          onClick={onScrollToStory}
          className="inline-flex items-center gap-2 type-kicker-sm text-[#E4D5BA] hover:text-[#FAF7F1] transition-colors cursor-pointer py-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E4D5BA] rounded-[1px]"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="w-4 h-4 animate-bounce" strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

/**
 * CHAPTER 2 — OUR STORY (BUILT ON LASTING PARTNERSHIPS SINCE 2009)
 */
export function AboutStorySection() {
  const storyRef = useRef<HTMLElement | null>(null);
  const showcaseFigRef = useRef<HTMLDivElement | null>(null);
  const companionFigRef = useRef<HTMLElement | null>(null);

  useGsapScrollScope(
    storyRef,
    () => {
      if (showcaseFigRef.current) {
        gsap.fromTo(
          showcaseFigRef.current,
          { y: 18 },
          {
            y: -16,
            ease: 'none',
            scrollTrigger: {
              trigger: showcaseFigRef.current,
              start: 'top 90%',
              end: 'bottom 20%',
              scrub: 0.5,
            },
          },
        );
      }
      if (companionFigRef.current) {
        gsap.fromTo(
          companionFigRef.current,
          { y: 24 },
          {
            y: -20,
            ease: 'none',
            scrollTrigger: {
              trigger: companionFigRef.current,
              start: 'top 92%',
              end: 'bottom 20%',
              scrub: 0.55,
            },
          },
        );
      }
    },
    [],
  );

  return (
    <section
      id="our-story"
      ref={storyRef}
      aria-labelledby="about-story-heading"
      className="relative ri-section bg-[#F4EFE5] text-[#28231F] overflow-x-clip"
    >
      <div className="ri-container space-y-12 sm:space-y-16">
        {/* Story Prologue */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-12 border-b border-[#B49A70]/34">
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

          <div ref={showcaseFigRef} className="lg:col-span-6">
            <figure
              data-morph-id="about-portfolio-frame"
              className="relative overflow-hidden rounded-2xl border border-[#B49A70]/36 bg-[#FAF7F1] p-4 shadow-[0_22px_50px_-28px_rgba(40,35,31,0.22)]"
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
                className="w-full h-auto object-contain block rounded-xl"
              />
            </figure>
          </div>
        </div>

        {/* Asymmetric Editorial Chronology */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Typographic Milestone Column */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="space-y-2">
              <p className="type-kicker-sm text-[#7A633E]">Year Established</p>
              <p
                aria-label={`Founded in ${COMPANY_INFO.foundedYear}`}
                className="type-display-numeral text-[#651F2D]"
              >
                <GsapCounter from={1998} target={COMPANY_INFO.foundedYear} />
              </p>
            </div>

            <figure
              ref={companionFigRef}
              className="hidden lg:block overflow-hidden rounded-2xl border border-[#B49A70]/34 bg-[#28231F] shadow-[0_20px_44px_-24px_rgba(40,35,31,0.26)]"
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
            </figure>
          </div>

          {/* Right Narrative Reading Column with Scroll-Drawn Brass Thread */}
          <div className="lg:col-span-8 relative pl-6 sm:pl-8">
            <div
              aria-hidden="true"
              className="absolute left-0 top-2 bottom-2 w-px bg-[#B49A70]/22"
            />
            <GsapRuleDraw
              orientation="vertical"
              className="absolute left-0 top-2 bottom-2 w-[1.5px] bg-[#B49A70]"
            />

            <div className="space-y-12 sm:space-y-16">
              <GsapReveal y={20} className="pb-8 border-b border-[#B49A70]/24">
                <p className="type-subsection-title text-[#28231F] leading-[1.45] max-w-[46ch]">
                  Headquartered in Hyderabad, we specialise in the marketing, brand development, and
                  distribution of global confectionery, biscuits, and beverages. Over the years, we
                  have continued to strengthen our distribution capabilities and build lasting
                  relationships with the brands and businesses we work with.
                </p>
              </GsapReveal>

              <GsapReveal
                y={20}
                delay={0.08}
                className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center pb-8 border-b border-[#B49A70]/24"
              >
                <div className="md:col-span-7">
                  <p className="type-body text-[#28231F]/86 max-w-[58ch]">
                    Behind our operations is an experienced team working across sales, marketing,
                    supply chain, and logistics, ensuring that our products reach retail chains,
                    wholesalers, and regional trade partners across India.
                  </p>
                </div>
                <div className="md:col-span-5">
                  <div className="overflow-hidden rounded-2xl border border-[#B49A70]/34 bg-[#28231F] shadow-[0_18px_38px_-22px_rgba(40,35,31,0.24)]">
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
              </GsapReveal>

              <GsapReveal y={20} delay={0.12}>
                <p className="type-quote italic text-[#651F2D] ri-hanging-quote max-w-[44ch]">
                  &ldquo;We believe that good products deserve the right market, the right
                  distribution, and the right partnerships. That&apos;s what drives us forward.&rdquo;
                </p>
              </GsapReveal>
            </div>
          </div>
        </div>

        {/* Verified Heritage & Scale Progression Ledger */}
        <GsapReveal y={22}>
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#B49A70]/24 ri-panel overflow-hidden">
            <div className="p-6 space-y-2">
              <h3 className="type-card-title text-[#28231F]">
                Established in Hyderabad
              </h3>
              <p className="type-body-sm text-[#574C45]">
                Built from Goshamahal, Hyderabad with a single focus on dependable international food
                and beverage trade across India.
              </p>
            </div>

            <div className="p-6 space-y-2">
              <h3 className="type-card-title text-[#28231F]">
                {TOTAL_CATALOGUE_SKU_COUNT} Authentic SKUs
              </h3>
              <p className="type-body-sm text-[#574C45]">
                Spanning Poland, Ukraine, Oman, Dubai (UAE), Malaysia, Thailand, PRC, and India across
                confectionery, biscuits, desserts, snacks, and beverages.
              </p>
            </div>

            <div className="p-6 space-y-2">
              <h3 className="type-card-title text-[#28231F]">
                HQ &amp; Regional Offices
              </h3>
              <p className="type-body-sm text-[#574C45]">
                National headquarters in Hyderabad supported by regional trade offices in Ahmedabad,
                Mumbai, and Bangalore serving 25+ states.
              </p>
            </div>
          </div>
        </GsapReveal>
      </div>
    </section>
  );
}

/**
 * CHAPTER 2B — MUTED BURGUNDY EDITORIAL BAND: FOR INTERNATIONAL BRAND PARTNERS
 */
export function AboutInternationalPartnersBand({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  return (
    <section
      aria-labelledby="about-brand-partners-heading"
      className="relative ri-section bg-[#651F2D] text-[#FAF7F1] border-y border-[#4E1622] overflow-hidden"
    >
      <div className="ri-container space-y-12">
        <GsapReveal
          y={22}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-8 border-b border-[#FAF7F1]/20"
        >
          <div className="lg:col-span-7">
            <h2
              id="about-brand-partners-heading"
              className="type-section-title text-[#FAF7F1]"
            >
              Disciplined Stewardship for{' '}
              <span className="italic text-[#E4D5BA]">Global FMCG Houses.</span>
            </h2>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <p className="type-lead text-[#FAF7F1]/86 max-w-[56ch]">
              Entering or scaling in India demands more than container clearance. We represent every
              principal with structured category placement, transparent compliance, and enduring
              channel partnerships.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/contact/?buyerType=brand-partner')}
              className="inline-flex items-center gap-2 min-h-[48px] px-6 py-2 rounded-xl bg-[linear-gradient(180deg,#FFFFFF_0%,#F6F0E6_100%)] hover:brightness-105 text-[#1D1916] border border-[#FAF7F1]/80 type-btn whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_12px_28px_-14px_rgba(78,22,34,0.52)] hover:-translate-y-0.5 active:scale-[0.985] transition-[transform,filter] cursor-pointer"
            >
              <span>Initiate Brand Partnership</span>
              <ArrowRight className="w-4 h-4 text-[#651F2D] shrink-0" strokeWidth={1.7} />
            </button>
          </div>
        </GsapReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <GsapReveal y={18} delay={0.04} className="space-y-4 border-t border-[#FAF7F1]/20 pt-4">
            <div className="flex items-center gap-2 text-[#E4D5BA]">
              <ShieldCheck className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span className="type-kicker-sm">Regulatory Governance</span>
            </div>
            <h3 className="type-card-title text-[#FAF7F1]">
              FSSAI-Licensed Import Discipline
            </h3>
            <p className="type-body-sm text-[#FAF7F1]/78">
              Licensed under FSSAI {COMPANY_INFO.fssaiNumber}, managing compliant documentation,
              labelling coordination, and structured inventory stewardship from arrival to shelf.
            </p>
          </GsapReveal>

          <GsapReveal y={18} delay={0.12} className="space-y-4 border-t border-[#FAF7F1]/20 pt-4">
            <div className="flex items-center gap-2 text-[#E4D5BA]">
              <Building2 className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span className="type-kicker-sm">Multi-City Presence</span>
            </div>
            <h3 className="type-card-title text-[#FAF7F1]">
              Pan-India Channel Penetration
            </h3>
            <p className="type-body-sm text-[#FAF7F1]/78">
              Coordinated from our Hyderabad headquarters alongside regional offices in Ahmedabad,
              Mumbai, and Bangalore—reaching 150+ distributor partners across 25+ states.
            </p>
          </GsapReveal>

          <GsapReveal y={18} delay={0.2} className="space-y-4 border-t border-[#FAF7F1]/20 pt-4">
            <div className="flex items-center gap-2 text-[#E4D5BA]">
              <Globe2 className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span className="type-kicker-sm">Brand Development</span>
            </div>
            <h3 className="type-card-title text-[#FAF7F1]">
              Long-Term Shelf Equity
            </h3>
            <p className="type-body-sm text-[#FAF7F1]/78">
              Dedicated sales, marketing, and supply-chain teams placing international ranges across
              modern supermarkets, gourmet stores, wholesale clusters, and HORECA accounts.
            </p>
          </GsapReveal>
        </div>
      </div>
    </section>
  );
}

/**
 * CHAPTER 3 — NATIONAL HEADQUARTERS (HYDERABAD OFFICE & TRADE DESK)
 */
export function AboutHeadquartersSection() {
  return (
    <section
      aria-labelledby="about-hq-heading"
      className="ri-section-compact bg-[#E7DDCC] border-y border-[#B49A70]/32 text-[#28231F]"
    >
      <div className="ri-container">
        <GsapReveal
          y={22}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start"
        >
          <div data-morph-id="about-hq-card" className="lg:col-span-5 space-y-4">
            <p className="type-kicker text-[#7A633E]">National Headquarters</p>
            <h2 id="about-hq-heading" className="type-section-title text-[#28231F]">
              Hyderabad Office &amp; Trade Desk
            </h2>
            <div className="w-24 h-px bg-[#B49A70]/75" aria-hidden="true" />
          </div>

          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="pt-2 border-t border-[#B49A70]/36 space-y-2">
                <div className="pt-4 flex items-center gap-2 text-[#7A633E]">
                  <MapPin className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span className="type-kicker-sm">Address</span>
                </div>
                <div className="type-body-sm text-[#28231F]/86 leading-[1.72]">
                  <p>{COMPANY_INFO.addressLines[0]}</p>
                  <p>{COMPANY_INFO.addressLines[1]}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#B49A70]/36 space-y-2">
                <div className="pt-4 flex items-center gap-2 text-[#7A633E]">
                  <Clock className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span className="type-kicker-sm">Business Hours</span>
                </div>
                <p className="type-body-sm text-[#28231F]/86 leading-[1.72]">
                  {COMPANY_INFO.businessHours}
                </p>
              </div>

              <div className="pt-2 border-t border-[#B49A70]/36 space-y-2">
                <div className="pt-4 flex items-center gap-2 text-[#6B5330]">
                  <Phone className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span className="type-kicker-sm">Telephone</span>
                </div>
                <a
                  href={COMPANY_INFO.phoneHref}
                  onClick={() => trackPhoneClick('about_page')}
                  className="inline-block type-subsection-title text-[#28231F] hover:text-[#651F2D] tabular-nums underline decoration-[#B49A70]/55 underline-offset-4 hover:decoration-[#651F2D] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#651F2D] rounded-[2px]"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </div>

              <div className="pt-2 border-t border-[#B49A70]/36 space-y-2">
                <div className="pt-4 flex items-center gap-2 text-[#6B5330]">
                  <Mail className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                  <span className="type-kicker-sm">Email</span>
                </div>
                <a
                  href={COMPANY_INFO.emailHref}
                  onClick={() => trackEmailClick('about_page')}
                  className="inline-block type-body text-[#28231F] hover:text-[#651F2D] underline decoration-[#B49A70]/55 underline-offset-4 hover:decoration-[#651F2D] break-all transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#651F2D] rounded-[2px]"
                >
                  {COMPANY_INFO.email}
                </a>
              </div>
            </div>
          </div>
        </GsapReveal>
      </div>
    </section>
  );
}

/**
 * CHAPTER 4 — REGULATORY RECORD (STATUTORY & DISTRIBUTION DISCLOSURES)
 */
export function AboutStatutoryInstallation() {
  return (
    <section
      data-morph-id="about-ledger"
      aria-labelledby="about-statutory-heading"
      className="relative ri-section text-[#FAF7F1] overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #1D1916 0%, #28231F 50%, #1B1714 100%)',
      }}
    >
      <div className="ri-container space-y-12 sm:space-y-16">
        <GsapReveal
          y={20}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#B49A70]/30"
        >
          <div>
            <h2 id="about-statutory-heading" className="type-section-title text-[#FAF7F1]">
              Regulatory &amp; Distribution Disclosures
            </h2>
          </div>
          <p className="type-lead text-[#F4EFE5]/82 max-w-md">
            Confirmed statutory registration and pan-India distribution scale.
          </p>
        </GsapReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#B49A70]/28">
          {MANDATORY_PLACEHOLDERS.map((item, idx) => {
            const isFssai = item.label === 'FSSAI Number';
            const numericMatch = item.value.match(/^(\d+)(\+?)$/);
            const targetNum = numericMatch ? parseInt(numericMatch[1], 10) : 0;
            const suffix = numericMatch ? numericMatch[2] : '';

            return (
              <GsapReveal
                key={item.label}
                y={18}
                delay={idx * 0.08}
                className={`py-8 md:py-4 flex flex-col justify-between gap-6 ${
                  idx === 0
                    ? 'md:pr-8 lg:pr-12'
                    : idx === 1
                      ? 'md:px-8 lg:px-12'
                      : 'md:pl-8 lg:pl-12'
                }`}
              >
                <div className="space-y-2">
                  <p className="type-kicker-sm text-[#CDB994]">{item.label}</p>
                  <p className="type-meta text-[#F4EFE5]/76">{item.scope}</p>
                </div>

                <div className="pt-2">
                  {isFssai ? (
                    <span className="type-subsection-title font-mono tracking-[0.06em] text-[#FAF7F1] tabular-nums break-all">
                      {item.value}
                    </span>
                  ) : (
                    <GsapCounter
                      target={targetNum}
                      suffix={suffix}
                      className="type-display-stat text-[#FAF7F1]"
                    />
                  )}
                </div>
              </GsapReveal>
            );
          })}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#B49A70]/50 to-transparent"
      />
    </section>
  );
}
