import { useState } from 'react';
import { ArrowRight, Minus, Plus } from 'lucide-react';

export interface FaqItem {
  index: string;
  question: string;
  answer: string;
}

export const RATAN_IMPEX_FAQS: FaqItem[] = [
  {
    index: '01',
    question: 'What kind of products does Ratan Impex offer?',
    answer:
      'We bring together a diverse range of international FMCG products, including confectionery, chocolates, biscuits, crackers, beverages and jellies from recognised global brands.',
  },
  {
    index: '02',
    question: 'How does Ratan Impex ensure product quality?',
    answer:
      'We focus on reliable sourcing, quality checks and efficient supply chain management to help ensure that the products we distribute meet expected quality standards.',
  },
  {
    index: '03',
    question: 'Where are Ratan Impex products available?',
    answer:
      'Based in Hyderabad, we work with retailers, supermarkets, distributors and other businesses, supplying products across India.',
  },
  {
    index: '04',
    question: 'Who can partner with Ratan Impex?',
    answer:
      'We welcome enquiries from retailers, wholesalers, distributors, supermarkets, HORECA businesses and institutions interested in our product portfolio.',
  },
  {
    index: '05',
    question: 'What makes Ratan Impex different from other distributors?',
    answer:
      'Our focus goes beyond moving products. We believe in building strong brand relationships, understanding market needs and creating dependable business partnerships.',
  },
  {
    index: '06',
    question: 'How can I become a distributor or business partner?',
    answer:
      "Simply reach out to our team through the enquiry form, WhatsApp or email. Share your business details and the brands you're interested in, and our team can connect with you.",
  },
  {
    index: '07',
    question: 'How can I get product details and pricing?',
    answer:
      'You can contact us to request product information, available brand portfolios and pricing details. Our team will assist you with your business enquiry.',
  },
  {
    index: '08',
    question: "What is Ratan Impex's vision for the future?",
    answer:
      "We aim to strengthen our presence in India's FMCG distribution landscape, expand our portfolio of international brands and build lasting partnerships with businesses and customers.",
  },
];

interface FaqSectionProps {
  id?: string;
  surface?: 'white' | 'ivory';
  onEnquire?: () => void;
  enquireLabel?: string;
}

export function FaqSection({
  id = 'faq',
  surface = 'white',
  onEnquire,
  enquireLabel = 'Send an Enquiry',
}: FaqSectionProps) {
  const [openIndices, setOpenIndices] = useState<string[]>(['01']);

  const allExpanded = openIndices.length === RATAN_IMPEX_FAQS.length;

  const toggleItem = (index: string) => {
    setOpenIndices((prev) =>
      prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index],
    );
  };

  const toggleAll = () => {
    if (allExpanded) {
      setOpenIndices([]);
    } else {
      setOpenIndices(RATAN_IMPEX_FAQS.map((item) => item.index));
    }
  };

  const bgClass = surface === 'ivory' ? 'bg-[#FAF7F2]' : 'bg-white';

  return (
    <section
      id={id}
      aria-label="Frequently Asked Questions"
      className={`py-20 sm:py-28 ${bgClass} border-t border-[#E7DDD1]`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Sticky Editorial Intro */}
        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
          <div className="space-y-3">
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[#9C7B42]">
              Trade &amp; Partnership Guide
            </p>
            <h2 className="font-display text-3xl sm:text-[44px] font-medium tracking-[-0.015em] text-[#260B13] leading-[1.08] text-balance">
              Frequently Asked Questions
            </h2>
            <p className="font-sans text-base text-[#260B13]/75 leading-[1.72] max-w-[38ch]">
              Clear answers about our international portfolio, quality approach, nationwide reach
              and how to partner with us.
            </p>
          </div>

          <div aria-hidden="true" className="flex items-center gap-2">
            <span className="h-[1.5px] w-12 bg-[#42121F]" />
            <span className="h-[1.5px] w-6 bg-[#C6A46A]" />
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-5">
            {onEnquire && (
              <button
                type="button"
                onClick={onEnquire}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[#42121F] hover:bg-[#260B13] text-[#F5EBDD] font-sans text-sm font-medium tracking-[0.03em] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{enquireLabel}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.4} />
              </button>
            )}

            <button
              type="button"
              onClick={toggleAll}
              className="min-h-[40px] font-sans text-xs sm:text-sm font-medium text-[#42121F] hover:text-[#260B13] underline underline-offset-4 decoration-[#C6A46A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {allExpanded ? 'Collapse all answers' : 'Expand all answers'}
            </button>
          </div>
        </div>

        {/* Right Editorial Accordion */}
        <div className="lg:col-span-8 border-t border-[#E7DDD1] divide-y divide-[#E7DDD1]">
          {RATAN_IMPEX_FAQS.map((item) => {
            const isOpen = openIndices.includes(item.index);
            const panelId = `${id}-panel-${item.index}`;
            const buttonId = `${id}-trigger-${item.index}`;

            return (
              <div key={item.index} className="group">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.index)}
                    className="w-full py-6 sm:py-7 flex items-start justify-between gap-5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A46A] rounded-sm"
                  >
                    <span className="flex items-baseline gap-3.5 sm:gap-5 pr-2">
                      <span className="font-mono text-xs font-medium tracking-[0.14em] text-[#9C7B42] tabular-nums shrink-0">
                        {item.index}
                      </span>
                      <span
                        className={`font-display text-xl sm:text-2xl font-medium tracking-[-0.01em] leading-[1.25] transition-colors duration-200 ${
                          isOpen
                            ? 'text-[#42121F]'
                            : 'text-[#260B13] group-hover:text-[#42121F]'
                        }`}
                      >
                        {item.question}
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className={`mt-1 w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-colors duration-200 ${
                        isOpen
                          ? 'bg-[#42121F] border-[#42121F] text-[#F5EBDD]'
                          : 'bg-transparent border-[#E7DDD1] text-[#260B13]/70 group-hover:border-[#C6A46A] group-hover:text-[#42121F]'
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="w-3.5 h-3.5" strokeWidth={1.6} />
                      ) : (
                        <Plus className="w-3.5 h-3.5" strokeWidth={1.6} />
                      )}
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className={isOpen ? 'pb-7 pl-8 sm:pl-10 pr-4 sm:pr-12' : ''}
                >
                  <p className="font-sans text-[15px] sm:text-base text-[#260B13]/78 leading-[1.75] max-w-[65ch]">
                    {item.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
