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
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        isHomeTop
          ? 'bg-[#FAF7F2]/82 backdrop-blur-md border-b border-[#E5D8C7]/60'
          : 'bg-[#FAF7F2]/96 backdrop-blur-xl border-b border-[#E5D8C7]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[74px] lg:h-[82px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Official Ratan Impex Logo */}
        <a
          href="/"
          aria-label="Ratan Impex Pvt. Ltd. — Home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A46A] rounded-[2px]"
        >
          <img
            src="/assets/ratan-impex-logo.png"
            alt="Ratan Impex Pvt. Ltd."
            decoding="async"
            draggable={false}
            className="w-[138px] sm:w-[158px] lg:w-[178px] h-auto object-contain block select-none"
          />
        </a>

        {/* Primary Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-4 lg:gap-7 type-nav-link font-normal text-[#4A3F3A]"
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
                className={`group relative py-1 whitespace-nowrap shrink-0 transition-colors duration-200 rounded-[2px] inline-flex items-center gap-1.5 hover:text-[#42121F] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A46A] ${
                  isActive ? 'text-[#260B13] font-medium' : ''
                }`}
              >
                <span>{link.label}</span>
                {showCount && (
                  <span className="type-mono-index text-[11px] text-[#8C6B35]">
                    ({shortlistCount})
                  </span>
                )}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] transition-transform duration-200 origin-left ${
                    isActive
                      ? 'bg-[#42121F] scale-x-100'
                      : 'bg-[#C6A46A] scale-x-0 group-hover:scale-x-100'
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
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[2px] text-[#260B13] hover:bg-[#42121F]/6 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C6A46A]"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" strokeWidth={1.5} />
          ) : (
            <Menu className="w-5 h-5" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E5D8C7] bg-[#FAF7F2] px-4 py-4 space-y-1 max-h-[calc(100dvh-4rem)] overflow-y-auto"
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
                className={`flex items-center justify-between min-h-[44px] px-3.5 py-2.5 rounded-[2px] type-btn transition-colors ${
                  isActive
                    ? 'bg-[#FBF3E8] border border-[#E5D8C7] text-[#42121F] font-medium'
                    : 'text-[#4A3F3A] font-normal hover:bg-[#FBF3E8]/70 hover:text-[#260B13]'
                }`}
              >
                <span>{link.label}</span>
                {showCount && (
                  <span className="font-mono text-xs text-[#8C6B35] tabular-nums">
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
