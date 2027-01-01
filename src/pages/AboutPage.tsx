import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  AboutHeadquartersSection,
  AboutInternationalPartnersBand,
  AboutOpeningHero,
  AboutStatutoryInstallation,
  AboutStorySection,
} from '../components/AboutExhibitionParts';
import { gsap, useGsapReducedMotion, useGsapScrollScope } from '../utils/gsapMotion';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const closingRef = useRef<HTMLElement | null>(null);
  const closingInnerRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useGsapReducedMotion();

  useGsapScrollScope(
    closingRef,
    () => {
      if (!closingInnerRef.current) return;
      gsap.fromTo(
        closingInnerRef.current,
        { autoAlpha: 0.45, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: closingRef.current,
            start: 'top 86%',
            end: 'bottom 16%',
            toggleActions: 'play reverse play reverse',
          },
        },
      );
    },
    [],
  );

  const handleScrollToStory = () => {
    const storyEl = document.getElementById('our-story');
    if (storyEl) {
      storyEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <div className="ri-page overflow-x-clip">
      {/* Chapter 1 — Cinematic Exhibition Opening Hero */}
      <AboutOpeningHero
        onNavigate={onNavigate}
        onScrollToStory={handleScrollToStory}
      />

      {/* Chapter 2 — Editorial Brand Story Since 2009 */}
      <AboutStorySection />

      {/* Chapter 2B — Muted Burgundy Editorial Band for International Brand Partners */}
      <AboutInternationalPartnersBand onNavigate={onNavigate} />

      {/* Chapter 3 — Architectural Hyderabad Headquarters & Trade Desk */}
      <AboutHeadquartersSection />

      {/* Chapter 4 — Regulatory & Distribution Disclosures Installation */}
      <AboutStatutoryInstallation />

      {/* Chapter 5 — Closing Quotation & Dual Calls to Action */}
      <section
        ref={closingRef}
        aria-label="Closing Company Statement and Enquiries"
        className="ri-section bg-[#F4EFE5] text-[#28231F]"
      >
        <div
          ref={closingInnerRef}
          className="ri-container-narrow text-center space-y-8 sm:space-y-12"
        >
          <div className="w-px h-12 bg-gradient-to-b from-[#B49A70] to-transparent mx-auto" aria-hidden="true" />

          <blockquote className="type-quote italic text-[#651F2D] ri-hanging-quote max-w-[38ch] mx-auto">
            &ldquo;Ratan Impex — Good Products. Good Partnerships. That&apos;s How We Grow.&rdquo;
          </blockquote>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/contact/')}
              className="ri-btn-primary group"
            >
              <span>Connect With Our Trade Desk</span>
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/our-products/')}
              className="ri-btn-secondary"
            >
              <span>Explore Our Products</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
