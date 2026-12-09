import { ArrowRight } from 'lucide-react';

interface RatanImpexHeroProps {
  onExplorePortfolio: () => void;
  onGetInTouch?: () => void;
}

const HERO_BACKGROUND_IMAGE = '/assets/aistudio/image_83756e52.png';

export function RatanImpexHero({ onExplorePortfolio }: RatanImpexHeroProps) {
  return (
    <section
      aria-label="Ratan Impex Pvt. Ltd. introduction"
      className="relative w-full overflow-hidden pt-16 sm:pt-[74px] lg:pt-[82px] bg-[#FBF3E8] text-[#260B13]"
    >
      {/* Full-bleed Hero Background Image positioned cleanly below the fixed navbar */}
      <div
        className="relative w-full min-h-[500px] sm:min-h-[520px] lg:min-h-[540px] xl:min-h-[580px] flex items-center justify-center bg-cover bg-no-repeat bg-[position:50%_50%] md:bg-[position:50%_50%]"
        style={{
          backgroundImage: `url('${HERO_BACKGROUND_IMAGE}')`,
        }}
      >
        {/* Uncluttered Center Editorial Message */}
        <div className="relative z-10 max-w-3xl mx-auto px-6 sm:px-10 py-14 sm:py-16 lg:py-20 text-center flex flex-col items-center">
          <h1
            className="font-display font-medium text-[#260B13] tracking-[-0.015em] leading-[1.08]"
            style={{
              fontSize: 'clamp(2.15rem, 4.4vw, 3.85rem)',
              textWrap: 'balance',
            }}
          >
            <span>Ratan Impex</span>
            <span
              aria-hidden="true"
              className="mx-2.5 sm:mx-3.5 text-[#C6A46A] font-normal"
            >
              ·
            </span>
            <span className="font-normal text-[#7D5E2F] text-[0.76em] tracking-[0.02em]">
              Est. 2005
            </span>
          </h1>

          <div
            aria-hidden="true"
            className="my-5 sm:my-6 w-12 h-px bg-[#C6A46A]"
          />

          <p
            className="font-display font-medium text-[#260B13] tracking-[-0.01em] leading-[1.22]"
            style={{
              fontSize: 'clamp(1.3rem, 2.15vw, 1.85rem)',
              textWrap: 'balance',
            }}
          >
            <span className="block">Good Products.</span>
            <span className="block">Good Partnerships.</span>
          </p>

          <p
            className="mt-1.5 sm:mt-2 font-display italic font-normal text-[#7D5E2F] tracking-[0.005em] leading-[1.2]"
            style={{
              fontSize: 'clamp(1.1rem, 1.65vw, 1.45rem)',
            }}
          >
            That&apos;s How We Grow.
          </p>

          <p className="mt-4 sm:mt-5 font-sans text-[13.5px] sm:text-[14.5px] font-normal text-[#260B13]/75 max-w-[46ch] leading-[1.7]">
            Bringing together confectionery, biscuits and beverages from brands
            around the world, and making them available to businesses across
            India.
          </p>

          <div className="mt-7 sm:mt-8">
            <button
              type="button"
              onClick={onExplorePortfolio}
              className="inline-flex items-center justify-center gap-3 min-h-[48px] px-8 sm:px-9 py-3.5 rounded-[2px] bg-[#42121F] hover:bg-[#260B13] text-[#FAF7F2] font-sans text-xs font-medium uppercase tracking-[0.18em] transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A46A]"
            >
              <span>EXPLORE OUR RANGE</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
