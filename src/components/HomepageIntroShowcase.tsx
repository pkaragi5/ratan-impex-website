import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { usePrefersReducedMotion } from './ScrollReveal';

export interface HomepageIntroShowcaseProps {
  onNavigate: (path: string) => void;
}

interface TextToken {
  text: string;
  start: number;
  end: number;
  isWhitespace: boolean;
}

function tokenizeText(text: string): TextToken[] {
  const parts = text.split(/(\s+)/);
  const tokens: TextToken[] = [];
  let cursor = 0;
  for (const part of parts) {
    if (!part) continue;
    tokens.push({
      text: part,
      start: cursor,
      end: cursor + part.length,
      isWhitespace: /^\s+$/.test(part),
    });
    cursor += part.length;
  }
  return tokens;
}

interface SpaceReservedTypewriterProps {
  text: string;
  visibleCount: number;
  showCursor: boolean;
  cursorColorClass?: string;
  cursorWidthClass?: string;
}

/**
 * Character-by-character typewriter with full pre-allocated word layout so
 * line breaks, font wrapping, and height never shift while characters appear.
 */
const SpaceReservedTypewriter = memo(function SpaceReservedTypewriter({
  text,
  visibleCount,
  showCursor,
  cursorColorClass = 'bg-[#651F2D]',
  cursorWidthClass = 'w-[2px]',
}: SpaceReservedTypewriterProps) {
  const tokens = useMemo(() => tokenizeText(text), [text]);
  const clamped = Math.max(0, Math.min(text.length, visibleCount));

  // Identify which single token currently owns the active blinking cursor
  const cursorTokenIdx = useMemo(() => {
    if (!showCursor || clamped >= text.length) return -1;
    if (clamped === 0) return 0;
    const idx = tokens.findIndex((t) => clamped > t.start && clamped <= t.end);
    return idx >= 0 ? idx : tokens.length - 1;
  }, [clamped, showCursor, text.length, tokens]);

  const cursorElement = (
    <span
      aria-hidden="true"
      className="relative inline-block w-0 h-[0.86em] align-[-0.08em]"
    >
      <span
        className={`absolute left-[1px] top-0 bottom-0 ${cursorWidthClass} ${cursorColorClass} ri-type-cursor`}
      />
    </span>
  );

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {tokens.map((tok, idx) => {
          const shownLen = Math.max(0, Math.min(tok.text.length, clamped - tok.start));
          const visiblePart = tok.text.slice(0, shownLen);
          const hiddenPart = tok.text.slice(shownLen);
          const hasCursor = idx === cursorTokenIdx;

          if (tok.isWhitespace) {
            return (
              <span key={idx}>
                {visiblePart}
                {hasCursor ? cursorElement : null}
                {hiddenPart ? (
                  <span className="opacity-0 select-none pointer-events-none">
                    {hiddenPart}
                  </span>
                ) : null}
              </span>
            );
          }

          return (
            <span key={idx} className="whitespace-nowrap">
              {visiblePart}
              {hasCursor ? cursorElement : null}
              {hiddenPart ? (
                <span className="opacity-0 select-none pointer-events-none">
                  {hiddenPart}
                </span>
              ) : null}
            </span>
          );
        })}
      </span>
    </>
  );
});

const EDITORIAL_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const HEADLINE_TEXT = `Bringing global food brands to Indian shelves since ${COMPANY_INFO.foundedYear}.`;
const SUPPORT_PARAGRAPH_TEXT = `Headquartered in Hyderabad since ${COMPANY_INFO.foundedYear}, ${COMPANY_INFO.legalName} specialises in the marketing, brand development, and distribution of established confectionery, biscuit, dessert, and beverage brands sourced across Europe, the Middle East, and Southeast Asia.`;

// Coordinated timeline (ms) once section enters viewport
const HEADLINE_START_MS = 180;
const HEADLINE_DURATION_MS = 1220;
const PARA_START_MS = 1480;
const PARA_DURATION_MS = 1320;
const CTA_START_MS = 2420;
const TOTAL_SEQUENCE_MS = 2950;

function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

export const HomepageIntroShowcase = memo(function HomepageIntroShowcase({
  onNavigate,
}: HomepageIntroShowcaseProps) {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [hasTriggered, setHasTriggered] = useState<boolean>(() => reducedMotion);
  const [eyebrowVisible, setEyebrowVisible] = useState<boolean>(() => reducedMotion);
  const [headlineCount, setHeadlineCount] = useState<number>(() =>
    reducedMotion ? HEADLINE_TEXT.length : 0,
  );
  const [headlineActive, setHeadlineActive] = useState<boolean>(false);
  const [paraCount, setParaCount] = useState<number>(() =>
    reducedMotion ? SUPPORT_PARAGRAPH_TEXT.length : 0,
  );
  const [paraActive, setParaActive] = useState<boolean>(false);
  const [ctaVisible, setCtaVisible] = useState<boolean>(() => reducedMotion);

  // If reduced motion toggles on at any time, immediately lock to final state
  useEffect(() => {
    if (!reducedMotion) return;
    setHasTriggered(true);
    setEyebrowVisible(true);
    setHeadlineCount(HEADLINE_TEXT.length);
    setHeadlineActive(false);
    setParaCount(SUPPORT_PARAGRAPH_TEXT.length);
    setParaActive(false);
    setCtaVisible(true);
  }, [reducedMotion]);

  // Play sequence once per page visit when the section enters the viewport
  useEffect(() => {
    if (reducedMotion || hasTriggered) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setHasTriggered(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    if (rect.top < vh * 0.88 && rect.bottom > 0) {
      setHasTriggered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting) {
          setHasTriggered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasTriggered, reducedMotion]);

  // Deterministic rAF choreography ensuring text & CTAs finish cleanly even if scrolled past
  useEffect(() => {
    if (!hasTriggered || reducedMotion) return;

    let rafId = 0;
    let startTs = 0;
    let lastHeadline = -1;
    let lastHeadlineActive = false;
    let lastPara = -1;
    let lastParaActive = false;
    let lastCta = false;

    setEyebrowVisible(true);

    const tick = (now: number) => {
      if (!startTs) startTs = now;
      const elapsed = now - startTs;

      // 1. Main serif headline typewriter
      const hRaw = clamp01((elapsed - HEADLINE_START_MS) / HEADLINE_DURATION_MS);
      const nextHeadline = Math.floor(hRaw * HEADLINE_TEXT.length);
      const nextHeadlineActive =
        elapsed >= HEADLINE_START_MS && nextHeadline < HEADLINE_TEXT.length;
      if (nextHeadline !== lastHeadline) {
        lastHeadline = nextHeadline;
        setHeadlineCount(nextHeadline);
      }
      if (nextHeadlineActive !== lastHeadlineActive) {
        lastHeadlineActive = nextHeadlineActive;
        setHeadlineActive(nextHeadlineActive);
      }

      // 2. Supporting paragraph typewriter (faster cadence)
      const pRaw = clamp01((elapsed - PARA_START_MS) / PARA_DURATION_MS);
      const nextPara = Math.floor(pRaw * SUPPORT_PARAGRAPH_TEXT.length);
      const nextParaActive =
        elapsed >= PARA_START_MS && nextPara < SUPPORT_PARAGRAPH_TEXT.length;
      if (nextPara !== lastPara) {
        lastPara = nextPara;
        setParaCount(nextPara);
      }
      if (nextParaActive !== lastParaActive) {
        lastParaActive = nextParaActive;
        setParaActive(nextParaActive);
      }

      // 3. CTA buttons entrance after main copy
      const nextCta = elapsed >= CTA_START_MS;
      if (nextCta !== lastCta) {
        lastCta = nextCta;
        setCtaVisible(nextCta);
      }

      if (elapsed < TOTAL_SEQUENCE_MS) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        // Lock cleanly on exact terminal state
        setHeadlineCount(HEADLINE_TEXT.length);
        setHeadlineActive(false);
        setParaCount(SUPPORT_PARAGRAPH_TEXT.length);
        setParaActive(false);
        setCtaVisible(true);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [hasTriggered, reducedMotion]);

  return (
    <div ref={containerRef} className="max-w-3xl space-y-6">
      <div
        style={
          reducedMotion
            ? undefined
            : {
                opacity: eyebrowVisible ? 1 : 0,
                transform: eyebrowVisible
                  ? 'translate3d(0, 0, 0)'
                  : 'translate3d(0, 12px, 0)',
                transitionProperty: 'opacity, transform',
                transitionDuration: '420ms',
                transitionTimingFunction: EDITORIAL_EASE,
              }
        }
      >
        <div className="flex items-center gap-3.5">
          <span aria-hidden="true" className="w-7 h-px bg-[#B49A70]" />
          <p className="type-kicker text-[#7A633E]">
            International Import &amp; National Distribution
          </p>
        </div>
      </div>

      <h2 className="font-display font-normal text-[#28231F] text-[clamp(2.25rem,4vw,3.75rem)] leading-[0.98] tracking-[-0.026em] max-w-[19ch]">
        <SpaceReservedTypewriter
          text={HEADLINE_TEXT}
          visibleCount={headlineCount}
          showCursor={headlineActive}
          cursorColorClass="bg-[#651F2D]"
          cursorWidthClass="w-[2px]"
        />
      </h2>

      <p className="type-body text-[#28231F]/80 max-w-[56ch]">
        <SpaceReservedTypewriter
          text={SUPPORT_PARAGRAPH_TEXT}
          visibleCount={paraCount}
          showCursor={paraActive}
          cursorColorClass="bg-[#645A52]/70"
          cursorWidthClass="w-[1.5px]"
        />
      </p>

      <div
        style={
          reducedMotion
            ? undefined
            : {
                opacity: ctaVisible ? 1 : 0,
                transform: ctaVisible
                  ? 'translate3d(0, 0, 0)'
                  : 'translate3d(0, 14px, 0)',
                transitionProperty: 'opacity, transform',
                transitionDuration: '480ms',
                transitionTimingFunction: EDITORIAL_EASE,
              }
        }
      >
        <div className="pt-2 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/our-network/')}
            className="ri-btn-primary"
          >
            <span>Explore Our Network</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/about-us/')}
            className="ri-btn-secondary"
          >
            <span>About Ratan Impex</span>
          </button>
        </div>
      </div>
    </div>
  );
});
