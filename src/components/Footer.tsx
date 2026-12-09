import { COMPANY_INFO, MANDATORY_PLACEHOLDERS } from '../data/brands';
import {
  trackEmailClick,
  trackPhoneClick,
  trackWhatsAppClick,
} from '../utils/analytics';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#260B13] text-[#F5EBDD] border-t border-[#F5EBDD]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-[#F5EBDD]/12">
          {/* Corporate Identity */}
          <div className="md:col-span-7 space-y-4">
            <p className="font-display text-2xl sm:text-[28px] font-medium tracking-[0.04em] uppercase leading-[1.15] text-[#F5EBDD]">
              {COMPANY_INFO.legalName}
            </p>
            <p className="type-body-sm text-[#D8CBC4] max-w-md">
              {COMPANY_INFO.businessLine}. Based in {COMPANY_INFO.city},{' '}
              {COMPANY_INFO.state}, {COMPANY_INFO.country} since {COMPANY_INFO.foundedYear}.
            </p>
            <div className="pt-2 type-body-sm text-[#D8CBC4]/90 space-y-1">
              <p>{COMPANY_INFO.addressLines[0]}</p>
              <p>{COMPANY_INFO.addressLines[1]}</p>
              <p className="type-meta text-[#C6A46A]/85 pt-1">
                {COMPANY_INFO.businessHours}
              </p>
              <p className="type-meta text-[#C6A46A]/85 tabular-nums">
                FSSAI Lic. No. {COMPANY_INFO.fssaiNumber}
              </p>
            </div>
          </div>

          {/* Direct Trade Desk */}
          <div className="md:col-span-5 space-y-3">
            <h3 className="type-kicker text-[#C6A46A]">
              Talk to Us
            </h3>
            <div className="space-y-2.5 type-body-sm">
              <p>
                <span className="block type-meta text-[#D8CBC4]/65">Phone</span>
                <a
                  href={COMPANY_INFO.phoneHref}
                  onClick={() => trackPhoneClick('footer')}
                  className="text-[#F5EBDD] hover:text-[#C6A46A] transition-colors tabular-nums"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#D8CBC4]/65">WhatsApp</span>
                <a
                  href={COMPANY_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick('footer')}
                  className="text-[#F5EBDD] hover:text-[#C6A46A] transition-colors tabular-nums"
                >
                  Message on WhatsApp ({COMPANY_INFO.phoneDisplay})
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#D8CBC4]/65">Email</span>
                <a
                  href={COMPANY_INFO.emailHref}
                  onClick={() => trackEmailClick('footer')}
                  className="text-[#F5EBDD] hover:text-[#C6A46A] transition-colors break-all"
                >
                  {COMPANY_INFO.email}
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#D8CBC4]/65">Instagram</span>
                <a
                  href={COMPANY_INFO.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F5EBDD] hover:text-[#C6A46A] transition-colors"
                >
                  {COMPANY_INFO.instagramHandle}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Regulatory & Placeholder Disclosure Ledger */}
        <div className="py-8 border-b border-[#F5EBDD]/12">
          <p className="type-label text-[#D8CBC4]/80 mb-4">
            Regulatory &amp; Portfolio Disclosures
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {MANDATORY_PLACEHOLDERS.map((item) => (
              <div
                key={item.label}
                className="bg-[#42121F]/40 border border-[#F5EBDD]/10 rounded-sm px-3.5 py-2.5"
              >
                <span className="block type-meta text-[#D8CBC4]/70">{item.label}</span>
                <span className="type-mono-index text-[#C6A46A] mt-0.5 block">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 type-meta text-[#D8CBC4]/70">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY_INFO.legalName} All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy-policy');
              }}
              className="hover:text-[#F5EBDD] transition-colors"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/terms-and-conditions"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/terms-and-conditions');
              }}
              className="hover:text-[#F5EBDD] transition-colors"
            >
              Terms and Conditions
            </a>
            <span aria-hidden="true">·</span>
            <span>
              {COMPANY_INFO.distributionReach} · {COMPANY_INFO.city}, {COMPANY_INFO.country}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
