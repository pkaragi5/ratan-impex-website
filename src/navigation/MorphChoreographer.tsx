import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { motion } from 'motion/react';
import { EDITORIAL_SHOWCASE_PRODUCTS } from '../data/editorialShowcaseProducts';
import { EDITORIAL_IMAGES } from '../data/company';
import {
  BRAND_ORIGIN_GROUPS,
  HYDERABAD_DESTINATION,
} from '../data/distributionOrigins';
import type { ExhibitionSpaceId, TransitionDirection } from './spatialRoutes';
import type {
  FrozenOutgoingCapture,
  MorphNodeSnapshot,
  MorphSnapshotMap,
  RectBox,
} from './morphRegistry';

export interface ActiveMorphSession {
  id: number;
  fromSpace: ExhibitionSpaceId;
  toSpace: ExhibitionSpaceId;
  direction: TransitionDirection;
  outgoingCapture: FrozenOutgoingCapture;
  toSnapshots: MorphSnapshotMap | null;
}

interface MorphChoreographerProps {
  session: ActiveMorphSession;
  incomingMainEl: HTMLElement | null;
  onSettled: (sessionId: number) => void;
}

/** Balanced S-curve so element velocity is visibly sustained across mid-flight before plush deceleration */
const MORPH_EASE_BEZIER = [0.37, 0.0, 0.16, 1] as const;
const DEFAULT_DURATION_SEC = 1.42;

const TEAM_TRANSITION_IMAGES = [
  '/assets/aistudio/image_83756e52.webp',
  EDITORIAL_IMAGES.retailAisle,
  EDITORIAL_IMAGES.warehouseHero,
  EDITORIAL_IMAGES.horecaTable,
] as const;

interface TravelingCardSpec {
  key: string;
  from: RectBox;
  to: RectBox;
  fromRadius?: string;
  toRadius?: string;
  fromBg?: string;
  toBg?: string;
  fromBorder?: string;
  toBorder?: string;
  fromImgSrc?: string | null;
  toImgSrc?: string | null;
  fromObjectFit?: string;
  toObjectFit?: string;
  fromOpacity?: number;
  midOpacity?: number;
  toOpacity?: number;
  fromRotateDeg?: number;
  toRotateDeg?: number;
  paddingPx?: number;
  delay?: number;
  duration?: number;
  arcOffsetY?: number;
  arcOffsetX?: number;
  imgSwapWindow?: [number, number];
}

interface TravelingTextSpec {
  key: string;
  hideFromId: string;
  hideToId: string;
  from: MorphNodeSnapshot;
  to: MorphNodeSnapshot;
  delay?: number;
  duration?: number;
}

interface LineBridgeSpec {
  key: string;
  from: RectBox;
  to: RectBox;
  delay?: number;
  duration?: number;
}

interface MorphPlan {
  cards: TravelingCardSpec[];
  texts: TravelingTextSpec[];
  lineBridge?: LineBridgeSpec;
  routeConvergenceBox?: RectBox;
  centralBurgundyPassage?: RectBox;
  hiddenFromIds: Set<string>;
  hiddenToIds: Set<string>;
  fromHeaderRect?: RectBox;
  toHeaderRect?: RectBox;
}

function MorphCardTraveler({ spec }: { spec: TravelingCardSpec }) {
  const duration = spec.duration ?? 1.18;
  const delay = spec.delay ?? 0;
  const hasMid =
    spec.arcOffsetX !== undefined ||
    spec.arcOffsetY !== undefined ||
    spec.midOpacity !== undefined;

  const midLeft =
    (spec.from.left + spec.to.left) * 0.5 + (spec.arcOffsetX ?? 0);
  const midTop =
    (spec.from.top + spec.to.top) * 0.5 + (spec.arcOffsetY ?? 0);
  const midWidth = (spec.from.width + spec.to.width) * 0.5;
  const midHeight = (spec.from.height + spec.to.height) * 0.5;

  const animateProps = hasMid
    ? {
        left: [spec.from.left, midLeft, spec.to.left],
        top: [spec.from.top, midTop, spec.to.top],
        width: [spec.from.width, midWidth, spec.to.width],
        height: [spec.from.height, midHeight, spec.to.height],
        rotate: [
          spec.fromRotateDeg ?? 0,
          ((spec.fromRotateDeg ?? 0) + (spec.toRotateDeg ?? 0)) * 0.5,
          spec.toRotateDeg ?? 0,
        ],
        borderRadius: spec.toRadius ?? spec.fromRadius ?? '6px',
        backgroundColor: spec.toBg ?? spec.fromBg ?? 'transparent',
        borderColor: spec.toBorder ?? spec.fromBorder ?? 'transparent',
        opacity: [
          spec.fromOpacity ?? 1,
          spec.midOpacity ?? 1,
          spec.toOpacity ?? 1,
        ],
      }
    : {
        left: spec.to.left,
        top: spec.to.top,
        width: spec.to.width,
        height: spec.to.height,
        rotate: spec.toRotateDeg ?? 0,
        borderRadius: spec.toRadius ?? spec.fromRadius ?? '6px',
        backgroundColor: spec.toBg ?? spec.fromBg ?? 'transparent',
        borderColor: spec.toBorder ?? spec.fromBorder ?? 'transparent',
        opacity: spec.toOpacity ?? 1,
      };

  const showDualImages = Boolean(
    spec.fromImgSrc && spec.toImgSrc && spec.fromImgSrc !== spec.toImgSrc,
  );
  const showIncomingOnly = Boolean(!spec.fromImgSrc && spec.toImgSrc);
  const swapDelay = (spec.imgSwapWindow?.[0] ?? 0.36) * duration + delay;
  const swapDur =
    ((spec.imgSwapWindow?.[1] ?? 0.82) - (spec.imgSwapWindow?.[0] ?? 0.36)) *
    duration;

  return (
    <motion.div
      initial={{
        left: spec.from.left,
        top: spec.from.top,
        width: spec.from.width,
        height: spec.from.height,
        rotate: spec.fromRotateDeg ?? 0,
        borderRadius: spec.fromRadius ?? '0px',
        backgroundColor: spec.fromBg ?? 'transparent',
        borderColor: spec.fromBorder ?? 'transparent',
        borderWidth: spec.fromBorder || spec.toBorder ? '1px' : '0px',
        borderStyle: 'solid',
        opacity: spec.fromOpacity ?? 1,
      }}
      animate={animateProps}
      transition={{
        duration,
        delay,
        ease: MORPH_EASE_BEZIER,
        times: hasMid ? [0, 0.5, 1] : undefined,
      }}
      style={{
        position: 'fixed',
        padding: spec.paddingPx ? `${spec.paddingPx}px` : undefined,
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
      className="pointer-events-none will-change-transform flex items-center justify-center"
    >
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-[4px]">
        {spec.fromImgSrc && (
          <motion.img
            src={spec.fromImgSrc}
            alt=""
            decoding="async"
            draggable={false}
            initial={{ opacity: 1 }}
            animate={{ opacity: showDualImages ? 0 : 1 }}
            transition={{ duration: Math.max(0.24, swapDur), delay: swapDelay, ease: 'easeOut' }}
            style={{ objectFit: (spec.fromObjectFit as 'contain' | 'cover') || 'contain' }}
            className="w-full h-full block select-none rounded-[4px]"
          />
        )}
        {(showDualImages || showIncomingOnly) && spec.toImgSrc && (
          <motion.img
            src={spec.toImgSrc}
            alt=""
            decoding="async"
            draggable={false}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: Math.max(0.26, swapDur), delay: swapDelay, ease: 'easeInOut' }}
            style={{ objectFit: (spec.toObjectFit as 'contain' | 'cover') || 'contain' }}
            className="absolute inset-0 w-full h-full block select-none rounded-[4px]"
          />
        )}
      </div>
    </motion.div>
  );
}

function MorphTypographyTraveler({ spec }: { spec: TravelingTextSpec }) {
  const duration = spec.duration ?? 1.18;
  const delay = spec.delay ?? 0.04;
  const sameText =
    spec.from.textContent.toLowerCase() === spec.to.textContent.toLowerCase();

  const renderLines = (snap: MorphNodeSnapshot) =>
    snap.lines.length > 1
      ? snap.lines.map((line, i) => (
          <span key={i} className="block whitespace-nowrap">
            {line}
          </span>
        ))
      : snap.textContent;

  return (
    <motion.div
      initial={{
        left: spec.from.rect.left,
        top: spec.from.rect.top,
        width: spec.from.rect.width,
        height: Math.max(spec.from.rect.height, spec.to.rect.height),
      }}
      animate={{
        left: spec.to.rect.left,
        top: spec.to.rect.top,
        width: spec.to.rect.width,
        height: spec.to.rect.height,
      }}
      transition={{ duration, delay, ease: MORPH_EASE_BEZIER }}
      style={{ position: 'fixed' }}
      className="pointer-events-none will-change-transform"
    >
      <motion.div
        initial={{ opacity: 1, scale: 1 }}
        animate={
          sameText
            ? { opacity: 1, scale: 1 }
            : { opacity: [1, 0.85, 0], scale: [1, 0.99, 0.96] }
        }
        transition={
          sameText
            ? { duration, delay, ease: MORPH_EASE_BEZIER }
            : { duration, delay, ease: MORPH_EASE_BEZIER, times: [0, 0.16, 0.42] }
        }
        style={{
          position: 'absolute',
          inset: 0,
          fontFamily: spec.from.fontFamily,
          fontSize: spec.from.fontSize,
          fontWeight: spec.from.fontWeight,
          lineHeight: spec.from.lineHeight,
          letterSpacing: spec.from.letterSpacing,
          fontStyle: spec.from.fontStyle,
          textAlign: spec.from.textAlign as 'left' | 'center' | 'right',
          textTransform: spec.from.textTransform as 'uppercase' | 'none',
          color: spec.from.color,
        }}
      >
        {renderLines(spec.from)}
      </motion.div>

      {!sameText && (
        <motion.div
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: [0, 0.45, 1], scale: [1.02, 1.005, 1] }}
          transition={{
            duration,
            delay,
            ease: MORPH_EASE_BEZIER,
            times: [0, 0.32, 0.62],
          }}
          style={{
            position: 'absolute',
            inset: 0,
            fontFamily: spec.to.fontFamily,
            fontSize: spec.to.fontSize,
            fontWeight: spec.to.fontWeight,
            lineHeight: spec.to.lineHeight,
            letterSpacing: spec.to.letterSpacing,
            fontStyle: spec.to.fontStyle,
            textAlign: spec.to.textAlign as 'left' | 'center' | 'right',
            textTransform: spec.to.textTransform as 'uppercase' | 'none',
            color: spec.to.color,
          }}
        >
          {renderLines(spec.to)}
        </motion.div>
      )}
    </motion.div>
  );
}

/**
 * Draws the champagne-gold connecting vectors straight from moving panel corners into the live Globe box
 */
function RouteConvergenceLines({ box }: { box: RectBox }) {
  const cx = box.width * 0.5;
  const cy = box.height * 0.46;
  const pts = BRAND_ORIGIN_GROUPS.map((g, i) => {
    const angle = ((i / BRAND_ORIGIN_GROUPS.length) * Math.PI * 1.65) - Math.PI * 0.85;
    const rx = box.width * (0.28 + ((i % 2) * 0.09));
    const ry = box.height * 0.32;
    return {
      id: g.id,
      x: cx + Math.cos(angle) * rx,
      y: cy + Math.sin(angle) * ry,
    };
  });

  return (
    <svg
      style={{
        position: 'fixed',
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
      }}
      viewBox={`0 0 ${box.width} ${box.height}`}
      fill="none"
      aria-hidden="true"
      className="pointer-events-none overflow-visible"
    >
      {pts.map((pt, i) => {
        const midX = (pt.x + cx) * 0.5;
        const midY = Math.min(pt.y, cy) - 42;
        const d = `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)}`;
        return (
          <g key={`${pt.id}-${HYDERABAD_DESTINATION.fullLabel}`}>
            <motion.path
              d={d}
              stroke="#B49A70"
              strokeWidth="1.4"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0.25 }}
              animate={{ pathLength: 1, opacity: [0.3, 0.92, 0.25] }}
              transition={{
                duration: 1.08,
                delay: 0.12 + i * 0.05,
                ease: MORPH_EASE_BEZIER,
              }}
            />
          </g>
        );
      })}
      <motion.circle
        cx={cx}
        cy={cy}
        r="5"
        fill="#B49A70"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0.4, 1.3, 0.8], opacity: [0, 0.95, 0] }}
        transition={{ duration: 1.05, delay: 0.24, ease: MORPH_EASE_BEZIER }}
      />
    </svg>
  );
}

function findFirstBySuffix(map: MorphSnapshotMap, suffix: string): MorphNodeSnapshot | undefined {
  return Object.values(map).find((n) => n.id.endsWith(suffix));
}

function collectByPrefix(map: MorphSnapshotMap, prefix: string): MorphNodeSnapshot[] {
  return Object.values(map)
    .filter((n) => n.id.startsWith(prefix))
    .sort((a, b) => {
      const na = parseInt(a.id.replace(prefix, ''), 10);
      const nb = parseInt(b.id.replace(prefix, ''), 10);
      return (Number.isNaN(na) ? 0 : na) - (Number.isNaN(nb) ? 0 : nb);
    });
}

function buildContinuousPlan(
  fromSpace: ExhibitionSpaceId,
  toSpace: ExhibitionSpaceId,
  fromMap: MorphSnapshotMap,
  toMap: MorphSnapshotMap,
  vw: number,
  vh: number,
): MorphPlan {
  const cards: TravelingCardSpec[] = [];
  const texts: TravelingTextSpec[] = [];
  const hiddenFromIds = new Set<string>();
  const hiddenToIds = new Set<string>();
  let lineBridge: LineBridgeSpec | undefined;
  let routeConvergenceBox: RectBox | undefined;
  let centralBurgundyPassage: RectBox | undefined;

  // Always connect real headers, eyebrows, and display headlines between spaces
  const fromTitle = findFirstBySuffix(fromMap, '-title');
  const toTitle = findFirstBySuffix(toMap, '-title');
  if (fromTitle && toTitle) {
    texts.push({
      key: `morph-title-${fromSpace}-${toSpace}`,
      hideFromId: fromTitle.id,
      hideToId: toTitle.id,
      from: fromTitle,
      to: toTitle,
      delay: 0.04,
      duration: 1.16,
    });
    hiddenFromIds.add(fromTitle.id);
    hiddenToIds.add(toTitle.id);
  }

  const fromEyebrow = findFirstBySuffix(fromMap, '-eyebrow');
  const toEyebrow = findFirstBySuffix(toMap, '-eyebrow');
  if (fromEyebrow && toEyebrow) {
    texts.push({
      key: `morph-eyebrow-${fromSpace}-${toSpace}`,
      hideFromId: fromEyebrow.id,
      hideToId: toEyebrow.id,
      from: fromEyebrow,
      to: toEyebrow,
      delay: 0.02,
      duration: 1.08,
    });
    hiddenFromIds.add(fromEyebrow.id);
    hiddenToIds.add(toEyebrow.id);
  }

  const fromHdrRaw = findFirstBySuffix(fromMap, '-header-bg');
  const toHdrRaw = findFirstBySuffix(toMap, '-header-bg');
  const fromHdrRect = fromHdrRaw
    ? {
        ...fromHdrRaw.rect,
        height:
          fromSpace === 'network'
            ? Math.min(fromHdrRaw.rect.height, 420)
            : fromHdrRaw.rect.height,
      }
    : undefined;
  const toHdrRect = toHdrRaw
    ? {
        ...toHdrRaw.rect,
        height:
          toSpace === 'network'
            ? Math.min(toHdrRaw.rect.height, 420)
            : toHdrRaw.rect.height,
      }
    : undefined;

  // -------------------------------------------------------------------------
  // 1. HOME -> ABOUT US
  // -------------------------------------------------------------------------
  if (fromSpace === 'home' && toSpace === 'about') {
    const aboutShowcase = toMap['about-portfolio-frame'];
    const heroProducts = collectByPrefix(fromMap, 'hero-product-');

    if (heroProducts.length > 0 && aboutShowcase) {
      hiddenToIds.add('about-portfolio-frame');
      const targetRect = aboutShowcase.rect;
      const innerPad = 14;
      const innerW = Math.max(120, targetRect.width - innerPad * 2);
      const innerH = Math.max(60, targetRect.height - innerPad * 2);
      const dockCount = Math.min(5, heroProducts.length);
      const slotW = innerW / dockCount;

      heroProducts.forEach((prod, i) => {
        hiddenFromIds.add(prod.id);
        const origMeta = EDITORIAL_SHOWCASE_PRODUCTS.find((p) => p.id === prod.productId);
        const initialRotate = origMeta?.entrance.settleRotate ?? 0;

        if (i < dockCount) {
          cards.push({
            key: `hp-to-showcase-${prod.id}`,
            from: prod.rect,
            to: {
              left: targetRect.left + innerPad + i * slotW,
              top: targetRect.top + innerPad + innerH * 0.06,
              width: slotW * 0.95,
              height: innerH * 0.88,
            },
            fromImgSrc: prod.imgSrc,
            fromObjectFit: 'contain',
            fromRotateDeg: initialRotate,
            toRotateDeg: 0,
            arcOffsetY: i % 2 === 0 ? -48 : 38,
            delay: 0.04 + i * 0.04,
            duration: 1.18,
            fromOpacity: 1,
            midOpacity: 1,
            toOpacity: 0.12,
          });
        } else {
          const goLeft = prod.rect.left + prod.rect.width * 0.5 < vw * 0.5;
          cards.push({
            key: `hp-to-edge-${prod.id}`,
            from: prod.rect,
            to: {
              left: goLeft ? -prod.rect.width * 0.5 : vw - prod.rect.width * 0.5,
              top: prod.rect.top + (i % 2 === 0 ? -36 : 42),
              width: prod.rect.width * 0.92,
              height: prod.rect.height * 0.92,
            },
            fromImgSrc: prod.imgSrc,
            fromObjectFit: 'contain',
            fromRotateDeg: initialRotate,
            toRotateDeg: goLeft ? -10 : 10,
            delay: 0.02 + (i - dockCount) * 0.045,
            duration: 1.04,
            fromOpacity: 1,
            midOpacity: 0.78,
            toOpacity: 0,
          });
        }
      });

      cards.push({
        key: 'about-showcase-arrive',
        from: {
          left: targetRect.left + targetRect.width * 0.03,
          top: targetRect.top + 30,
          width: targetRect.width * 0.94,
          height: targetRect.height * 0.94,
        },
        to: targetRect,
        fromRadius: '10px',
        toRadius: aboutShowcase.radius,
        fromBg: 'rgba(255,253,249,0.2)',
        toBg: aboutShowcase.bgColor,
        fromBorder: 'rgba(196,154,82,0.18)',
        toBorder: aboutShowcase.borderColor,
        fromImgSrc: aboutShowcase.imgSrc,
        fromObjectFit: 'contain',
        paddingPx: 12,
        fromOpacity: 0,
        midOpacity: 0.72,
        toOpacity: 1,
        delay: 0.44,
        duration: 0.86,
      });
    } else {
      const homeBrandCards = collectByPrefix(fromMap, 'home-brand-card-').slice(0, 4);
      const targets = [toMap['about-portfolio-frame'], toMap['about-ledger'], toMap['about-hq-card']].filter(
        Boolean,
      ) as MorphNodeSnapshot[];
      homeBrandCards.forEach((card, idx) => {
        const dest = targets[idx % targets.length];
        if (!dest) return;
        hiddenFromIds.add(card.id);
        cards.push({
          key: `scrolled-home-card-${idx}`,
          from: card.rect,
          to: dest.rect,
          fromBg: card.bgColor,
          toBg: dest.bgColor,
          fromBorder: card.borderColor,
          toBorder: dest.borderColor,
          fromRadius: card.radius,
          toRadius: dest.radius,
          fromImgSrc: card.imgSrc,
          toImgSrc: dest.imgSrc,
          paddingPx: 12,
          fromOpacity: 1,
          midOpacity: 0.9,
          toOpacity: 0.98,
          delay: 0.04 + idx * 0.05,
          duration: 1.15,
        });
      });
    }

    return {
      cards,
      texts,
      hiddenFromIds,
      hiddenToIds,
      fromHeaderRect: fromHdrRect,
      toHeaderRect: toHdrRect,
    };
  }

  // -------------------------------------------------------------------------
  // 2. ABOUT US -> HOME (Reverse release of floating Hero packages)
  // -------------------------------------------------------------------------
  if (fromSpace === 'about' && toSpace === 'home') {
    const showcase = fromMap['about-portfolio-frame'];
    const heroProducts = collectByPrefix(toMap, 'hero-product-');
    const originBox: RectBox = showcase?.rect ?? {
      left: vw * 0.55,
      top: vh * 0.42,
      width: vw * 0.34,
      height: 150,
    };

    if (showcase) {
      hiddenFromIds.add('about-portfolio-frame');
      cards.push({
        key: 'about-showcase-release',
        from: showcase.rect,
        to: {
          left: showcase.rect.left,
          top: showcase.rect.top - 16,
          width: showcase.rect.width,
          height: showcase.rect.height,
        },
        fromRadius: showcase.radius,
        toRadius: showcase.radius,
        fromBg: showcase.bgColor,
        toBg: 'rgba(255,253,249,0)',
        fromBorder: showcase.borderColor,
        toBorder: 'rgba(196,154,82,0)',
        fromImgSrc: showcase.imgSrc,
        fromObjectFit: 'contain',
        paddingPx: 12,
        fromOpacity: 1,
        midOpacity: 0.4,
        toOpacity: 0,
        delay: 0,
        duration: 0.65,
      });
    }

    heroProducts.forEach((prod, i) => {
      hiddenToIds.add(prod.id);
      const slotW = originBox.width / Math.max(1, Math.min(5, heroProducts.length));
      const meta = EDITORIAL_SHOWCASE_PRODUCTS.find((p) => p.id === prod.productId);
      const settleRot = meta?.entrance.settleRotate ?? 0;

      cards.push({
        key: `release-to-hero-${prod.id}`,
        from: {
          left: originBox.left + (i % 5) * slotW,
          top: originBox.top + originBox.height * 0.14,
          width: Math.max(64, prod.rect.width * 0.52),
          height: Math.max(64, prod.rect.height * 0.52),
        },
        to: prod.rect,
        fromImgSrc: prod.imgSrc,
        fromObjectFit: 'contain',
        fromRotateDeg: 0,
        toRotateDeg: settleRot,
        arcOffsetY: i % 2 === 0 ? -42 : 34,
        fromOpacity: 0.25,
        midOpacity: 0.98,
        toOpacity: 1,
        delay: 0.08 + i * 0.032,
        duration: 1.18,
      });
    });

    return {
      cards,
      texts,
      hiddenFromIds,
      hiddenToIds,
      fromHeaderRect: fromHdrRect,
      toHeaderRect: toHdrRect,
    };
  }

  // -------------------------------------------------------------------------
  // 3. ABOUT US -> OUR PRODUCTS (Horizontal line extends into showroom gold rule; panels morph into brand frames)
  // -------------------------------------------------------------------------
  if (fromSpace === 'about' && toSpace === 'products') {
    const aboutRule = fromMap['about-rule'];
    const prodRule = toMap['products-toolbar-rule'];
    if (aboutRule && prodRule) {
      lineBridge = {
        key: 'about-to-products-wire',
        from: {
          left: aboutRule.rect.left,
          top: aboutRule.rect.top,
          width: aboutRule.rect.width,
          height: 2,
        },
        to: {
          left: prodRule.rect.left,
          top: prodRule.rect.top + prodRule.rect.height,
          width: prodRule.rect.width,
          height: 2,
        },
        delay: 0.05,
        duration: 0.96,
      };
    }

    const fromPanels = [
      fromMap['about-portfolio-frame'],
      fromMap['about-hq-card'],
      fromMap['about-ledger'],
    ].filter(Boolean) as MorphNodeSnapshot[];
    const prodCards = collectByPrefix(toMap, 'products-card-').slice(0, 6);

    prodCards.forEach((dest, idx) => {
      hiddenToIds.add(dest.id);
      const src = fromPanels[idx % Math.max(1, fromPanels.length)];
      if (src) hiddenFromIds.add(src.id);

      const startBox: RectBox = src
        ? {
            left: src.rect.left + (idx >= 3 ? (idx - 2) * 24 : 0),
            top: src.rect.top + (idx >= 3 ? 28 : 0),
            width: Math.min(src.rect.width, dest.rect.width * 1.15),
            height: Math.min(src.rect.height, dest.rect.height * 0.95),
          }
        : {
            left: dest.rect.left,
            top: Math.max(80, dest.rect.top - 120),
            width: dest.rect.width * 0.85,
            height: dest.rect.height * 0.85,
          };

      const fallbackVisual =
        EDITORIAL_SHOWCASE_PRODUCTS[idx % EDITORIAL_SHOWCASE_PRODUCTS.length]?.imageSrc ?? null;

      cards.push({
        key: `about-panel-to-prod-${idx}`,
        from: startBox,
        to: dest.rect,
        fromBg: '#FAF7F1',
        toBg: dest.bgColor && dest.bgColor !== 'rgba(0, 0, 0, 0)' ? dest.bgColor : '#FAF7F1',
        fromBorder: src?.borderColor ?? 'rgba(180,154,112,0.42)',
        toBorder: dest.borderColor && dest.borderColor !== 'rgba(0, 0, 0, 0)' ? dest.borderColor : 'rgba(180,154,112,0.34)',
        fromRadius: src?.radius ?? '6px',
        toRadius: dest.radius,
        fromImgSrc: idx === 0 && src?.imgSrc ? src.imgSrc : fallbackVisual,
        toImgSrc: dest.imgSrc,
        fromObjectFit: 'contain',
        toObjectFit: 'contain',
        paddingPx: 20,
        arcOffsetY: -26,
        fromOpacity: 0.96,
        midOpacity: 0.98,
        toOpacity: 1,
        delay: 0.04 + idx * 0.04,
        duration: 1.14,
        imgSwapWindow: [0.2, 0.62],
      });
    });

    return {
      cards,
      texts,
      lineBridge,
      hiddenFromIds,
      hiddenToIds,
      fromHeaderRect: fromHdrRect,
      toHeaderRect: toHdrRect,
    };
  }

  // -------------------------------------------------------------------------
  // 4. OUR PRODUCTS -> OUR TEAM (Product exhibition frames separate & morph into 4 division panels)
  // -------------------------------------------------------------------------
  if (fromSpace === 'products' && toSpace === 'team') {
    const prodCards = collectByPrefix(fromMap, 'products-card-').slice(0, 6);
    const teamPanels = collectByPrefix(toMap, 'team-panel-').slice(0, 4);

    teamPanels.forEach((panel, idx) => {
      hiddenToIds.add(panel.id);
      const src = prodCards[idx] ?? prodCards[idx % Math.max(1, prodCards.length)];
      if (src) hiddenFromIds.add(src.id);

      const startBox: RectBox = src?.rect ?? {
        left: panel.rect.left,
        top: panel.rect.top - 90,
        width: panel.rect.width * 0.72,
        height: panel.rect.height * 0.85,
      };

      cards.push({
        key: `prod-to-team-${idx}`,
        from: startBox,
        to: panel.rect,
        fromRadius: src?.radius ?? '2px',
        toRadius: panel.radius,
        fromBg: src?.bgColor ?? '#FAF7F1',
        toBg: panel.bgColor,
        fromBorder: src?.borderColor ?? 'rgba(180,154,112,0.4)',
        toBorder: panel.borderColor,
        fromImgSrc: src?.imgSrc ?? null,
        toImgSrc: TEAM_TRANSITION_IMAGES[idx % TEAM_TRANSITION_IMAGES.length],
        fromObjectFit: 'contain',
        toObjectFit: 'cover',
        paddingPx: 14,
        arcOffsetX: (idx % 2 === 0 ? -1 : 1) * 26,
        arcOffsetY: -20,
        fromOpacity: 1,
        midOpacity: 0.96,
        toOpacity: 0.14,
        delay: 0.04 + idx * 0.055,
        duration: 1.18,
        imgSwapWindow: [0.3, 0.72],
      });
    });

    // Any remaining visible product cards drift softly toward outer margins
    prodCards.slice(4).forEach((extra, j) => {
      hiddenFromIds.add(extra.id);
      const goLeft = extra.rect.left < vw * 0.5;
      cards.push({
        key: `prod-extra-clear-${j}`,
        from: extra.rect,
        to: {
          left: goLeft ? -extra.rect.width * 0.35 : vw - extra.rect.width * 0.65,
          top: extra.rect.top + 48,
          width: extra.rect.width * 0.88,
          height: extra.rect.height * 0.88,
        },
        fromBg: extra.bgColor,
        toBg: extra.bgColor,
        fromBorder: extra.borderColor,
        toBorder: 'rgba(196,154,82,0)',
        fromImgSrc: extra.imgSrc,
        paddingPx: 12,
        fromOpacity: 0.95,
        midOpacity: 0.45,
        toOpacity: 0,
        delay: 0.02 + j * 0.04,
        duration: 0.82,
      });
    });

    return {
      cards,
      texts,
      hiddenFromIds,
      hiddenToIds,
      fromHeaderRect: fromHdrRect,
      toHeaderRect: toHdrRect,
    };
  }

  // -------------------------------------------------------------------------
  // 5. OUR TEAM -> OUR NETWORK (Division panels rise & converge radially around Globe as gold routes arc in)
  // -------------------------------------------------------------------------
  if (fromSpace === 'team' && toSpace === 'network') {
    const teamPanels = collectByPrefix(fromMap, 'team-panel-').slice(0, 4);
    const globeStage = toMap['network-globe-stage'];
    const targetGlobe: RectBox = globeStage?.rect ?? {
      left: vw * 0.25,
      top: vh * 0.34,
      width: vw * 0.5,
      height: 440,
    };
    routeConvergenceBox = targetGlobe;

    teamPanels.forEach((panel, idx) => {
      hiddenFromIds.add(panel.id);
      const isLeft = idx % 2 === 0;
      const isTop = idx < 2;
      // Keep starting rects visible in lower viewport even when OurTeamPage is at scrollY=0
      const clampedStartTop = Math.min(panel.rect.top, vh - (isTop ? 205 : 130));
      const startBox: RectBox = {
        left: panel.rect.left,
        top: clampedStartTop,
        width: panel.rect.width,
        height: Math.min(panel.rect.height, 220),
      };

      const targetX = isLeft
        ? targetGlobe.left + targetGlobe.width * 0.14
        : targetGlobe.left + targetGlobe.width * 0.72;
      const targetY = isTop
        ? targetGlobe.top + targetGlobe.height * 0.18
        : targetGlobe.top + targetGlobe.height * 0.64;

      cards.push({
        key: `team-to-route-${idx}`,
        from: startBox,
        to: {
          left: targetX,
          top: targetY,
          width: Math.min(panel.rect.width * 0.24, 118),
          height: Math.min(panel.rect.height * 0.24, 78),
        },
        fromBg: '#FAF7F1',
        toBg: '#28231F',
        fromBorder: 'rgba(180,154,112,0.42)',
        toBorder: '#B49A70',
        fromRadius: panel.radius,
        toRadius: '999px',
        fromImgSrc: TEAM_TRANSITION_IMAGES[idx % TEAM_TRANSITION_IMAGES.length],
        fromObjectFit: 'cover',
        paddingPx: 6,
        arcOffsetX: (isLeft ? -1 : 1) * 44,
        arcOffsetY: -65,
        fromOpacity: 0.96,
        midOpacity: 0.88,
        toOpacity: 0,
        delay: 0.02 + idx * 0.04,
        duration: 1.14,
      });
    });

    return {
      cards,
      texts,
      routeConvergenceBox,
      hiddenFromIds,
      hiddenToIds,
      fromHeaderRect: fromHdrRect,
      toHeaderRect: toHdrRect,
    };
  }

  // -------------------------------------------------------------------------
  // 6. OUR NETWORK -> GALLERY (Live Globe & route arcs divide cleanly into 6 expanding Gallery frames)
  // -------------------------------------------------------------------------
  if (fromSpace === 'network' && toSpace === 'gallery') {
    const globeStage = fromMap['network-globe-stage'];
    const galleryCards = collectByPrefix(toMap, 'gallery-card-').slice(0, 6);
    const globeOrigin: RectBox = globeStage?.rect ?? {
      left: vw * 0.28,
      top: vh * 0.34,
      width: vw * 0.44,
      height: 400,
    };
    if (globeStage) {
      hiddenFromIds.add('network-globe-stage');
    }

    const cx = globeOrigin.left + globeOrigin.width * 0.5;
    const cy = globeOrigin.top + globeOrigin.height * 0.46;
    const globeSnapUrl = globeStage?.canvasDataUrl ?? globeStage?.imgSrc ?? null;

    galleryCards.forEach((dest, idx) => {
      hiddenToIds.add(dest.id);
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const startW = Math.min(200, globeOrigin.width * 0.34);
      const startH = Math.min(148, globeOrigin.height * 0.32);

      cards.push({
        key: `globe-to-gallery-${idx}`,
        from: {
          left: cx - startW * 0.5 + (col - 1) * 96,
          top: cy - startH * 0.5 + (row - 0.5) * 68,
          width: startW,
          height: startH,
        },
        to: dest.rect,
        fromRadius: '96px',
        toRadius: dest.radius,
        fromBg: '#28231F',
        toBg: dest.bgColor,
        fromBorder: 'rgba(180,154,112,0.65)',
        toBorder: dest.borderColor,
        fromImgSrc: globeSnapUrl,
        toImgSrc: dest.imgSrc,
        fromObjectFit: 'contain',
        toObjectFit: 'cover',
        arcOffsetY: row === 0 ? -42 : 24,
        fromOpacity: 0.96,
        midOpacity: 0.98,
        toOpacity: 1,
        delay: 0.04 + idx * 0.035,
        duration: 1.18,
        imgSwapWindow: [0.15, 0.56],
      });
    });

    return {
      cards,
      texts,
      hiddenFromIds,
      hiddenToIds,
      fromHeaderRect: fromHdrRect,
      toHeaderRect: toHdrRect,
    };
  }

  // -------------------------------------------------------------------------
  // 7. GALLERY -> CONTACT US (Gallery frames part outward, opening deep burgundy central threshold into Form & Desk)
  // -------------------------------------------------------------------------
  if (fromSpace === 'gallery' && toSpace === 'contact') {
    const galleryCards = collectByPrefix(fromMap, 'gallery-card-').slice(0, 6);
    const formPanel = toMap['contact-form-panel'];
    const sidebarPanel = toMap['contact-sidebar-panel'];

    if (
      formPanel &&
      sidebarPanel &&
      sidebarPanel.rect.left > formPanel.rect.left + formPanel.rect.width - 10
    ) {
      const formRight = formPanel.rect.left + formPanel.rect.width;
      centralBurgundyPassage = {
        left: formRight - 64,
        top: Math.min(formPanel.rect.top, sidebarPanel.rect.top) - 18,
        width: Math.max(150, sidebarPanel.rect.left - formRight + 128),
        height: Math.max(formPanel.rect.height, 440),
      };
    } else {
      centralBurgundyPassage = {
        left: vw * 0.34,
        top: vh * 0.38,
        width: vw * 0.32,
        height: vh * 0.54,
      };
    }

    galleryCards.forEach((card, idx) => {
      hiddenFromIds.add(card.id);
      const col = idx % 3;
      const isCenterColumn = col === 1 && vw >= 768;
      const isRightColumn = col === 2 || card.rect.left + card.rect.width * 0.5 > vw * 0.55;
      const dest = isRightColumn ? sidebarPanel : formPanel;

      if (dest && idx < 4) {
        hiddenToIds.add(dest.id);
        cards.push({
          key: `gallery-part-into-contact-${idx}`,
          from: card.rect,
          to: {
            left: isCenterColumn ? formPanel?.rect.left ?? card.rect.left - 180 : dest.rect.left,
            top: dest.rect.top + (idx % 2) * 28,
            width: dest.rect.width,
            height: Math.min(dest.rect.height, 360),
          },
          fromRadius: card.radius,
          toRadius: dest.radius,
          fromBg: card.bgColor,
          toBg: dest.bgColor,
          fromBorder: card.borderColor,
          toBorder: dest.borderColor,
          fromImgSrc: card.imgSrc,
          fromObjectFit: 'cover',
          arcOffsetX: isRightColumn ? 130 : isCenterColumn ? -140 : -110,
          fromOpacity: 1,
          midOpacity: isCenterColumn ? 0.34 : 0.78,
          toOpacity: isCenterColumn ? 0 : 0.08,
          delay: 0.02 + idx * 0.04,
          duration: isCenterColumn ? 0.92 : 1.14,
        });
      } else {
        cards.push({
          key: `gallery-part-edge-${idx}`,
          from: card.rect,
          to: {
            left: isRightColumn ? vw - card.rect.width * 0.25 : -card.rect.width * 0.75,
            top: card.rect.top + 36,
            width: card.rect.width,
            height: card.rect.height,
          },
          fromRadius: card.radius,
          toRadius: card.radius,
          fromBg: card.bgColor,
          toBg: card.bgColor,
          fromImgSrc: card.imgSrc,
          fromObjectFit: 'cover',
          fromOpacity: 1,
          midOpacity: 0.55,
          toOpacity: 0,
          delay: 0.02 + idx * 0.035,
          duration: 0.96,
        });
      }
    });

    return {
      cards,
      texts,
      centralBurgundyPassage,
      hiddenFromIds,
      hiddenToIds,
      fromHeaderRect: fromHdrRect,
      toHeaderRect: toHdrRect,
    };
  }

  // -------------------------------------------------------------------------
  // 8. ANY PAGE -> HOME (Outgoing panels part gently while clean borderless hero products emerge to their exact positions)
  // -------------------------------------------------------------------------
  if (toSpace === 'home') {
    const heroProducts = collectByPrefix(toMap, 'hero-product-');
    const outgoingPanels = [
      ...collectByPrefix(fromMap, 'products-card-'),
      ...collectByPrefix(fromMap, 'team-panel-'),
      ...collectByPrefix(fromMap, 'gallery-card-'),
      ...[
        fromMap['about-portfolio-frame'],
        fromMap['contact-form-panel'],
        fromMap['contact-sidebar-panel'],
        fromMap['network-globe-stage'],
      ].filter((x): x is MorphNodeSnapshot => Boolean(x)),
    ].slice(0, 6);

    outgoingPanels.forEach((panel, i) => {
      hiddenFromIds.add(panel.id);
      const goLeft = panel.rect.left + panel.rect.width * 0.5 < vw * 0.5;
      cards.push({
        key: `retire-panel-${i}`,
        from: panel.rect,
        to: {
          left: goLeft ? -Math.min(panel.rect.width * 0.45, 220) : vw - Math.min(panel.rect.width * 0.55, 260),
          top: panel.rect.top + 32,
          width: panel.rect.width * 0.92,
          height: Math.min(panel.rect.height, 340),
        },
        fromRadius: panel.radius,
        toRadius: panel.radius,
        fromBg: panel.bgColor,
        toBg: panel.bgColor,
        fromBorder: panel.borderColor,
        toBorder: 'rgba(196,154,82,0)',
        fromImgSrc: panel.canvasDataUrl ?? panel.imgSrc,
        fromObjectFit: panel.imgObjectFit || 'cover',
        fromOpacity: 0.92,
        midOpacity: 0.45,
        toOpacity: 0,
        delay: 0.02 + i * 0.03,
        duration: 0.84,
      });
    });

    heroProducts.forEach((prod, i) => {
      hiddenToIds.add(prod.id);
      const meta = EDITORIAL_SHOWCASE_PRODUCTS.find((p) => p.id === prod.productId);
      const settleRot = meta?.entrance.settleRotate ?? 0;
      const isLeftSide = prod.rect.left + prod.rect.width * 0.5 < vw * 0.5;

      cards.push({
        key: `home-arrive-prod-${prod.id}`,
        from: {
          left: isLeftSide ? Math.max(24, prod.rect.left - 80) : Math.min(vw - prod.rect.width - 24, prod.rect.left + 80),
          top: Math.min(vh - 80, prod.rect.top + 140),
          width: prod.rect.width * 0.78,
          height: prod.rect.height * 0.78,
        },
        to: prod.rect,
        fromImgSrc: prod.imgSrc,
        fromObjectFit: 'contain',
        fromRotateDeg: isLeftSide ? -12 : 12,
        toRotateDeg: settleRot,
        arcOffsetY: -36,
        fromOpacity: 0,
        midOpacity: 0.95,
        toOpacity: 1,
        delay: 0.14 + i * 0.032,
        duration: 1.08,
      });
    });

    return {
      cards,
      texts,
      hiddenFromIds,
      hiddenToIds,
      fromHeaderRect: fromHdrRect,
      toHeaderRect: toHdrRect,
    };
  }

  // -------------------------------------------------------------------------
  // UNIVERSAL CONNECTED CROSS-SPACE BRIDGE (non-adjacent jumps between non-Home spaces)
  // -------------------------------------------------------------------------
  const genericFromCards = [
    ...collectByPrefix(fromMap, 'hero-product-'),
    ...collectByPrefix(fromMap, 'home-brand-card-'),
    ...collectByPrefix(fromMap, 'products-card-'),
    ...collectByPrefix(fromMap, 'team-panel-'),
    ...collectByPrefix(fromMap, 'gallery-card-'),
    ...[
      fromMap['about-portfolio-frame'],
      fromMap['contact-form-panel'],
      fromMap['contact-sidebar-panel'],
      fromMap['network-globe-stage'],
    ].filter((x): x is MorphNodeSnapshot => Boolean(x)),
  ].slice(0, 6);

  const genericToCards = [
    ...collectByPrefix(toMap, 'products-card-'),
    ...collectByPrefix(toMap, 'team-panel-'),
    ...collectByPrefix(toMap, 'gallery-card-'),
    ...[
      toMap['about-portfolio-frame'],
      toMap['contact-form-panel'],
      toMap['contact-sidebar-panel'],
      toMap['network-globe-stage'],
    ].filter((x): x is MorphNodeSnapshot => Boolean(x)),
  ].slice(0, 6);

  const pairCount = Math.min(genericFromCards.length, genericToCards.length);
  for (let i = 0; i < pairCount; i++) {
    const src = genericFromCards[i];
    const dest = genericToCards[i];
    const isTextFormPanel =
      dest.id === 'contact-form-panel' || dest.id === 'contact-sidebar-panel';
    hiddenFromIds.add(src.id);
    if (!isTextFormPanel) {
      hiddenToIds.add(dest.id);
    }

    cards.push({
      key: `cross-morph-${i}`,
      from: src.rect,
      to: isTextFormPanel
        ? {
            left: dest.rect.left + (i % 2 === 0 ? -40 : 40),
            top: dest.rect.top + 28,
            width: Math.min(src.rect.width * 1.1, 220),
            height: Math.min(src.rect.height * 1.1, 220),
          }
        : dest.rect,
      fromRadius: src.radius,
      toRadius: isTextFormPanel ? src.radius : dest.radius,
      fromBg: src.bgColor,
      toBg: isTextFormPanel ? 'rgba(255,253,249,0)' : dest.bgColor,
      fromBorder: src.borderColor,
      toBorder: isTextFormPanel ? 'rgba(196,154,82,0)' : dest.borderColor,
      fromImgSrc: src.canvasDataUrl ?? src.imgSrc,
      toImgSrc: isTextFormPanel ? null : (dest.canvasDataUrl ?? dest.imgSrc),
      fromObjectFit: src.imgObjectFit || 'contain',
      toObjectFit: dest.imgObjectFit || 'contain',
      paddingPx: 10,
      arcOffsetY: i % 2 === 0 ? -32 : 24,
      fromOpacity: 1,
      midOpacity: isTextFormPanel ? 0.55 : 0.94,
      toOpacity: isTextFormPanel ? 0 : 1,
      delay: 0.04 + i * 0.045,
      duration: isTextFormPanel ? 0.88 : 1.12,
      imgSwapWindow: [0.3, 0.72],
    });
  }

  return {
    cards,
    texts,
    hiddenFromIds,
    hiddenToIds,
    fromHeaderRect: fromHdrRect,
    toHeaderRect: toHdrRect,
  };
}

export function MorphChoreographer({
  session,
  incomingMainEl,
  onSettled,
}: MorphChoreographerProps) {
  const outgoingHostRef = useRef<HTMLDivElement | null>(null);
  const settledRef = useRef(false);

  const plan = useMemo(() => {
    if (!session.toSnapshots) return null;
    return buildContinuousPlan(
      session.fromSpace,
      session.toSpace,
      session.outgoingCapture.snapshots,
      session.toSnapshots,
      session.outgoingCapture.viewportWidth,
      session.outgoingCapture.viewportHeight,
    );
  }, [session]);

  useLayoutEffect(() => {
    const host = outgoingHostRef.current;
    const { cloneRoot, mainTopOffset } = session.outgoingCapture;
    if (!host || !cloneRoot) return;

    host.innerHTML = '';
    cloneRoot.style.position = 'fixed';
    cloneRoot.style.left = '0px';
    cloneRoot.style.right = '0px';
    cloneRoot.style.top = `${mainTopOffset}px`;
    cloneRoot.style.width = '100%';
    cloneRoot.style.pointerEvents = 'none';

    if (plan) {
      for (const id of plan.hiddenFromIds) {
        const match = cloneRoot.querySelector<HTMLElement>(
          `[data-morph-id="${CSS.escape(id)}"]`,
        );
        if (match) match.style.visibility = 'hidden';
      }
    }

    host.appendChild(cloneRoot);
    return () => {
      host.innerHTML = '';
    };
  }, [session, plan]);

  useLayoutEffect(() => {
    if (!incomingMainEl || !plan) return;
    const hiddenNodes: HTMLElement[] = [];

    for (const id of plan.hiddenToIds) {
      const node = incomingMainEl.querySelector<HTMLElement>(
        `[data-morph-id="${CSS.escape(id)}"]`,
      );
      if (node) {
        node.style.visibility = 'hidden';
        hiddenNodes.push(node);
      }
    }

    const revealTid = window.setTimeout(() => {
      for (const node of hiddenNodes) {
        node.style.visibility = '';
      }
    }, Math.round(DEFAULT_DURATION_SEC * 1000) - 90);

    return () => {
      window.clearTimeout(revealTid);
      for (const node of hiddenNodes) {
        node.style.visibility = '';
      }
    };
  }, [incomingMainEl, plan]);

  useEffect(() => {
    settledRef.current = false;
    const endTid = window.setTimeout(() => {
      if (settledRef.current) return;
      settledRef.current = true;
      onSettled(session.id);
    }, Math.round(DEFAULT_DURATION_SEC * 1000));
    return () => window.clearTimeout(endTid);
  }, [session.id, onSettled]);

  const toHeaderRect = plan?.toHeaderRect;
  const fromHeaderRect = plan?.fromHeaderRect;
  const bothHaveHeaders = Boolean(fromHeaderRect && toHeaderRect);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[25] pointer-events-none overflow-hidden select-none"
    >
      {/* Layer A: Live Captured Outgoing Page — dissolves cleanly before incoming text settles */}
      <motion.div
        initial={{ opacity: 1, scale: 1 }}
        animate={plan ? { opacity: 0, scale: 0.992 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.38, delay: 0.04, ease: MORPH_EASE_BEZIER }}
        className="absolute inset-0 bg-[#F4EFE5] will-change-[opacity,transform]"
      >
        <div ref={outgoingHostRef} className="w-full h-full" />
      </motion.div>

      {/* Layer B: Architectural Deep Burgundy Surface Morphing Between Page Headers */}
      {bothHaveHeaders && fromHeaderRect && toHeaderRect && (
        <motion.div
          initial={{
            left: 0,
            top: fromHeaderRect.top,
            width: '100%',
            height: fromHeaderRect.height,
            opacity: 0.42,
          }}
          animate={{
            left: 0,
            top: toHeaderRect.top,
            width: '100%',
            height: toHeaderRect.height,
            opacity: [0.42, 0.24, 0],
          }}
          transition={{ duration: 0.72, ease: MORPH_EASE_BEZIER, times: [0, 0.55, 1] }}
          style={{
            position: 'fixed',
            background:
              'linear-gradient(135deg, rgba(29,25,22,0.48) 0%, rgba(40,35,31,0.36) 54%, rgba(101,31,45,0.22) 100%)',
            borderBottom: '1px solid rgba(180, 154, 112, 0.55)',
          }}
          className="will-change-[opacity,transform]"
        />
      )}

      {toHeaderRect && !fromHeaderRect && (
        <motion.div
          initial={{
            left: 0,
            top: -toHeaderRect.height * 0.2,
            width: '100%',
            height: toHeaderRect.height,
            opacity: 0.68,
          }}
          animate={{
            left: 0,
            top: toHeaderRect.top,
            width: '100%',
            height: toHeaderRect.height,
            opacity: [0.68, 0.94, 0],
          }}
          transition={{ duration: 1.16, delay: 0, ease: MORPH_EASE_BEZIER, times: [0, 0.46, 1] }}
          style={{
            position: 'fixed',
            background:
              'linear-gradient(135deg, #1B1714 0%, #28231F 58%, #342B26 100%)',
            borderBottom: '1px solid rgba(180, 154, 112, 0.42)',
          }}
          className="z-10 will-change-transform"
        />
      )}

      {fromHeaderRect && !toHeaderRect && (
        <motion.div
          initial={{
            left: 0,
            top: fromHeaderRect.top,
            width: '100%',
            height: fromHeaderRect.height,
            opacity: 1,
          }}
          animate={{
            left: 0,
            top: -fromHeaderRect.height * 0.85,
            width: '100%',
            height: fromHeaderRect.height,
            opacity: 0,
          }}
          transition={{ duration: 0.96, delay: 0.04, ease: MORPH_EASE_BEZIER }}
          style={{
            position: 'fixed',
            background:
              'linear-gradient(135deg, #1B1714 0%, #28231F 58%, #342B26 100%)',
            borderBottom: '1px solid rgba(180, 154, 112, 0.34)',
          }}
          className="will-change-transform"
        />
      )}

      {/* Architectural Brass Line Bridge (About -> Products Wire) */}
      {plan?.lineBridge && (
        <motion.div
          initial={{
            left: plan.lineBridge.from.left,
            top: plan.lineBridge.from.top,
            width: plan.lineBridge.from.width,
            opacity: 0.85,
          }}
          animate={{
            left: plan.lineBridge.to.left,
            top: plan.lineBridge.to.top,
            width: plan.lineBridge.to.width,
            opacity: [0.85, 1, 0],
          }}
          transition={{
            duration: plan.lineBridge.duration ?? 0.96,
            delay: plan.lineBridge.delay ?? 0.05,
            ease: MORPH_EASE_BEZIER,
            times: [0, 0.72, 1],
          }}
          style={{
            position: 'fixed',
            height: '2px',
            background:
              'linear-gradient(90deg, rgba(180,154,112,0.2) 0%, #B49A70 50%, rgba(180,154,112,0.2) 100%)',
          }}
          className="pointer-events-none"
        />
      )}

      {/* Central Opening Espresso-Oxblood Threshold (Gallery -> Contact Us) */}
      {plan?.centralBurgundyPassage && (
        <motion.div
          initial={{
            left: plan.centralBurgundyPassage.left + plan.centralBurgundyPassage.width * 0.47,
            top: plan.centralBurgundyPassage.top,
            width: 12,
            height: plan.centralBurgundyPassage.height,
            opacity: 0.25,
          }}
          animate={{
            left: plan.centralBurgundyPassage.left,
            top: plan.centralBurgundyPassage.top,
            width: plan.centralBurgundyPassage.width,
            height: plan.centralBurgundyPassage.height,
            opacity: [0.25, 0.9, 0],
          }}
          transition={{ duration: 1.18, ease: MORPH_EASE_BEZIER, times: [0, 0.48, 1] }}
          style={{
            position: 'fixed',
            background:
              'linear-gradient(90deg, rgba(40,35,31,0) 0%, rgba(40,35,31,0.82) 28%, rgba(27,23,20,0.88) 50%, rgba(40,35,31,0.82) 72%, rgba(40,35,31,0) 100%)',
            borderLeft: '1px solid rgba(180,154,112,0.48)',
            borderRight: '1px solid rgba(180,154,112,0.48)',
          }}
          className="pointer-events-none"
        />
      )}

      {/* Geographical Route Arcs (Our Team -> Our Network) */}
      {plan?.routeConvergenceBox && (
        <RouteConvergenceLines box={plan.routeConvergenceBox} />
      )}

      {/* Layer C: Real Shared-Element Morph Travelers */}
      <div className="relative z-20">
        {plan?.cards.map((card) => (
          <MorphCardTraveler key={card.key} spec={card} />
        ))}
        {plan?.texts.map((textSpec) => (
          <MorphTypographyTraveler key={textSpec.key} spec={textSpec} />
        ))}
      </div>
    </div>
  );
}
