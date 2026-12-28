import * as THREE from 'three';
import indiaMapRaw from '@svg-maps/india';
import { COMPANY_INFO } from '../../data/company';
import { EDITORIAL_SHOWCASE_PRODUCTS } from '../../data/editorialShowcaseProducts';

interface SvgMapLocation {
  id: string;
  name: string;
  path: string;
}

interface SvgMapData {
  label: string;
  viewBox: string;
  locations: SvgMapLocation[];
}

export interface VerifiedIndiaHub {
  id: 'hyderabad' | 'ahmedabad' | 'mumbai' | 'bangalore';
  city: string;
  alternateName?: string;
  state: string;
  stateId: string;
  role: string;
  detail: string;
  isHq: boolean;
  lat: number;
  lng: number;
  /** Pinpoint coordinates calibrated to @svg-maps/india viewBox (0 0 612 696) */
  svgX: number;
  svgY: number;
  /** Control point offset for graceful cartographic curve from Hyderabad */
  curveControl: { svgX: number; svgY: number };
}

export interface DomesticProductConsignment {
  id: string;
  targetHubId: 'ahmedabad' | 'mumbai' | 'bangalore';
  targetCity: string;
  brandName: string;
  productName: string;
  imageSrc: string;
  /** Normalized route activation window within overall scroll progress [0..1] */
  startProgress: number;
  endProgress: number;
}

export const INDIA_SVG_WIDTH = 612;
export const INDIA_SVG_HEIGHT = 696;

/**
 * Calibrated center & angular span of @svg-maps/india (viewBox 612x696) derived
 * directly via least-squares fit across Hyderabad, Ahmedabad, Mumbai, and Bangalore.
 */
export const INDIA_MAP_CENTER_GEO = {
  lat: 22.6246,
  lng: 82.7794,
} as const;

export const INDIA_MAP_SPAN_DEG = {
  dLng: 29.3473,
  dLat: 30.4074,
} as const;

export const INDIA_MAP_DATA: SvgMapData =
  (indiaMapRaw as unknown as { default?: SvgMapData }).default ??
  (indiaMapRaw as unknown as SvgMapData);

export const VERIFIED_INDIA_HUBS: readonly VerifiedIndiaHub[] = [
  {
    id: 'hyderabad',
    city: 'Hyderabad',
    state: 'Telangana',
    stateId: 'tg',
    role: 'National Headquarters & Central Hub',
    detail: `${COMPANY_INFO.addressLines.join(', ')} · Central import coordination and nationwide distribution since ${COMPANY_INFO.foundedYear}.`,
    isHq: true,
    lat: 17.385,
    lng: 78.4867,
    svgX: 218,
    svgY: 468,
    curveControl: { svgX: 218, svgY: 468 },
  },
  {
    id: 'ahmedabad',
    city: 'Ahmedabad',
    state: 'Gujarat',
    stateId: 'gj',
    role: 'Regional Distribution Office',
    detail: 'Verified secondary regional office & warehousing hub connected directly from Hyderabad HQ.',
    isHq: false,
    lat: 23.0225,
    lng: 72.5714,
    svgX: 92,
    svgY: 339,
    curveControl: { svgX: 174, svgY: 378 },
  },
  {
    id: 'mumbai',
    city: 'Mumbai',
    alternateName: 'Bombay',
    state: 'Maharashtra',
    stateId: 'mh',
    role: 'Regional Distribution Office',
    detail: 'Verified secondary regional office & warehousing hub connected directly from Hyderabad HQ.',
    isHq: false,
    lat: 19.076,
    lng: 72.8777,
    svgX: 101,
    svgY: 429,
    curveControl: { svgX: 158, svgY: 422 },
  },
  {
    id: 'bangalore',
    city: 'Bangalore',
    state: 'Karnataka',
    stateId: 'ka',
    role: 'Regional Distribution Office',
    detail: 'Verified secondary regional office & warehousing hub connected directly from Hyderabad HQ.',
    isHq: false,
    lat: 12.9716,
    lng: 77.5946,
    svgX: 196,
    svgY: 569,
    curveControl: { svgX: 192, svgY: 518 },
  },
] as const;

export const HYDERABAD_INDIA_HUB = VERIFIED_INDIA_HUBS[0];
export const REGIONAL_INDIA_HUBS = VERIFIED_INDIA_HUBS.filter((h) => !h.isHq);
export const VERIFIED_INDIA_STATE_IDS = new Set(VERIFIED_INDIA_HUBS.map((h) => h.stateId));

export const HYD_RELIEF_UV = {
  u: HYDERABAD_INDIA_HUB.svgX / INDIA_SVG_WIDTH,
  v: 1 - HYDERABAD_INDIA_HUB.svgY / INDIA_SVG_HEIGHT,
} as const;

/**
 * Curated genuine Ratan Impex product cutouts serving as visual distribution
 * consignments travelling along the verified domestic corridors from Hyderabad.
 */
export const DOMESTIC_PRODUCT_CONSIGNMENTS: readonly DomesticProductConsignment[] = [
  {
    id: 'consignment-ahmedabad-roshen',
    targetHubId: 'ahmedabad',
    targetCity: 'Ahmedabad',
    brandName: EDITORIAL_SHOWCASE_PRODUCTS[0].brandName,
    productName: EDITORIAL_SHOWCASE_PRODUCTS[0].productName,
    imageSrc: EDITORIAL_SHOWCASE_PRODUCTS[0].imageSrc,
    startProgress: 0.72,
    endProgress: 0.85,
  },
  {
    id: 'consignment-mumbai-julies',
    targetHubId: 'mumbai',
    targetCity: 'Mumbai',
    brandName: EDITORIAL_SHOWCASE_PRODUCTS[4].brandName,
    productName: EDITORIAL_SHOWCASE_PRODUCTS[4].productName,
    imageSrc: EDITORIAL_SHOWCASE_PRODUCTS[4].imageSrc,
    startProgress: 0.76,
    endProgress: 0.89,
  },
  {
    id: 'consignment-bangalore-cocoroyal',
    targetHubId: 'bangalore',
    targetCity: 'Bangalore',
    brandName: EDITORIAL_SHOWCASE_PRODUCTS[1].brandName,
    productName: EDITORIAL_SHOWCASE_PRODUCTS[1].productName,
    imageSrc: EDITORIAL_SHOWCASE_PRODUCTS[1].imageSrc,
    startProgress: 0.8,
    endProgress: 0.93,
  },
  {
    id: 'consignment-ahmedabad-nabil',
    targetHubId: 'ahmedabad',
    targetCity: 'Ahmedabad',
    brandName: EDITORIAL_SHOWCASE_PRODUCTS[2].brandName,
    productName: EDITORIAL_SHOWCASE_PRODUCTS[2].productName,
    imageSrc: EDITORIAL_SHOWCASE_PRODUCTS[2].imageSrc,
    startProgress: 0.83,
    endProgress: 0.95,
  },
] as const;

/**
 * Converts @svg-maps/india pixel (x, y) into local 3D tangent plane meters/units
 * centered cleanly over (INDIA_MAP_CENTER_GEO) on a globe of radius `globeRadius`.
 */
export function svgPointToIndiaPlaneXY(
  svgX: number,
  svgY: number,
  planeWidth: number,
  planeHeight: number,
): { x: number; y: number } {
  const nx = svgX / INDIA_SVG_WIDTH - 0.5;
  const ny = 0.5 - svgY / INDIA_SVG_HEIGHT;
  return {
    x: nx * planeWidth,
    y: ny * planeHeight,
  };
}

/**
 * Computes exact physical dimensions for the 3D India Map relief plane so that it
 * aligns 1:1 with the spherical Earth coastlines around (22.62°N, 82.78°E).
 */
export function getIndiaTangentPlaneDimensions(globeRadius: number): {
  width: number;
  height: number;
} {
  const degToRad = Math.PI / 180;
  const cosCenterLat = Math.cos(INDIA_MAP_CENTER_GEO.lat * degToRad);
  const height = INDIA_MAP_SPAN_DEG.dLat * degToRad * globeRadius;
  const width = INDIA_MAP_SPAN_DEG.dLng * degToRad * cosCenterLat * globeRadius;
  return { width, height };
}

/**
 * Renders the continuous warm-ivory India landmass terrain fill & coastal silhouette
 * (without heavy internal borders so progressive state boundaries can sweep cleanly overtop).
 */
export function createIndiaReliefTexture(
  maxAnisotropy: number,
  isLowCost: boolean,
): THREE.CanvasTexture {
  const scale = isLowCost ? 1.75 : 2.5;
  const width = Math.round(INDIA_SVG_WIDTH * scale);
  const height = Math.round(INDIA_SVG_HEIGHT * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);

  ctx.save();
  ctx.scale(scale, scale);

  // 1. Subtle architectural drop-shadow beneath the Indian landmass silhouette
  ctx.save();
  ctx.shadowColor = 'rgba(40, 11, 18, 0.28)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#EFE3CE';
  for (const loc of INDIA_MAP_DATA.locations) {
    const p = new Path2D(loc.path);
    ctx.fill(p);
  }
  ctx.restore();

  // 2. Warm parchment-ivory land gradient fill + whisper-soft seam fill
  const landGrad = ctx.createRadialGradient(268, 376, 30, 306, 348, 390);
  landGrad.addColorStop(0, '#FFFDF8');
  landGrad.addColorStop(0.68, '#F8F0E2');
  landGrad.addColorStop(1, '#EFE3CE');

  for (const loc of INDIA_MAP_DATA.locations) {
    const path = new Path2D(loc.path);
    const isTelangana = loc.id === HYDERABAD_INDIA_HUB.stateId;
    const isVerifiedOfficeState = VERIFIED_INDIA_STATE_IDS.has(loc.id);

    ctx.fillStyle = landGrad;
    ctx.fill(path);

    if (isTelangana) {
      ctx.fillStyle = 'rgba(90, 21, 34, 0.13)';
      ctx.fill(path);
    } else if (isVerifiedOfficeState) {
      ctx.fillStyle = 'rgba(196, 154, 82, 0.11)';
      ctx.fill(path);
    }

    // Subpixel-gap-preventing matching stroke so landmass reads seamlessly before state reveal
    ctx.strokeStyle = 'rgba(229, 213, 188, 0.72)';
    ctx.lineWidth = 0.65;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke(path);
  }

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Renders transparent-fill, razor-sharp Indian state & union territory borders
 * registered 1:1 with createIndiaReliefTexture for progressive Stage 3 border reveal.
 */
export function createIndiaBordersTexture(
  maxAnisotropy: number,
  isLowCost: boolean,
): THREE.CanvasTexture {
  const scale = isLowCost ? 1.75 : 2.5;
  const width = Math.round(INDIA_SVG_WIDTH * scale);
  const height = Math.round(INDIA_SVG_HEIGHT * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);

  ctx.save();
  ctx.scale(scale, scale);

  for (const loc of INDIA_MAP_DATA.locations) {
    const path = new Path2D(loc.path);
    const isTelangana = loc.id === HYDERABAD_INDIA_HUB.stateId;
    const isVerifiedOfficeState = VERIFIED_INDIA_STATE_IDS.has(loc.id);

    ctx.strokeStyle = isTelangana
      ? 'rgba(75, 16, 29, 0.88)'
      : isVerifiedOfficeState
        ? 'rgba(176, 128, 52, 0.94)'
        : 'rgba(196, 154, 82, 0.84)';
    ctx.lineWidth = isTelangana ? 1.45 : isVerifiedOfficeState ? 1.15 : 0.95;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke(path);
  }

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
