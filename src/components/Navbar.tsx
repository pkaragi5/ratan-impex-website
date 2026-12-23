import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { liquidGlassPointerProps } from '../utils/liquidGlassPointer';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  shortlistCount: number;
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

export function Navbar({ currentPath, onNavigate, shortlistCount }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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
      if (window.innerWidth >= 768) setMobileOpen(false);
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
      className={`fixed top-0 inset-x-0 z-40 pointer-events-none px-4 sm:px-6 lg:px-8 transition-[padding] duration-300 ${
        isHomeTop ? 'pt-2.5 sm:pt-3 lg:pt-3.5' : 'pt-2 sm:pt-2.5'
      }`}
    >
      <div
        {...liquidGlassPointerProps}
        className={`pointer-events-auto relative max-w-7xl mx-auto rounded-[24px] sm:rounded-full overflow-hidden ri-glass-nav ${
          isHomeTop ? '' : 'ri-glass-nav-scrolled'
        }`}
      >

        <div className="relative px-4 sm:px-6 lg:px-8 h-14 sm:h-[62px] lg:h-[66px] flex items-center justify-between gap-4 lg:gap-6">
          {/* Official Ratan Impex Logo */}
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
              alt="Ratan Impex Pvt. Ltd."
              width={720}
              height={191}
              decoding="async"
              draggable={false}
              className="w-[128px] sm:w-[148px] lg:w-[158px] h-auto object-contain block select-none"
            />
          </a>

          {/* Primary Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-4 lg:gap-6 xl:gap-7 type-nav-link font-normal text-[#3C2522]"
          >
            {NAV_LINKS.map((link) => {
              const isActive = isLinkActive(link.path);
              const showCount = link.path.startsWith('/contact') && shortlistCount > 0;

              return (
                <a
                  key={link.path}
                  href={link.path}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.path);
                  }}
                  className={`group relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 rounded-[2px] inline-flex items-center gap-1.5 hover:text-[#65121F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52] ${
                    isActive ? 'text-[#65121F] font-medium' : 'text-[#3C2522]/90'
                  }`}
                >
                  <span>{link.label}</span>
                  {showCount && (
                    <span className="font-mono text-[11px] text-[#991F2D] tabular-nums">
                      ({shortlistCount})
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] transition-transform duration-200 origin-left ${
                      isActive
                        ? 'bg-[#991F2D] scale-x-100'
                        : 'bg-[#C49A52] scale-x-0 group-hover:scale-x-100'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden ri-glass-control inline-flex items-center justify-center w-11 h-11 rounded-full text-[#3C2522] hover:text-[#6D1825] cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Floating Champagne Liquid Glass Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-label="Mobile navigation"
          className="pointer-events-auto md:hidden relative max-w-7xl mx-auto mt-2.5 rounded-[22px] overflow-hidden ri-glass-nav ri-glass-nav-scrolled px-3.5 py-3.5 space-y-1 max-h-[calc(100dvh-5.5rem)] overflow-y-auto"
        >
          {NAV_LINKS.map((link) => {
            const isActive = isLinkActive(link.path);
            const showCount = link.path.startsWith('/contact') && shortlistCount > 0;
            return (
              <a
                key={link.path}
                href={link.path}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.path);
                }}
                className={`flex items-center justify-between min-h-[44px] px-4 py-2.5 rounded-[14px] type-btn transition-colors ${
                  isActive
                    ? 'ri-glass-control text-[#6D1825] font-medium'
                    : 'text-[#3C2522] font-normal hover:bg-[#FFF9F0]/45 hover:text-[#6D1825]'
                }`}
              >
                <span>{link.label}</span>
                {showCount && (
                  <span className="font-mono text-xs text-[#991F2D] tabular-nums">
                    ({shortlistCount})
                  </span>
                )}
              </a>
            );
          })}
        </div>
      )}
    </header>
  );
}
