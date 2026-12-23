import { COMPANY_INFO, MANDATORY_PLACEHOLDERS } from '../data/company';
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
    <footer className="bg-[#58121E] text-[#FFF9F0] border-t border-[#C49A52]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-[#C49A52]/25">
          {/* Corporate Identity */}
          <div className="md:col-span-7 space-y-4">
            <div className="space-y-2">
              <p className="type-kicker text-[#DFC28D]">
                Est. {COMPANY_INFO.foundedYear} · {COMPANY_INFO.city}, {COMPANY_INFO.country}
              </p>
              <p className="font-display text-2xl sm:text-[30px] font-semibold tracking-[0.03em] uppercase leading-[1.15] text-[#FFF9F0]">
                {COMPANY_INFO.legalName}
              </p>
            </div>
            <p className="type-body-sm text-[#FFF9F0]/82 max-w-md">
              {COMPANY_INFO.businessLine}. Based in {COMPANY_INFO.city},{' '}
              {COMPANY_INFO.state}, {COMPANY_INFO.country} since {COMPANY_INFO.foundedYear}.
            </p>
            <div className="pt-2 type-body-sm text-[#FFF9F0]/82 space-y-1">
              <p>{COMPANY_INFO.addressLines[0]}</p>
              <p>{COMPANY_INFO.addressLines[1]}</p>
              <p className="type-meta text-[#DFC28D] pt-1.5 font-medium">
                {COMPANY_INFO.businessHours}
              </p>
              <p className="type-meta text-[#DFC28D] tabular-nums font-medium">
                FSSAI Lic. No. {COMPANY_INFO.fssaiNumber}
              </p>
            </div>
          </div>

          {/* Direct Trade Desk */}
          <div className="md:col-span-5 space-y-4">
            <h3 className="type-kicker text-[#DFC28D]">
              Talk to Us
            </h3>
            <div className="space-y-3 type-body-sm">
              <p>
                <span className="block type-meta text-[#F3E5D2]/72">Phone</span>
                <a
                  href={COMPANY_INFO.phoneHref}
                  onClick={() => trackPhoneClick('footer')}
                  className="text-[#FFF9F0] hover:text-[#DFC28D] font-medium transition-colors tabular-nums"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#F3E5D2]/72">WhatsApp</span>
                <a
                  href={COMPANY_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick('footer')}
                  className="text-[#FFF9F0] hover:text-[#DFC28D] font-medium transition-colors tabular-nums"
                >
                  Message on WhatsApp ({COMPANY_INFO.phoneDisplay})
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#F3E5D2]/72">Email</span>
                <a
                  href={COMPANY_INFO.emailHref}
                  onClick={() => trackEmailClick('footer')}
                  className="text-[#FFF9F0] hover:text-[#DFC28D] font-medium transition-colors break-all"
                >
                  {COMPANY_INFO.email}
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#F3E5D2]/72">Instagram</span>
                <a
                  href={COMPANY_INFO.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FFF9F0] hover:text-[#DFC28D] font-medium transition-colors"
                >
                  {COMPANY_INFO.instagramHandle}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Regulatory & Placeholder Disclosure Ledger */}
        <div className="py-8 border-b border-[#C49A52]/25">
          <p className="type-kicker-sm text-[#DFC28D] mb-4">
            Regulatory &amp; Portfolio Disclosures
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {MANDATORY_PLACEHOLDERS.map((item) => (
              <div
                key={item.label}
                className="bg-[#460D17]/80 border border-[#C49A52]/30 rounded-[10px] px-4 py-3.5"
              >
                <span className="block type-meta text-[#F3E5D2]/78">{item.label}</span>
                <span className="type-mono-index text-[#FFF9F0] mt-1 block">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 type-meta text-[#F3E5D2]/75">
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
              className="text-[#F5EBDD]/85 hover:text-[#C5A36A] transition-colors"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true" className="text-[#C5A36A]/60">·</span>
            <a
              href="/terms-and-conditions"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/terms-and-conditions');
              }}
              className="text-[#F5EBDD]/85 hover:text-[#C5A36A] transition-colors"
            >
              Terms and Conditions
            </a>
            <span aria-hidden="true" className="text-[#C5A36A]/60">·</span>
            <span>
              {COMPANY_INFO.distributionReach} · {COMPANY_INFO.city}, {COMPANY_INFO.country}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
