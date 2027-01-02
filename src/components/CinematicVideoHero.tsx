import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { useGsapReducedMotion } from '../utils/gsapMotion';

export interface CinematicVideoHeroProps {
  onExplorePortfolio: () => void;
  onPartnerWithUs: () => void;
}

const POSTER_WEBP_SRC = '/assets/video/ratan-impex-hero-poster.webp';
const POSTER_JPG_SRC = '/assets/video/ratan-impex-hero-poster.jpg';
const VIDEO_DESKTOP_MP4_SRC = '/assets/video/ratan-impex-hero.mp4';
const VIDEO_DESKTOP_WEBM_SRC = '/assets/video/ratan-impex-hero.webm';
const VIDEO_MOBILE_MP4_SRC = '/assets/video/ratan-impex-hero-720p.mp4';

interface NavigatorConnectionLike {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

function getNetworkConnection(): NavigatorConnectionLike | undefined {
  if (typeof navigator === 'undefined') return undefined;
  return (navigator as Navigator & { connection?: NavigatorConnectionLike }).connection;
}

function isDataConstrainedDevice(): boolean {
  const conn = getNetworkConnection();
  if (!conn) return false;
  return (
    Boolean(conn.saveData) ||
    conn.effectiveType === '2g' ||
    conn.effectiveType === 'slow-2g'
  );
}

function shouldUseCompactVideo(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
}

export const CinematicVideoHero = memo(function CinematicVideoHero({
  onExplorePortfolio,
  onPartnerWithUs,
}: CinematicVideoHeroProps) {
  const reducedMotion = useGsapReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const userPausedRef = useRef(false);
  const userOverrideRef = useRef(false);
  const inViewportRef = useRef(true);

  // Keep chosen stream stable during live window resize to avoid mid-drag reloads
  const [useCompactStream] = useState<boolean>(() => shouldUseCompactVideo());
  const [dataRestricted, setDataRestricted] = useState<boolean>(() =>
    isDataConstrainedDevice(),
  );
  const [videoReady, setVideoReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [videoErrored, setVideoErrored] = useState(false);
  const [contentRevealed, setContentRevealed] = useState<boolean>(() => reducedMotion);

  // Listen for live Data Saver / slow network changes on supported browsers
  useEffect(() => {
    const conn = getNetworkConnection();
    if (!conn?.addEventListener) return;
    const handleChange = () => {
      setDataRestricted(isDataConstrainedDevice());
    };
    conn.addEventListener('change', handleChange);
    return () => {
      conn.removeEventListener?.('change', handleChange);
    };
  }, []);

  // Subtle compositor-only entrance trigger on first paint
  useEffect(() => {
    if (reducedMotion) {
      setContentRevealed(true);
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      setContentRevealed(true);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const attemptPlay = useCallback((video: HTMLVideoElement) => {
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    try {
      const promise = video.play();
      if (promise && typeof promise.then === 'function') {
        promise
          .then(() => {
            setAutoplayBlocked(false);
            setIsPlaying(true);
          })
          .catch(() => {
            // Autoplay rejected (e.g., iOS Low Power Mode or strict browser policy)
            setAutoplayBlocked(true);
            setVideoReady(false);
            setIsPlaying(false);
          });
      } else {
        const playing = !video.paused;
        setIsPlaying(playing);
        if (!playing) {
          setAutoplayBlocked(true);
          setVideoReady(false);
        }
      }
    } catch {
      setAutoplayBlocked(true);
      setVideoReady(false);
      setIsPlaying(false);
    }
  }, []);

  const isPosterOnlyRestricted =
    reducedMotion || videoErrored || (dataRestricted && !userOverrideRef.current);
  const mountVideoElement =
    !isPosterOnlyRestricted && (!autoplayBlocked || userOverrideRef.current);

  // Manage autoplay, viewport visibility pause (zero off-screen GPU decode), and tab visibility
  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;

    if (!mountVideoElement) {
      if (video && !video.paused) video.pause();
      setIsPlaying(false);
      return;
    }

    if (!video || !section) return;

    attemptPlay(video);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (!video.paused) video.pause();
      } else if (!userPausedRef.current && inViewportRef.current) {
        attemptPlay(video);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const isVisible = Boolean(entries[0]?.isIntersecting);
          inViewportRef.current = isVisible;
          if (!isVisible) {
            if (!video.paused) video.pause();
          } else if (!userPausedRef.current && !document.hidden) {
            attemptPlay(video);
          }
        },
        { threshold: 0.05 },
      );
      observer.observe(section);
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      observer?.disconnect();
    };
  }, [mountVideoElement, attemptPlay]);

  const handleVideoFailure = useCallback(() => {
    setVideoErrored(true);
    setVideoReady(false);
    setIsPlaying(false);
  }, []);

  const handleTogglePlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      // Allow explicit user gesture to opt into playback when autoplay was blocked or Data Saver active
      userOverrideRef.current = true;
      userPausedRef.current = false;
      setAutoplayBlocked(false);
      setDataRestricted(false);
      return;
    }
    if (video.paused) {
      userPausedRef.current = false;
      userOverrideRef.current = true;
      setAutoplayBlocked(false);
      attemptPlay(video);
    } else {
      userPausedRef.current = true;
      video.pause();
      setIsPlaying(false);
    }
  }, [attemptPlay]);

  const showPlaybackToggle = !reducedMotion && !videoErrored;
  const showActiveVideoLayer = mountVideoElement && videoReady && !autoplayBlocked;

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Ratan Impex International Brand Showcase"
      data-hero-mode={showActiveVideoLayer ? 'video' : 'poster'}
      className="relative w-full min-h-[480px] sm:min-h-[540px] lg:min-h-[600px] h-[100svh] max-h-[1040px] overflow-hidden bg-[#16110D] text-[#FAF7F1] select-none"
    >
      {/* Full-Bleed Static Poster Fallback (Instant LCP + Reduced-Motion, Data Saver & Autoplay-Blocked Fallback) */}
      <picture className="pointer-events-none absolute inset-0 block w-full h-full">
        <source srcSet={POSTER_WEBP_SRC} type="image/webp" />
        <img
          src={POSTER_JPG_SRC}
          alt="Ratan Impex curated international confectionery, biscuits, snacks and beverages showcase"
          width={1920}
          height={1080}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          draggable={false}
          className="w-full h-full min-w-full min-h-full object-cover object-center"
        />
      </picture>

      {/* Full-Width Autoplaying Muted Cinematic Product Showcase Film */}
      {mountVideoElement && (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={POSTER_WEBP_SRC}
          disablePictureInPicture
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => {
            setVideoReady(true);
            setIsPlaying(true);
            setAutoplayBlocked(false);
          }}
          onCanPlay={(event) => {
            const el = event.currentTarget;
            if (!el.paused) {
              setVideoReady(true);
            }
          }}
          onSuspend={(event) => {
            const el = event.currentTarget;
            if (el.paused && el.readyState < 2 && !userPausedRef.current) {
              setAutoplayBlocked(true);
              setVideoReady(false);
            }
          }}
          onPause={() => setIsPlaying(false)}
          onError={handleVideoFailure}
          className={`pointer-events-none absolute inset-0 w-full h-full min-w-full min-h-full object-cover object-center transition-opacity duration-700 ease-out ${
            showActiveVideoLayer ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {useCompactStream ? (
            <source
              src={VIDEO_MOBILE_MP4_SRC}
              type="video/mp4"
              onError={handleVideoFailure}
            />
          ) : (
            <>
              <source src={VIDEO_DESKTOP_MP4_SRC} type="video/mp4" />
              <source
                src={VIDEO_DESKTOP_WEBM_SRC}
                type="video/webm"
                onError={handleVideoFailure}
              />
            </>
          )}
        </video>
      )}

      {/* Sculpted Multi-Stop Dark Gradient Scrims — Banding-Free Readability Across Every Frame & Screen Size */}
      <div
        aria-hidden="true"
        data-hero-scrim="vertical"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(14,10,8,0.42) 0%, rgba(14,10,8,0.14) 18%, rgba(14,10,8,0.02) 38%, rgba(14,10,8,0.18) 54%, rgba(14,10,8,0.66) 76%, rgba(12,9,7,0.92) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        data-hero-scrim="mobile-cushion"
        className="pointer-events-none sm:hidden absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(12,9,7,0) 34%, rgba(12,9,7,0.30) 50%, rgba(12,9,7,0.58) 68%, rgba(12,9,7,0.72) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        data-hero-scrim="radial"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 88% 70% at 18% 92%, rgba(12,9,7,0.82) 0%, rgba(12,9,7,0.56) 36%, rgba(12,9,7,0.24) 64%, rgba(12,9,7,0.06) 82%, rgba(12,9,7,0) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        data-hero-scrim="directional"
        className="pointer-events-none hidden md:block absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(12,9,7,0.56) 0%, rgba(12,9,7,0.28) 28%, rgba(12,9,7,0.06) 52%, rgba(12,9,7,0) 70%)',
        }}
      />

      {/* Editorial Campaign Overlay — Lower-Left Composition Leaving Product Podium Unobstructed */}
      <div className="relative z-10 h-full ri-container flex flex-col justify-end pt-24 sm:pt-28 lg:pt-32 pb-8 sm:pb-12 lg:pb-16 xl:pb-20">
        <div className="max-w-[580px] lg:max-w-[620px] pr-12 sm:pr-14 lg:pr-0">
          <h1
            className={`font-display font-normal text-[#FAF7F1] text-[clamp(2rem,1.35rem+2.4vw,3.5rem)] leading-[1.04] tracking-[-0.02em] [text-wrap:balance] [text-shadow:0_2px_26px_rgba(10,7,5,0.55)] ${
              reducedMotion
                ? 'opacity-100 translate-y-0'
                : 'transition-[opacity,transform] duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform]'
            } ${contentRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}
          >
            Bringing{' '}
            <span className="italic text-[#E8D5B0]">International</span> Brands
            to Indian Shelves.
          </h1>

          <p
            className={`mt-3 sm:mt-4 lg:mt-5 max-w-[48ch] font-sans font-normal text-[15px] sm:text-[16px] leading-[1.6] text-[#F5EFE5]/95 [text-shadow:0_1px_16px_rgba(10,7,5,0.55)] ${
              reducedMotion
                ? 'opacity-100 translate-y-0'
                : 'transition-[opacity,transform] duration-[850ms] delay-[110ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform]'
            } ${contentRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          >
            Connecting international confectionery, biscuits, snacks and
            beverages with India&apos;s retail market.
          </p>

          <div
            className={`mt-6 sm:mt-7 lg:mt-8 flex flex-wrap items-center gap-3 sm:gap-4 ${
              reducedMotion
                ? 'opacity-100 translate-y-0'
                : 'transition-[opacity,transform] duration-[850ms] delay-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform]'
            } ${contentRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          >
            <button
              type="button"
              onClick={onExplorePortfolio}
              className="inline-flex items-center justify-center gap-2.5 min-h-[44px] sm:min-h-[48px] px-5 sm:px-7 rounded-xl bg-[#FAF7F1] text-[#221C18] hover:bg-white active:scale-[0.985] text-[13px] sm:text-[14px] font-medium tracking-[0.08em] uppercase whitespace-nowrap shrink-0 shadow-[0_10px_28px_rgba(0,0,0,0.34)] transition-[background-color,transform,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#E8D5B0] cursor-pointer"
            >
              <span>EXPLORE OUR PRODUCTS</span>
              <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={onPartnerWithUs}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[48px] px-5 sm:px-7 rounded-xl bg-[#1A1410]/62 hover:bg-[#1A1410]/82 active:scale-[0.985] text-[#FAF7F1] border border-[#FAF7F1]/40 hover:border-[#E8D5B0]/75 backdrop-blur-md text-[13px] sm:text-[14px] font-medium tracking-[0.08em] uppercase whitespace-nowrap shrink-0 shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-[background-color,border-color,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#E8D5B0] cursor-pointer"
            >
              <span>PARTNER WITH US</span>
            </button>
          </div>
        </div>
      </div>

      {/* Discreet Playback Control (Accessibility + Manual Play Opt-In on Autoplay-Blocked Devices) */}
      {showPlaybackToggle && (
        <button
          type="button"
          onClick={handleTogglePlayback}
          aria-label={isPlaying ? 'Pause showcase film' : 'Play showcase film'}
          aria-pressed={!isPlaying}
          className="absolute right-4 bottom-4 sm:right-8 sm:bottom-8 z-20 w-10 h-10 rounded-full inline-flex items-center justify-center bg-[#18120E]/60 hover:bg-[#18120E]/85 text-[#FAF7F1]/90 hover:text-white border border-[#FAF7F1]/28 backdrop-blur-md transition-[background-color,color,border-color,transform] duration-200 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8D5B0] cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" strokeWidth={1.75} />
          ) : (
            <Play className="w-4 h-4 translate-x-[0.5px]" strokeWidth={1.75} />
          )}
        </button>
      )}
    </section>
  );
});
