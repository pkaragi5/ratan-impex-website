import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  Calendar,
  ClipboardList,
  Globe,
  Handshake,
  Package,
  Truck,
  type LucideIcon,
} from 'lucide-react';

export interface WhyChooseFeature {
  index: string;
  title: string;
  description: string;
  Icon: LucideIcon;
}

const WHY_CHOOSE_FEATURES: WhyChooseFeature[] = [
  {
    index: '01',
    title: 'A Diverse Product Range',
    description:
      'From biscuits and chocolates to refreshing drinks and jellies, explore a range of international brands under one roof.',
    Icon: Package,
  },
  {
    index: '02',
    title: 'International Brands',
    description:
      'We bring together brands from different markets, giving Indian businesses more products to discover and offer.',
    Icon: Globe,
  },
  {
    index: '03',
    title: 'Delivery Across India',
    description:
      'Based in Hyderabad, we serve businesses across India, helping bring our product range to markets nationwide.',
    Icon: Truck,
  },
  {
    index: '04',
    title: 'Built Around Partnerships',
    description:
      'We value the relationships behind every business enquiry and believe good partnerships grow through understanding and trust.',
    Icon: Handshake,
  },
  {
    index: '05',
    title: 'Established in 2005',
    description:
      'Our journey began in 2005. Since then, our focus has been bringing international food and beverage brands to businesses in India.',
    Icon: Calendar,
  },
  {
    index: '06',
    title: 'Easy Business Enquiries',
    description:
      'Looking for products or pricing? Get in touch with us to discuss your requirements and request a price list.',
    Icon: ClipboardList,
  },
];

interface FeatureBlockProps {
  feature: WhyChooseFeature;
}

export function FeatureBlock({ feature }: FeatureBlockProps) {
  const { index, title, description, Icon } = feature;

  return (
    <article
      data-why-feature
      className="group relative border-t border-[#E7DDD1] hover:border-[#C6A46A]/65 pt-7 sm:pt-8 transition-colors duration-300"
    >
      <div className="flex items-start gap-4 sm:gap-5">
        <div
          aria-hidden="true"
          className="pt-1 text-[#42121F] shrink-0 transition-all duration-300 ease-out group-hover:text-[#9C7B42] group-hover:scale-[1.06]"
        >
          <Icon className="w-[22px] h-[22px]" strokeWidth={1.35} />
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-[11px] font-medium tracking-[0.16em] text-[#9C7B42] tabular-nums">
              {index}
            </span>
            <h3 className="font-display text-2xl sm:text-[26px] font-medium tracking-[-0.01em] text-[#260B13] leading-[1.2] transition-colors duration-300 group-hover:text-[#42121F]">
              {title}
            </h3>
          </div>

          <p className="font-sans text-[14.5px] sm:text-[15px] text-[#260B13]/72 group-hover:text-[#260B13]/85 leading-[1.72] max-w-[44ch] transition-colors duration-300">
            {description}
          </p>
        </div>
      </div>
    </article>
  );
}

export function WhyChooseUsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const hasRevealedRef = useRef<boolean>(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || hasRevealedRef.current) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      hasRevealedRef.current = true;
      return;
    }

    const headerEl = headerRef.current;
    const featureEls = section.querySelectorAll<HTMLElement>('[data-why-feature]');

    // Skip hide/reveal if section is already within viewport on initial mount
    const rect = section.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      hasRevealedRef.current = true;
      return;
    }

    if (headerEl) {
      gsap.set(headerEl, { autoAlpha: 0, y: 14 });
    }
    if (featureEls.length > 0) {
      gsap.set(featureEls, { autoAlpha: 0, y: 16 });
    }

    let ctx: gsap.Context | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || hasRevealedRef.current) {
          return;
        }
        hasRevealedRef.current = true;
        observer.disconnect();

        ctx = gsap.context(() => {
          const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
          if (headerEl) {
            tl.to(headerEl, { autoAlpha: 1, y: 0, duration: 0.6 }, 0);
          }
          if (featureEls.length > 0) {
            tl.to(
              featureEls,
              { autoAlpha: 1, y: 0, duration: 0.62, stagger: 0.08 },
              0.12,
            );
          }
        }, section);
      },
      { threshold: 0.05, rootMargin: '0px 0px -32px 0px' },
    );

    observer.observe(section);
    return () => {
      observer.disconnect();
      ctx?.revert();
    };
  }, []);

  return (
    <section
      id="why-choose-us"
      ref={sectionRef}
      aria-label="Why Choose Ratan Impex"
      className="py-20 sm:py-28 bg-white border-t border-[#E7DDD1]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14 sm:space-y-16">
        {/* Section Header */}
        <div ref={headerRef} className="max-w-2xl space-y-4">
          <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
            Working With Us
          </p>
          <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.015em] text-[#260B13] leading-[1.1]">
            Why Choose Ratan Impex?
          </h2>
          <p className="font-sans text-base sm:text-[17px] text-[#260B13]/75 leading-[1.72]">
            Bringing good brands closer to the businesses that serve you.
          </p>
          <div aria-hidden="true" className="pt-1 flex items-center gap-2">
            <span className="h-[1.5px] w-12 bg-[#42121F]" />
            <span className="h-[1.5px] w-6 bg-[#C6A46A]" />
          </div>
        </div>

        {/* Two-Column, Three-Row Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-16 gap-y-10 sm:gap-y-12">
          {WHY_CHOOSE_FEATURES.map((feature) => (
            <FeatureBlock key={feature.index} feature={feature} />
          ))}
        </div>
      </div>
    </section>
  );
}
