import { memo, useEffect, useState } from 'react';
import { ClipboardList, Menu, X } from 'lucide-react';
import { liquidGlassPointerProps } from '../utils/liquidGlassPointer';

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

  const isHomeTop = currentPath === '/' && !scrolled;

  return (
    <header
      aria-hidden={!isRevealed || undefined}
      className={`fixed top-0 inset-x-0 z-40 pointer-events-none px-3 sm:px-6 lg:px-8 transition-[opacity,translate,transform,padding] motion-reduce:transition-none ${
        isHomeTop ? 'pt-2.5 sm:pt-3 lg:pt-3.5' : 'pt-2 sm:pt-2.5'
      } ${
        isRevealed
          ? 'opacity-100 translate-y-0 visible duration-[680ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
          : 'opacity-0 -translate-y-3.5 invisible duration-200 ease-out select-none'
      }`}
    >
      <div
        {...liquidGlassPointerProps}
        className={`${
          isRevealed ? 'pointer-events-auto' : 'pointer-events-none'
        } relative max-w-7xl mx-auto rounded-[20px] sm:rounded-full overflow-hidden ri-glass-nav ${
          isHomeTop ? '' : 'ri-glass-nav-scrolled'
        }`}
      >
        <div className="relative px-4 sm:px-6 lg:px-7 h-14 sm:h-[62px] lg:h-[66px] flex items-center justify-between gap-3 lg:gap-5">
          {/* Zone 1: Official Ratan Impex Wordmark */}
          <a
            href="/"
            aria-label="Ratan Impex Pvt. Ltd. — Home"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/');
            }}
            className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52] rounded-[4px]"
          >
            <img
              src="/assets/ratan-impex-logo.webp"
              srcSet="/assets/ratan-impex-logo-320w.webp 320w, /assets/ratan-impex-logo.webp 720w"
              sizes="(max-width: 640px) 122px, 152px"
              alt="Ratan Impex Pvt. Ltd."
              width={720}
              height={191}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              draggable={false}
              className="w-[122px] sm:w-[144px] lg:w-[152px] h-auto object-contain block select-none"
            />
          </a>

          {/* Zone 2: Primary Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-4 xl:gap-6 type-nav-link font-medium text-[#231510]"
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
                  className={`group relative py-1.5 whitespace-nowrap shrink-0 transition-colors duration-200 rounded-[2px] inline-flex items-center hover:text-[#5A1522] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52] ${
                    isActive ? 'text-[#5A1522] font-semibold' : 'text-[#231510]'
                  }`}
                >
                  <span>{link.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] transition-transform duration-200 origin-left ${
                      isActive
                        ? 'bg-[#5A1522] scale-x-100'
                        : 'bg-[#C49A52] scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Right Actions (Enquiry Shortlist + Mobile Menu) */}
          <div className="flex items-center gap-2 shrink-0">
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
                className={`inline-flex items-center justify-center gap-2 min-h-[40px] sm:min-h-[42px] px-3 sm:px-4 rounded-full font-sans text-[12px] font-medium tracking-[0.03em] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52] ${
                  shortlistCount > 0
                    ? 'bg-[#5A1522] hover:bg-[#3D0D16] text-[#FFF9F0]'
                    : 'border border-[#5A1522]/25 bg-[#FFFDF9]/75 hover:bg-[#FFFDF9] hover:border-[#5A1522]/60 text-[#231510]'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
                <span className="hidden sm:inline">Shortlist</span>
                {shortlistCount > 0 && (
                  <span className="font-mono text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded-full bg-[#FFF9F0]/18 text-[#FFF9F0] leading-none">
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
              className="lg:hidden ri-glass-control inline-flex items-center justify-center w-11 h-11 rounded-full text-[#231510] hover:text-[#5A1522] cursor-pointer shrink-0"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" strokeWidth={1.6} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.6} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isRevealed && mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-label="Mobile navigation"
          className="pointer-events-auto lg:hidden relative max-w-7xl mx-auto mt-2.5 rounded-[18px] overflow-hidden ri-glass-nav ri-glass-nav-scrolled px-3.5 py-3.5 space-y-1 max-h-[calc(100dvh-5.5rem)] overflow-y-auto"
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
                className={`flex items-center justify-between min-h-[46px] px-4 py-2.5 rounded-[10px] type-btn transition-colors ${
                  isActive
                    ? 'bg-[#5A1522] text-[#FFF9F0] font-semibold'
                    : 'text-[#231510] font-medium hover:bg-[#FFF9F0]/70 hover:text-[#5A1522]'
                }`}
              >
                <span>{link.label}</span>
              </a>
            );
          })}
        </div>
      )}
    </header>
  );
});
