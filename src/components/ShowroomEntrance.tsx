import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronRight } from 'lucide-react';
import walnutGrainImg from '../assets/images/dark_walnut_door_grain_1797662136488.jpg';
import { SHOWROOM_ASSETS, type ShowroomPhase } from './ShowroomStage';
import { liquidGlassPointerProps } from '../utils/liquidGlassPointer';

export const SHOWROOM_ENTRANCE_SESSION_KEY = 'ratan_impex_3d_door_entrance_v1';
const DOOR_EMBLEM_SRC = '/assets/ratan-impex-logo-light.png';

export function hasSeenShowroomEntrance(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(SHOWROOM_ENTRANCE_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markShowroomEntranceSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SHOWROOM_ENTRANCE_SESSION_KEY, '1');
  } catch {
    // Ignore storage privacy restrictions
  }
}

function preloadImageUrl(src: string): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(done).catch(done);
      } else {
        done();
      }
    };
    img.onerror = done;
    img.src = src;
    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        img.decode().then(done).catch(done);
      } else {
        done();
      }
    }
  });
}

export interface ShowroomEntranceProps {
  /** Product image paths to preload before starting the door-opening timeline */
  productImageSrcs: readonly string[];
  /** Coordinated stage callback driving the existing showroom hero underneath (zero duplication) */
  onPhaseChange: (phase: ShowroomPhase) => void;
  /** Called once the intro completes or visitor skips */
  onComplete: (info: { skipped: boolean }) => void;
}

/**
 * Full-viewport 3D physical hinged dark-walnut double door entrance rendered ABOVE
 * the existing showroom hero and navbar (fixed inset-0 z-[100]).
 *
 * Uses a single coordinated GSAP master timeline (~6.5s luxury reveal):
 *   0.0–0.95s : Two closed walnut doors seal 100% of the viewport; warm golden seam emerges.
 *   0.95–1.65s : Golden light brightens along the seam; brass pull handles catch warm glint.
 *   1.65–4.05s : Both physical 3D hinged doors swing outward (-114deg / +114deg) with zero fade.
 *   4.05–6.55s : Showroom spotlights ignite, products land on marble plinth, brand reveals & settles.
 */
export function ShowroomEntrance({
  productImageSrcs,
  onPhaseChange,
  onComplete,
}: ShowroomEntranceProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stage3dRef = useRef<HTMLDivElement | null>(null);
  const leftDoorRef = useRef<HTMLDivElement | null>(null);
  const rightDoorRef = useRef<HTMLDivElement | null>(null);
  const leftEdgeShadowRef = useRef<HTMLDivElement | null>(null);
  const rightEdgeShadowRef = useRef<HTMLDivElement | null>(null);
  const leftHandleGlintRef = useRef<HTMLDivElement | null>(null);
  const rightHandleGlintRef = useRef<HTMLDivElement | null>(null);
  const seamContainerRef = useRef<HTMLDivElement | null>(null);
  const seamCoreRef = useRef<HTMLDivElement | null>(null);
  const portalFrameRef = useRef<HTMLDivElement | null>(null);
  const thresholdShadowRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const completedRef = useRef(false);

  // Keep latest callbacks in refs so the master GSAP timeline effect NEVER restarts on parent re-renders
  const onPhaseChangeRef = useRef(onPhaseChange);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onPhaseChangeRef.current = onPhaseChange;
  }, [onPhaseChange]);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const [assetsReady, setAssetsReady] = useState(false);
  const [tabVisible, setTabVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible',
  );
  const [doorsInteractiveBlock, setDoorsInteractiveBlock] = useState(true);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  // Track viewport size for mobile-specific 3D perspective & proportions
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Wait until the browser tab is actually visible so background preview reloads never burn the intro unseen
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisChange = () => {
      if (document.visibilityState === 'visible') {
        setTabVisible(true);
      }
    };
    if (document.visibilityState === 'visible') {
      setTabVisible(true);
    }
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  // Preload door walnut grain, emblem, active showroom photo, and product assets (lightweight, zero canvas stall)
  useEffect(() => {
    let cancelled = false;
    const mobileNow = typeof window !== 'undefined' && window.innerWidth < 768;
    const showroomSrc = mobileNow ? SHOWROOM_ASSETS.mobile : SHOWROOM_ASSETS.desktop;

    const safetyTimeout = window.setTimeout(() => {
      if (!cancelled) setAssetsReady(true);
    }, 900);

    Promise.all([
      preloadImageUrl(walnutGrainImg),
      preloadImageUrl(DOOR_EMBLEM_SRC),
      preloadImageUrl(showroomSrc),
      ...productImageSrcs.map((src) => preloadImageUrl(src)),
    ]).then(() => {
      if (!cancelled) {
        window.clearTimeout(safetyTimeout);
        setAssetsReady(true);
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimeout);
    };
  }, [productImageSrcs]);

  // Lock body scroll cleanly ONLY while the closed doors are sealing the viewport (0.0s -> 3.6s)
  useEffect(() => {
    if (!doorsInteractiveBlock || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [doorsInteractiveBlock]);

  const finishImmediately = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
    setDoorsInteractiveBlock(false);
    markShowroomEntranceSeen();
    onPhaseChangeRef.current('settled');
    onCompleteRef.current({ skipped: true });
  }, []);

  // Keyboard Escape shortcut to skip intro cleanly
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishImmediately();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finishImmediately]);

  // Master coordinated GSAP 3D timeline (~10.0s slowed inspection pacing)
  useEffect(() => {
    if (!assetsReady || !tabVisible || !rootRef.current || completedRef.current) return;

    const mobileNow = window.innerWidth < 768;
    const openAngle = mobileNow ? 108 : 114;

    // Keep GSAP anchored to real wall-clock elapsed time so heavy image decodes never stretch the 10s sequence
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // Ensure exact closed 3D starting transforms with zero flash
      gsap.set([leftDoorRef.current, rightDoorRef.current], {
        rotateY: 0,
        opacity: 1,
        force3D: true,
      });
      gsap.set(seamContainerRef.current, { opacity: 0.38, scaleX: 0.85 });
      gsap.set(seamCoreRef.current, { opacity: 0.58 });
      gsap.set([leftHandleGlintRef.current, rightHandleGlintRef.current], {
        yPercent: -120,
        opacity: 0,
      });
      gsap.set([leftEdgeShadowRef.current, rightEdgeShadowRef.current], { opacity: 0 });
      gsap.set(thresholdShadowRef.current, { opacity: 0.82 });
      gsap.set(portalFrameRef.current, { opacity: 1, scale: 1 });
      gsap.set(stage3dRef.current, { scale: 1 });

      const tl = gsap.timeline({
        defaults: { overwrite: 'auto' },
        onComplete: () => {
          if (completedRef.current) return;
          completedRef.current = true;
          setDoorsInteractiveBlock(false);
          markShowroomEntranceSeen();
          onPhaseChangeRef.current('settled');
          onCompleteRef.current({ skipped: false });
        },
      });
      timelineRef.current = tl;

      // 0.0–0.95s: Closed walnut double doors; thin warm golden seam builds gently
      tl.call(
        () => {
          onPhaseChangeRef.current('closed');
        },
        undefined,
        0,
      );

      tl.to(
        seamContainerRef.current,
        {
          opacity: 0.9,
          scaleX: 1.12,
          duration: 0.72,
          ease: 'power2.inOut',
        },
        0.28,
      );
      tl.to(
        seamCoreRef.current,
        {
          opacity: 1,
          duration: 0.65,
          ease: 'power2.inOut',
        },
        0.28,
      );

      // 0.95–1.65s: Golden light appears brighter down the seam; brass handles catch warm glint
      tl.call(() => onPhaseChangeRef.current('seam-glow'), undefined, 0.95);

      tl.to(
        seamContainerRef.current,
        {
          opacity: 1,
          scaleX: 1.55,
          duration: 0.6,
          ease: 'power2.out',
        },
        0.95,
      );

      tl.to(
        [leftHandleGlintRef.current, rightHandleGlintRef.current],
        {
          opacity: 1,
          duration: 0.2,
          ease: 'power1.out',
        },
        0.98,
      );
      tl.to(
        [leftHandleGlintRef.current, rightHandleGlintRef.current],
        {
          yPercent: 120,
          duration: 0.64,
          ease: 'power2.inOut',
        },
        1.0,
      );
      tl.to(
        [leftHandleGlintRef.current, rightHandleGlintRef.current],
        {
          opacity: 0,
          duration: 0.2,
          ease: 'power1.in',
        },
        1.45,
      );

      // 1.65–2.35s: Doors crack ajar around outer hinges in real 3D perspective
      tl.call(
        () => {
          onPhaseChangeRef.current('opening');
        },
        undefined,
        1.65,
      );

      tl.to(
        leftDoorRef.current,
        {
          rotateY: -18,
          duration: 0.68,
          ease: 'power2.in',
        },
        1.65,
      );
      tl.to(
        rightDoorRef.current,
        {
          rotateY: 18,
          duration: 0.68,
          ease: 'power2.in',
        },
        1.65,
      );

      tl.to(
        [leftEdgeShadowRef.current, rightEdgeShadowRef.current],
        {
          opacity: 1,
          duration: 0.45,
          ease: 'power2.out',
        },
        1.72,
      );

      tl.to(
        seamContainerRef.current,
        {
          opacity: 0,
          duration: 0.36,
          ease: 'power2.in',
        },
        1.88,
      );

      // 2.3–4.05s: Both physical 3D hinged doors swing wide open (-114deg / +114deg)
      tl.to(
        leftDoorRef.current,
        {
          rotateY: -openAngle,
          duration: 1.75,
          ease: 'power2.out',
        },
        2.3,
      );
      tl.to(
        rightDoorRef.current,
        {
          rotateY: openAngle,
          duration: 1.75,
          ease: 'power2.out',
        },
        2.3,
      );

      tl.to(
        thresholdShadowRef.current,
        {
          opacity: 0,
          duration: 1.55,
          ease: 'power2.out',
        },
        2.0,
      );

      tl.to(
        stage3dRef.current,
        {
          scale: 1.075,
          duration: 1.85,
          ease: 'power2.inOut',
        },
        2.4,
      );
      tl.to(
        portalFrameRef.current,
        {
          scale: 1.09,
          duration: 1.75,
          ease: 'power2.inOut',
        },
        2.4,
      );

      // 4.05–5.2s: Release pointer lock & reveal showroom products on plinth
      tl.call(() => setDoorsInteractiveBlock(false), undefined, 4.05);
      tl.call(() => onPhaseChangeRef.current('products'), undefined, 4.2);

      // 5.25–6.55s: Brand reveal & settle
      tl.call(() => onPhaseChangeRef.current('brand'), undefined, 5.25);
      tl.to({}, { duration: 1.3 }, 5.25);
    }, rootRef);

    return () => {
      ctx.revert();
      timelineRef.current = null;
      gsap.ticker.lagSmoothing(500, 33);
    };
  }, [assetsReady, tabVisible]);

  return (
    <div
      ref={rootRef}
      data-showroom-entrance="true"
      aria-label="Ratan Impex Showroom Entrance"
      className={`fixed inset-0 z-[100] overflow-x-clip overflow-y-clip ${
        doorsInteractiveBlock ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Retreating Threshold Shadow (Keeps showroom behind subtly hushed until doors swing wide) */}
      <div
        ref={thresholdShadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 58% 72% at 50% 50%, rgba(10, 5, 3, 0.35) 0%, rgba(8, 3, 2, 0.92) 78%)',
        }}
      />

      {/* Dark Architectural Portal Surround (Left & Right Timber Jambs + Top Architrave Header) */}
      <div
        ref={portalFrameRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 will-change-transform"
      >
        <div
          className="absolute top-0 bottom-0 left-0 w-3 sm:w-6 lg:w-9 bg-[#120805]"
          style={{
            boxShadow: 'inset -1px 0 0 rgba(196, 154, 82, 0.38), 6px 0 22px rgba(5, 2, 1, 0.8)',
          }}
        />
        <div
          className="absolute top-0 bottom-0 right-0 w-3 sm:w-6 lg:w-9 bg-[#120805]"
          style={{
            boxShadow: 'inset 1px 0 0 rgba(196, 154, 82, 0.38), -6px 0 22px rgba(5, 2, 1, 0.8)',
          }}
        />
        <div
          className="absolute top-0 inset-x-0 h-3 sm:h-5 lg:h-6 bg-[#100604]"
          style={{
            boxShadow: 'inset 0 -1px 0 rgba(196, 154, 82, 0.34), 0 8px 24px rgba(5, 2, 1, 0.8)',
          }}
        />
        <div
          className="absolute bottom-0 inset-x-0 h-2.5 sm:h-3 bg-[#100604]"
          style={{
            boxShadow: 'inset 0 1px 0 rgba(196, 154, 82, 0.25)',
          }}
        />
      </div>

      {/* 3D PERSPECTIVE STAGE — NO overflow:hidden here so transform-style:preserve-3d is NEVER flattened */}
      <div
        ref={stage3dRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 inset-x-3 sm:inset-x-6 lg:inset-x-9 flex will-change-transform"
        style={{
          perspective: isMobile ? '980px' : '1650px',
          perspectiveOrigin: '50% 50%',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* =============================================================== */}
        {/* LEFT PHYSICAL 3D HINGED WALNUT DOOR (Origin: far left edge)     */}
        {/* =============================================================== */}
        <div
          ref={leftDoorRef}
          data-door-panel="left"
          className="relative w-1/2 h-full will-change-transform"
          style={{
            transformOrigin: '0% 50%',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Opaque Front Timber Face (1px center overlap guarantees zero subpixel gap when closed) */}
          <div
            className="absolute inset-y-0 left-0 -right-[1px] overflow-hidden bg-[#1D0F0A]"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            {/* Realistic Vertical Dark Walnut Wood Grain */}
            <img
              src={walnutGrainImg}
              alt=""
              loading="eager"
              fetchPriority="high"
              decoding="async"
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover select-none"
              style={{
                filter: 'brightness(0.84) contrast(1.08) saturate(0.95)',
              }}
            />

            {/* Architectural Lighting & Depth Shading */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(9, 4, 2, 0.65) 0%, rgba(18, 9, 5, 0.2) 34%, rgba(28, 14, 8, 0.08) 78%, rgba(10, 5, 3, 0.36) 100%), linear-gradient(180deg, rgba(9, 4, 2, 0.56) 0%, rgba(18, 9, 5, 0.06) 28%, rgba(18, 9, 5, 0.08) 74%, rgba(7, 3, 2, 0.68) 100%)',
              }}
            />

            {/* Subtle Vertical Fluted Millwork Relief matching Showroom Interior */}
            <div
              className="absolute inset-0 opacity-[0.18]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(255,228,186,0.09) 0px, rgba(255,228,186,0.09) 1px, transparent 1px, transparent 14px, rgba(8,3,1,0.44) 14px, rgba(8,3,1,0.44) 16px)',
              }}
            />

            {/* Recessed Boiserie Frame + Antique-Brass Trim & Corner Brackets */}
            <div
              className="absolute top-[9%] bottom-[8%] left-[8%] right-[6%] sm:left-[11%] sm:right-[6.5%] lg:left-[13%] lg:right-[7%] rounded-[2px] border border-[#C49A52]/38"
              style={{
                boxShadow:
                  'inset 0 0 0 1px rgba(9, 4, 2, 0.76), inset 0 20px 32px rgba(7, 3, 1, 0.42), inset 0 -20px 28px rgba(7, 3, 1, 0.45)',
              }}
            >
              <div
                className="absolute inset-[10px] sm:inset-[14px] lg:inset-[18px] border border-[#C49A52]/22"
                style={{
                  boxShadow:
                    'inset 0 1px 0 rgba(246, 212, 150, 0.16), inset 0 -1px 0 rgba(8, 3, 1, 0.65)',
                }}
              />
              <span className="absolute -top-[1px] -left-[1px] w-3 h-3 border-t border-l border-[#DFB870]/70" />
              <span className="absolute -top-[1px] -right-[1px] w-3 h-3 border-t border-r border-[#DFB870]/70" />
              <span className="absolute -bottom-[1px] -left-[1px] w-3 h-3 border-b border-l border-[#DFB870]/70" />
              <span className="absolute -bottom-[1px] -right-[1px] w-3 h-3 border-b border-r border-[#DFB870]/70" />
            </div>

            {/* Brushed Antique-Brass Astragal Trim along Center Meeting Edge */}
            <div
              className="absolute top-0 bottom-0 right-0 w-[3px] sm:w-[4px]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(140, 102, 46, 0.48) 0%, rgba(220, 178, 106, 0.86) 32%, rgba(248, 222, 162, 0.94) 50%, rgba(196, 154, 82, 0.8) 74%, rgba(124, 88, 38, 0.48) 100%)',
                boxShadow: '-1px 0 4px rgba(6, 2, 1, 0.78)',
              }}
            />

            {/* Left Half of Tasteful Centered Antique-Brass Ratan Impex Emblem */}
            <div className="absolute top-[24%] right-0 w-[92px] sm:w-[122px] lg:w-[138px] h-[66px] sm:h-[82px] lg:h-[90px] overflow-hidden">
              <div
                className="absolute top-1/2 -translate-y-1/2 right-0 translate-x-1/2 w-[166px] sm:w-[222px] lg:w-[254px] h-[56px] sm:h-[70px] lg:h-[78px] rounded-full flex items-center justify-center px-5 sm:px-7"
                style={{
                  background:
                    'linear-gradient(168deg, rgba(34, 18, 11, 0.94) 0%, rgba(20, 10, 6, 0.98) 100%)',
                  border: '1px solid rgba(214, 172, 102, 0.66)',
                  boxShadow:
                    'inset 0 1px 1px rgba(255, 232, 186, 0.28), 0 8px 22px rgba(6, 2, 1, 0.68)',
                }}
              >
                <img
                  src={DOOR_EMBLEM_SRC}
                  alt=""
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="w-[106px] sm:w-[142px] lg:w-[160px] h-auto object-contain opacity-94 select-none"
                />
              </div>
            </div>

            {/* Sculpted Antique-Brass Pull Handle (Left Door) with Animated Specular Highlight */}
            <div className="absolute top-[52%] -translate-y-1/2 right-3.5 sm:right-6 lg:right-8">
              <div
                className="relative w-[17px] sm:w-[21px] lg:w-[23px] h-[112px] sm:h-[148px] lg:h-[168px] rounded-[3px] flex items-center justify-center overflow-hidden"
                style={{
                  background:
                    'linear-gradient(180deg, #8B652E 0%, #CFA259 24%, #EAD097 48%, #B4843E 76%, #6E4E21 100%)',
                  boxShadow:
                    '-5px 8px 18px rgba(5, 2, 1, 0.8), inset 0 1px 1px rgba(255, 240, 206, 0.72)',
                }}
              >
                <div className="w-[10px] sm:w-[13px] lg:w-[14px] h-[98px] sm:h-[130px] lg:h-[148px] rounded-[2px] bg-[#1E100A]/86 shadow-inner" />
                <div
                  className="absolute w-[6.5px] sm:w-[8px] lg:w-[9px] h-[78px] sm:h-[106px] lg:h-[122px] rounded-full overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(90deg, #6E4D1F 0%, #D9AE66 36%, #F7E2B2 54%, #B58742 78%, #5D3E16 100%)',
                    boxShadow: '-5px 4px 10px rgba(5, 2, 1, 0.82)',
                  }}
                >
                  {/* Animated Warm Specular Glint sweeping across the handle at 1.0–1.8s */}
                  <div
                    ref={leftHandleGlintRef}
                    className="absolute inset-x-0 top-0 h-[55%]"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(255,250,235,0) 0%, rgba(255,248,225,0.95) 50%, rgba(255,250,235,0) 100%)',
                    }}
                  />
                </div>
                <span className="absolute top-3 w-1.5 h-1.5 rounded-full bg-[#F5DDA9]/85" />
                <span className="absolute bottom-3 w-1.5 h-1.5 rounded-full bg-[#F5DDA9]/85" />
              </div>
            </div>

            {/* Subtle Hinge Barrels on Outer Left Edge */}
            <div className="hidden sm:flex flex-col justify-between py-[16%] absolute inset-y-0 left-0 w-[4px]">
              <span className="h-9 w-full bg-gradient-to-b from-[#7E5A28] via-[#DFB770] to-[#6B4A1E] opacity-80" />
              <span className="h-9 w-full bg-gradient-to-b from-[#7E5A28] via-[#DFB770] to-[#6B4A1E] opacity-80" />
              <span className="h-9 w-full bg-gradient-to-b from-[#7E5A28] via-[#DFB770] to-[#6B4A1E] opacity-80" />
            </div>

            {/* Dynamic Opening Edge Shadow */}
            <div
              ref={leftEdgeShadowRef}
              className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-14"
              style={{
                background:
                  'linear-gradient(270deg, rgba(6, 2, 1, 0.55) 0%, rgba(6, 2, 1, 0) 100%)',
              }}
            />
          </div>

          {/* Physical 3D Timber & Brass Door Edge Thickness (Visible as Left Door Swings Outward) */}
          <div
            className="absolute top-0 bottom-0 right-0 w-[20px] sm:w-[24px]"
            style={{
              transformOrigin: 'right center',
              transform: 'rotateY(90deg)',
              background:
                'linear-gradient(90deg, #160A06 0%, #3A2014 38%, #C49A52 50%, #321A10 62%, #120805 100%)',
            }}
          />

          {/* Solid Back Face (Prevents see-through past 90 degrees) */}
          <div
            className="absolute inset-0 bg-[#150A06]"
            style={{
              transform: 'rotateY(180deg) translateZ(1px)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          />
        </div>

        {/* =============================================================== */}
        {/* RIGHT PHYSICAL 3D HINGED WALNUT DOOR (Origin: far right edge)   */}
        {/* =============================================================== */}
        <div
          ref={rightDoorRef}
          data-door-panel="right"
          className="relative w-1/2 h-full will-change-transform"
          style={{
            transformOrigin: '100% 50%',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Opaque Front Timber Face */}
          <div
            className="absolute inset-y-0 right-0 -left-[1px] overflow-hidden bg-[#1D0F0A]"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          >
            {/* Book-Matched Realistic Vertical Dark Walnut Wood Grain */}
            <img
              src={walnutGrainImg}
              alt=""
              loading="eager"
              fetchPriority="high"
              decoding="async"
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover select-none"
              style={{
                transform: 'scaleX(-1)',
                filter: 'brightness(0.84) contrast(1.08) saturate(0.95)',
              }}
            />

            {/* Architectural Lighting & Depth Shading */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(270deg, rgba(9, 4, 2, 0.65) 0%, rgba(18, 9, 5, 0.2) 34%, rgba(28, 14, 8, 0.08) 78%, rgba(10, 5, 3, 0.36) 100%), linear-gradient(180deg, rgba(9, 4, 2, 0.56) 0%, rgba(18, 9, 5, 0.06) 28%, rgba(18, 9, 5, 0.08) 74%, rgba(7, 3, 2, 0.68) 100%)',
              }}
            />

            {/* Subtle Vertical Fluted Millwork Relief */}
            <div
              className="absolute inset-0 opacity-[0.18]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(90deg, rgba(255,228,186,0.09) 0px, rgba(255,228,186,0.09) 1px, transparent 1px, transparent 14px, rgba(8,3,1,0.44) 14px, rgba(8,3,1,0.44) 16px)',
              }}
            />

            {/* Recessed Boiserie Frame + Antique-Brass Trim & Corner Brackets */}
            <div
              className="absolute top-[9%] bottom-[8%] right-[8%] left-[6%] sm:right-[11%] sm:left-[6.5%] lg:right-[13%] lg:left-[7%] rounded-[2px] border border-[#C49A52]/38"
              style={{
                boxShadow:
                  'inset 0 0 0 1px rgba(9, 4, 2, 0.76), inset 0 20px 32px rgba(7, 3, 1, 0.42), inset 0 -20px 28px rgba(7, 3, 1, 0.45)',
              }}
            >
              <div
                className="absolute inset-[10px] sm:inset-[14px] lg:inset-[18px] border border-[#C49A52]/22"
                style={{
                  boxShadow:
                    'inset 0 1px 0 rgba(246, 212, 150, 0.16), inset 0 -1px 0 rgba(8, 3, 1, 0.65)',
                }}
              />
              <span className="absolute -top-[1px] -left-[1px] w-3 h-3 border-t border-l border-[#DFB870]/70" />
              <span className="absolute -top-[1px] -right-[1px] w-3 h-3 border-t border-r border-[#DFB870]/70" />
              <span className="absolute -bottom-[1px] -left-[1px] w-3 h-3 border-b border-l border-[#DFB870]/70" />
              <span className="absolute -bottom-[1px] -right-[1px] w-3 h-3 border-b border-r border-[#DFB870]/70" />
            </div>

            {/* Brushed Antique-Brass Astragal Trim along Center Meeting Edge */}
            <div
              className="absolute top-0 bottom-0 left-0 w-[3px] sm:w-[4px]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(140, 102, 46, 0.48) 0%, rgba(220, 178, 106, 0.86) 32%, rgba(248, 222, 162, 0.94) 50%, rgba(196, 154, 82, 0.8) 74%, rgba(124, 88, 38, 0.48) 100%)',
                boxShadow: '1px 0 4px rgba(6, 2, 1, 0.78)',
              }}
            />

            {/* Right Half of Tasteful Centered Antique-Brass Ratan Impex Emblem */}
            <div className="absolute top-[24%] left-0 w-[92px] sm:w-[122px] lg:w-[138px] h-[66px] sm:h-[82px] lg:h-[90px] overflow-hidden">
              <div
                className="absolute top-1/2 -translate-y-1/2 left-0 -translate-x-1/2 w-[166px] sm:w-[222px] lg:w-[254px] h-[56px] sm:h-[70px] lg:h-[78px] rounded-full flex items-center justify-center px-5 sm:px-7"
                style={{
                  background:
                    'linear-gradient(168deg, rgba(34, 18, 11, 0.94) 0%, rgba(20, 10, 6, 0.98) 100%)',
                  border: '1px solid rgba(214, 172, 102, 0.66)',
                  boxShadow:
                    'inset 0 1px 1px rgba(255, 232, 186, 0.28), 0 8px 22px rgba(6, 2, 1, 0.68)',
                }}
              >
                <img
                  src={DOOR_EMBLEM_SRC}
                  alt=""
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="w-[106px] sm:w-[142px] lg:w-[160px] h-auto object-contain opacity-94 select-none"
                />
              </div>
            </div>

            {/* Sculpted Antique-Brass Pull Handle (Right Door) with Animated Specular Highlight */}
            <div className="absolute top-[52%] -translate-y-1/2 left-3.5 sm:left-6 lg:left-8">
              <div
                className="relative w-[17px] sm:w-[21px] lg:w-[23px] h-[112px] sm:h-[148px] lg:h-[168px] rounded-[3px] flex items-center justify-center overflow-hidden"
                style={{
                  background:
                    'linear-gradient(180deg, #8B652E 0%, #CFA259 24%, #EAD097 48%, #B4843E 76%, #6E4E21 100%)',
                  boxShadow:
                    '5px 8px 18px rgba(5, 2, 1, 0.8), inset 0 1px 1px rgba(255, 240, 206, 0.72)',
                }}
              >
                <div className="w-[10px] sm:w-[13px] lg:w-[14px] h-[98px] sm:h-[130px] lg:h-[148px] rounded-[2px] bg-[#1E100A]/86 shadow-inner" />
                <div
                  className="absolute w-[6.5px] sm:w-[8px] lg:w-[9px] h-[78px] sm:h-[106px] lg:h-[122px] rounded-full overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(90deg, #6E4D1F 0%, #D9AE66 36%, #F7E2B2 54%, #B58742 78%, #5D3E16 100%)',
                    boxShadow: '5px 4px 10px rgba(5, 2, 1, 0.82)',
                  }}
                >
                  <div
                    ref={rightHandleGlintRef}
                    className="absolute inset-x-0 top-0 h-[55%]"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(255,250,235,0) 0%, rgba(255,248,225,0.95) 50%, rgba(255,250,235,0) 100%)',
                    }}
                  />
                </div>
                <span className="absolute top-3 w-1.5 h-1.5 rounded-full bg-[#F5DDA9]/85" />
                <span className="absolute bottom-3 w-1.5 h-1.5 rounded-full bg-[#F5DDA9]/85" />
              </div>
            </div>

            {/* Subtle Hinge Barrels on Outer Right Edge */}
            <div className="hidden sm:flex flex-col justify-between py-[16%] absolute inset-y-0 right-0 w-[4px]">
              <span className="h-9 w-full bg-gradient-to-b from-[#7E5A28] via-[#DFB770] to-[#6B4A1E] opacity-80" />
              <span className="h-9 w-full bg-gradient-to-b from-[#7E5A28] via-[#DFB770] to-[#6B4A1E] opacity-80" />
              <span className="h-9 w-full bg-gradient-to-b from-[#7E5A28] via-[#DFB770] to-[#6B4A1E] opacity-80" />
            </div>

            {/* Dynamic Opening Edge Shadow */}
            <div
              ref={rightEdgeShadowRef}
              className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-14"
              style={{
                background:
                  'linear-gradient(90deg, rgba(6, 2, 1, 0.55) 0%, rgba(6, 2, 1, 0) 100%)',
              }}
            />
          </div>

          {/* Physical 3D Timber & Brass Door Edge Thickness */}
          <div
            className="absolute top-0 bottom-0 left-0 w-[20px] sm:w-[24px]"
            style={{
              transformOrigin: 'left center',
              transform: 'rotateY(-90deg)',
              background:
                'linear-gradient(90deg, #160A06 0%, #3A2014 38%, #C49A52 50%, #321A10 62%, #120805 100%)',
            }}
          />

          {/* Solid Back Face */}
          <div
            className="absolute inset-0 bg-[#150A06]"
            style={{
              transform: 'rotateY(180deg) translateZ(1px)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
            }}
          />
        </div>
      </div>

      {/* WARM GOLDEN VERTICAL LIGHT LINE BETWEEN THE CLOSED DOORS */}
      <div
        ref={seamContainerRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center will-change-transform"
      >
        <div
          className="h-full w-[28px] sm:w-[38px]"
          style={{
            background:
              'linear-gradient(90deg, rgba(255, 214, 140, 0) 0%, rgba(255, 214, 140, 0.24) 42%, rgba(255, 240, 198, 0.62) 50%, rgba(255, 214, 140, 0.24) 58%, rgba(255, 214, 140, 0) 100%)',
          }}
        />
        <div
          ref={seamCoreRef}
          className="absolute inset-y-0 w-[2px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(255, 224, 162, 0.35) 0%, rgba(255, 242, 206, 0.98) 28%, rgba(255, 248, 226, 1) 50%, rgba(255, 238, 196, 0.96) 72%, rgba(255, 218, 150, 0.3) 100%)',
            boxShadow: '0 0 14px rgba(255, 220, 152, 0.85)',
          }}
        />
      </div>

      {/* VISIBLE SKIP INTRO CONTROL (Always Interactive Above the Closed Doors & Throughout the Reveal) */}
      <button
        type="button"
        onClick={finishImmediately}
        data-skip-intro="true"
        {...liquidGlassPointerProps}
        className="pointer-events-auto ri-glass-btn-secondary-atelier !min-h-[42px] !px-4 !py-2 !text-[11.5px] !tracking-[0.09em] uppercase fixed bottom-5 right-4 sm:bottom-7 sm:right-7 z-[110]"
      >
        <span>Skip Intro</span>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
      </button>
    </div>
  );
}
