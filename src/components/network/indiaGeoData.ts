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

export interface IllustrativeTruckCorridor {
  id: string;
  originHubId: 'hyderabad' | 'ahmedabad' | 'mumbai' | 'bangalore';
  isPrimaryHqCorridor: boolean;
  /** Whether the terminal endpoint is another verified office (so we avoid redundant dot) */
  endsAtVerifiedHub: boolean;
  /** Geographically plausible Indian road-corridor waypoints strictly on landmass */
  waypoints: ReadonlyArray<{ lat: number; lng: number }>;
}

export interface IllustrativeTruckDispatch {
  id: string;
  corridorId: string;
  originHubId: 'hyderabad' | 'ahmedabad' | 'mumbai' | 'bangalore';
  variant: 'hq-ivory' | 'hq-burgundy' | 'regional-gold';
  /** Scroll progress window [startP, endP] during which this truck travels 0 -> 1 along its corridor */
  startP: number;
  endP: number;
  scale: number;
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
 * Geographically plausible Indian highway corridors departing from the four verified
 * Ratan Impex offices (illustrative visual representations of pan-India logistics flow).
 */
export const DOMESTIC_TRUCK_CORRIDORS: readonly IllustrativeTruckCorridor[] = [
  // --- HYDERABAD (NATIONAL HQ) TRUNK CORRIDORS ---
  {
    id: 'hyd-west-mumbai',
    originHubId: 'hyderabad',
    isPrimaryHqCorridor: true,
    endsAtVerifiedHub: true,
    // NH65 corridor via Zaheerabad -> Solapur -> Pune -> Mumbai
    waypoints: [
      { lat: 17.385, lng: 78.4867 },
      { lat: 17.78, lng: 77.12 },
      { lat: 17.66, lng: 75.91 },
      { lat: 18.42, lng: 74.18 },
      { lat: 19.076, lng: 72.8777 },
    ],
  },
  {
    id: 'hyd-south-bangalore',
    originHubId: 'hyderabad',
    isPrimaryHqCorridor: true,
    endsAtVerifiedHub: true,
    // NH44 corridor via Kurnool -> Anantapur -> Bangalore
    waypoints: [
      { lat: 17.385, lng: 78.4867 },
      { lat: 16.08, lng: 78.04 },
      { lat: 14.88, lng: 77.62 },
      { lat: 13.78, lng: 77.68 },
      { lat: 12.9716, lng: 77.5946 },
    ],
  },
  {
    id: 'hyd-north-trunk',
    originHubId: 'hyderabad',
    isPrimaryHqCorridor: true,
    endsAtVerifiedHub: false,
    // NH44 North-South corridor via Adilabad -> Nagpur -> Sagar -> Jhansi -> Northern Plains
    waypoints: [
      { lat: 17.385, lng: 78.4867 },
      { lat: 19.45, lng: 78.52 },
      { lat: 21.15, lng: 79.09 },
      { lat: 23.18, lng: 79.12 },
      { lat: 25.35, lng: 78.62 },
      { lat: 27.18, lng: 78.02 },
      { lat: 28.58, lng: 77.22 },
    ],
  },
  {
    id: 'hyd-east-coast',
    originHubId: 'hyderabad',
    isPrimaryHqCorridor: true,
    endsAtVerifiedHub: false,
    // NH65 / NH16 coastal highway via Vijayawada -> Visakhapatnam -> Bhubaneswar -> Eastern Delta
    waypoints: [
      { lat: 17.385, lng: 78.4867 },
      { lat: 16.62, lng: 80.58 },
      { lat: 17.78, lng: 83.18 },
      { lat: 19.65, lng: 85.08 },
      { lat: 20.68, lng: 86.18 },
      { lat: 22.46, lng: 88.25 },
    ],
  },
  {
    id: 'hyd-nw-ahmedabad',
    originHubId: 'hyderabad',
    isPrimaryHqCorridor: true,
    endsAtVerifiedHub: true,
    // Deccan-Western trunk via Nanded -> Jalgaon -> Surat -> Ahmedabad
    waypoints: [
      { lat: 17.385, lng: 78.4867 },
      { lat: 19.12, lng: 77.32 },
      { lat: 20.78, lng: 75.64 },
      { lat: 21.38, lng: 73.25 },
      { lat: 23.0225, lng: 72.5714 },
    ],
  },

  // --- AHMEDABAD (REGIONAL OFFICE) CORRIDORS ---
  {
    id: 'amd-north-rajasthan',
    originHubId: 'ahmedabad',
    isPrimaryHqCorridor: false,
    endsAtVerifiedHub: false,
    // NH48 northwest corridor via Udaipur -> Ajmer -> Jaipur -> Northern Gateway
    waypoints: [
      { lat: 23.0225, lng: 72.5714 },
      { lat: 24.48, lng: 73.68 },
      { lat: 26.18, lng: 74.65 },
      { lat: 26.92, lng: 75.82 },
      { lat: 28.18, lng: 76.78 },
    ],
  },
  {
    id: 'amd-central-mp',
    originHubId: 'ahmedabad',
    isPrimaryHqCorridor: false,
    endsAtVerifiedHub: false,
    // Western-Central highway via Vadodara -> Dahod -> Indore -> Bhopal
    waypoints: [
      { lat: 23.0225, lng: 72.5714 },
      { lat: 22.45, lng: 73.52 },
      { lat: 22.72, lng: 75.86 },
      { lat: 23.26, lng: 77.41 },
      { lat: 23.72, lng: 78.95 },
    ],
  },

  // --- MUMBAI (REGIONAL OFFICE) CORRIDORS ---
  {
    id: 'bom-north-gujarat',
    originHubId: 'mumbai',
    isPrimaryHqCorridor: false,
    endsAtVerifiedHub: true,
    // NH48 coastal highway via Vapi -> Surat -> Vadodara -> Ahmedabad
    waypoints: [
      { lat: 19.076, lng: 72.8777 },
      { lat: 20.38, lng: 72.95 },
      { lat: 21.22, lng: 73.02 },
      { lat: 22.28, lng: 73.16 },
      { lat: 23.0225, lng: 72.5714 },
    ],
  },
  {
    id: 'bom-south-deccan',
    originHubId: 'mumbai',
    isPrimaryHqCorridor: false,
    endsAtVerifiedHub: true,
    // NH48 Western Deccan highway via Pune -> Kolhapur -> Hubli -> Bangalore
    waypoints: [
      { lat: 19.076, lng: 72.8777 },
      { lat: 18.48, lng: 73.88 },
      { lat: 16.72, lng: 74.26 },
      { lat: 15.38, lng: 75.14 },
      { lat: 14.32, lng: 76.18 },
      { lat: 12.9716, lng: 77.5946 },
    ],
  },

  // --- BANGALORE (REGIONAL OFFICE) CORRIDORS ---
  {
    id: 'blr-east-coromandel',
    originHubId: 'bangalore',
    isPrimaryHqCorridor: false,
    endsAtVerifiedHub: false,
    // NH48 Southern Corridor via Hosur -> Vellore -> Eastern Coast
    waypoints: [
      { lat: 12.9716, lng: 77.5946 },
      { lat: 12.68, lng: 78.18 },
      { lat: 12.92, lng: 79.15 },
      { lat: 13.06, lng: 80.18 },
    ],
  },
  {
    id: 'blr-south-malabar',
    originHubId: 'bangalore',
    isPrimaryHqCorridor: false,
    endsAtVerifiedHub: false,
    // Southern Peninsula highway via Mysuru -> Coimbatore -> Southern Coast
    waypoints: [
      { lat: 12.9716, lng: 77.5946 },
      { lat: 12.22, lng: 76.72 },
      { lat: 11.02, lng: 76.96 },
      { lat: 9.88, lng: 76.48 },
    ],
  },
] as const;

/**
 * Staggered scroll-synchronized miniature truck dispatches across India.
 * Multiple trucks occupy different segments simultaneously during Stage 5 (p: 0.72 -> 1.00)
 * so pan-India logistics flow reads immediately and reverses cleanly on scroll-up.
 */
export const DOMESTIC_TRUCK_DISPATCHES: readonly IllustrativeTruckDispatch[] = [
  // Wave 1 — Hyderabad National HQ lead dispatches (emerge first at p = 0.71–0.74)
  {
    id: 'truck-hyd-north-1',
    corridorId: 'hyd-north-trunk',
    originHubId: 'hyderabad',
    variant: 'hq-ivory',
    startP: 0.71,
    endP: 0.99,
    scale: 1.06,
  },
  {
    id: 'truck-hyd-east-1',
    corridorId: 'hyd-east-coast',
    originHubId: 'hyderabad',
    variant: 'hq-burgundy',
    startP: 0.72,
    endP: 1.0,
    scale: 1.04,
  },
  {
    id: 'truck-hyd-mumbai-1',
    corridorId: 'hyd-west-mumbai',
    originHubId: 'hyderabad',
    variant: 'hq-ivory',
    startP: 0.72,
    endP: 0.96,
    scale: 1.04,
  },
  {
    id: 'truck-hyd-blr-1',
    corridorId: 'hyd-south-bangalore',
    originHubId: 'hyderabad',
    variant: 'hq-burgundy',
    startP: 0.73,
    endP: 0.97,
    scale: 1.04,
  },
  {
    id: 'truck-hyd-amd-1',
    corridorId: 'hyd-nw-ahmedabad',
    originHubId: 'hyderabad',
    variant: 'hq-ivory',
    startP: 0.74,
    endP: 1.0,
    scale: 1.02,
  },

  // Wave 2 — Regional Offices (Ahmedabad, Mumbai, Bangalore) dispatch into regional markets
  {
    id: 'truck-amd-north-1',
    corridorId: 'amd-north-rajasthan',
    originHubId: 'ahmedabad',
    variant: 'regional-gold',
    startP: 0.75,
    endP: 1.0,
    scale: 0.96,
  },
  {
    id: 'truck-amd-central-1',
    corridorId: 'amd-central-mp',
    originHubId: 'ahmedabad',
    variant: 'hq-ivory',
    startP: 0.77,
    endP: 1.0,
    scale: 0.94,
  },
  {
    id: 'truck-bom-gujarat-1',
    corridorId: 'bom-north-gujarat',
    originHubId: 'mumbai',
    variant: 'regional-gold',
    startP: 0.76,
    endP: 0.99,
    scale: 0.96,
  },
  {
    id: 'truck-bom-deccan-1',
    corridorId: 'bom-south-deccan',
    originHubId: 'mumbai',
    variant: 'hq-ivory',
    startP: 0.75,
    endP: 1.0,
    scale: 0.96,
  },
  {
    id: 'truck-blr-east-1',
    corridorId: 'blr-east-coromandel',
    originHubId: 'bangalore',
    variant: 'regional-gold',
    startP: 0.76,
    endP: 0.99,
    scale: 0.94,
  },
  {
    id: 'truck-blr-south-1',
    corridorId: 'blr-south-malabar',
    originHubId: 'bangalore',
    variant: 'hq-burgundy',
    startP: 0.77,
    endP: 1.0,
    scale: 0.94,
  },

  // Wave 3 — Staggered trailing Hyderabad HQ fleet so corridors show continuous multi-truck flow
  {
    id: 'truck-hyd-north-2',
    corridorId: 'hyd-north-trunk',
    originHubId: 'hyderabad',
    variant: 'hq-burgundy',
    startP: 0.83,
    endP: 1.11,
    scale: 1.02,
  },
  {
    id: 'truck-hyd-east-2',
    corridorId: 'hyd-east-coast',
    originHubId: 'hyderabad',
    variant: 'hq-ivory',
    startP: 0.85,
    endP: 1.13,
    scale: 1.0,
  },
  {
    id: 'truck-hyd-mumbai-2',
    corridorId: 'hyd-west-mumbai',
    originHubId: 'hyderabad',
    variant: 'hq-burgundy',
    startP: 0.84,
    endP: 1.09,
    scale: 1.0,
  },
] as const;

/**
 * Curated genuine Ratan Impex product cutouts retained for export compatibility.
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
 * Converts @svg-maps/india pixel (x, y) into local 3D tangent plane units.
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
 * Computes exact physical dimensions for the 3D India Map plane around (22.62°N, 82.78°E).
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
 * Builds a curved spherical patch geometry that conforms 1:1 to the 3D Earth sphere
 * across the exact geographic domain of @svg-maps/india so India rises continuously
 * from the globe with zero flat-card edges or detachment.
 */
export function createConformalIndiaSphereGeometry(
  globeRadius: number,
  radialOffset: number,
  segsX = 48,
  segsY = 52,
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(1, 1, segsX, segsY);
  const posAttr = geo.attributes.position;
  const uvAttr = geo.attributes.uv;
  const r = globeRadius + radialOffset;

  for (let i = 0; i < posAttr.count; i++) {
    const u = uvAttr.getX(i);
    const v = uvAttr.getY(i);
    const lng = INDIA_MAP_CENTER_GEO.lng + (u - 0.5) * INDIA_MAP_SPAN_DEG.dLng;
    const lat = INDIA_MAP_CENTER_GEO.lat + (v - 0.5) * INDIA_MAP_SPAN_DEG.dLat;

    const phi = ((lng + 180) / 360) * Math.PI * 2;
    const theta = ((90 - lat) / 180) * Math.PI;
    const x = -r * Math.cos(phi) * Math.sin(theta);
    const y = r * Math.cos(theta);
    const z = r * Math.sin(phi) * Math.sin(theta);
    posAttr.setXYZ(i, x, y, z);
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Renders the luxury warm-ivory & champagne-parchment India landmass terrain relief
 * with subtle elevation shading (Deccan Plateau, Western Ghats, Himalayas) and sculpted
 * coastal drop-shadow so India reads as a tactile 3D cartographic exhibition relief.
 */
export function createIndiaReliefTexture(
  maxAnisotropy: number,
  isLowCost: boolean,
): THREE.CanvasTexture {
  const scale = isLowCost ? 2.0 : 2.8;
  const width = Math.round(INDIA_SVG_WIDTH * scale);
  const height = Math.round(INDIA_SVG_HEIGHT * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);

  ctx.save();
  ctx.scale(scale, scale);

  // 1. Sculpted architectural relief shadow lifting India subtly above the surrounding ocean
  ctx.save();
  ctx.shadowColor = 'rgba(26, 6, 11, 0.56)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetX = 2.5;
  ctx.shadowOffsetY = 5.5;
  ctx.fillStyle = '#E6D6BC';
  for (const loc of INDIA_MAP_DATA.locations) {
    ctx.fill(new Path2D(loc.path));
  }
  ctx.restore();

  // 2. Warm parchment-ivory base landmass gradient
  const landGrad = ctx.createRadialGradient(236, 430, 26, 290, 350, 410);
  landGrad.addColorStop(0, '#FFFBF2');
  landGrad.addColorStop(0.52, '#F6EBDA');
  landGrad.addColorStop(0.84, '#EADAC1');
  landGrad.addColorStop(1, '#DECAA9');

  for (const loc of INDIA_MAP_DATA.locations) {
    const path = new Path2D(loc.path);
    const isTelangana = loc.id === HYDERABAD_INDIA_HUB.stateId;
    const isVerifiedOfficeState = VERIFIED_INDIA_STATE_IDS.has(loc.id);

    ctx.fillStyle = landGrad;
    ctx.fill(path);

    if (isTelangana) {
      // Subtle royal-burgundy prestige glaze marking the National Headquarters state
      ctx.fillStyle = 'rgba(90, 21, 34, 0.19)';
      ctx.fill(path);
    } else if (isVerifiedOfficeState) {
      // Warm champagne-gold tint marking verified regional office states (GJ, MH, KA)
      ctx.fillStyle = 'rgba(196, 154, 82, 0.16)';
      ctx.fill(path);
    }

    // Subpixel-gap-preventing stroke so terrain reads seamlessly before state border sweep
    ctx.strokeStyle = 'rgba(226, 208, 180, 0.72)';
    ctx.lineWidth = 0.7;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke(path);
  }

  // 3. Subtle clipped topographic hillshade (Western Ghats, Deccan, Himalayas, Vindhyas)
  ctx.save();
  ctx.beginPath();
  for (const loc of INDIA_MAP_DATA.locations) {
    // Use composite clip by drawing softly over landmass using source-atop
    void loc;
  }
  ctx.globalCompositeOperation = 'source-atop';

  // Northern Himalayan luminous high-elevation crown
  const himalayaGrad = ctx.createRadialGradient(225, 118, 18, 255, 138, 175);
  himalayaGrad.addColorStop(0, 'rgba(255, 252, 245, 0.42)');
  himalayaGrad.addColorStop(0.55, 'rgba(224, 206, 180, 0.18)');
  himalayaGrad.addColorStop(1, 'rgba(224, 206, 180, 0)');
  ctx.fillStyle = himalayaGrad;
  ctx.fillRect(0, 0, INDIA_SVG_WIDTH, INDIA_SVG_HEIGHT);

  // Western Ghats topographic ridge shadow along western coast
  const ghatsGrad = ctx.createLinearGradient(118, 410, 210, 585);
  ghatsGrad.addColorStop(0, 'rgba(128, 86, 44, 0.13)');
  ghatsGrad.addColorStop(0.5, 'rgba(104, 62, 34, 0.16)');
  ghatsGrad.addColorStop(1, 'rgba(104, 62, 34, 0)');
  ctx.fillStyle = ghatsGrad;
  ctx.beginPath();
  ctx.ellipse(152, 518, 32, 118, -0.24, 0, Math.PI * 2);
  ctx.fill();

  // Deccan Plateau warm central highlight around Telangana
  const deccanGrad = ctx.createRadialGradient(218, 468, 10, 218, 468, 125);
  deccanGrad.addColorStop(0, 'rgba(255, 244, 224, 0.34)');
  deccanGrad.addColorStop(0.6, 'rgba(196, 154, 82, 0.08)');
  deccanGrad.addColorStop(1, 'rgba(196, 154, 82, 0)');
  ctx.fillStyle = deccanGrad;
  ctx.fillRect(0, 0, INDIA_SVG_WIDTH, INDIA_SVG_HEIGHT);

  // Crisp subtle champagne-gold coastal bevel highlight
  ctx.globalCompositeOperation = 'source-over';
  for (const loc of INDIA_MAP_DATA.locations) {
    const p = new Path2D(loc.path);
    ctx.strokeStyle = 'rgba(228, 198, 138, 0.24)';
    ctx.lineWidth = 0.55;
    ctx.stroke(p);
  }
  ctx.restore();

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
 * Generates a subtle grayscale elevation bump texture registered 1:1 with the India relief
 * so directional studio lighting sculpts realistic cartographic topography.
 */
export function createIndiaReliefBumpTexture(isLowCost: boolean): THREE.CanvasTexture {
  const scale = isLowCost ? 1.2 : 1.8;
  const width = Math.round(INDIA_SVG_WIDTH * scale);
  const height = Math.round(INDIA_SVG_HEIGHT * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.scale(scale, scale);

  // Raised landmass plateau base
  ctx.fillStyle = '#8e8e8e';
  for (const loc of INDIA_MAP_DATA.locations) {
    const p = new Path2D(loc.path);
    ctx.fill(p);
  }

  // Sculpted elevation features clipped inside India
  ctx.globalCompositeOperation = 'source-atop';

  // Himalayas & Northeast ridges (brightest elevation)
  const himalaya = ctx.createRadialGradient(215, 108, 12, 235, 135, 165);
  himalaya.addColorStop(0, '#ffffff');
  himalaya.addColorStop(0.5, '#c8c8c8');
  himalaya.addColorStop(1, 'rgba(142,142,142,0)');
  ctx.fillStyle = himalaya;
  ctx.fillRect(0, 0, INDIA_SVG_WIDTH, INDIA_SVG_HEIGHT);

  // Deccan Plateau & Western Ghats elevation ridge
  const deccan = ctx.createRadialGradient(185, 485, 16, 200, 485, 145);
  deccan.addColorStop(0, '#c2c2c2');
  deccan.addColorStop(0.65, '#a4a4a4');
  deccan.addColorStop(1, 'rgba(142,142,142,0)');
  ctx.fillStyle = deccan;
  ctx.fillRect(0, 0, INDIA_SVG_WIDTH, INDIA_SVG_HEIGHT);

  // Subtle etched valleys along state seams for tactile relief engraving
  ctx.strokeStyle = 'rgba(72, 72, 72, 0.35)';
  ctx.lineWidth = 1.0;
  for (const loc of INDIA_MAP_DATA.locations) {
    ctx.stroke(new Path2D(loc.path));
  }

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Renders transparent-fill, razor-sharp Indian state & union territory borders
 * registered 1:1 with createIndiaReliefTexture for progressive scroll-driven border reveal.
 */
export function createIndiaBordersTexture(
  maxAnisotropy: number,
  isLowCost: boolean,
): THREE.CanvasTexture {
  const scale = isLowCost ? 2.0 : 2.8;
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
      ? 'rgba(75, 16, 29, 0.94)'
      : isVerifiedOfficeState
        ? 'rgba(154, 108, 42, 0.92)'
        : 'rgba(168, 128, 66, 0.78)';
    ctx.lineWidth = isTelangana ? 1.65 : isVerifiedOfficeState ? 1.25 : 0.95;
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
