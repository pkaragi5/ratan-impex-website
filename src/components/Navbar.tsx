import { memo, useEffect, useRef, useState } from 'react';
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
  const headerRef = useRef<HTMLElement | null>(null);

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
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerdown', onPointerDown);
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
      ref={headerRef}
      aria-hidden={!isRevealed || undefined}
      className={`fixed top-2.5 sm:top-3.5 lg:top-4 inset-x-0 z-40 px-3 sm:px-6 lg:px-8 pointer-events-none transition-[opacity,translate,transform] motion-reduce:transition-none ${
        isRevealed
          ? 'opacity-100 translate-y-0 visible duration-[680ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
          : 'opacity-0 -translate-y-4 invisible duration-200 ease-out select-none'
      }`}
    >
      {/* Floating Apple-Inspired Warm Ivory Glass Navigation Panel */}
      <div
        {...liquidGlassPointerProps}
        className={`pointer-events-auto mx-auto w-full max-w-[1380px] rounded-2xl ri-glass-nav ${
          scrolled ? 'ri-glass-nav-scrolled' : ''
        }`}
      >
        <div className="h-[52px] sm:h-[58px] px-3.5 sm:px-5 lg:px-6 flex items-center justify-between gap-3 lg:gap-5">
          {/* Zone 1: Official Ratan Impex Wordmark */}
          <div className="flex items-center pr-2 lg:pr-5 lg:border-r lg:border-[#28231F]/10 shrink-0">
            <a
              href="/"
              aria-label="Ratan Impex Pvt. Ltd. — Home"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('/');
              }}
              className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B49A70] rounded-lg"
            >
              <img
                src="/assets/ratan-impex-logo.webp"
                srcSet="/assets/ratan-impex-logo-320w.webp 320w, /assets/ratan-impex-logo.webp 720w"
                sizes="(max-width: 640px) 114px, 142px"
                alt="Ratan Impex Pvt. Ltd."
                width={720}
                height={191}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                draggable={false}
                className="w-[114px] sm:w-[130px] lg:w-[136px] xl:w-[142px] h-auto object-contain block select-none"
              />
            </a>
          </div>

          {/* Zone 2: Clean Single-Line Editorial Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-center gap-4 xl:gap-7 min-w-0"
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
                  className={`group relative inline-flex items-center h-9 px-0.5 type-nav-link !tracking-[0.11em] xl:!tracking-[0.14em] shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B49A70] rounded-md ${
                    isActive
                      ? 'text-[#651F2D] font-semibold'
                      : 'text-[#28231F]/82 font-medium hover:text-[#651F2D]'
                  }`}
                >
                  <span>{link.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 bottom-0.5 h-[1.5px] rounded-full transition-[transform,opacity] duration-250 origin-center ${
                      isActive
                        ? 'bg-[#651F2D] scale-x-100 opacity-100'
                        : 'bg-[#B49A70] scale-x-0 opacity-0 group-hover:scale-x-100 group-hover:opacity-100'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Glass-Integrated Shortlist & Compact Mobile Trigger */}
          <div className="flex items-center gap-2 sm:gap-2.5 pl-2 lg:pl-5 lg:border-l lg:border-[#28231F]/10 shrink-0">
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
                className={`inline-flex items-center justify-center gap-2 min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 rounded-xl type-btn transition-[background-color,border-color,color,box-shadow,transform] duration-200 cursor-pointer active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B49A70] ${
                  shortlistCount > 0
                    ? 'bg-[#28231F]/92 hover:bg-[#651F2D] text-[#FAF7F1] border border-[#FAF7F1]/18 shadow-[inset_0_1px_0_rgba(255,253,249,0.22),0_6px_16px_-8px_rgba(40,35,31,0.45)]'
                    : 'bg-[#FAF7F1]/55 hover:bg-[#28231F] border border-[#28231F]/14 hover:border-[#28231F] text-[#28231F] hover:text-[#FAF7F1] shadow-[inset_0_1px_0_rgba(255,253,249,0.8)]'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
                <span className="hidden sm:inline">Shortlist</span>
                {shortlistCount > 0 && (
                  <span className="type-mono-index font-semibold px-1.5 py-0.5 rounded-md bg-[#B49A70]/30 text-[#FAF7F1] leading-none tabular-nums">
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
              className={`lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-[background-color,border-color,color,transform] duration-200 cursor-pointer shrink-0 active:scale-95 ${
                mobileOpen
                  ? 'bg-[#28231F] border-[#28231F] text-[#FAF7F1] shadow-[inset_0_1px_0_rgba(255,253,249,0.2)]'
                  : 'bg-[#FAF7F1]/60 border-[#28231F]/14 text-[#28231F] hover:border-[#651F2D]/40 hover:text-[#651F2D] shadow-[inset_0_1px_0_rgba(255,253,249,0.82)]'
              }`}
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

      {/* Floating Glass Mobile Navigation Panel */}
      {isRevealed && mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-label="Mobile navigation"
          className="lg:hidden pointer-events-auto mx-auto mt-2.5 w-full max-w-[1380px] rounded-2xl ri-glass-nav ri-glass-nav-scrolled max-h-[calc(100dvh-5.25rem)] overflow-y-auto"
        >
          <div className="divide-y divide-[#28231F]/10 px-4 sm:px-6 py-2">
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
                  className={`flex items-center justify-between min-h-[48px] py-2.5 transition-colors ${
                    isActive
                      ? 'text-[#651F2D] font-semibold'
                      : 'text-[#28231F] font-medium hover:text-[#651F2D]'
                  }`}
                >
                  <span className="type-nav-link">
                    {link.label}
                  </span>
                  {isActive && (
                    <span className="w-5 h-[1.5px] rounded-full bg-[#651F2D]" aria-hidden="true" />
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

