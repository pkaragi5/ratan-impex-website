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
  cursorColorClass = 'bg-[#7B1E2E]',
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

const HERITAGE_METRICS = [
  { key: 'founded', from: 1985, target: 2009, suffix: '', label: 'Year Established' },
  { key: 'partners', from: 0, target: 150, suffix: '+', label: 'Distribution Partners' },
  { key: 'states', from: 0, target: 25, suffix: '+', label: 'States Served Across India' },
  { key: 'hq', text: 'Hyderabad', label: 'National Headquarters' },
] as const;

const EDITORIAL_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const HEADLINE_TEXT = `Bringing global food brands to Indian shelves since ${COMPANY_INFO.foundedYear}.`;
const SUPPORT_PARAGRAPH_TEXT = `Headquartered in Hyderabad since ${COMPANY_INFO.foundedYear}, ${COMPANY_INFO.legalName} specialises in the marketing, brand development, and distribution of established confectionery, biscuit, dessert, and beverage brands sourced across Europe, the Middle East, and Southeast Asia.`;
const CITY_TEXT = 'Hyderabad';

// Coordinated timeline (ms) once section enters viewport
const HEADLINE_START_MS = 180;
const HEADLINE_DURATION_MS = 1220;
const PARA_START_MS = 1480;
const PARA_DURATION_MS = 1320;
const METRIC_BASE_START_MS = 2250;
const METRIC_STAGGER_MS = 130;
const COUNTER_DURATION_MS = 900;
const CITY_START_MS = METRIC_BASE_START_MS + METRIC_STAGGER_MS * 3;
const CITY_DURATION_MS = 540;
const CTA_START_MS = 3080;
const TOTAL_SEQUENCE_MS = 3650;

function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : value;
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export const HomepageIntroShowcase = memo(function HomepageIntroShowcase({
  onNavigate,
}: HomepageIntroShowcaseProps) {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const counterRefs = useRef<(HTMLSpanElement | null)[]>([]);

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
  const [metricCardStates, setMetricCardStates] = useState<boolean[]>(() =>
    reducedMotion ? [true, true, true, true] : [false, false, false, false],
  );
  const [cityCount, setCityCount] = useState<number>(() =>
    reducedMotion ? CITY_TEXT.length : 0,
  );
  const [cityActive, setCityActive] = useState<boolean>(false);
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
    setMetricCardStates([true, true, true, true]);
    setCityCount(CITY_TEXT.length);
    setCityActive(false);
    setCtaVisible(true);

    HERITAGE_METRICS.forEach((item, idx) => {
      const el = counterRefs.current[idx];
      if (el && 'target' in item) {
        el.textContent = `${item.target}${item.suffix}`;
      }
    });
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

  // Deterministic rAF choreography ensuring counters & text finish cleanly even if scrolled past
  useEffect(() => {
    if (!hasTriggered || reducedMotion) return;

    let rafId = 0;
    let startTs = 0;
    let lastHeadline = -1;
    let lastHeadlineActive = false;
    let lastPara = -1;
    let lastParaActive = false;
    let lastCity = -1;
    let lastCityActive = false;
    let lastCta = false;
    const lastMetricsShown = [false, false, false, false];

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

      // 3. Four statistics blocks & smooth numerical counters
      let metricsChanged = false;
      for (let idx = 0; idx < HERITAGE_METRICS.length; idx++) {
        const cardStart = METRIC_BASE_START_MS + idx * METRIC_STAGGER_MS;
        const cardVisible = elapsed >= cardStart;
        if (cardVisible !== lastMetricsShown[idx]) {
          lastMetricsShown[idx] = cardVisible;
          metricsChanged = true;
        }

        const item = HERITAGE_METRICS[idx];
        const el = counterRefs.current[idx];
        if (el && 'target' in item) {
          const p = clamp01((elapsed - cardStart) / COUNTER_DURATION_MS);
          const eased = easeOutCubic(p);
          const val = Math.round(item.from + (item.target - item.from) * eased);
          const formatted = `${val}${item.suffix}`;
          if (el.textContent !== formatted) {
            el.textContent = formatted;
          }
        }
      }
      if (metricsChanged) {
        setMetricCardStates([...lastMetricsShown]);
      }

      // 4. Letter-by-letter Hyderabad reveal
      const cRaw = clamp01((elapsed - CITY_START_MS) / CITY_DURATION_MS);
      const nextCity = Math.floor(cRaw * CITY_TEXT.length);
      const nextCityActive = elapsed >= CITY_START_MS && nextCity < CITY_TEXT.length;
      if (nextCity !== lastCity) {
        lastCity = nextCity;
        setCityCount(nextCity);
      }
      if (nextCityActive !== lastCityActive) {
        lastCityActive = nextCityActive;
        setCityActive(nextCityActive);
      }

      // 5. CTA buttons entrance after main copy & counters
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
        setMetricCardStates([true, true, true, true]);
        setCityCount(CITY_TEXT.length);
        setCityActive(false);
        setCtaVisible(true);
        HERITAGE_METRICS.forEach((item, idx) => {
          const el = counterRefs.current[idx];
          if (el && 'target' in item) {
            el.textContent = `${item.target}${item.suffix}`;
          }
        });
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [hasTriggered, reducedMotion]);

  return (
    <div
      ref={containerRef}
      className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start"
    >
      {/* Editorial Story Lead */}
      <div className="lg:col-span-7 space-y-5 sm:space-y-6">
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
          <p className="type-kicker text-[#7B1E2E]">
            International Import &amp; National Distribution
          </p>
        </div>

        <h2 className="type-section-title text-[#231510] max-w-[22ch]">
          <SpaceReservedTypewriter
            text={HEADLINE_TEXT}
            visibleCount={headlineCount}
            showCursor={headlineActive}
            cursorColorClass="bg-[#7B1E2E]"
            cursorWidthClass="w-[2px]"
          />
        </h2>

        <p className="type-body text-[#2B1B15]/84 max-w-[56ch]">
          <SpaceReservedTypewriter
            text={SUPPORT_PARAGRAPH_TEXT}
            visibleCount={paraCount}
            showCursor={paraActive}
            cursorColorClass="bg-[#5F5047]/70"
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

      {/* Verified Commercial Figures */}
      <div className="lg:col-span-5 grid grid-cols-2 gap-x-6 sm:gap-x-8 gap-y-8 lg:pt-6">
        {HERITAGE_METRICS.map((item, idx) => {
          const isCardShown = reducedMotion || metricCardStates[idx];
          return (
            <div
              key={item.label}
              style={
                reducedMotion
                  ? undefined
                  : {
                      opacity: isCardShown ? 1 : 0,
                      transform: isCardShown
                        ? 'translate3d(0, 0, 0)'
                        : 'translate3d(0, 14px, 0)',
                      transitionProperty: 'opacity, transform',
                      transitionDuration: '420ms',
                      transitionTimingFunction: EDITORIAL_EASE,
                    }
              }
              className="border-t border-[#C49A52]/55 pt-5 space-y-1.5"
            >
              <p className="font-display text-3xl sm:text-4xl font-semibold text-[#5A1522] tabular-nums leading-none">
                {'target' in item ? (
                  <span
                    ref={(el) => {
                      counterRefs.current[idx] = el;
                    }}
                  >
                    {reducedMotion
                      ? `${item.target}${item.suffix}`
                      : `${item.from}${item.suffix}`}
                  </span>
                ) : (
                  <SpaceReservedTypewriter
                    text={item.text}
                    visibleCount={cityCount}
                    showCursor={cityActive}
                    cursorColorClass="bg-[#5A1522]"
                    cursorWidthClass="w-[2px]"
                  />
                )}
              </p>
              <p className="font-sans text-[13px] font-normal text-[#5F5047] leading-snug">
                {item.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
});
