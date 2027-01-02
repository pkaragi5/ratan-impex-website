import { memo } from 'react';
import { COMPANY_INFO, MANDATORY_PLACEHOLDERS } from '../data/company';
import { preloadRouteChunk } from '../navigation/spatialRoutes';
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
  { label: 'Who We Are', path: '/about-us/' },
  { label: 'Our Products', path: '/our-products/' },
  { label: 'Our Team', path: '/our-team/' },
  { label: 'Our Network', path: '/our-network/' },
  { label: 'Gallery', path: '/gallery/' },
  { label: 'Contact Us', path: '/contact/' },
];

export const Footer = memo(function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="relative bg-[#1D1916] text-[#F4EFE5] border-t border-[#B49A70]/30">
      <div className="relative z-10 ri-container ri-section-compact">
        {/* Architectural Maison Masthead Signature */}
        <div className="pb-8 mb-8 border-b border-[#B49A70]/24">
          <p className="type-footer-wordmark text-[#FAF7F1]">
            Ratan Impex
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 pb-12 border-b border-[#B49A70]/20">
          {/* Corporate Identity */}
          <div className="md:col-span-5 space-y-4">
            <p className="type-subsection-title tracking-[0.01em] text-[#FAF7F1]">
              {COMPANY_INFO.legalName}
            </p>
            <p className="type-body text-[#F4EFE5]/86 max-w-md">
              {COMPANY_INFO.businessLine}. Headquartered in {COMPANY_INFO.city},{' '}
              {COMPANY_INFO.state} since {COMPANY_INFO.foundedYear}.
            </p>
            <div className="pt-2 type-body-sm text-[#F4EFE5]/86 space-y-2">
              <p>{COMPANY_INFO.addressLines[0]}</p>
              <p>{COMPANY_INFO.addressLines[1]}</p>
              <p className="type-meta text-[#CDB994] pt-2 font-medium">
                {COMPANY_INFO.businessHours}
              </p>
              <p className="type-mono-index text-[#CDB994] tabular-nums font-medium">
                FSSAI Lic. No. {COMPANY_INFO.fssaiNumber}
              </p>
            </div>
          </div>

          {/* Site Navigation */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="type-kicker text-[#CDB994]">Company</h3>
            <ul className="space-y-2 type-body-sm">
              {FOOTER_NAV_LINKS.map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onPointerEnter={() => void preloadRouteChunk(item.path)}
                    onFocus={() => void preloadRouteChunk(item.path)}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.path);
                    }}
                    className="text-[#F4EFE5]/88 hover:text-[#CDB994] transition-colors inline-block py-1 font-medium"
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
            <div className="space-y-4 type-body-sm">
              <p>
                <span className="block type-meta text-[#E7DDCC]">Telephone</span>
                <a
                  href={COMPANY_INFO.phoneHref}
                  onClick={() => trackPhoneClick('footer')}
                  className="text-[#FAF7F1] hover:text-[#CDB994] font-medium transition-colors tabular-nums"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#E7DDCC]">WhatsApp Trade Line</span>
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
                <span className="block type-meta text-[#E7DDCC]">Email</span>
                <a
                  href={COMPANY_INFO.emailHref}
                  onClick={() => trackEmailClick('footer')}
                  className="text-[#FAF7F1] hover:text-[#CDB994] font-medium transition-colors break-all"
                >
                  {COMPANY_INFO.email}
                </a>
              </p>
              <p>
                <span className="block type-meta text-[#E7DDCC]">Instagram</span>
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
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
            {MANDATORY_PLACEHOLDERS.map((item) => (
              <div
                key={item.label}
                className="border-t border-[#B49A70]/25 pt-4"
              >
                <span className="block type-meta text-[#E7DDCC]">{item.label}</span>
                <span className="type-mono-index text-[#FAF7F1] mt-2 block">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 type-meta text-[#E7DDCC]">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY_INFO.legalName} All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <a
              href="/privacy-policy"
              onPointerEnter={() => void preloadRouteChunk('/privacy-policy')}
              onFocus={() => void preloadRouteChunk('/privacy-policy')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/privacy-policy');
              }}
              className="text-[#F4EFE5]/84 hover:text-[#CDB994] transition-colors"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true" className="text-[#B49A70]/70">·</span>
            <a
              href="/terms-and-conditions"
              onPointerEnter={() => void preloadRouteChunk('/terms-and-conditions')}
              onFocus={() => void preloadRouteChunk('/terms-and-conditions')}
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/terms-and-conditions');
              }}
              className="text-[#F4EFE5]/84 hover:text-[#CDB994] transition-colors"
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
