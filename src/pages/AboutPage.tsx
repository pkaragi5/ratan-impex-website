import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  AboutHeadquartersSection,
  AboutInternationalPartnersBand,
  AboutOpeningHero,
  AboutStatutoryInstallation,
  AboutStorySection,
} from '../components/AboutExhibitionParts';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const closingRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion() ?? false;

  const { scrollYProgress: closingScroll } = useScroll({
    target: closingRef,
    offset: ['start 0.9', 'center 0.55'],
  });
  const quoteY = useTransform(closingScroll, [0, 1], [22, 0]);
  const quoteOpacity = useTransform(closingScroll, [0, 0.72], [0.55, 1]);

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
        <motion.div
          style={prefersReduced ? undefined : { y: quoteY, opacity: quoteOpacity }}
          className="ri-container-narrow text-center space-y-10 sm:space-y-12"
        >
          <div className="w-px h-14 bg-gradient-to-b from-[#B49A70] to-transparent mx-auto" aria-hidden="true" />

          <blockquote className="type-quote italic text-[#651F2D] ri-hanging-quote pl-[0.38em] -indent-[0.38em] max-w-[38ch] mx-auto">
            &ldquo;Ratan Impex — Good Products. Good Partnerships. That&apos;s How We Grow.&rdquo;
          </blockquote>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/contact/')}
              className="ri-btn-primary group hover:-translate-y-0.5 transition-transform duration-200"
            >
              <span>Connect With Our Trade Desk</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/our-products/')}
              className="ri-btn-secondary hover:-translate-y-0.5 transition-transform duration-200"
            >
              <span>Explore Our Products</span>
            </button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
