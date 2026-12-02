import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export interface HeroProductConfig {
  id: string;
  brandSlug: string;
  src: string;
  alt: string;
  positionClass: string;
  sizeClass: string;
  baseRotate: number;
  hoverScale: number;
  depthFactor: number;
  stageZ: number;
  idleOpacity: number;
  idleBlur: number;
  floatY: number;
  floatRotateDelta: number;
  floatDuration: number;
  floatDelay: number;
  spotlightColor: string;
  hideOnMobile?: boolean;
}

export interface ProductImperativeHandle {
  applyFocus: (state: 'idle' | 'active' | 'dimmed', reducedMotion: boolean) => void;
  applyGlobalParallax: (nx: number, ny: number) => void;
  applyHoverParallax: (lx: number, ly: number) => void;
  resetHoverParallax: () => void;
}

interface FloatingHeroProductProps {
  product: HeroProductConfig;
  reducedMotion: boolean;
  registerHandle: (id: string, handle: ProductImperativeHandle | null) => void;
  onHoverStart: (id: string) => void;
  onHoverEnd: (id: string) => void;
  onHoverMove: (id: string, lx: number, ly: number) => void;
  onTapToggle: (id: string) => void;
}

export function FloatingHeroProduct({
  product,
  reducedMotion,
  registerHandle,
  onHoverStart,
  onHoverEnd,
  onHoverMove,
  onTapToggle,
}: FloatingHeroProductProps) {
  const rootRef = useRef<HTMLButtonElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);
  const focusRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLDivElement | null>(null);
  const hoverParallaxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const rootEl = rootRef.current;
    const parallaxEl = parallaxRef.current;
    const focusEl = focusRef.current;
    const spotlightEl = spotlightRef.current;
    const hoverParallaxEl = hoverParallaxRef.current;

    if (!rootEl || !parallaxEl || !focusEl || !spotlightEl || !hoverParallaxEl) return;

    const handle: ProductImperativeHandle = {
      applyFocus(state, isReduced) {
        const dur = isReduced ? 0.01 : state === 'active' ? 0.65 : 0.55;
        const ease = state === 'active' ? 'power3.out' : 'power2.out';

        if (state === 'active') {
          gsap.set(rootEl, { zIndex: 25 });
          gsap.to(focusEl, {
            scale: isReduced ? 1.06 : product.hoverScale,
            opacity: 1,
            filter:
              'brightness(1.09) contrast(1.04) blur(0px) drop-shadow(0 28px 46px rgba(10, 2, 6, 0.78))',
            duration: dur,
            ease,
            overwrite: 'auto',
          });
          gsap.to(spotlightEl, {
            opacity: 0.92,
            scale: 1.18,
            duration: dur,
            ease,
            overwrite: 'auto',
          });
        } else if (state === 'dimmed') {
          gsap.set(rootEl, { zIndex: product.stageZ });
          gsap.to(focusEl, {
            scale: 0.95,
            opacity: Math.min(product.idleOpacity, 0.44),
            filter: `brightness(0.72) contrast(0.96) blur(${Math.max(product.idleBlur, 0.6)}px) drop-shadow(0 12px 24px rgba(10, 2, 6, 0.42))`,
            duration: dur,
            ease,
            overwrite: 'auto',
          });
          gsap.to(spotlightEl, {
            opacity: 0,
            scale: 0.85,
            duration: dur,
            ease,
            overwrite: 'auto',
          });
        } else {
          gsap.set(rootEl, { zIndex: product.stageZ });
          gsap.to(focusEl, {
            scale: 1,
            opacity: product.idleOpacity,
            filter: `brightness(0.96) contrast(1) blur(${product.idleBlur}px) drop-shadow(0 18px 34px rgba(10, 2, 6, 0.55))`,
            duration: dur,
            ease,
            overwrite: 'auto',
          });
          gsap.to(spotlightEl, {
            opacity: 0.16,
            scale: 0.95,
            duration: dur,
            ease,
            overwrite: 'auto',
          });
        }
      },
      applyGlobalParallax(nx, ny) {
        gsap.to(parallaxEl, {
          x: nx * product.depthFactor,
          y: ny * (product.depthFactor * 0.72),
          duration: 0.75,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      },
      applyHoverParallax(lx, ly) {
        gsap.to(hoverParallaxEl, {
          x: lx * 14,
          y: ly * 12,
          rotateY: lx * 8,
          rotateX: -ly * 8,
          transformPerspective: 900,
          duration: 0.45,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      },
      resetHoverParallax() {
        gsap.to(hoverParallaxEl, {
          x: 0,
          y: 0,
          rotateX: 0,
          rotateY: 0,
          duration: 0.6,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      },
    };

    registerHandle(product.id, handle);
    return () => {
      registerHandle(product.id, null);
    };
  }, [product, registerHandle]);

  // Continuous independent ambient float animation
  useEffect(() => {
    const floatEl = floatRef.current;
    const focusEl = focusRef.current;
    if (!floatEl || !focusEl) return;

    // Initial resting state
    gsap.set(focusEl, {
      scale: 1,
      opacity: product.idleOpacity,
      filter: `brightness(0.96) contrast(1) blur(${product.idleBlur}px) drop-shadow(0 18px 34px rgba(10, 2, 6, 0.55))`,
    });

    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        floatEl,
        {
          y: -product.floatY * 0.5,
          rotation: product.baseRotate - product.floatRotateDelta * 0.5,
        },
        {
          y: product.floatY * 0.5,
          rotation: product.baseRotate + product.floatRotateDelta * 0.5,
          duration: product.floatDuration,
          delay: product.floatDelay,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        },
      );
    }, floatRef);

    return () => ctx.revert();
  }, [product, reducedMotion]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'touch') return;
    onHoverStart(product.id);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'touch') return;
    onHoverEnd(product.id);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'touch' || reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const lx = (e.clientX - rect.left) / rect.width - 0.5;
    const ly = (e.clientY - rect.top) / rect.height - 0.5;
    onHoverMove(product.id, lx, ly);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onTapToggle(product.id);
  };

  return (
    <button
      ref={rootRef}
      type="button"
      aria-label={product.alt}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      onFocus={() => onHoverStart(product.id)}
      onBlur={() => onHoverEnd(product.id)}
      onClick={handleClick}
      style={{ zIndex: product.stageZ }}
      className={`group absolute touch-pan-y select-none cursor-pointer bg-transparent border-0 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD84A]/70 rounded-full ${
        product.hideOnMobile ? 'hidden md:block' : 'block'
      } ${product.positionClass} ${product.sizeClass}`}
    >
      {/* Layer 1: Global Pointer Parallax */}
      <div ref={parallaxRef} className="relative w-full will-change-transform">
        {/* Layer 2: Continuous Independent Ambient Float */}
        <div
          ref={floatRef}
          style={{ transform: `rotate(${product.baseRotate}deg)` }}
          className="relative w-full will-change-transform"
        >
          {/* Studio Spotlight Halo Behind Product Only */}
          <div
            ref={spotlightRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-full blur-2xl opacity-15 will-change-transform"
            style={{
              background: `radial-gradient(circle, ${product.spotlightColor}66 0%, ${product.spotlightColor}1F 48%, transparent 72%)`,
            }}
          />

          {/* Layer 3: Interactive Hover Enlargement & Sibling Dimming */}
          <div ref={focusRef} className="relative w-full will-change-transform">
            {/* Layer 4: Local Pointer Follow Micro-Tilt */}
            <div ref={hoverParallaxRef} className="relative w-full will-change-transform">
              <img
                src={product.src}
                alt={product.alt}
                draggable={false}
                className="pointer-events-none select-none w-full h-auto object-contain block"
              />
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
