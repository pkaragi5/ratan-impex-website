import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { GsapReveal } from '../utils/gsapMotion';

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
}

export function FaqSection({
  id = 'faq',
  surface = 'white',
}: FaqSectionProps) {
  const [openIndices, setOpenIndices] = useState<string[]>(['01']);

  const toggleItem = (index: string) => {
    setOpenIndices((prev) =>
      prev.includes(index) ? prev.filter((item) => item !== index) : [...prev, index],
    );
  };

  const bgClass = surface === 'ivory' ? 'bg-[#F4EFE5]' : 'bg-[#FAF7F1]';

  return (
    <section
      id={id}
      aria-label="Frequently Asked Questions"
      className={`ri-section-compact ${bgClass} border-t border-[#B49A70]/32`}
    >
      <div className="ri-container grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Sticky Editorial Intro */}
        <GsapReveal className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="space-y-4">
            <h2 className="type-section-title text-[#28231F]">
              Frequently Asked Questions
            </h2>
            <p className="type-lead text-[#574C45] max-w-[38ch]">
              Clear answers about our international portfolio, quality approach, nationwide reach,
              and how to partner with us.
            </p>
          </div>

          <div aria-hidden="true" className="flex items-center gap-2">
            <span className="h-[1px] w-12 bg-[#28231F]" />
            <span className="h-[1px] w-6 bg-[#B49A70]" />
          </div>
        </GsapReveal>

        {/* Right Editorial Accordion */}
        <GsapReveal
          delay={0.08}
          className="lg:col-span-7 border-t border-[#B49A70]/36 divide-y divide-[#B49A70]/28"
        >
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
                    className="w-full py-6 flex items-start justify-between gap-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#651F2D] rounded-xl"
                  >
                    <span
                      className={`type-card-title pr-2 transition-colors duration-150 ${
                        isOpen
                          ? 'text-[#651F2D]'
                          : 'text-[#28231F] group-hover:text-[#651F2D]'
                      }`}
                    >
                      {item.question}
                    </span>

                    <span
                      aria-hidden="true"
                      className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 transition-colors duration-150 ${
                        isOpen
                          ? 'bg-[#28231F] border-[#28231F] text-[#FAF7F1]'
                          : 'bg-transparent border-[#B49A70]/55 text-[#574C45] group-hover:border-[#28231F] group-hover:text-[#28231F]'
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="w-4 h-4" strokeWidth={1.6} />
                      ) : (
                        <Plus className="w-4 h-4" strokeWidth={1.6} />
                      )}
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className={isOpen ? 'pb-6 pr-4 sm:pr-12' : ''}
                >
                  <p className="type-body text-[#28231F]/85 max-w-[65ch]">
                    {item.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </GsapReveal>
      </div>
    </section>
  );
}
