import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  shortlistCount: number;
}

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about-us/' },
  { label: 'Our Team', path: '/our-team/' },
  { label: 'Our Products', path: '/our-products/' },
  { label: 'Distribution', path: '/distribution/' },
  { label: 'Gallery', path: '/gallery/' },
  { label: 'Contact Us', path: '/contact/' },
];

export function Navbar({ currentPath, onNavigate, shortlistCount }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 36);
      if (!prefersReduced) {
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        setScrollProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
      }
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
    if (path.startsWith('/distribution')) return currentPath.startsWith('/distribution');
    if (path.startsWith('/gallery')) return currentPath.startsWith('/gallery');
    if (path.startsWith('/contact')) {
      return currentPath.startsWith('/contact') || currentPath.startsWith('/enquire');
    }
    return currentPath.startsWith(path);
  };

  const isHomeHero = currentPath === '/' && !scrolled;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        isHomeHero
          ? 'bg-[#260B13]/70 backdrop-blur-md border-b border-[#F5EBDD]/10'
          : 'bg-[#FAF7F2]/95 backdrop-blur-xl border-b border-[#E7DDD1]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] lg:h-[80px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Official Ratan Impex Company Logo */}
        <a
          href="/"
          aria-label="Ratan Impex Pvt. Ltd. — Home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A46A] rounded-sm"
        >
          <img
            src={isHomeHero ? '/assets/ratan-impex-logo-light.png' : '/assets/ratan-impex-logo.png'}
            alt="Ratan Impex Pvt. Ltd."
            decoding="async"
            draggable={false}
            className="w-[144px] sm:w-[162px] lg:w-[188px] h-auto object-contain block select-none transition-opacity duration-200"
          />
        </a>

        {/* Zone 2: Single-line Editorial Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className={`hidden md:flex items-center gap-3.5 lg:gap-6 type-nav-link font-normal ${
            isHomeHero ? 'text-[#D8CBC4]' : 'text-[#260B13]/75'
          }`}
        >
          {NAV_LINKS.map((link) => {
            const isActive = isLinkActive(link.path);
            const showCount = link.path.startsWith('/contact') && shortlistCount > 0;

            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.path);
                }}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-300 rounded-sm inline-flex items-center gap-1.5 ${
                  isHomeHero ? 'hover:text-[#F5EBDD]' : 'hover:text-[#260B13]'
                } ${
                  isActive
                    ? isHomeHero
                      ? 'text-[#F5EBDD] font-medium'
                      : 'text-[#260B13] font-medium'
                    : ''
                }`}
              >
                <span>{link.label}</span>
                {showCount && (
                  <span
                    className={`type-mono-index text-[11px] ${
                      isHomeHero ? 'text-[#C6A46A]' : 'text-[#42121F]'
                    }`}
                  >
                    ({shortlistCount})
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-px transition-transform duration-300 origin-left ${
                    isHomeHero ? 'bg-[#C6A46A]' : 'bg-[#42121F]'
                  } ${isActive ? 'scale-x-100' : 'scale-x-0'}`}
                />
              </a>
            );
          })}
        </nav>

        {/* Mobile Collapsible Menu Toggle */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-drawer"
          onClick={() => setMobileOpen((prev) => !prev)}
          className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-sm transition-colors duration-200 cursor-pointer ${
            isHomeHero
              ? 'text-[#F5EBDD] hover:bg-[#F5EBDD]/10'
              : 'text-[#260B13] hover:bg-[#260B13]/5'
          }`}
        >
          {mobileOpen ? (
            <X className="w-5 h-5" strokeWidth={1.35} />
          ) : (
            <Menu className="w-5 h-5" strokeWidth={1.35} />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E7DDD1] bg-[#FAF7F2] px-4 py-4 space-y-1.5 max-h-[calc(100dvh-4rem)] overflow-y-auto shadow-lg"
        >
          {NAV_LINKS.map((link) => {
            const isActive = isLinkActive(link.path);
            const showCount = link.path.startsWith('/contact') && shortlistCount > 0;
            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.path);
                }}
                className={`flex items-center justify-between min-h-[44px] px-3.5 py-2.5 rounded-sm type-btn transition-colors ${
                  isActive
                    ? 'bg-[#260B13]/5 text-[#260B13] font-medium'
                    : 'text-[#260B13]/75 font-normal hover:bg-[#260B13]/5 hover:text-[#260B13]'
                }`}
              >
                <span>{link.label}</span>
                {showCount && (
                  <span className="font-mono text-xs text-[#42121F] tabular-nums">
                    ({shortlistCount})
                  </span>
                )}
              </a>
            );
          })}
        </div>
      )}
      {/* Subtle Reading Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-[1.5px] bg-transparent overflow-hidden"
      >
        <div
          className="h-full bg-[#C6A46A] origin-left transition-transform duration-150 ease-out"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>
    </header>
  );
}
