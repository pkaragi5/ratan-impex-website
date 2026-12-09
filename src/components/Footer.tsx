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
    <footer className="bg-[#F4ECE0] text-[#260B13] border-t border-[#DFD1BE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-[#DFD1BE]">
          {/* Corporate Identity */}
          <div className="md:col-span-7 space-y-4">
            <div className="space-y-2">
              <p className="type-kicker text-[#8C6B35]">
                Est. {COMPANY_INFO.foundedYear} · {COMPANY_INFO.city}, {COMPANY_INFO.country}
              </p>
              <p className="font-display text-2xl sm:text-[30px] font-medium tracking-[0.03em] uppercase leading-[1.15] text-[#260B13]">
                {COMPANY_INFO.legalName}
              </p>
            </div>
            <p className="type-body-sm text-[#4A3F3A] max-w-md">
              {COMPANY_INFO.businessLine}. Based in {COMPANY_INFO.city},{' '}
              {COMPANY_INFO.state}, {COMPANY_INFO.country} since {COMPANY_INFO.foundedYear}.
            </p>
            <div className="pt-2 type-body-sm text-[#4A3F3A] space-y-1">
              <p>{COMPANY_INFO.addressLines[0]}</p>
              <p>{COMPANY_INFO.addressLines[1]}</p>
              <p className="type-meta text-[#8C6B35] pt-1.5 font-medium">
                {COMPANY_INFO.businessHours}
              </p>
              <p className="type-meta text-[#8C6B35] tabular-nums font-medium">
                FSSAI Lic. No. {COMPANY_INFO.fssaiNumber}
              </p>
            </div>
          </div>

          {/* Direct Trade Desk */}
          <div className="md:col-span-5 space-y-4">
            <h3 className="type-kicker text-[#8C6B35]">
              Talk to Us
            </h3>
            <div className="space-y-3 type-body-sm">
              <p>
                <span className="block type-meta text-[#6B5B53]">Phone</span>
                <a
                  href={COMPANY_INFO.phoneHref}
                  onClick={() => trackPhoneClick('footer')}
                  className="text-[#260B13] hover:text-[#42121F] font-medium transition-colors tabular-nums"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#6B5B53]">WhatsApp</span>
                <a
                  href={COMPANY_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick('footer')}
                  className="text-[#260B13] hover:text-[#42121F] font-medium transition-colors tabular-nums"
                >
                  Message on WhatsApp ({COMPANY_INFO.phoneDisplay})
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#6B5B53]">Email</span>
                <a
                  href={COMPANY_INFO.emailHref}
                  onClick={() => trackEmailClick('footer')}
                  className="text-[#260B13] hover:text-[#42121F] font-medium transition-colors break-all"
                >
                  {COMPANY_INFO.email}
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#6B5B53]">Instagram</span>
                <a
                  href={COMPANY_INFO.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#260B13] hover:text-[#42121F] font-medium transition-colors"
                >
                  {COMPANY_INFO.instagramHandle}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Regulatory & Placeholder Disclosure Ledger */}
        <div className="py-8 border-b border-[#DFD1BE]">
          <p className="type-kicker-sm text-[#8C6B35] mb-4">
            Regulatory &amp; Portfolio Disclosures
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {MANDATORY_PLACEHOLDERS.map((item) => (
              <div
                key={item.label}
                className="bg-[#FAF7F2] border border-[#E5D8C7] rounded-[2px] px-4 py-3"
              >
                <span className="block type-meta text-[#6B5B53]">{item.label}</span>
                <span className="type-mono-index text-[#42121F] mt-1 block">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 type-meta text-[#6B5B53]">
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
              className="text-[#4A3F3A] hover:text-[#42121F] transition-colors"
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
              className="text-[#4A3F3A] hover:text-[#42121F] transition-colors"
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
