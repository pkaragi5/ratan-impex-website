import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';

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
  const barRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPath]);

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

  const handleBarMouseMove = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    if (!barRef.current || !sheenRef.current) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = barRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    sheenRef.current.style.transform = `translate3d(${x - 160}px, 0, 0)`;
    sheenRef.current.style.opacity = '1';
  }, []);

  const handleBarMouseLeave = useCallback(() => {
    if (!sheenRef.current) return;
    sheenRef.current.style.opacity = '0';
  }, []);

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
        ref={barRef}
        onMouseMove={handleBarMouseMove}
        onMouseLeave={handleBarMouseLeave}
        className={`pointer-events-auto relative max-w-7xl mx-auto rounded-[16px] overflow-hidden ri-glass-nav ${
          isHomeTop ? '' : 'ri-glass-nav-scrolled'
        }`}
      >
        {/* Subtle optical specular top-edge champagne-gold & ivory refraction line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-[1px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(196,154,82,0) 0%, rgba(255,249,240,0.92) 32%, rgba(196,154,82,0.5) 50%, rgba(255,249,240,0.92) 68%, rgba(196,154,82,0) 100%)',
          }}
        />

        {/* Cursor-responsive warm specular caustic sheen along the floating glass */}
        <div
          ref={sheenRef}
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute top-0 left-0 w-[320px] h-full opacity-0 transition-opacity duration-300 will-change-transform"
          style={{
            background:
              'radial-gradient(ellipse 65% 110% at 50% 0%, rgba(255, 249, 240, 0.48) 0%, rgba(196, 154, 82, 0.14) 46%, rgba(255, 249, 240, 0) 76%)',
          }}
        />

        <div className="relative px-4 sm:px-6 lg:px-7 h-14 sm:h-[62px] lg:h-[66px] flex items-center justify-between gap-4 lg:gap-6">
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
              src="/assets/ratan-impex-logo.png"
              alt="Ratan Impex Pvt. Ltd."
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
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[10px] text-[#3C2522] hover:bg-[#FFF9F0]/60 hover:text-[#65121F] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C49A52]"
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
          className="pointer-events-auto md:hidden relative max-w-7xl mx-auto mt-2 rounded-[16px] overflow-hidden ri-glass-nav ri-glass-nav-scrolled px-3.5 py-3.5 space-y-1 max-h-[calc(100dvh-5.5rem)] overflow-y-auto"
        >
          {/* Matching optical specular top-edge champagne-gold & ivory refraction line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-[1px]"
            style={{
              background:
                'linear-gradient(90deg, rgba(196,154,82,0) 0%, rgba(255,249,240,0.92) 32%, rgba(196,154,82,0.5) 50%, rgba(255,249,240,0.92) 68%, rgba(196,154,82,0) 100%)',
            }}
          />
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
                className={`flex items-center justify-between min-h-[44px] px-3.5 py-2.5 rounded-[10px] type-btn transition-colors ${
                  isActive
                    ? 'bg-[#F3E5D2]/85 border border-[#C49A52]/50 text-[#65121F] font-medium'
                    : 'text-[#3C2522] font-normal hover:bg-[#FFF9F0]/60 hover:text-[#65121F]'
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
