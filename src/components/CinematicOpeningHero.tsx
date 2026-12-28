import { memo, useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent as ReactMouseEvent, type RefObject } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import {
  EDITORIAL_SHOWCASE_PRODUCTS,
  type EditorialShowcaseProduct,
  type ShowcaseDepthTier,
} from '../data/editorialShowcaseProducts';
import type { HangingSlotTarget } from './VintageHangingGallery';

export interface HeroExhibitionBridge {
  scrollTrackRef: RefObject<HTMLDivElement | null>;
  stickyStageRef: RefObject<HTMLDivElement | null>;
  galleryBackdropRef: RefObject<HTMLDivElement | null>;
  setGalleryProgress: (p: number) => void;
  measureGalleryTargets: (containerEl: HTMLElement) => Map<string, HangingSlotTarget>;
  galleryLayoutTick: number;
}

export interface CinematicOpeningHeroProps {
  onExplorePortfolio?: () => void;
  onGetInTouch?: () => void;
  onSelectProduct?: (productPath: string) => void;
  exhibitionBridge?: HeroExhibitionBridge;
  skipOpeningCurtain?: boolean;
  onIntroNavbarVisibilityChange?: (visible: boolean) => void;
}

const DEPTH_IMAGE_STYLE: Record<ShowcaseDepthTier, string> = {
  back: 'opacity-[0.94] [filter:drop-shadow(0_14px_20px_rgba(35,21,16,0.11))]',
  mid: '[filter:drop-shadow(0_20px_28px_rgba(35,21,16,0.15))]',
  front: '[filter:drop-shadow(0_26px_36px_rgba(35,21,16,0.19))]',
};

type GsapWithScrollTrigger = {
  gsap: typeof import('gsap').default;
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
};

let gsapLoaderPromise: Promise<GsapWithScrollTrigger> | null = null;

function loadGsap(): Promise<GsapWithScrollTrigger> {
  if (!gsapLoaderPromise) {
    gsapLoaderPromise = Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]).then(([gsapMod, stMod]) => {
      const gsapInstance = gsapMod.default;
      const ScrollTriggerPlugin = stMod.ScrollTrigger;
      gsapInstance.registerPlugin(ScrollTriggerPlugin);
      return { gsap: gsapInstance, ScrollTrigger: ScrollTriggerPlugin };
    });
  }
  return gsapLoaderPromise;
}

/* ============================================================================
 * DETERMINISTIC 4-PHASE SCROLL CHOREOGRAPHY CONFIG
 * Scattered Float -> Curved Gathering -> 3D Rotating Ring -> Expansion -> Tilted Wall
 * ============================================================================ */

interface ProductChoreographySpec {
  /** Phase 1 curved trajectory deviation (fraction of hero viewport width/height) */
  gatherArcX: number;
  gatherArcY: number;
  /** Phase 2 circular ring slot & bespoke elevation/tilt */
  ringIndex: number;
  mobileRingIndex?: number;
  ringScale: number;
  mobileRingScale?: number;
  ringElevationY: number;
  ringTiltX: number;
  ringTiltZ: number;
  /** Phase 3 ring-opening expansion arc */
  unfoldArcX: number;
  unfoldArcY: number;
  unfoldLiftZ: number;
  /** Mapped gallery product ID for the continuous Hero-to-Gallery handover */
  galleryId: string;
  /** Elevated waypoint vertical lift (px) above target wire slot before descent */
  hoverLiftPx: number;
  /** Horizontal curved detour (fraction of width) during Phase B unfold */
  handoverArcX: number;
  /** Vertical curved detour (fraction of height) during Phase B->D travel */
  handoverArcY: number;
  /** Slight rhythm stagger for Phase D descent onto brass hooks */
  descendDelay: number;
  /** Phase 4 standalone tilted wall fallback targets (used when no gallery bridge) */
  wallX: number;
  wallY: number;
  wallZBias: number;
  wallScale: number;
  wallTiltX: number;
  wallTiltY: number;
  wallTiltZ: number;
  /** Mobile 2x3 tilted wall target */
  mobileWallX?: number;
  mobileWallY?: number;
  mobileWallScale?: number;
  mobileWallTiltZ?: number;
}

const PRODUCT_CHOREOGRAPHY: Record<string, ProductChoreographySpec> = {
  'roshen__konafetto-dark': {
    gatherArcX: -0.055,
    gatherArcY: -0.085,
    ringIndex: 0,
    mobileRingIndex: 0,
    ringScale: 0.78,
    mobileRingScale: 0.76,
    ringElevationY: -6,
    ringTiltX: 4,
    ringTiltZ: 2.5,
    unfoldArcX: 0.04,
    unfoldArcY: -0.09,
    unfoldLiftZ: 70,
    galleryId: 'roshen__konafetto-hazelnut',
    hoverLiftPx: 94,
    handoverArcX: -0.015,
    handoverArcY: -0.035,
    descendDelay: 0.0,
    wallX: 0.32,
    wallY: -0.78,
    wallZBias: 24,
    wallScale: 0.78,
    wallTiltX: 3.5,
    wallTiltY: -9.5,
    wallTiltZ: 2.2,
    mobileWallX: -0.24,
    mobileWallY: -0.31,
    mobileWallScale: 0.74,
    mobileWallTiltZ: -2.5,
  },
  'coco-royal__coconut-milk-drink-papaya': {
    gatherArcX: 0.065,
    gatherArcY: -0.07,
    ringIndex: 5,
    mobileRingIndex: 3,
    ringScale: 0.86,
    mobileRingScale: 0.82,
    ringElevationY: 4,
    ringTiltX: 5,
    ringTiltZ: -3,
    unfoldArcX: -0.07,
    unfoldArcY: -0.06,
    unfoldLiftZ: 55,
    galleryId: 'coco-royal__red-grape-basil-seed-drink',
    hoverLiftPx: 102,
    handoverArcX: 0.08,
    handoverArcY: -0.03,
    descendDelay: 0.03,
    wallX: -0.96,
    wallY: -0.86,
    wallZBias: 8,
    wallScale: 0.88,
    wallTiltX: 4.8,
    wallTiltY: -11.5,
    wallTiltZ: -2.4,
    mobileWallX: 0.24,
    mobileWallY: -0.31,
    mobileWallScale: 0.8,
    mobileWallTiltZ: 2.4,
  },
  'nabil__digestive-fibre-biscuits': {
    gatherArcX: -0.075,
    gatherArcY: 0.065,
    ringIndex: 2,
    mobileRingIndex: 1,
    ringScale: 0.74,
    mobileRingScale: 0.74,
    ringElevationY: -4,
    ringTiltX: 6,
    ringTiltZ: -2,
    unfoldArcX: 0.08,
    unfoldArcY: -0.04,
    unfoldLiftZ: 45,
    galleryId: 'nabil__nutgestive-almond-and-cashew-biscuits',
    hoverLiftPx: 98,
    handoverArcX: -0.08,
    handoverArcY: -0.03,
    descendDelay: 0.03,
    wallX: 0.96,
    wallY: -0.78,
    wallZBias: -14,
    wallScale: 0.88,
    wallTiltX: 5.2,
    wallTiltY: -9,
    wallTiltZ: -1.8,
    mobileWallX: -0.24,
    mobileWallY: 0.01,
    mobileWallScale: 0.74,
    mobileWallTiltZ: 1.8,
  },
  'roshen__roshen-special-brut-dark-chocolate-56': {
    gatherArcX: 0.055,
    gatherArcY: 0.08,
    ringIndex: 4,
    mobileRingIndex: 2,
    ringScale: 0.86,
    mobileRingScale: 0.84,
    ringElevationY: 6,
    ringTiltX: 4.5,
    ringTiltZ: 3,
    unfoldArcX: -0.06,
    unfoldArcY: 0.075,
    unfoldLiftZ: 64,
    galleryId: 'roshen__special-dark-chocolate-brut-56',
    hoverLiftPx: 118,
    handoverArcX: -0.06,
    handoverArcY: -0.08,
    descendDelay: 0.02,
    wallX: -0.96,
    wallY: 0.86,
    wallZBias: 20,
    wallScale: 0.84,
    wallTiltX: 4,
    wallTiltY: -12,
    wallTiltZ: 2,
    mobileWallX: 0.24,
    mobileWallY: 0.01,
    mobileWallScale: 0.78,
    mobileWallTiltZ: -2,
  },
  'julies__le-mond-cheddar-cheese-sandwich-pillow': {
    gatherArcX: 0.045,
    gatherArcY: 0.075,
    ringIndex: 7,
    mobileRingIndex: 4,
    ringScale: 0.96,
    mobileRingScale: 0.92,
    ringElevationY: -10,
    ringTiltX: 6.5,
    ringTiltZ: -3.2,
    unfoldArcX: -0.05,
    unfoldArcY: -0.08,
    unfoldLiftZ: 40,
    galleryId: 'julies__le-mond-cheddar-cheese-puff-sandwich',
    hoverLiftPx: 84,
    handoverArcX: 0.05,
    handoverArcY: -0.04,
    descendDelay: 0.01,
    wallX: -0.34,
    wallY: -1.04,
    wallZBias: -18,
    wallScale: 1.06,
    wallTiltX: 5.5,
    wallTiltY: -10.5,
    wallTiltZ: 1.6,
    mobileWallX: -0.24,
    mobileWallY: 0.31,
    mobileWallScale: 0.9,
    mobileWallTiltZ: -1.6,
  },
  'bika__mix-n-shake-mexican-saucy-bbq': {
    gatherArcX: -0.065,
    gatherArcY: -0.055,
    ringIndex: 1,
    ringScale: 0.88,
    ringElevationY: 10,
    ringTiltX: 3.8,
    ringTiltZ: 3.4,
    unfoldArcX: 0.075,
    unfoldArcY: 0.05,
    unfoldLiftZ: 60,
    galleryId: 'bika__mix-n-shake-cheesy-cheese-balls',
    hoverLiftPx: 82,
    handoverArcX: -0.015,
    handoverArcY: 0.06,
    descendDelay: 0.01,
    wallX: 0.96,
    wallY: 0.76,
    wallZBias: 18,
    wallScale: 0.88,
    wallTiltX: 4.2,
    wallTiltY: -8.5,
    wallTiltZ: 2.5,
  },
  'chiko__chiko-cream-fudge': {
    gatherArcX: -0.05,
    gatherArcY: 0.07,
    ringIndex: 3,
    mobileRingIndex: 5,
    ringScale: 0.92,
    mobileRingScale: 0.88,
    ringElevationY: -4,
    ringTiltX: 5,
    ringTiltZ: 2.2,
    unfoldArcX: 0.04,
    unfoldArcY: 0.08,
    unfoldLiftZ: 52,
    galleryId: 'chiko__cream-fudge',
    hoverLiftPx: 138,
    handoverArcX: 0.075,
    handoverArcY: -0.115,
    descendDelay: 0.02,
    wallX: 0.32,
    wallY: 0.88,
    wallZBias: 10,
    wallScale: 0.96,
    wallTiltX: 4.5,
    wallTiltY: -10,
    wallTiltZ: -2.1,
    mobileWallX: 0.24,
    mobileWallY: 0.31,
    mobileWallScale: 0.82,
    mobileWallTiltZ: 2.2,
  },
  'captain-dolphin__konjac-jelly-mango': {
    gatherArcX: 0.07,
    gatherArcY: 0.055,
    ringIndex: 6,
    ringScale: 1.02,
    ringElevationY: 6,
    ringTiltX: 5.2,
    ringTiltZ: -2.8,
    unfoldArcX: -0.04,
    unfoldArcY: 0.03,
    unfoldLiftZ: 48,
    galleryId: 'captain-dolphin__konjac-jelly-cup-mango',
    hoverLiftPx: 88,
    handoverArcX: 0.09,
    handoverArcY: 0.05,
    descendDelay: 0.035,
    wallX: -0.34,
    wallY: 0.02,
    wallZBias: 16,
    wallScale: 1.08,
    wallTiltX: 4.6,
    wallTiltY: -11,
    wallTiltZ: -2.6,
  },
  'koko-kraft__choco-dunes-pistachio-kunafa': {
    gatherArcX: 0.045,
    gatherArcY: -0.065,
    ringIndex: 8,
    ringScale: 1.04,
    ringElevationY: -8,
    ringTiltX: 5.8,
    ringTiltZ: 2.6,
    unfoldArcX: 0.035,
    unfoldArcY: 0.075,
    unfoldLiftZ: 36,
    galleryId: 'koko-kraft__choco-dunes-pistachio-kunafa-milk-chocolate',
    hoverLiftPx: 74,
    handoverArcX: -0.09,
    handoverArcY: 0.09,
    descendDelay: 0.035,
    wallX: -0.34,
    wallY: 1.05,
    wallZBias: 2,
    wallScale: 1.1,
    wallTiltX: 5,
    wallTiltY: -10.5,
    wallTiltZ: -1.4,
  },
};

interface HomeLayoutMetric {
  homeCenterX: number;
  homeCenterY: number;
  outerWidth: number;
  outerHeight: number;
}

function clamp(v: number, min: number, max: number): number {
  return v <= min ? min : v >= max ? max : v;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

/** C2-continuous quintic smootherstep for seamless phase transitions with zero velocity kinks */
function smootherStep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

interface WallSlotCoords {
  col: number;
  row: number;
  rowsInCol: number;
  yBias?: number;
}

const MOBILE_WALL_GRID: Readonly<Record<string, WallSlotCoords>> = {
  'roshen__konafetto-dark': { col: 0, row: 0, rowsInCol: 3 },
  'coco-royal__coconut-milk-drink-papaya': { col: 1, row: 0, rowsInCol: 3 },
  'nabil__digestive-fibre-biscuits': { col: 0, row: 1, rowsInCol: 3 },
  'roshen__roshen-special-brut-dark-chocolate-56': { col: 1, row: 1, rowsInCol: 3 },
  'julies__le-mond-cheddar-cheese-sandwich-pillow': { col: 0, row: 2, rowsInCol: 3 },
  'chiko__chiko-cream-fudge': { col: 1, row: 2, rowsInCol: 3 },
};

const TABLET_WALL_GRID: Readonly<Record<string, WallSlotCoords>> = {
  'coco-royal__coconut-milk-drink-papaya': { col: 0, row: 0, rowsInCol: 3 },
  'julies__le-mond-cheddar-cheese-sandwich-pillow': { col: 1, row: 0, rowsInCol: 3 },
  'roshen__konafetto-dark': { col: 2, row: 0, rowsInCol: 3 },
  'captain-dolphin__konjac-jelly-mango': { col: 0, row: 1, rowsInCol: 3 },
  'koko-kraft__choco-dunes-pistachio-kunafa': { col: 1, row: 1, rowsInCol: 3 },
  'bika__mix-n-shake-mexican-saucy-bbq': { col: 2, row: 1, rowsInCol: 3 },
  'roshen__roshen-special-brut-dark-chocolate-56': { col: 0, row: 2, rowsInCol: 3 },
  'chiko__chiko-cream-fudge': { col: 1, row: 2, rowsInCol: 3 },
  'nabil__digestive-fibre-biscuits': { col: 2, row: 2, rowsInCol: 3 },
};

const DESKTOP_WALL_GRID: Readonly<Record<string, WallSlotCoords>> = {
  'coco-royal__coconut-milk-drink-papaya': { col: 0, row: 0, rowsInCol: 2, yBias: -6 },
  'roshen__roshen-special-brut-dark-chocolate-56': { col: 0, row: 1, rowsInCol: 2, yBias: 6 },
  'julies__le-mond-cheddar-cheese-sandwich-pillow': { col: 1, row: 0, rowsInCol: 3 },
  'captain-dolphin__konjac-jelly-mango': { col: 1, row: 1, rowsInCol: 3 },
  'koko-kraft__choco-dunes-pistachio-kunafa': { col: 1, row: 2, rowsInCol: 3 },
  'roshen__konafetto-dark': { col: 2, row: 0, rowsInCol: 2, yBias: 8 },
  'chiko__chiko-cream-fudge': { col: 2, row: 1, rowsInCol: 2, yBias: -4 },
  'bika__mix-n-shake-mexican-saucy-bbq': { col: 3, row: 0, rowsInCol: 2, yBias: -8 },
  'nabil__digestive-fibre-biscuits': { col: 3, row: 1, rowsInCol: 2, yBias: 8 },
};

function computeHeroPerspectivePx(heroW: number, heroH: number): number {
  const diag = Math.hypot(heroW, heroH);
  if (heroW < 640) {
    return Math.round(clamp(diag * 0.96, 780, 1040));
  }
  if (heroW < 1024) {
    return Math.round(clamp(diag * 1.04, 1040, 1380));
  }
  return Math.round(clamp(Math.max(heroW, heroH * 1.35) * 1.12, 1340, 1920));
}

function computeWallSlotTransform(
  itemId: string,
  spec: ProductChoreographySpec,
  metric: HomeLayoutMetric,
  heroW: number,
  heroH: number,
  perspectivePx: number,
): {
  relX: number;
  relY: number;
  relZ: number;
  scale: number;
  rotX: number;
  rotY: number;
  rotZ: number;
} {
  const isMobile = heroW < 640;
  const isTablet = heroW >= 640 && heroW < 1024;

  const gridMap = isMobile ? MOBILE_WALL_GRID : isTablet ? TABLET_WALL_GRID : DESKTOP_WALL_GRID;
  const slot = gridMap[itemId];
  const cols = isMobile ? 2 : isTablet ? 3 : 4;

  const safeTop = isMobile ? 84 : isTablet ? 92 : 98;
  const safeBottom = isMobile ? 28 : heroH < 760 ? 30 : 44;
  const safeSide = isMobile ? 16 : isTablet ? 28 : Math.max(44, heroW * 0.055);

  const wallW = clamp(heroW - safeSide * 2, 260, 1200);
  const availH = Math.max(360, heroH - safeTop - safeBottom);
  const wallH = Math.min(availH, isMobile ? 640 : 660);
  const wallCenterRelY = safeTop + availH * 0.5 - heroH * 0.5;

  const gutterX = isMobile
    ? Math.max(18, wallW * 0.055)
    : isTablet
      ? Math.max(22, wallW * 0.045)
      : Math.max(28, wallW * 0.04);
  const gutterY = isMobile
    ? Math.max(18, wallH * 0.044)
    : isTablet
      ? Math.max(20, wallH * 0.045)
      : Math.max(22, wallH * 0.042);

  const colIdx = slot?.col ?? 0;
  const rowIdx = slot?.row ?? 0;
  const rowsInCol = slot?.rowsInCol ?? 2;

  const cellW = (wallW - gutterX * (cols - 1)) / cols;
  const cellH = (wallH - gutterY * (rowsInCol - 1)) / rowsInCol;

  const colOffsetY =
    rowsInCol === 2 && !isMobile && !isTablet ? clamp((heroH - 720) * 0.025, 0, 10) : 0;
  const boundedBias = clamp(slot?.yBias ?? 0, -gutterY * 0.25, gutterY * 0.25);

  const rawRelX = -wallW * 0.5 + cellW * 0.5 + colIdx * (cellW + gutterX);
  const rawRelY =
    wallCenterRelY -
    wallH * 0.5 +
    cellH * 0.5 +
    rowIdx * (cellH + gutterY) +
    boundedBias +
    (rowIdx === 0 ? -colOffsetY : colOffsetY);

  // Unified coplanar architectural tilt: negative rotateY brings +X closer (+Z);
  // positive rotateX brings +Y closer (+Z) in CSS 3D space.
  const rotY = isMobile ? -4.0 : isTablet ? -6.2 : -8.8;
  const rotX = isMobile ? 2.4 : isTablet ? 3.2 : 3.8;
  const rotZ = (isMobile ? (spec.mobileWallTiltZ ?? 0) : spec.wallTiltZ) * 0.42;

  const deg2Rad = Math.PI / 180;
  const planeZ =
    rawRelX * Math.sin(Math.abs(rotY) * deg2Rad) * 0.78 +
    rawRelY * Math.sin(rotX * deg2Rad) * 0.45 +
    spec.wallZBias * 0.18;

  // Perspective magnification ratio P / (P - Z) at depth planeZ; invert radial & scale gain
  // so foreground cards never crowd outer neighbors or expand past their allocated grid cell.
  const depthFactor = perspectivePx / Math.max(240, perspectivePx - planeZ);
  const safeInvDepth = 1 / Math.max(0.88, depthFactor);

  // Account for visual border inset (-inset-2.5 => 20px mobile, -inset-3.5 => 28px >=640px) + tilt envelope
  const borderPad = isMobile ? 20 : 28;
  const visualW = Math.max(1, metric.outerWidth + borderPad);
  const visualH = Math.max(1, metric.outerHeight + borderPad);
  const cellBreathing = isMobile ? 6 : 12;
  const cosTiltX = Math.cos(rotX * deg2Rad);
  const cosTiltY = Math.cos(Math.abs(rotY) * deg2Rad);
  const rotEnvelopeW = visualW * cosTiltY + visualH * Math.sin(Math.abs(rotZ) * deg2Rad);
  const rotEnvelopeH = visualH * cosTiltX + visualW * Math.sin(Math.abs(rotZ) * deg2Rad);

  const maxCellW = Math.max(48, cellW - cellBreathing);
  const maxCellH = Math.max(48, cellH - cellBreathing);
  const fitScale =
    Math.min(
      maxCellW / Math.max(1, rotEnvelopeW),
      maxCellH / Math.max(1, rotEnvelopeH),
      isMobile ? 0.94 : isTablet ? 1.0 : 1.06,
    ) * safeInvDepth;

  // Project XY slightly inward relative to perspectiveOrigin (50%, 52%) for razor-even grid spacing
  const originRelY = heroH * 0.02;
  const relX = rawRelX * safeInvDepth;
  const relY = originRelY + (rawRelY - originRelY) * safeInvDepth;

  return {
    relX,
    relY,
    relZ: planeZ,
    scale: fitScale,
    rotX,
    rotY,
    rotZ,
  };
}

export const CinematicOpeningHero = memo(function CinematicOpeningHero({
  onExplorePortfolio,
  onGetInTouch,
  onSelectProduct,
  exhibitionBridge,
  skipOpeningCurtain = false,
  onIntroNavbarVisibilityChange,
}: CinematicOpeningHeroProps) {
  const heroTrackRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const curtainWordmarkRef = useRef<HTMLDivElement | null>(null);
  const headlineScrollRef = useRef<HTMLDivElement | null>(null);
  const headlineBlockRef = useRef<HTMLDivElement | null>(null);
  const ctaRowRef = useRef<HTMLDivElement | null>(null);
  const bottomStripRef = useRef<HTMLDivElement | null>(null);
  const perspectiveStageRef = useRef<HTMLDivElement | null>(null);
  const productOuterRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const productAnchorRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const productParallaxRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const productFloatRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const productFrameRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const productButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const layoutMetricsRef = useRef<{
    heroW: number;
    heroH: number;
    isMobile: boolean;
    items: Map<string, HomeLayoutMetric>;
    galleryTargets: Map<string, HangingSlotTarget>;
  }>({
    heroW: 1440,
    heroH: 900,
    isMobile: false,
    items: new Map(),
    galleryTargets: new Map(),
  });
  const scrollProgressRef = useRef<number>(0);
  const introTimelineRef = useRef<ReturnType<GsapWithScrollTrigger['gsap']['timeline']> | null>(null);
  const showcaseTimelineRef = useRef<ReturnType<GsapWithScrollTrigger['gsap']['timeline']> | null>(null);
  const bridgeRef = useRef<HeroExhibitionBridge | undefined>(exhibitionBridge);
  bridgeRef.current = exhibitionBridge;
  const onIntroNavbarVisibilityChangeRef = useRef(onIntroNavbarVisibilityChange);
  onIntroNavbarVisibilityChangeRef.current = onIntroNavbarVisibilityChange;

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const manualReplayRef = useRef<boolean>(false);

  const [curtainDismissed, setCurtainDismissed] = useState<boolean>(() => {
    if (skipOpeningCurtain) return true;
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [compositionSettled, setCompositionSettled] = useState<boolean>(() => {
    if (skipOpeningCurtain) return true;
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [activeProduct, setActiveProduct] = useState<EditorialShowcaseProduct | null>(null);
  const activeProductIdRef = useRef<string | null>(null);
  activeProductIdRef.current = activeProduct?.id ?? null;

  const setOuterRef = useCallback((id: string, node: HTMLDivElement | null) => {
    if (node) productOuterRefs.current.set(id, node);
    else productOuterRefs.current.delete(id);
  }, []);

  const setAnchorRef = useCallback((id: string, node: HTMLDivElement | null) => {
    if (node) productAnchorRefs.current.set(id, node);
    else productAnchorRefs.current.delete(id);
  }, []);

  const setParallaxRef = useCallback((id: string, node: HTMLDivElement | null) => {
    if (node) productParallaxRefs.current.set(id, node);
    else productParallaxRefs.current.delete(id);
  }, []);

  const setFloatRef = useCallback((id: string, node: HTMLDivElement | null) => {
    if (node) productFloatRefs.current.set(id, node);
    else productFloatRefs.current.delete(id);
  }, []);

  const setFrameRef = useCallback((id: string, node: HTMLDivElement | null) => {
    if (node) productFrameRefs.current.set(id, node);
    else productFrameRefs.current.delete(id);
  }, []);

  const setButtonRef = useCallback((id: string, node: HTMLButtonElement | null) => {
    if (node) productButtonRefs.current.set(id, node);
    else productButtonRefs.current.delete(id);
  }, []);

  /**
   * Measure static neutral bounding centers of the hero, every .ri-showcase-item,
   * and (when linked) exact target coordinates of the Hanging Tasting Gallery slots.
   */
  const measureHeroLayout = useCallback(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;
    const heroW = sectionEl.clientWidth || window.innerWidth;
    const heroH = sectionEl.clientHeight || window.innerHeight;
    const isMobile = window.innerWidth < 640;
    const itemsMap = new Map<string, HomeLayoutMetric>();

    for (const item of EDITORIAL_SHOWCASE_PRODUCTS) {
      const outer = productOuterRefs.current.get(item.id);
      if (!outer) continue;
      if (isMobile && !item.mobilePlacement) continue;
      const homeCenterX = outer.offsetLeft + outer.offsetWidth * 0.5;
      const homeCenterY = outer.offsetTop + outer.offsetHeight * 0.5;
      itemsMap.set(item.id, {
        homeCenterX,
        homeCenterY,
        outerWidth: outer.offsetWidth,
        outerHeight: outer.offsetHeight,
      });
    }

    const activeBridge = bridgeRef.current;
    const stickyEl = activeBridge?.stickyStageRef.current ?? sectionEl;
    const galleryTargets = activeBridge
      ? activeBridge.measureGalleryTargets(stickyEl)
      : new Map<string, HangingSlotTarget>();

    const perspectivePx = computeHeroPerspectivePx(heroW, heroH);
    if (perspectiveStageRef.current) {
      perspectiveStageRef.current.style.perspective = `${perspectivePx}px`;
      perspectiveStageRef.current.style.perspectiveOrigin = '50% 52%';
    }

    layoutMetricsRef.current = {
      heroW,
      heroH,
      isMobile,
      items: itemsMap,
      galleryTargets,
    };
  }, []);

  /**
   * Pure deterministic evaluator mapping scroll progress [0..1] across:
   *   0.00 - 0.16 : Scattered Float -> Curved Gathering into 3D Ring
   *   0.08 - 0.36 : Preserved 3D Rotating Circular Ring
   *   0.30 - 0.48 : Phase A — Ring Slows Down & Turns Front-Facing
   *   0.45 - 0.68 : Phase B — Ring Unfolds Along Deliberate Curved Trajectories
   *   0.56 - 0.78 : Phase C — Gold Wire & Antique-Brass Hooks Form
   *   0.66 - 0.90 : Phase D — Cards Descend, Straighten & Connect Into Glass Vitrines
   *   0.84 - 1.00 : Phase E — Seamless Lock & Handover to Live Hanging Gallery
   */
  const applyHeroScrollProgress = useCallback((rawProgress: number) => {
    const p = clamp01(rawProgress);
    scrollProgressRef.current = p;

    if (p > 0.015 && showcaseTimelineRef.current && showcaseTimelineRef.current.progress() < 1) {
      showcaseTimelineRef.current.progress(1);
    }

    const activeBridge = bridgeRef.current;
    const hasGalleryHandover = Boolean(activeBridge) && layoutMetricsRef.current.galleryTargets.size > 0;

    if (activeBridge) {
      activeBridge.setGalleryProgress(p);
      const backdropEl = activeBridge.galleryBackdropRef.current;
      if (backdropEl) {
        backdropEl.style.opacity = smootherStep(0.48, 0.84, p).toFixed(3);
      }
    }

    const { heroW, heroH, isMobile, items, galleryTargets } = layoutMetricsRef.current;
    const heroCenterX = heroW * 0.5;
    const heroCenterY = heroH * 0.5;

    // ------------------------------------------------------------------------
    // Stage weights (all C2 quintic smootherStep for zero velocity kinks)
    // ------------------------------------------------------------------------
    const wGather = hasGalleryHandover
      ? smootherStep(0.0, 0.16, p)
      : smootherStep(0.0, 0.28, p);

    const orbitBase = hasGalleryHandover
      ? smootherStep(0.08, 0.36, p)
      : smootherStep(0.16, 0.68, p);

    // Phase A: Slow down ring & turn toward viewer (total ~270 deg puts Roshen Konafetto front-center)
    const orbitAlign = hasGalleryHandover ? smootherStep(0.30, 0.48, p) : 0;
    const wFront = hasGalleryHandover ? smootherStep(0.30, 0.48, p) : 0;

    // Phase B: Unfold ring into elevated curved constellation above wire slots
    const wUnfold = hasGalleryHandover ? smootherStep(0.45, 0.68, p) : 0;

    // Phase D: Descend cleanly onto wire hooks (plus Phase E handover blend)
    const wDescendBase = hasGalleryHandover ? 0 : smootherStep(0.58, 0.88, p);

    const gatherArcBell = Math.sin(Math.PI * wGather);
    const unfoldArcBell = Math.sin(Math.PI * (hasGalleryHandover ? wUnfold : wDescendBase));

    const cardFrameOpacity = hasGalleryHandover
      ? smootherStep(0.04, 0.18, p) * (1 - smootherStep(0.56, 0.76, p))
      : smootherStep(0.06, 0.3, p);
    const zBlend = hasGalleryHandover
      ? smootherStep(0.06, 0.18, p)
      : smootherStep(0.08, 0.26, p);
    const heroHandoverFadeOut = hasGalleryHandover ? 1 - smootherStep(0.81, 0.89, p) : 1;

    const totalRingItems = isMobile ? 6 : EDITORIAL_SHOWCASE_PRODUCTS.length;
    const isTablet = !isMobile && heroW < 1024;
    const perspectivePx = computeHeroPerspectivePx(heroW, heroH);
    const ringRadiusX = isMobile
      ? clamp(heroW * 0.34, 118, 154)
      : isTablet
        ? clamp(heroW * 0.375, 255, 345)
        : clamp(heroW * 0.34, 360, 490);
    const ringBaseY = isMobile
      ? clamp(heroH * 0.132, 78, 104)
      : isTablet
        ? clamp(heroH * 0.155, 98, 136)
        : clamp(heroH * 0.168, 110, 152);
    const ringRadiusY = lerp(ringBaseY, ringBaseY * 0.68, wFront);
    const ringRadiusZ = lerp(ringRadiusX * 0.56, ringRadiusX * 0.11, wFront);
    const ringGlobalScale = isMobile
      ? clamp(heroW / 445, 0.80, 0.90)
      : isTablet
        ? clamp(heroW / 1180, 0.68, 0.84)
        : clamp(heroW / 1500, 0.84, 1.00);
    const ringCenterYOffset = lerp(isMobile ? 16 : 24, isMobile ? -4 : 0, wFront);
    const ringSpinRadians = orbitBase * (Math.PI * 0.84) + orbitAlign * (Math.PI * 0.66);

    const allowHeroProductPointer = !hasGalleryHandover || p < 0.86;

    for (const item of EDITORIAL_SHOWCASE_PRODUCTS) {
      const parallaxEl = productParallaxRefs.current.get(item.id);
      const outerEl = productOuterRefs.current.get(item.id);
      const floatEl = productFloatRefs.current.get(item.id);
      const frameEl = productFrameRefs.current.get(item.id);
      const buttonEl = productButtonRefs.current.get(item.id);
      const spec = PRODUCT_CHOREOGRAPHY[item.id];
      const metric = items.get(item.id);

      if (!parallaxEl || !outerEl || !spec) continue;

      if (floatEl) {
        const shouldPauseFloat = p > 0.008 || activeProductIdRef.current === item.id;
        floatEl.classList.toggle('ri-float-paused', shouldPauseFloat);
      }

      if (frameEl) {
        frameEl.style.opacity = cardFrameOpacity.toFixed(3);
      }

      if (buttonEl) {
        buttonEl.style.pointerEvents = allowHeroProductPointer ? 'auto' : 'none';
      }

      if (!metric) {
        parallaxEl.style.transform = `translate3d(0px, 0px, 0px) rotateZ(${item.entrance.settleRotate}deg) scale(1)`;
        continue;
      }

      // 1. Preserved Circular Ring + Phase A Front-Facing Slowdown
      const activeRingIdx = isMobile ? (spec.mobileRingIndex ?? 0) : spec.ringIndex;
      const theta = (activeRingIdx / totalRingItems) * Math.PI * 2 - Math.PI * 0.5 + ringSpinRadians;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const depthNorm = (cosT + 1) * 0.5;

      const ringRelX = ringRadiusX * sinT;
      const ringRelY = -ringRadiusY * cosT + ringCenterYOffset + spec.ringElevationY * (1 - 0.6 * wFront);
      const ringRelZ = ringRadiusZ * cosT;
      const baseRingScale =
        (isMobile ? (spec.mobileRingScale ?? spec.ringScale) : spec.ringScale) * ringGlobalScale;
      const ringScale = baseRingScale * lerp(0.72 + 0.36 * depthNorm, 0.86 + 0.18 * depthNorm, wFront);
      const ringOpacity = lerp(0.68 + 0.32 * depthNorm, 0.96 + 0.04 * depthNorm, wFront);
      const ringRotX = spec.ringTiltX * (1 - 0.72 * wFront);
      const ringRotY = -sinT * lerp(26, 6, wFront);
      const ringRotZ = spec.ringTiltZ * (0.65 + 0.35 * depthNorm) * (1 - 0.4 * wFront);

      let exRelX = ringRelX;
      let exRelY = ringRelY;
      let exRelZ = ringRelZ;
      let exScale = ringScale;
      let exOpacity = ringOpacity;
      let exRotX = ringRotX;
      let exRotY = ringRotY;
      let exRotZ = ringRotZ;

      const galleryTarget = hasGalleryHandover ? galleryTargets.get(spec.galleryId) : undefined;

      if (hasGalleryHandover && galleryTarget) {
        // Compute exact isotropic scale so Hero <img> matches Gallery <img> pixel-for-pixel
        const ratio = item.intrinsicWidth / item.intrinsicHeight;
        const maxImgW = galleryTarget.imageWellWidth * (ratio < 0.65 ? 0.78 : ratio > 1.32 ? 0.92 : 0.86);
        const maxImgH = galleryTarget.imageWellHeight * (ratio < 0.65 ? 0.9 : ratio > 1.32 ? 0.78 : 0.86);
        const targetImgWidth =
          item.intrinsicWidth * Math.min(maxImgW / item.intrinsicWidth, maxImgH / item.intrinsicHeight);
        const galleryImgScale = metric.outerWidth > 0 ? targetImgWidth / metric.outerWidth : 0.82;

        const targetRelX = galleryTarget.centerX - heroCenterX;
        const targetRelY = galleryTarget.centerY - heroCenterY;

        // Phase B elevated waypoint above target slot
        const hoverRelX = targetRelX + spec.handoverArcX * heroW * 0.45;
        const hoverRelY = targetRelY - spec.hoverLiftPx;
        const hoverScale = lerp(ringScale, galleryImgScale * 1.04, 0.55);
        const hoverRotZ = spec.ringTiltZ * 0.35;

        // Phase B: Ring -> Elevated Hover Constellation
        const bRelX = lerp(ringRelX, hoverRelX, wUnfold) + unfoldArcBell * spec.handoverArcX * heroW;
        const bRelY = lerp(ringRelY, hoverRelY, wUnfold) + unfoldArcBell * spec.handoverArcY * heroH;
        const bRelZ = lerp(ringRelZ, 18, wUnfold) + unfoldArcBell * spec.unfoldLiftZ * 0.6;
        const bScale = lerp(ringScale, hoverScale, wUnfold);
        const bOpacity = lerp(ringOpacity, 1, wUnfold);
        const bRotX = lerp(ringRotX, 1.5, wUnfold);
        const bRotY = lerp(ringRotY, -sinT * 2.5, wUnfold);
        const bRotZ = lerp(ringRotZ, hoverRotZ, wUnfold);

        // Phase D: Elevated Hover -> Curved Gentle Descent Directly Onto Overhead Brass Hook
        const dStart = 0.66 + spec.descendDelay;
        const dEnd = 0.88 + spec.descendDelay;
        const wDescend = smootherStep(dStart, dEnd, p);
        const descendArc = Math.sin(Math.PI * wDescend);

        exRelX = lerp(bRelX, targetRelX, wDescend) + descendArc * (-spec.handoverArcX * heroW * 0.16);
        exRelY = lerp(bRelY, targetRelY, wDescend);
        exRelZ = lerp(bRelZ, 0, wDescend);
        exScale = lerp(bScale, galleryImgScale, wDescend);
        exRotX = lerp(bRotX, 0, wDescend);
        exRotY = lerp(bRotY, 0, wDescend);
        exRotZ = lerp(bRotZ, galleryTarget.restTiltDeg, wDescend);

        // Flanking off-screen slots fade gently as they pass behind left/right wall vignettes;
        // visible slots lock onto frosted vitrines cleanly before crossfading to permanent gallery frames.
        const edgeExitFade = galleryTarget.isVisibleAtRest
          ? heroHandoverFadeOut
          : 1 - smootherStep(0.68, 0.84, p);
        exOpacity = bOpacity * edgeExitFade;
      } else {
        // Standalone hero fallback (Viewport-Adaptive 3D Tilted Product Wall)
        const wallTarget = computeWallSlotTransform(
          item.id,
          spec,
          metric,
          heroW,
          heroH,
          perspectivePx,
        );

        exRelX = lerp(ringRelX, wallTarget.relX, wDescendBase) + unfoldArcBell * spec.unfoldArcX * heroW;
        exRelY = lerp(ringRelY, wallTarget.relY, wDescendBase) + unfoldArcBell * spec.unfoldArcY * heroH;
        exRelZ = lerp(ringRelZ, wallTarget.relZ, wDescendBase) + unfoldArcBell * spec.unfoldLiftZ;
        exScale = lerp(ringScale, wallTarget.scale, wDescendBase);
        exOpacity = lerp(ringOpacity, 1, wDescendBase);
        exRotX = lerp(ringRotX, wallTarget.rotX, wDescendBase);
        exRotY = lerp(ringRotY, wallTarget.rotY, wDescendBase);
        exRotZ = lerp(ringRotZ, wallTarget.rotZ, wDescendBase);
      }

      // Blend Phase 0 (Scattered) -> Phase 1 (Curved Gathering) -> Exhibition
      const homeRelX = metric.homeCenterX - heroCenterX;
      const homeRelY = metric.homeCenterY - heroCenterY;

      const currentRelX =
        lerp(homeRelX, exRelX, wGather) + gatherArcBell * spec.gatherArcX * heroW;
      const currentRelY =
        lerp(homeRelY, exRelY, wGather) + gatherArcBell * spec.gatherArcY * heroH;

      const dx = currentRelX - homeRelX;
      const dy = currentRelY - homeRelY;
      const dz = lerp(0, exRelZ, wGather);
      const scale = lerp(1, exScale, wGather);
      const opacity = lerp(1, exOpacity, wGather);
      const rotX = lerp(0, exRotX, wGather);
      const rotY = lerp(0, exRotY, wGather);
      const rotZ = lerp(item.entrance.settleRotate, exRotZ, wGather);

      parallaxEl.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, ${dz.toFixed(2)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      parallaxEl.style.opacity = opacity.toFixed(3);

      // Blend zIndex smoothly: initial hero layering -> 3D depth sorting -> gallery center focus ordering
      const ringZ = 160 + dz * 0.45;
      const targetSlotZ = galleryTarget ? 34 - Math.abs(galleryTarget.dx0) * 0.02 : ringZ;
      const exhibitionZ = hasGalleryHandover
        ? lerp(ringZ, targetSlotZ, smootherStep(0.64, 0.86, p))
        : ringZ;
      const dynamicZ = Math.round(lerp(item.zIndex, exhibitionZ, zBlend));
      outerEl.style.zIndex = String(dynamicZ);
    }

    // Smoothly yield central headline & CTAs via outer scroll wrapper so entrance tweens never conflict
    const headlineScrollEl = headlineScrollRef.current;
    const hFade = hasGalleryHandover ? smootherStep(0.01, 0.14, p) : smootherStep(0.01, 0.21, p);
    const hOpacity = 1 - hFade;
    if (headlineScrollEl) {
      headlineScrollEl.style.opacity = hOpacity.toFixed(3);
      headlineScrollEl.style.transform = `translate3d(0px, ${(-48 * hFade).toFixed(2)}px, 0px) scale(${(1 - 0.05 * hFade).toFixed(4)})`;
    }
    if (ctaRowRef.current) {
      ctaRowRef.current.style.pointerEvents = hOpacity > 0.25 ? 'auto' : 'none';
    }

    const stripEl = bottomStripRef.current;
    if (stripEl) {
      const sFade = smootherStep(0.0, 0.1, p);
      stripEl.style.opacity = (1 - sFade).toFixed(3);
      stripEl.style.transform = `translate3d(0px, ${(-14 * sFade).toFixed(2)}px, 0px)`;
      stripEl.style.pointerEvents = 1 - sFade > 0.25 ? 'auto' : 'none';
    }

    if (sectionRef.current && hasGalleryHandover) {
      sectionRef.current.style.visibility = p >= 0.96 ? 'hidden' : 'visible';
    }
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) {
        introTimelineRef.current?.kill();
        showcaseTimelineRef.current?.kill();
        setCurtainDismissed(true);
        setCompositionSettled(true);
        onIntroNavbarVisibilityChangeRef.current?.(true);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    return () => {
      onIntroNavbarVisibilityChangeRef.current?.(true);
    };
  }, []);

  const runShowcaseChoreography = useCallback(
    async (immediate = false) => {
      if (prefersReducedMotion || immediate) {
        const headlineEl = headlineBlockRef.current;
        const ctaEl = ctaRowRef.current;
        if (headlineEl) {
          headlineEl.style.opacity = '1';
          headlineEl.style.transform = 'translate3d(0, 0, 0)';
        }
        if (ctaEl) {
          ctaEl.style.opacity = '1';
          ctaEl.style.transform = 'translate3d(0, 0, 0)';
        }
        for (const item of EDITORIAL_SHOWCASE_PRODUCTS) {
          const anchor = productAnchorRefs.current.get(item.id);
          if (anchor) {
            anchor.style.opacity = '1';
            anchor.style.transform = 'translate3d(0, 0, 0) scale(1)';
          }
          const parallaxEl = productParallaxRefs.current.get(item.id);
          if (parallaxEl) {
            parallaxEl.style.transform = `translate3d(0px, 0px, 0px) rotateZ(${item.entrance.settleRotate}deg) scale(1)`;
          }
        }
        setCompositionSettled(true);
        return;
      }

      const { gsap } = await loadGsap();
      showcaseTimelineRef.current?.kill();

      const tl = gsap.timeline({
        onComplete: () => {
          setCompositionSettled(true);
        },
      });
      showcaseTimelineRef.current = tl;

      const headlineEl = headlineBlockRef.current;
      const ctaEl = ctaRowRef.current;

      if (headlineEl) {
        tl.fromTo(
          headlineEl,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: 'power3.out',
            force3D: true,
          },
          0,
        );
      }

      if (ctaEl) {
        tl.fromTo(
          ctaEl,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            force3D: true,
          },
          0.32,
        );
      }

      for (const item of EDITORIAL_SHOWCASE_PRODUCTS) {
        const anchor = productAnchorRefs.current.get(item.id);
        if (!anchor) continue;

        tl.fromTo(
          anchor,
          {
            opacity: 0,
            x: item.entrance.fromX,
            y: item.entrance.fromY,
            rotation: item.entrance.fromRotate - item.entrance.settleRotate,
            scale: item.entrance.fromScale,
          },
          {
            opacity: 1,
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            duration: item.entrance.duration,
            ease: 'power3.out',
            force3D: true,
            clearProps: 'will-change',
          },
          item.entrance.delay,
        );
      }

      if (scrollProgressRef.current > 0.02) {
        tl.progress(1);
      }
    },
    [prefersReducedMotion],
  );

  // Part 1 — Black Screen -> Monumental Oversized RATAN IMPEX -> Smooth Vertical Exit
  useEffect(() => {
    if (prefersReducedMotion || curtainDismissed) {
      onIntroNavbarVisibilityChangeRef.current?.(true);
      const immediate = prefersReducedMotion || (skipOpeningCurtain && !manualReplayRef.current);
      manualReplayRef.current = false;
      runShowcaseChoreography(immediate);
      return;
    }

    onIntroNavbarVisibilityChangeRef.current?.(false);

    let cancelled = false;
    let showcaseTriggered = false;
    let navbarRevealed = false;

    const triggerShowcaseOnce = () => {
      if (showcaseTriggered || cancelled) return;
      showcaseTriggered = true;
      runShowcaseChoreography(false);
    };

    const revealNavbarOnce = () => {
      if (navbarRevealed || cancelled) return;
      navbarRevealed = true;
      onIntroNavbarVisibilityChangeRef.current?.(true);
    };

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const curtain = curtainRef.current;
      const wordmark = curtainWordmarkRef.current;
      if (!curtain || !wordmark) {
        revealNavbarOnce();
        setCurtainDismissed(true);
        triggerShowcaseOnce();
        return;
      }

      gsap.set(curtain, { yPercent: 0 });
      gsap.set(wordmark, { opacity: 0, y: 36 });

      const tl = gsap.timeline({
        onComplete: () => {
          if (cancelled) return;
          revealNavbarOnce();
          setCurtainDismissed(true);
        },
      });
      introTimelineRef.current = tl;

      tl.to(wordmark, {
        opacity: 1,
        y: 0,
        duration: 0.42,
        ease: 'power3.out',
        force3D: true,
      })
        .to({}, { duration: 0.72 })
        .add('exit')
        .to(
          wordmark,
          {
            yPercent: -26,
            duration: 0.96,
            ease: 'power3.inOut',
            force3D: true,
          },
          'exit',
        )
        .to(
          curtain,
          {
            yPercent: -100,
            duration: 0.96,
            ease: 'power3.inOut',
            force3D: true,
          },
          'exit',
        )
        .call(triggerShowcaseOnce, [], 'exit+=0.34')
        .call(revealNavbarOnce, [], 'exit+=0.86');
    });

    return () => {
      cancelled = true;
      introTimelineRef.current?.kill();
    };
  }, [prefersReducedMotion, curtainDismissed, runShowcaseChoreography]);

  // Measure hero & gallery geometry + mount scrubbed ScrollTrigger choreography
  useEffect(() => {
    measureHeroLayout();

    if (prefersReducedMotion) {
      applyHeroScrollProgress(0);
      return;
    }

    const trackEl = exhibitionBridge?.scrollTrackRef.current ?? heroTrackRef.current;
    const sectionEl = sectionRef.current;
    if (!trackEl || !sectionEl) return;

    let cancelled = false;
    let stInstance: { kill: () => void } | null = null;
    let scrollTriggerApi: GsapWithScrollTrigger['ScrollTrigger'] | null = null;

    const handleRelayout = () => {
      measureHeroLayout();
      applyHeroScrollProgress(scrollProgressRef.current);
      scrollTriggerApi?.refresh();
    };

    const resizeObserver = new ResizeObserver(handleRelayout);
    resizeObserver.observe(sectionEl);
    if (exhibitionBridge?.stickyStageRef.current) {
      resizeObserver.observe(exhibitionBridge.stickyStageRef.current);
    }

    applyHeroScrollProgress(scrollProgressRef.current);

    loadGsap().then(({ ScrollTrigger }) => {
      if (cancelled) return;
      scrollTriggerApi = ScrollTrigger;

      stInstance = ScrollTrigger.create({
        trigger: trackEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.55,
        onUpdate: (self) => {
          applyHeroScrollProgress(self.progress);
        },
      });

      ScrollTrigger.refresh();
    });

    return () => {
      cancelled = true;
      resizeObserver.disconnect();
      stInstance?.kill();
    };
  }, [prefersReducedMotion, measureHeroLayout, applyHeroScrollProgress, exhibitionBridge]);

  // Refresh gallery target measurements whenever gallery responsive layout updates
  useEffect(() => {
    if (!exhibitionBridge || prefersReducedMotion) return;
    measureHeroLayout();
    applyHeroScrollProgress(scrollProgressRef.current);
  }, [exhibitionBridge?.galleryLayoutTick, exhibitionBridge, prefersReducedMotion, measureHeroLayout, applyHeroScrollProgress]);

  const handleSkipIntro = useCallback(() => {
    if (curtainDismissed) return;
    introTimelineRef.current?.kill();

    const curtain = curtainRef.current;
    if (!curtain || prefersReducedMotion) {
      onIntroNavbarVisibilityChangeRef.current?.(true);
      setCurtainDismissed(true);
      runShowcaseChoreography(prefersReducedMotion);
      return;
    }

    loadGsap().then(({ gsap }) => {
      let navbarRevealed = false;
      const revealNavbarOnce = () => {
        if (navbarRevealed) return;
        navbarRevealed = true;
        onIntroNavbarVisibilityChangeRef.current?.(true);
      };

      const skipTl = gsap.timeline({
        onComplete: () => {
          revealNavbarOnce();
          setCurtainDismissed(true);
        },
      });
      introTimelineRef.current = skipTl;

      skipTl
        .to(curtain, {
          yPercent: -100,
          duration: 0.52,
          ease: 'power3.inOut',
          force3D: true,
        })
        .call(revealNavbarOnce, [], 0.46);
      runShowcaseChoreography(false);
    });
  }, [curtainDismissed, prefersReducedMotion, runShowcaseChoreography]);

  // Allow Escape key or wheel/swipe gesture on the black curtain to smoothly continue
  useEffect(() => {
    if (curtainDismissed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        handleSkipIntro();
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 18) {
        handleSkipIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onWheel);
    };
  }, [curtainDismissed, handleSkipIntro]);

  const handleReplayIntro = useCallback(() => {
    if (prefersReducedMotion) return;
    manualReplayRef.current = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showcaseTimelineRef.current?.kill();
    if (headlineScrollRef.current) {
      headlineScrollRef.current.style.opacity = '1';
      headlineScrollRef.current.style.transform = 'translate3d(0, 0, 0)';
    }
    if (headlineBlockRef.current) {
      headlineBlockRef.current.style.opacity = '0';
      headlineBlockRef.current.style.transform = 'translate3d(0, 28px, 0)';
    }
    if (ctaRowRef.current) {
      ctaRowRef.current.style.opacity = '0';
      ctaRowRef.current.style.transform = 'translate3d(0, 18px, 0)';
      ctaRowRef.current.style.pointerEvents = 'auto';
    }
    for (const anchor of productAnchorRefs.current.values()) {
      anchor.style.opacity = '0';
    }
    applyHeroScrollProgress(0);
    setActiveProduct(null);
    setCompositionSettled(false);
    onIntroNavbarVisibilityChangeRef.current?.(false);
    setCurtainDismissed(false);
  }, [prefersReducedMotion, applyHeroScrollProgress]);

  const handleScrollToGallery = useCallback(
    (e: ReactMouseEvent<HTMLAnchorElement>) => {
      const trackEl = exhibitionBridge?.scrollTrackRef.current;
      if (!trackEl || prefersReducedMotion) return;
      e.preventDefault();
      const targetY = Math.max(
        0,
        trackEl.getBoundingClientRect().top + window.scrollY + trackEl.offsetHeight - window.innerHeight,
      );
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    },
    [exhibitionBridge, prefersReducedMotion],
  );

  const heroSectionContent = (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Ratan Impex International Portfolio Showcase"
      className={`${
        prefersReducedMotion
          ? 'relative bg-[linear-gradient(180deg,#FAF8F4_0%,#F8F5EE_74%,#F6EFE4_100%)]'
          : exhibitionBridge
            ? 'absolute inset-x-0 top-0 z-20 pointer-events-none bg-transparent'
            : 'sticky top-0 bg-[linear-gradient(180deg,#FAF8F4_0%,#F8F5EE_74%,#F6EFE4_100%)]'
      } w-full min-h-[600px] sm:min-h-[640px] lg:min-h-[680px] h-[100svh] max-h-[960px] overflow-hidden text-[#231510]`}
    >
      {/* Subtle Editorial Center Frame & Breathing Typography Canvas */}
      <div className="relative z-20 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center text-center pointer-events-none pt-14 sm:pt-10 pb-12">
        <div
          ref={headlineScrollRef}
          className="w-full flex flex-col items-center will-change-transform"
        >
          <div
            ref={headlineBlockRef}
            style={prefersReducedMotion || skipOpeningCurtain ? undefined : { opacity: 0 }}
            className="max-w-xl sm:max-w-2xl px-4 py-5 sm:px-8 sm:py-6 bg-[radial-gradient(ellipse_at_center,rgba(250,248,244,0.88)_0%,rgba(250,248,244,0.48)_45%,rgba(250,248,244,0)_76%)] sm:bg-none space-y-4 sm:space-y-5 will-change-transform"
          >
            <p
              data-morph-id="hero-eyebrow"
              className="font-sans text-[11.5px] sm:text-[13px] lg:text-[14.5px] font-bold tracking-[0.14em] sm:tracking-[0.16em] uppercase text-[#7B1E2E] max-w-[290px] sm:max-w-none mx-auto"
            >
              Ratan Impex Pvt. Ltd. · Hyderabad · Est. 2009
            </p>

            <h1
              data-morph-id="hero-title"
              className="font-display font-medium text-[#231510] text-[clamp(2.15rem,4.9vw,4.25rem)] leading-[0.98] tracking-[-0.025em]"
            >
              <span className="block">Bringing</span>
              <span className="block italic text-[#5A1522] font-normal">International Brands</span>
              <span className="block">to Indian Shelves.</span>
            </h1>
          </div>

          <div
            ref={ctaRowRef}
            data-morph-id="hero-cta-row"
            style={prefersReducedMotion || skipOpeningCurtain ? undefined : { opacity: 0 }}
            className="pointer-events-auto mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-3.5 will-change-transform"
          >
            <button
              type="button"
              onClick={onExplorePortfolio}
              className="ri-btn-primary shadow-[0_14px_30px_-14px_rgba(90,21,34,0.45)]"
            >
              <span>Explore Our Products</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={onGetInTouch}
              className="ri-btn-secondary"
            >
              <span>Partner With Us</span>
            </button>
          </div>
        </div>
      </div>

      {/* Perspective Stage for Real Product Cutouts & 3D Ring-to-Gallery Choreography */}
      <div
        ref={perspectiveStageRef}
        aria-label="Floating international product portfolio showcase"
        style={{
          perspective: '1500px',
          perspectiveOrigin: '50% 53%',
        }}
        className="absolute inset-0 pointer-events-none"
      >
        {EDITORIAL_SHOWCASE_PRODUCTS.map((item, productIdx) => {
          const desktopVars = {
            '--ri-top': item.desktopPlacement.top ?? 'auto',
            '--ri-bottom': item.desktopPlacement.bottom ?? 'auto',
            '--ri-left': item.desktopPlacement.left ?? 'auto',
            '--ri-right': item.desktopPlacement.right ?? 'auto',
            '--ri-width': item.desktopPlacement.width,
            '--ri-m-top': item.mobilePlacement?.top ?? 'auto',
            '--ri-m-bottom': item.mobilePlacement?.bottom ?? 'auto',
            '--ri-m-left': item.mobilePlacement?.left ?? 'auto',
            '--ri-m-right': item.mobilePlacement?.right ?? 'auto',
            '--ri-m-width': item.mobilePlacement?.width ?? '0px',
            zIndex: item.zIndex,
          } as CSSProperties;

          const showOnMobile = Boolean(item.mobilePlacement);
          const isInspected = activeProduct?.id === item.id;

          return (
            <div
              key={item.id}
              ref={(node) => setOuterRef(item.id, node)}
              style={desktopVars}
              className={`ri-showcase-item ${showOnMobile ? 'block' : 'hidden sm:block'}`}
            >
              {/* Scroll-driven 3D Ring & Wire Descent Transform Layer */}
              <div
                ref={(node) => setParallaxRef(item.id, node)}
                style={{
                  transform: `translate3d(0px, 0px, 0px) rotateZ(${item.entrance.settleRotate}deg) scale(1)`,
                }}
                className="will-change-transform"
              >
                {/* GSAP Entrance Animated Wrapper */}
                <div
                  ref={(node) => setAnchorRef(item.id, node)}
                  style={prefersReducedMotion || skipOpeningCurtain ? undefined : { opacity: 0 }}
                  className="will-change-transform"
                >
                  {/* Settled slow ambient float (smoothly pauses on scroll, hover, or reduced motion) */}
                  <div
                    ref={(node) => setFloatRef(item.id, node)}
                    style={
                      compositionSettled && !prefersReducedMotion
                        ? { animationDuration: `${item.floatDurationSec}s` }
                        : undefined
                    }
                    className={
                      compositionSettled && !prefersReducedMotion
                        ? `ri-product-float ${item.floatClass} ${isInspected ? 'ri-float-paused' : ''}`
                        : undefined
                    }
                  >
                    <button
                      ref={(node) => setButtonRef(item.id, node)}
                      type="button"
                      data-morph-id={`hero-product-${productIdx}`}
                      data-morph-product-id={item.id}
                      onClick={() => onSelectProduct?.(item.productPath)}
                      onMouseEnter={() => setActiveProduct(item)}
                      onMouseLeave={() =>
                        setActiveProduct((prev) => (prev?.id === item.id ? null : prev))
                      }
                      onFocus={() => setActiveProduct(item)}
                      onBlur={() =>
                        setActiveProduct((prev) => (prev?.id === item.id ? null : prev))
                      }
                      aria-label={`${item.brandName} ${item.productName} (${item.country}) — View product`}
                      className="relative pointer-events-auto group block w-full bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C49A52] transition-transform duration-300 ease-out hover:scale-[1.06]"
                    >
                      {/* Warm parchment-gold exhibition card frame revealing in circular & unfolding phases, gently dissolving into vitrine */}
                      <div
                        ref={(node) => setFrameRef(item.id, node)}
                        aria-hidden="true"
                        style={{ opacity: 0 }}
                        className="pointer-events-none absolute -inset-2.5 sm:-inset-3.5 rounded-[8px] border border-[#C49A52]/46 bg-[linear-gradient(155deg,rgba(255,253,249,0.98)_0%,rgba(246,239,228,0.96)_100%)] shadow-[0_18px_36px_-18px_rgba(35,21,16,0.24)]"
                      />

                      <img
                        src={item.imageSrc}
                        alt={`${item.brandName} ${item.productName}`}
                        width={item.intrinsicWidth}
                        height={item.intrinsicHeight}
                        sizes="(max-width: 640px) 160px, 280px"
                        loading="eager"
                        decoding="async"
                        draggable={false}
                        className={`relative z-10 w-full h-auto block select-none transition-[filter] duration-300 ${DEPTH_IMAGE_STYLE[item.depthTier]}`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Quiet Transition Strip: Active Product Metadata OR Gentle Scroll Continuation */}
      <div
        ref={bottomStripRef}
        className="pointer-events-none absolute inset-x-0 bottom-4 sm:bottom-6 z-30 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 max-w-7xl mx-auto"
      >
        <div className="hidden sm:block min-w-[110px]">
          {compositionSettled && !prefersReducedMotion && (
            <button
              type="button"
              onClick={handleReplayIntro}
              className="pointer-events-auto font-sans text-[11px] font-medium tracking-[0.2em] uppercase text-[#5F5047] hover:text-[#5A1522] border-b border-transparent hover:border-[#5A1522]/45 transition-colors cursor-pointer whitespace-nowrap"
            >
              Replay Film
            </button>
          )}
        </div>

        <div className="flex-1 flex justify-center">
          {activeProduct ? (
            <button
              type="button"
              onClick={() => onSelectProduct?.(activeProduct.productPath)}
              className="pointer-events-auto inline-flex items-center gap-2.5 bg-[#FFFDF9]/94 px-4 py-2 border border-[#C49A52]/45 rounded-[4px] shadow-[0_12px_28px_-14px_rgba(35,21,16,0.28)] font-sans text-[11px] tracking-[0.14em] uppercase text-[#231510] hover:border-[#5A1522] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="font-semibold text-[#5A1522]">{activeProduct.brandName}</span>
              <span aria-hidden="true" className="text-[#C49A52]">·</span>
              <span className="truncate max-w-[36vw] sm:max-w-none">{activeProduct.productName}</span>
              <span aria-hidden="true" className="text-[#C49A52]">·</span>
              <span className="hidden md:inline text-[#5F5047]">{activeProduct.country}</span>
              <ArrowRight className="w-3 h-3 text-[#5A1522] shrink-0" strokeWidth={1.7} />
            </button>
          ) : (
            <a
              href="#vintage-hanging-gallery"
              onClick={handleScrollToGallery}
              aria-label="Scroll to Tasting Gallery"
              className="pointer-events-auto inline-flex flex-col items-center gap-1.5 text-[#5F5047] hover:text-[#5A1522] transition-colors"
            >
              <span className="font-sans text-[11px] font-medium tracking-[0.24em] uppercase whitespace-nowrap">
                Scroll to Explore
              </span>
              <ArrowDown
                className={`w-3.5 h-3.5 text-[#5A1522] ${prefersReducedMotion ? '' : 'animate-bounce'}`}
                strokeWidth={1.5}
              />
            </a>
          )}
        </div>

        <div className="hidden sm:flex justify-end min-w-[110px]">
          <span className="font-mono text-[11px] font-medium tracking-[0.12em] uppercase text-[#5F5047] tabular-nums whitespace-nowrap">
            9 Featured Products
          </span>
        </div>
      </div>
    </section>
  );

  return (
    <>
      {/* =====================================================================
          PART 1 — MONUMENTAL BLACK-SCREEN TYPOGRAPHY OPENING CURTAIN
          ===================================================================== */}
      {!curtainDismissed && (
        <div
          ref={curtainRef}
          role="region"
          aria-label="Ratan Impex Opening Title"
          className="fixed inset-0 z-50 bg-[#050505] text-[#FFFFFF] overflow-hidden flex items-center justify-center select-none"
        >
          <div
            ref={curtainWordmarkRef}
            className="w-max min-w-[112vw] flex flex-col items-center justify-center text-center pointer-events-none"
          >
            <span className="font-sans font-bold uppercase text-[#FFFFFF] text-[clamp(5.2rem,28.5vw,26rem)] leading-[0.81] tracking-[-0.055em] whitespace-nowrap">
              RATAN
            </span>
            <span className="font-sans font-bold uppercase text-[#FFFFFF] text-[clamp(5.2rem,28.5vw,26rem)] leading-[0.81] tracking-[-0.055em] whitespace-nowrap">
              IMPEX
            </span>
          </div>

          <button
            type="button"
            onClick={handleSkipIntro}
            className="absolute bottom-6 right-6 sm:bottom-8 sm:right-10 min-h-[44px] px-4 py-2 font-sans text-[11px] font-medium tracking-[0.24em] uppercase text-[#FFF9F0]/90 hover:text-[#FFFFFF] border-b border-[#FFF9F0]/40 hover:border-[#FFFFFF] transition-colors cursor-pointer whitespace-nowrap"
          >
            Skip Intro
          </button>
        </div>
      )}

      {/* =====================================================================
          PART 2 — EDITORIAL PRODUCT EXHIBITION SHOWCASE
          ===================================================================== */}
      {exhibitionBridge || prefersReducedMotion ? (
        heroSectionContent
      ) : (
        <div
          ref={heroTrackRef}
          className="relative z-0 h-[320svh] min-h-[2400px] sm:min-h-[2700px] lg:min-h-[2900px]"
        >
          {heroSectionContent}
        </div>
      )}
    </>
  );
});
