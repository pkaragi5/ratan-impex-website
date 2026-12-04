import { COMPANY_INFO, BRANDS, MANDATORY_PLACEHOLDERS } from '../data/brands';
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
          <div className="md:col-span-5 space-y-4">
            <p className="font-display text-2xl sm:text-[28px] font-medium tracking-[0.04em] uppercase text-[#F5EBDD]">
              {COMPANY_INFO.legalName}
            </p>
            <p className="font-sans text-sm text-[#D8CBC4] leading-relaxed max-w-md">
              {COMPANY_INFO.businessLine}. Based in {COMPANY_INFO.city},{' '}
              {COMPANY_INFO.state}, {COMPANY_INFO.country} since {COMPANY_INFO.foundedYear}.
            </p>
            <div className="pt-2 font-sans text-sm text-[#D8CBC4]/90 space-y-1">
              <p>{COMPANY_INFO.addressLines[0]}</p>
              <p>{COMPANY_INFO.addressLines[1]}</p>
              <p className="text-[#C6A46A]/85 pt-1 text-xs tracking-[0.03em]">
                {COMPANY_INFO.businessHours}
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#C6A46A]">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm font-sans">
              {[
                { label: 'Home', path: '/' },
                { label: 'About Us', path: '/about-us/' },
                { label: 'Our Products', path: '/our-products/' },
                { label: 'Distribution', path: '/distribution/' },
                { label: 'Gallery', path: '/gallery/' },
                { label: 'Contact Us', path: '/contact/' },
                { label: 'Privacy Policy', path: '/privacy-policy' },
                { label: 'Terms & Conditions', path: '/terms-and-conditions' },
              ].map((item) => (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.path);
                    }}
                    className="text-[#D8CBC4] hover:text-[#F5EBDD] transition-colors duration-200"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Brands */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#C6A46A]">
              Brands
            </h3>
            <ul className="space-y-2 text-sm font-sans">
              {BRANDS.map((brand) => (
                <li key={brand.slug}>
                  <a
                    href={`/our-products/${brand.slug}/`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/our-products/${brand.slug}/`);
                    }}
                    className="text-[#D8CBC4] hover:text-[#F5EBDD] transition-colors duration-200"
                  >
                    {brand.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Trade Desk */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-[11px] font-medium uppercase tracking-[0.18em] text-[#C6A46A]">
              Talk to Us
            </h3>
            <div className="space-y-2.5 text-sm font-sans">
              <p>
                <span className="block text-[#D8CBC4]/65 text-xs">Phone</span>
                <a
                  href={COMPANY_INFO.phoneHref}
                  onClick={() => trackPhoneClick('footer')}
                  className="text-[#F5EBDD] hover:text-[#C6A46A] transition-colors tabular-nums"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </p>
              <p>
                <span className="block text-[#D8CBC4]/65 text-xs">WhatsApp</span>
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
                <span className="block text-[#D8CBC4]/65 text-xs">Email</span>
                <a
                  href={COMPANY_INFO.emailHref}
                  onClick={() => trackEmailClick('footer')}
                  className="text-[#F5EBDD] hover:text-[#C6A46A] transition-colors break-all"
                >
                  {COMPANY_INFO.email}
                </a>
              </p>
              <p>
                <span className="block text-[#D8CBC4]/65 text-xs">Instagram</span>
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

        {/* Mandatory Placeholder Disclosure Ledger */}
        <div className="py-8 border-b border-[#F5EBDD]/12">
          <p className="font-sans text-xs font-medium tracking-[0.04em] text-[#D8CBC4]/80 mb-4">
            Business &amp; Portfolio Details Pending Confirmation
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            {MANDATORY_PLACEHOLDERS.map((item) => (
              <div
                key={item.label}
                className="bg-[#42121F]/40 border border-[#F5EBDD]/10 rounded-sm px-3.5 py-2.5"
              >
                <span className="block text-[#D8CBC4]/70">{item.label}</span>
                <span className="font-mono font-medium text-[#C6A46A] mt-0.5 block">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#D8CBC4]/70 font-sans">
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
