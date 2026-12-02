import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { ATMOSPHERIC_IMAGES, BRANDS, COMPANY_INFO } from '../data/brands';

interface RatanImpexHeroProps {
  onExplorePortfolio: () => void;
  onGetInTouch: () => void;
  onSelectBrand: (slug: string) => void;
}

export function RatanImpexHero({
  onExplorePortfolio,
  onGetInTouch,
  onSelectBrand,
}: RatanImpexHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const metaRef = useRef<HTMLParagraphElement | null>(null);
  const wordmarkRef = useRef<HTMLHeadingElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLParagraphElement | null>(null);
  const copyRef = useRef<HTMLParagraphElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const footerStripRef = useRef<HTMLDivElement | null>(null);
  const ambientGlowRef = useRef<HTMLDivElement | null>(null);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Restrained, unhurried editorial entrance & gentle background breathing
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

      if (metaRef.current) {
        tl.fromTo(
          metaRef.current,
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: 0.85 },
        );
      }

      if (wordmarkRef.current) {
        tl.fromTo(
          wordmarkRef.current,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 1.0 },
          '-=0.55',
        );
      }

      if (dividerRef.current) {
        tl.fromTo(
          dividerRef.current,
          { autoAlpha: 0, scaleX: 0.4 },
          { autoAlpha: 1, scaleX: 1, duration: 0.8 },
          '-=0.6',
        );
      }

      if (headlineRef.current) {
        tl.fromTo(
          headlineRef.current,
          { autoAlpha: 0, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.95 },
          '-=0.55',
        );
      }

      if (copyRef.current) {
        tl.fromTo(
          copyRef.current,
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.85 },
          '-=0.6',
        );
      }

      if (ctaRef.current) {
        tl.fromTo(
          ctaRef.current,
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.8 },
          '-=0.6',
        );
      }

      if (footerStripRef.current) {
        tl.fromTo(
          footerStripRef.current,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.8 },
          '-=0.55',
        );
      }

      if (ambientGlowRef.current) {
        gsap.to(ambientGlowRef.current, {
          opacity: 0.85,
          duration: 7,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      }
    }, heroRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={heroRef}
      aria-label="Ratan Impex Pvt. Ltd. introduction"
      className="relative min-h-[100dvh] supports-[height:100svh]:min-h-[100svh] w-full overflow-x-clip overflow-y-hidden flex flex-col justify-between pt-24 pb-6 sm:pt-28 sm:pb-8 md:pt-32 md:pb-10 bg-[#260B13] text-[#F5EBDD]"
    >
      {/* Subtle Architectural Wine Burgundy Surface, Soft Photography Texture & Lighting */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        <img
          src={ATMOSPHERIC_IMAGES.heroBackdrop}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-[0.12] scale-[1.03] saturate-[0.65]"
        />

        {/* Deep Wine Burgundy to Dark Cherry Radial Canvas */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 78% 68% at 50% 42%, rgba(66, 18, 31, 0.72) 0%, rgba(38, 11, 19, 0.94) 64%, rgba(28, 7, 13, 0.98) 100%)',
          }}
        />

        {/* Subtle Atmospheric Champagne Rim Lighting */}
        <div
          ref={ambientGlowRef}
          className="absolute top-[18%] left-1/2 -translate-x-1/2 w-[min(860px,95vw)] h-[360px] rounded-full opacity-55 blur-3xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(198, 164, 106, 0.12) 0%, rgba(66, 18, 31, 0.2) 48%, transparent 74%)',
          }}
        />

        {/* Subtle Fine Paper / Studio Grain Texture */}
        <div
          className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
      </div>

      {/* Central Luxury Editorial Composition */}
      <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 lg:px-12 w-full my-auto py-8 sm:py-12 md:py-16">
        <div className="max-w-3xl mx-auto text-center">
          {/* Heritage Provenance Kicker */}
          <p
            ref={metaRef}
            className="font-sans text-[11px] sm:text-xs font-medium tracking-[0.26em] text-[#C6A46A] uppercase"
          >
            {COMPANY_INFO.city}, {COMPANY_INFO.country} · Est. {COMPANY_INFO.foundedYear}
          </p>

          {/* Commanding Central Wordmark */}
          <h1
            ref={wordmarkRef}
            className="mt-5 sm:mt-6 font-display font-medium uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[#F5EBDD] leading-[1.02]"
            style={{ fontSize: 'clamp(2.25rem, 6.4vw, 5.25rem)' }}
          >
            Ratan Impex
          </h1>

          {/* Restraint Hairline Accent */}
          <div
            ref={dividerRef}
            aria-hidden="true"
            className="mt-6 sm:mt-8 mb-6 sm:mb-8 mx-auto w-14 h-px bg-[#C6A46A]/45"
          />

          {/* Three-Line Editorial Statement */}
          <p
            ref={headlineRef}
            className="font-display font-normal tracking-[-0.01em] leading-[1.22] mx-auto max-w-2xl"
            style={{ fontSize: 'clamp(1.45rem, 2.75vw, 2.35rem)' }}
          >
            <span className="block text-[#F5EBDD]">Good Products.</span>
            <span className="block text-[#F5EBDD]">Good Partnerships.</span>
            <span className="block text-[#C6A46A] italic mt-0.5">That&apos;s How We Grow.</span>
          </p>

          {/* Refined Supporting Prose */}
          <p
            ref={copyRef}
            className="mt-5 sm:mt-6 font-sans text-[14.5px] sm:text-base font-normal text-[#D8CBC4] max-w-[46ch] mx-auto leading-[1.78] tracking-[0.005em]"
          >
            Bringing together confectionery, biscuits and beverages from brands around the world,
            and making them available to businesses across India.
          </p>

          {/* Understated CTAs */}
          <div
            ref={ctaRef}
            className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 max-w-md sm:max-w-lg mx-auto"
          >
            <button
              type="button"
              onClick={onExplorePortfolio}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-sm bg-[#C6A46A] hover:bg-[#D2B27A] text-[#260B13] font-sans text-[13px] sm:text-sm font-medium tracking-[0.04em] transition-colors duration-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Explore Our Brands</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.4} />
            </button>

            <button
              type="button"
              onClick={onGetInTouch}
              className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-7 py-3 rounded-sm bg-transparent hover:bg-[#42121F]/65 border border-[#F5EBDD]/25 hover:border-[#C6A46A]/60 text-[#F5EBDD] font-sans text-[13px] sm:text-sm font-medium tracking-[0.04em] transition-colors duration-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Get in Touch</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quiet Editorial Portfolio Bar */}
      <div
        ref={footerStripRef}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-5 border-t border-[#F5EBDD]/10 flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4"
      >
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1.5 sm:gap-x-4 font-sans text-xs sm:text-[13px] text-[#D8CBC4]/80">
          <span className="text-[#C6A46A] font-medium tracking-[0.03em]">Our Brands</span>
          <span aria-hidden="true" className="text-[#F5EBDD]/20">
            ·
          </span>
          {BRANDS.map((brand, idx) => (
            <span key={brand.slug} className="inline-flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => onSelectBrand(brand.slug)}
                className="font-normal hover:text-[#F5EBDD] transition-colors duration-300 cursor-pointer whitespace-nowrap"
              >
                {brand.name}
              </button>
              {idx < BRANDS.length - 1 && (
                <span aria-hidden="true" className="text-[#F5EBDD]/20">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={onExplorePortfolio}
          className="inline-flex items-center gap-2 font-sans text-xs font-normal tracking-[0.04em] text-[#D8CBC4]/80 hover:text-[#C6A46A] transition-colors duration-300 cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Scroll to explore</span>
          <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.35} />
        </button>
      </div>
    </section>
  );
}
