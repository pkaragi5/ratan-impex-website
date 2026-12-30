import { memo } from 'react';
import { COMPANY_INFO, MANDATORY_PLACEHOLDERS } from '../data/company';
import {
  trackEmailClick,
  trackPhoneClick,
  trackWhatsAppClick,
} from '../utils/analytics';

interface FooterProps {
  onNavigate: (path: string) => void;
}

const FOOTER_NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about-us/' },
  { label: 'Our Products', path: '/our-products/' },
  { label: 'Our Team', path: '/our-team/' },
  { label: 'Our Network', path: '/our-network/' },
  { label: 'Gallery', path: '/gallery/' },
  { label: 'Contact Us', path: '/contact/' },
];

export const Footer = memo(function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative bg-[#1D1916] text-[#F4EFE5] border-t border-[#B49A70]/30">
      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20">
        {/* Architectural Maison Masthead Signature */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 sm:pb-12 mb-12 border-b border-[#B49A70]/24">
          <p className="font-display font-light uppercase text-[clamp(2.4rem,6.2vw,5.2rem)] leading-[0.88] tracking-[0.06em] text-[#FAF7F1]">
            Ratan Impex
          </p>
          <div className="md:text-right space-y-1">
            <p className="type-kicker text-[#CDB994]">
              Established {COMPANY_INFO.foundedYear} · {COMPANY_INFO.city}, {COMPANY_INFO.country}
            </p>
            <p className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#F4EFE5]/62 tabular-nums">
              Import &amp; National Distribution House
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 pb-12 border-b border-[#B49A70]/20">
          {/* Corporate Identity */}
          <div className="md:col-span-5 space-y-4">
            <div className="space-y-1.5">
              <p className="type-kicker text-[#CDB994]">Corporate Registry</p>
              <p className="font-display text-2xl sm:text-[28px] font-normal tracking-[0.01em] leading-[1.15] text-[#FAF7F1]">
                {COMPANY_INFO.legalName}
              </p>
            </div>
            <p className="type-body-sm text-[#F4EFE5]/74 max-w-md">
              {COMPANY_INFO.businessLine}. Headquartered in {COMPANY_INFO.city},{' '}
              {COMPANY_INFO.state} since {COMPANY_INFO.foundedYear}.
            </p>
            <div className="pt-2 type-body-sm text-[#F4EFE5]/78 space-y-1">
              <p>{COMPANY_INFO.addressLines[0]}</p>
              <p>{COMPANY_INFO.addressLines[1]}</p>
              <p className="type-meta text-[#CDB994] pt-1.5 font-medium">
                {COMPANY_INFO.businessHours}
              </p>
              <p className="type-meta text-[#CDB994] tabular-nums font-medium">
                FSSAI Lic. No. {COMPANY_INFO.fssaiNumber}
              </p>
            </div>
          </div>

          {/* Site Navigation */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="type-kicker text-[#CDB994]">Company</h3>
            <ul className="space-y-2.5 type-body-sm">
              {FOOTER_NAV_LINKS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.path);
                    }}
                    className="text-[#F4EFE5]/78 hover:text-[#CDB994] transition-colors inline-block py-0.5"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Trade Desk */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="type-kicker text-[#CDB994]">Hyderabad Trade Desk</h3>
            <div className="space-y-3 type-body-sm">
              <p>
                <span className="block type-meta text-[#F4EFE5]/62">Telephone</span>
                <a
                  href={COMPANY_INFO.phoneHref}
                  onClick={() => trackPhoneClick('footer')}
                  className="text-[#FAF7F1] hover:text-[#CDB994] font-medium transition-colors tabular-nums"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#F4EFE5]/62">WhatsApp Trade Line</span>
                <a
                  href={COMPANY_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClick('footer')}
                  className="text-[#FAF7F1] hover:text-[#CDB994] font-medium transition-colors tabular-nums"
                >
                  Message on WhatsApp ({COMPANY_INFO.phoneDisplay})
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#F4EFE5]/62">Email</span>
                <a
                  href={COMPANY_INFO.emailHref}
                  onClick={() => trackEmailClick('footer')}
                  className="text-[#FAF7F1] hover:text-[#CDB994] font-medium transition-colors break-all"
                >
                  {COMPANY_INFO.email}
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#F4EFE5]/62">Instagram</span>
                <a
                  href={COMPANY_INFO.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FAF7F1] hover:text-[#CDB994] font-medium transition-colors"
                >
                  {COMPANY_INFO.instagramHandle}
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Statutory & Distribution Disclosures */}
        <div className="py-8 border-b border-[#B49A70]/18">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-8">
            {MANDATORY_PLACEHOLDERS.map((item) => (
              <div
                key={item.label}
                className="border-t border-[#B49A70]/25 pt-3.5"
              >
                <span className="block type-meta text-[#F4EFE5]/64">{item.label}</span>
                <span className="font-mono text-sm font-medium tracking-[0.06em] text-[#FAF7F1] tabular-nums mt-1 block">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 type-meta text-[#F4EFE5]/68">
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
              className="text-[#F4EFE5]/80 hover:text-[#CDB994] transition-colors"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true" className="text-[#B49A70]/70">·</span>
            <a
              href="/terms-and-conditions"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/terms-and-conditions');
              }}
              className="text-[#F4EFE5]/80 hover:text-[#CDB994] transition-colors"
            >
              Terms and Conditions
            </a>
            <span aria-hidden="true" className="text-[#B49A70]/70">·</span>
            <span>
              {COMPANY_INFO.distributionReach} · {COMPANY_INFO.city}, {COMPANY_INFO.country}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
});
