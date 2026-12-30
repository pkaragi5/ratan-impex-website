import { memo, useEffect, useState } from 'react';
import { ClipboardList, Menu, X } from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  shortlistCount?: number;
  onOpenShortlist?: () => void;
  isTransitioning?: boolean;
  isRevealed?: boolean;
}

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about-us/' },
  { label: 'Our Products', path: '/our-products/' },
  { label: 'Our Team', path: '/our-team/' },
  { label: 'Our Network', path: '/our-network/' },
  { label: 'Gallery', path: '/gallery/' },
  { label: 'Contact Us', path: '/contact/' },
];

export const Navbar = memo(function Navbar({
  currentPath,
  onNavigate,
  shortlistCount = 0,
  onOpenShortlist,
  isTransitioning = false,
  isRevealed = true,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!isRevealed) setMobileOpen(false);
  }, [isRevealed]);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 24;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  const handleLinkClick = (path: string) => {
    if (isTransitioning) return;
    setMobileOpen(false);
    onNavigate(path);
  };

  const isLinkActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    if (path.startsWith('/about')) return currentPath.startsWith('/about');
    if (path.startsWith('/our-team')) {
      return currentPath.startsWith('/our-team') || currentPath.startsWith('/team');
    }
    if (path.startsWith('/our-products')) {
      return (
        currentPath.startsWith('/our-products') ||
        currentPath.startsWith('/products') ||
        currentPath.startsWith('/brands')
      );
    }
    if (path.startsWith('/our-network')) {
      return currentPath.startsWith('/our-network') || currentPath.startsWith('/distribution');
    }
    if (path.startsWith('/gallery')) return currentPath.startsWith('/gallery');
    if (path.startsWith('/contact')) {
      return currentPath.startsWith('/contact') || currentPath.startsWith('/enquire');
    }
    return currentPath.startsWith(path);
  };

  return (
    <header
      aria-hidden={!isRevealed || undefined}
      className={`fixed top-0 inset-x-0 z-40 transition-[opacity,translate,transform] motion-reduce:transition-none ${
        isRevealed
          ? 'opacity-100 translate-y-0 visible duration-[680ms] ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-auto'
          : 'opacity-0 -translate-y-4 invisible duration-200 ease-out select-none pointer-events-none'
      }`}
    >
      {/* Full-Width Flush Italian Maison Architectural Masthead */}
      <div
        className={`w-full border-b transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled
            ? 'bg-[#F4EFE5]/97 backdrop-blur-md border-[#28231F]/16 shadow-[0_12px_30px_-24px_rgba(40,35,31,0.32)]'
            : 'bg-[#F4EFE5]/94 backdrop-blur-md border-[#28231F]/12'
        }`}
      >
        <div className="max-w-[1440px] mx-auto h-[62px] sm:h-[68px] flex items-stretch justify-between">
          {/* Zone 1: Official Ratan Impex Wordmark */}
          <div className="flex items-center px-4 sm:px-7 lg:px-8 lg:border-r lg:border-[#28231F]/12 shrink-0">
            <a
              href="/"
              aria-label="Ratan Impex Pvt. Ltd. — Home"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('/');
              }}
              className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B49A70] rounded-[1px]"
            >
              <img
                src="/assets/ratan-impex-logo.webp"
                srcSet="/assets/ratan-impex-logo-320w.webp 320w, /assets/ratan-impex-logo.webp 720w"
                sizes="(max-width: 640px) 118px, 146px"
                alt="Ratan Impex Pvt. Ltd."
                width={720}
                height={191}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                draggable={false}
                className="w-[118px] sm:w-[136px] lg:w-[144px] h-auto object-contain block select-none"
              />
            </a>
          </div>

          {/* Zone 2: Architectural Uppercase Editorial Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-stretch justify-center gap-6 xl:gap-8 px-6"
          >
            {NAV_LINKS.map((link) => {
              const isActive = isLinkActive(link.path);

              return (
                <a
                  key={link.path}
                  href={link.path}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.path);
                  }}
                  className={`group relative inline-flex items-center font-sans text-[11px] uppercase tracking-[0.17em] whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#B49A70] ${
                    isActive
                      ? 'text-[#651F2D] font-semibold'
                      : 'text-[#28231F]/84 font-medium hover:text-[#651F2D]'
                  }`}
                >
                  <span>{link.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 bottom-0 h-[1.5px] transition-transform duration-250 origin-left ${
                      isActive
                        ? 'bg-[#651F2D] scale-x-100'
                        : 'bg-[#B49A70] scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Architectural Ledger Actions */}
          <div className="flex items-center gap-2.5 px-4 sm:px-7 lg:px-8 lg:border-l lg:border-[#28231F]/12 shrink-0">
            {onOpenShortlist && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenShortlist();
                }}
                aria-label={
                  shortlistCount > 0
                    ? `Open enquiry shortlist (${shortlistCount} ${shortlistCount === 1 ? 'product' : 'products'})`
                    : 'Open enquiry shortlist'
                }
                className={`inline-flex items-center justify-center gap-2 min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 rounded-[1px] font-sans text-[10.5px] font-medium uppercase tracking-[0.17em] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B49A70] ${
                  shortlistCount > 0
                    ? 'bg-[#28231F] hover:bg-[#651F2D] text-[#F4EFE5]'
                    : 'border border-[#28231F]/24 bg-transparent hover:bg-[#28231F] hover:border-[#28231F] hover:text-[#F4EFE5] text-[#28231F]'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5 shrink-0" strokeWidth={1.5} />
                <span className="hidden sm:inline">Shortlist</span>
                {shortlistCount > 0 && (
                  <span className="font-mono text-[10.5px] font-semibold tabular-nums px-1.5 py-0.5 rounded-[1px] bg-[#B49A70]/28 text-[#FAF7F1] leading-none">
                    {shortlistCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-[1px] border border-[#28231F]/22 bg-[#FAF7F1] text-[#28231F] hover:border-[#651F2D] hover:text-[#651F2D] transition-colors cursor-pointer shrink-0"
            >
              {mobileOpen ? (
                <X className="w-4.5 h-4.5" strokeWidth={1.6} />
              ) : (
                <Menu className="w-4.5 h-4.5" strokeWidth={1.6} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Architectural Full-Width Mobile Drop Ledger */}
      {isRevealed && mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-label="Mobile navigation"
          className="lg:hidden w-full bg-[#F4EFE5]/98 backdrop-blur-md border-b border-[#28231F]/18 shadow-[0_20px_40px_-20px_rgba(40,35,31,0.3)] max-h-[calc(100dvh-4.25rem)] overflow-y-auto"
        >
          <div className="divide-y divide-[#28231F]/10 px-4 sm:px-7 py-2">
            {NAV_LINKS.map((link, idx) => {
              const isActive = isLinkActive(link.path);
              return (
                <a
                  key={link.path}
                  href={link.path}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.path);
                  }}
                  className={`flex items-center justify-between min-h-[50px] py-3 transition-colors ${
                    isActive
                      ? 'text-[#651F2D] font-semibold'
                      : 'text-[#28231F] font-medium hover:text-[#651F2D]'
                  }`}
                >
                  <span className="flex items-center gap-4">
                    <span className="font-mono text-[10.5px] tracking-[0.14em] text-[#7A633E] tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="font-sans text-[12px] uppercase tracking-[0.18em]">
                      {link.label}
                    </span>
                  </span>
                  {isActive && (
                    <span className="w-5 h-px bg-[#651F2D]" aria-hidden="true" />
                  )}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
});
