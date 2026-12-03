import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  shortlistCount: number;
}

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Our Products', path: '/our-products/' },
  { label: 'About Us', path: '/about-us/' },
  { label: 'Contact', path: '/enquire' },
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

  const isHomeHero = currentPath === '/' && !scrolled;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        isHomeHero
          ? 'bg-[#260B13]/70 backdrop-blur-md border-b border-[#F5EBDD]/10'
          : 'bg-[#FAF7F2]/95 backdrop-blur-xl border-b border-[#E7DDD1]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] lg:h-[80px] flex items-center justify-between gap-4 md:gap-8">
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
            src="/assets/aistudio/image_404b8ee8.png"
            alt="Ratan Impex"
            decoding="async"
            draggable={false}
            className="w-[138px] sm:w-[154px] lg:w-[176px] h-auto object-contain block rounded-[3px] select-none"
          />
        </a>

        {/* Zone 2: Single-line Editorial Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className={`hidden md:flex items-center gap-5 lg:gap-7 font-sans text-[13px] font-normal tracking-[0.04em] ${
            isHomeHero ? 'text-[#D8CBC4]' : 'text-[#260B13]/75'
          }`}
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.path === '/'
                ? currentPath === '/'
                : link.path.startsWith('/about')
                  ? currentPath.startsWith('/about')
                  : link.path === '/enquire'
                    ? currentPath.startsWith('/enquire') || currentPath.startsWith('/contact')
                    : link.path.startsWith('/our-products')
                      ? currentPath.startsWith('/our-products') ||
                        currentPath.startsWith('/products') ||
                        currentPath.startsWith('/brands')
                      : currentPath.startsWith(link.path);

            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.path);
                }}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-300 rounded-sm ${
                  isHomeHero ? 'hover:text-[#F5EBDD]' : 'hover:text-[#260B13]'
                } ${
                  isActive
                    ? isHomeHero
                      ? 'text-[#F5EBDD] font-medium'
                      : 'text-[#260B13] font-medium'
                    : ''
                }`}
              >
                {link.label}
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

        {/* Zone 3: Single Understated Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('/enquire')}
            className={`hidden md:inline-flex items-center justify-center px-5 py-2 font-sans text-[13px] font-medium tracking-[0.04em] rounded-sm transition-colors duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
              isHomeHero
                ? 'border border-[#C6A46A]/55 bg-[#42121F]/65 hover:bg-[#C6A46A] text-[#F5EBDD] hover:text-[#260B13]'
                : 'bg-[#42121F] hover:bg-[#260B13] text-[#F5EBDD]'
            }`}
          >
            {shortlistCount > 0 ? `Enquiry List (${shortlistCount})` : 'Get in Touch'}
          </button>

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
            const isActive =
              link.path === '/'
                ? currentPath === '/'
                : link.path.startsWith('/about')
                  ? currentPath.startsWith('/about')
                  : link.path === '/enquire'
                    ? currentPath.startsWith('/enquire') || currentPath.startsWith('/contact')
                    : link.path.startsWith('/our-products')
                      ? currentPath.startsWith('/our-products') ||
                        currentPath.startsWith('/products') ||
                        currentPath.startsWith('/brands')
                      : currentPath.startsWith(link.path);
            return (
              <a
                key={link.path}
                href={link.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(link.path);
                }}
                className={`flex items-center min-h-[44px] px-3.5 py-2.5 rounded-sm font-sans text-sm tracking-[0.02em] transition-colors ${
                  isActive
                    ? 'bg-[#260B13]/5 text-[#260B13] font-medium'
                    : 'text-[#260B13]/75 hover:bg-[#260B13]/5 hover:text-[#260B13]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleLinkClick('/enquire')}
              className="w-full min-h-[44px] px-4 py-2.5 font-sans text-sm font-medium tracking-[0.03em] text-[#F5EBDD] bg-[#42121F] hover:bg-[#260B13] rounded-sm transition-colors cursor-pointer"
            >
              {shortlistCount > 0 ? `Enquiry List (${shortlistCount})` : 'Get in Touch'}
            </button>
          </div>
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
