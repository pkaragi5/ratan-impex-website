import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowRight, Building2, Compass, MapPin, Ship, Truck, X } from 'lucide-react';
import {
  BRAND_ORIGIN_GROUPS,
  HYDERABAD_DESTINATION,
  type BrandOriginGroup,
} from '../../data/distributionOrigins';
import { createGlobeTextures, type GlobeTextureSet } from './globeTextures';
import { createCargoVesselAssembly } from './cargoVesselMesh';
import {
  createCargoTruckFleetResources,
  type CargoTruckInstance,
} from './cargoTruckMesh';
import {
  DOMESTIC_TRUCK_CORRIDORS,
  DOMESTIC_TRUCK_DISPATCHES,
  HYDERABAD_INDIA_HUB,
  HYD_RELIEF_UV,
  VERIFIED_INDIA_HUBS,
  createConformalIndiaSphereGeometry,
  createIndiaBordersTexture,
  createIndiaReliefBumpTexture,
  createIndiaReliefTexture,
  type VerifiedIndiaHub,
} from './indiaGeoData';
import { CountryFlag } from './CountryFlag';
import { BrandLogoImage } from '../BrandLogoImage';

interface GlobalToIndiaJourneyProps {
  onNavigate: (path: string) => void;
}

interface FloatingAnchor {
  x: number;
  y: number;
  placeLeft: boolean;
}

interface ChapterStep {
  id: 'origins' | 'shipping' | 'india-map' | 'offices' | 'fleet';
  num: string;
  label: string;
  shortLabel: string;
  kicker: string;
  headline: string;
  caption: string;
  targetProgress: number;
}

const CHAPTER_STEPS: readonly ChapterStep[] = [
  {
    id: 'origins',
    num: '01',
    label: 'Global Origins',
    shortLabel: 'Origins',
    kicker: 'INTERNATIONAL SOURCING NETWORK',
    headline: 'Global Sourcing. One Indian Destination.',
    caption:
      'Six sourcing locations across Europe, the Middle East, and Southeast Asia converging toward India.',
    targetProgress: 0.0,
  },
  {
    id: 'shipping',
    num: '02',
    label: 'Maritime Corridors',
    shortLabel: 'Shipping',
    kicker: 'SCROLL-CONTROLLED OCEAN TRANSIT',
    headline: 'Six Trade Routes Converging on India.',
    caption:
      'Cargo vessels sailing from Poland, Ukraine, Dubai (UAE), Oman, Thailand, and Malaysia along international sea lanes toward Indian coasts.',
    targetProgress: 0.27,
  },
  {
    id: 'india-map',
    num: '03',
    label: 'India Map',
    shortLabel: 'India',
    kicker: 'NATIONAL CARTOGRAPHIC FOCUS',
    headline: 'Seamless Arrival Into the Indian Subcontinent.',
    caption:
      'Continuous orbital transition from global ocean lanes onto India’s state topography and domestic logistics footprint.',
    targetProgress: 0.56,
  },
  {
    id: 'offices',
    num: '04',
    label: 'Four Offices',
    shortLabel: 'Offices',
    kicker: 'VERIFIED INDIAN PRESENCE',
    headline: 'Anchored in Hyderabad. Connected Across Key Offices.',
    caption:
      'Coordinated from our National Headquarters in Hyderabad alongside regional distribution offices in Ahmedabad, Mumbai, and Bangalore.',
    targetProgress: 0.72,
  },
  {
    id: 'fleet',
    num: '05',
    label: 'Logistics Fleet',
    shortLabel: 'Distribution',
    kicker: 'PAN-INDIA DISTRIBUTION REPRESENTATION',
    headline: 'Nationwide Road Distribution in Motion.',
    caption:
      'Illustrative freight dispatches radiating from Hyderabad HQ and our three regional offices along India’s national highway corridors.',
    targetProgress: 0.92,
  },
] as const;

const GLOBE_RADIUS = 2.08;
const STAGE1_CAM_LAT = 26.8;
const STAGE1_CAM_LNG = 61.5;

interface OriginRouteSeed {
  originId: 'poland' | 'ukraine' | 'uae-dubai' | 'oman' | 'thailand' | 'malaysia';
  startP: number;
  endP: number;
  vesselScale: number;
  routeColor: number;
  emissiveColor: number;
  /** Initial overland/coastal link from country marker to port departure (optional) */
  originFeeder: ReadonlyArray<{ lat: number; lng: number }>;
  /** Strictly oceanic shipping lane sailed by the 3D cargo vessel toward India */
  seaWaypoints: ReadonlyArray<{ lat: number; lng: number }>;
  /** Final coastal-port convergence into India destination */
  indiaArrival: ReadonlyArray<{ lat: number; lng: number }>;
}

/**
 * Six distinct, geographically accurate international sourcing routes from each
 * verified origin toward India, staggered across scroll progress so each route
 * and its dedicated cargo vessel unfurl progressively without colliding.
 */
const SIX_INTERNATIONAL_ROUTES: readonly OriginRouteSeed[] = [
  {
    originId: 'poland',
    startP: 0.05,
    endP: 0.35,
    vesselScale: 0.58,
    routeColor: 0xe9c983,
    emissiveColor: 0xb78b3e,
    originFeeder: [
      { lat: 52.07, lng: 19.48 }, // Poland
      { lat: 48.2, lng: 17.1 }, // Central European corridor
      { lat: 44.8, lng: 14.4 }, // Northern Adriatic port
    ],
    seaWaypoints: [
      { lat: 44.8, lng: 14.4 }, // Adriatic Sea
      { lat: 39.2, lng: 18.6 }, // Ionian Sea
      { lat: 34.4, lng: 24.4 }, // South of Crete
      { lat: 31.3, lng: 32.3 }, // Port Said / Suez entry
      { lat: 27.6, lng: 34.0 }, // Northern Red Sea
      { lat: 20.4, lng: 38.6 }, // Central Red Sea
      { lat: 12.6, lng: 43.3 }, // Bab-el-Mandeb Strait
      { lat: 12.5, lng: 50.8 }, // Southern Gulf of Aden
      { lat: 14.1, lng: 59.6 }, // Southern Arabian Sea
      { lat: 15.6, lng: 67.5 }, // Eastern Arabian Sea
      { lat: 16.9, lng: 73.0 }, // Konkan / Western India approach
    ],
    indiaArrival: [
      { lat: 16.9, lng: 73.0 },
      { lat: 17.2, lng: 75.8 },
      { lat: HYDERABAD_DESTINATION.coordinates.lat, lng: HYDERABAD_DESTINATION.coordinates.lng },
    ],
  },
  {
    originId: 'ukraine',
    startP: 0.09,
    endP: 0.39,
    vesselScale: 0.58,
    routeColor: 0xe2c179,
    emissiveColor: 0xae843a,
    originFeeder: [
      { lat: 49.02, lng: 31.48 }, // Ukraine
      { lat: 46.3, lng: 30.8 }, // Odesa / Black Sea coast
    ],
    seaWaypoints: [
      { lat: 46.3, lng: 30.8 }, // Black Sea
      { lat: 41.2, lng: 29.1 }, // Bosphorus
      { lat: 36.8, lng: 27.4 }, // Aegean / Eastern Med
      { lat: 31.6, lng: 32.5 }, // Suez North approach
      { lat: 25.8, lng: 35.6 }, // Red Sea east track
      { lat: 18.2, lng: 40.0 }, // Southern Red Sea
      { lat: 13.3, lng: 43.7 }, // Bab-el-Mandeb north track
      { lat: 14.5, lng: 51.9 }, // Northern Gulf of Aden
      { lat: 16.6, lng: 60.8 }, // Central Arabian Sea
      { lat: 18.0, lng: 67.8 }, // Eastern Arabian Sea
      { lat: 18.7, lng: 72.4 }, // Mumbai / Western India approach
    ],
    indiaArrival: [
      { lat: 18.7, lng: 72.4 },
      { lat: 18.0, lng: 75.4 },
      { lat: HYDERABAD_DESTINATION.coordinates.lat, lng: HYDERABAD_DESTINATION.coordinates.lng },
    ],
  },
  {
    originId: 'uae-dubai',
    startP: 0.13,
    endP: 0.37,
    vesselScale: 0.55,
    routeColor: 0xf1d593,
    emissiveColor: 0xc49a52,
    originFeeder: [],
    seaWaypoints: [
      { lat: 25.2048, lng: 55.2708 }, // Dubai, UAE (Jebel Ali)
      { lat: 26.25, lng: 56.48 }, // Strait of Hormuz
      { lat: 25.1, lng: 59.6 }, // Northern Gulf of Oman
      { lat: 23.8, lng: 63.6 }, // Northern Arabian Sea
      { lat: 22.3, lng: 67.4 }, // Gujarat offshore approach
      { lat: 21.1, lng: 70.1 }, // Northwestern India coastal port
    ],
    indiaArrival: [
      { lat: 21.1, lng: 70.1 },
      { lat: 19.4, lng: 74.4 },
      { lat: HYDERABAD_DESTINATION.coordinates.lat, lng: HYDERABAD_DESTINATION.coordinates.lng },
    ],
  },
  {
    originId: 'oman',
    startP: 0.16,
    endP: 0.41,
    vesselScale: 0.55,
    routeColor: 0xe6c37b,
    emissiveColor: 0xb98d44,
    originFeeder: [],
    seaWaypoints: [
      { lat: 23.588, lng: 58.3829 }, // Muscat, Oman
      { lat: 22.7, lng: 60.8 }, // Gulf of Oman exit
      { lat: 21.4, lng: 64.4 }, // Mid-North Arabian Sea
      { lat: 20.4, lng: 68.1 }, // Eastern Arabian Sea
      { lat: 19.7, lng: 71.7 }, // Western India shelf
    ],
    indiaArrival: [
      { lat: 19.7, lng: 71.7 },
      { lat: 18.6, lng: 75.2 },
      { lat: HYDERABAD_DESTINATION.coordinates.lat, lng: HYDERABAD_DESTINATION.coordinates.lng },
    ],
  },
  {
    originId: 'thailand',
    startP: 0.19,
    endP: 0.43,
    vesselScale: 0.58,
    routeColor: 0xecc97f,
    emissiveColor: 0xbf9347,
    originFeeder: [
      { lat: 13.7563, lng: 100.5018 }, // Bangkok, Thailand
      { lat: 12.1, lng: 98.4 }, // Andaman departure
    ],
    seaWaypoints: [
      { lat: 12.1, lng: 98.4 }, // Andaman coast
      { lat: 12.6, lng: 94.2 }, // Andaman Sea
      { lat: 14.1, lng: 89.6 }, // Northern Bay of Bengal
      { lat: 15.4, lng: 85.2 }, // Central Bay of Bengal
      { lat: 16.5, lng: 82.1 }, // Eastern India coast approach
    ],
    indiaArrival: [
      { lat: 16.5, lng: 82.1 },
      { lat: 17.0, lng: 80.2 },
      { lat: HYDERABAD_DESTINATION.coordinates.lat, lng: HYDERABAD_DESTINATION.coordinates.lng },
    ],
  },
  {
    originId: 'malaysia',
    startP: 0.22,
    endP: 0.45,
    vesselScale: 0.58,
    routeColor: 0xe5c176,
    emissiveColor: 0xb2873d,
    originFeeder: [
      { lat: 3.139, lng: 101.6869 }, // Malaysia (Port Klang)
      { lat: 3.6, lng: 100.4 }, // Strait of Malacca entry
    ],
    seaWaypoints: [
      { lat: 3.6, lng: 100.4 }, // Strait of Malacca
      { lat: 5.7, lng: 97.6 }, // Northern Malacca Strait
      { lat: 7.4, lng: 93.4 }, // Southern Andaman / Nicobar passage
      { lat: 9.7, lng: 88.2 }, // Southern Bay of Bengal
      { lat: 11.7, lng: 83.8 }, // Western Bay of Bengal
      { lat: 13.2, lng: 80.6 }, // Southeastern India approach
    ],
    indiaArrival: [
      { lat: 13.2, lng: 80.6 },
      { lat: 15.3, lng: 79.5 },
      { lat: HYDERABAD_DESTINATION.coordinates.lat, lng: HYDERABAD_DESTINATION.coordinates.lng },
    ],
  },
] as const;

// Smart per-location screen offsets so none of the six labels collide with each other or the right editorial column
const ORIGIN_LABEL_OFFSETS_DESKTOP: Record<string, string> = {
  poland: 'translate(-112%, -132%)',
  ukraine: 'translate(16%, -118%)',
  'uae-dubai': 'translate(-116%, -124%)',
  oman: 'translate(16%, 34%)',
  thailand: 'translate(-36%, -144%)',
  malaysia: 'translate(-112%, 30%)',
};

const ORIGIN_LABEL_OFFSETS_MOBILE: Record<string, string> = {
  poland: 'translate(-72%, -152%)',
  ukraine: 'translate(12%, -112%)',
  'uae-dubai': 'translate(-108%, -134%)',
  oman: 'translate(-88%, 48%)',
  thailand: 'translate(-52%, -152%)',
  malaysia: 'translate(-86%, 106%)',
};

// Carefully separated screen offsets for the 4 verified Indian offices (zero collision with trucks or peers)
const INDIA_HUB_LABEL_OFFSETS_DESKTOP: Record<VerifiedIndiaHub['id'], string> = {
  hyderabad: 'translate(14%, -132%)',
  ahmedabad: 'translate(-114%, -125%)',
  mumbai: 'translate(-114%, 14%)',
  bangalore: 'translate(14%, 22%)',
};

const INDIA_HUB_LABEL_OFFSETS_MOBILE: Record<VerifiedIndiaHub['id'], string> = {
  hyderabad: 'translate(10%, -138%)',
  ahmedabad: 'translate(-24%, -168%)',
  mumbai: 'translate(-104%, 18%)',
  bangalore: 'translate(10%, 26%)',
};

const OFFICE_REVEAL_WINDOWS: Record<VerifiedIndiaHub['id'], readonly [number, number]> = {
  hyderabad: [0.57, 0.63],
  ahmedabad: [0.62, 0.67],
  mumbai: [0.64, 0.69],
  bangalore: [0.66, 0.71],
};

// Pre-allocated math helpers for zero per-frame garbage collection
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _vD = new THREE.Vector3();
const _vNormal = new THREE.Vector3();
const _vTangent = new THREE.Vector3();
const _vBinormal = new THREE.Vector3();
const _vCamDir = new THREE.Vector3();
const _vProj = new THREE.Vector3();
const _mBasis = new THREE.Matrix4();
const _upAxis = new THREE.Vector3(0, 1, 0);

function latLngToVector3(
  lat: number,
  lng: number,
  radius: number,
  out = new THREE.Vector3(),
): THREE.Vector3 {
  const phi = ((lng + 180) / 360) * Math.PI * 2;
  const theta = ((90 - lat) / 180) * Math.PI;
  out.set(
    -radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta),
  );
  return out;
}

function buildSphericalSurfaceCurve(
  waypoints: ReadonlyArray<{ lat: number; lng: number }>,
  radius: number,
): THREE.CatmullRomCurve3 {
  const pts = waypoints.map((wp) => latLngToVector3(wp.lat, wp.lng, radius));
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.42);
}

/**
 * Computes the continuous reversible spherical camera pose for scroll progress p in [0..1]
 * while keeping the 3D Earth geographically stationary at the world origin.
 *
 * - p = 0.00 -> 0.07: Dominant stationary Earth framing India + all 6 sourcing locations.
 * - p = 0.07 -> 0.44: Orbital descent tracking six international shipping corridors & ships.
 * - p = 0.44 -> 0.64: Continuous zoom until the complete Indian subcontinent fills viewport.
 * - p = 0.64 -> 1.00: Sculptural oblique India framing showcasing 4 offices & miniature trucks.
 */
function evaluateOrbitalCamera(
  p: number,
  aspect: number,
  outPos: THREE.Vector3,
  outLook: THREE.Vector3,
) {
  const portraitScale = aspect < 0.98 ? 0.98 / Math.max(0.45, aspect) : 1.0;
  const mobileBlend = THREE.MathUtils.clamp((0.98 - aspect) / 0.52, 0, 1);

  const tRoutes = THREE.MathUtils.smoothstep(p, 0.05, 0.42);
  const tIndiaReveal = THREE.MathUtils.smoothstep(p, 0.38, 0.64);
  const tFleet = THREE.MathUtils.smoothstep(p, 0.64, 1.0);

  // Smooth continuous orbital trajectory over the stationary 3D Earth onto India
  const stage1Lng = THREE.MathUtils.lerp(STAGE1_CAM_LNG, 63.2, mobileBlend);
  const lat =
    STAGE1_CAM_LAT +
    (21.2 - STAGE1_CAM_LAT) * tRoutes +
    (14.4 - 21.2) * tIndiaReveal +
    (12.8 - 14.4) * tFleet;

  const lng =
    stage1Lng +
    (68.8 - stage1Lng) * tRoutes +
    (80.6 - 68.8) * tIndiaReveal +
    (80.0 - 80.6) * tFleet;

  // Stage 1: giant illuminated Earth (~90–95% desktop viewport height); Stage 3–5: complete India subcontinent
  // framed cleanly between navbar & bottom with oblique 3D angle showcasing trucks & office towers
  const distDesktop =
    5.96 +
    (4.92 - 5.96) * tRoutes +
    (4.24 - 4.92) * tIndiaReveal +
    (4.06 - 4.24) * tFleet;

  const distMobile =
    11.65 +
    (8.35 - 11.65) * tRoutes +
    (5.52 - 8.35) * tIndiaReveal +
    (5.32 - 5.52) * tFleet;

  const baseDist =
    aspect < 0.98
      ? THREE.MathUtils.lerp(distDesktop, distMobile, mobileBlend)
      : distDesktop;

  latLngToVector3(lat, lng, baseDist, outPos);

  outLook.set(0, 0, 0);
  if (portraitScale > 1.1) {
    // Keep top mobile header clear of the Earth / northern India across the scroll,
    // balanced cleanly with the open bottom viewport
    const mobileHeaderShift = 0.25 * (1 - tIndiaReveal * 0.56);
    outLook.addScaledVector(_upAxis, mobileHeaderShift);
  }
  if (tIndiaReveal > 0.001) {
    // Aim at India's full-subcontinent centroid while camera sits ~10° south,
    // framing Ladakh to Kanyakumari cleanly and revealing 3D relief + truck side silhouettes
    const lookLat = THREE.MathUtils.lerp(22.6, 21.8, tFleet);
    const lookLng = THREE.MathUtils.lerp(81.0, 80.2, tFleet);
    latLngToVector3(lookLat, lookLng, GLOBE_RADIUS * 0.96, _vD);
    outLook.lerp(_vD, tIndiaReveal * 0.76);
  }
}

function detectWebGLSupport(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: true };
  }
  try {
    const probe = document.createElement('canvas');
    const gl =
      (probe.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export function GlobalToIndiaJourney({ onNavigate }: GlobalToIndiaJourneyProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const heroHeaderRef = useRef<HTMLDivElement | null>(null);
  const chapterBannerRef = useRef<HTMLDivElement | null>(null);
  const hyderabadGlobeTagRef = useRef<HTMLDivElement | null>(null);
  const originTagRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const indiaHubTagRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState<ChapterStep['id']>('origins');
  const [editorialEntered, setEditorialEntered] = useState(false);
  const [originCountDisplay, setOriginCountDisplay] = useState(0);

  // International origin inspection state
  const [activeOriginId, setActiveOriginId] = useState<string | null>(null);
  const [isTouchPinned, setIsTouchPinned] = useState(false);
  const [floatingAnchor, setFloatingAnchor] = useState<FloatingAnchor>({
    x: 0.5,
    y: 0.45,
    placeLeft: false,
  });

  // Verified Indian office inspection state
  const [activeIndiaHubId, setActiveIndiaHubId] = useState<VerifiedIndiaHub['id'] | null>(null);

  // Subtle staggered editorial entrance + smooth 00 -> 06 numeral count on load
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setEditorialEntered(true);
      setOriginCountDisplay(6);
      return;
    }
    const enterTimer = window.setTimeout(() => setEditorialEntered(true), 80);
    let raf = 0;
    const duration = 950;
    const start = performance.now() + 180;
    const step = (now: number) => {
      if (now < start) {
        raf = window.requestAnimationFrame(step);
        return;
      }
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setOriginCountDisplay(Math.min(6, Math.round(eased * 6)));
      if (t < 1) {
        raf = window.requestAnimationFrame(step);
      }
    };
    raf = window.requestAnimationFrame(step);
    return () => {
      window.clearTimeout(enterTimer);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  // Mutable animation & pointer refs
  const targetScrollProgressRef = useRef(0);
  const smoothScrollProgressRef = useRef(0);
  const activeOriginRef = useRef<string | null>(null);
  const activeIndiaHubRef = useRef<VerifiedIndiaHub['id'] | null>(null);
  const pointerOverPanelRef = useRef(false);
  const clearHoverTimerRef = useRef<number | null>(null);
  const targetCameraLatLngRef = useRef<{ lat: number; lng: number } | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const texturesRef = useRef<GlobeTextureSet | null>(null);
  const isTouchPinnedRef = useRef(false);

  const activeOrigin: BrandOriginGroup | null = useMemo(
    () => BRAND_ORIGIN_GROUPS.find((o) => o.id === activeOriginId) ?? null,
    [activeOriginId],
  );
  const [displayedOrigin, setDisplayedOrigin] = useState<BrandOriginGroup | null>(null);

  const activeIndiaHub: VerifiedIndiaHub | null = useMemo(
    () => VERIFIED_INDIA_HUBS.find((h) => h.id === activeIndiaHubId) ?? null,
    [activeIndiaHubId],
  );

  useEffect(() => {
    if (activeOrigin) {
      setDisplayedOrigin(activeOrigin);
      return;
    }
    const timer = window.setTimeout(() => setDisplayedOrigin(null), 210);
    return () => window.clearTimeout(timer);
  }, [activeOrigin]);

  const activeChapter = useMemo(
    () => CHAPTER_STEPS.find((c) => c.id === activeChapterId) ?? CHAPTER_STEPS[0],
    [activeChapterId],
  );

  const cancelPendingClear = useCallback(() => {
    if (clearHoverTimerRef.current !== null) {
      window.clearTimeout(clearHoverTimerRef.current);
      clearHoverTimerRef.current = null;
    }
  }, []);

  const applyActiveOrigin = useCallback(
    (originId: string | null, pinned = false) => {
      cancelPendingClear();
      activeOriginRef.current = originId;
      isTouchPinnedRef.current = pinned;
      setActiveOriginId(originId);
      setIsTouchPinned(pinned);
      texturesRef.current?.setActiveCountry(originId);
      if (originId) {
        activeIndiaHubRef.current = null;
        setActiveIndiaHubId(null);
      }
    },
    [cancelPendingClear],
  );

  const applyActiveIndiaHub = useCallback((hubId: VerifiedIndiaHub['id'] | null) => {
    activeIndiaHubRef.current = hubId;
    setActiveIndiaHubId(hubId);
    if (hubId) {
      activeOriginRef.current = null;
      isTouchPinnedRef.current = false;
      setActiveOriginId(null);
      setIsTouchPinned(false);
      texturesRef.current?.setActiveCountry(null);
    }
  }, []);

  const scheduleClearHover = useCallback(() => {
    cancelPendingClear();
    clearHoverTimerRef.current = window.setTimeout(() => {
      if (!pointerOverPanelRef.current && !isTouchPinnedRef.current) {
        activeOriginRef.current = null;
        setActiveOriginId(null);
        texturesRef.current?.setActiveCountry(null);
        targetCameraLatLngRef.current = null;
      }
      clearHoverTimerRef.current = null;
    }, 150);
  }, [cancelPendingClear]);

  const focusOrigin = useCallback(
    (origin: BrandOriginGroup, pinned: boolean) => {
      // Gently incline camera toward inspected origin while keeping stationary Earth fixed
      targetCameraLatLngRef.current = {
        lat: THREE.MathUtils.lerp(STAGE1_CAM_LAT, origin.coordinates.lat, 0.36),
        lng: THREE.MathUtils.lerp(STAGE1_CAM_LNG, origin.coordinates.lng, 0.36),
      };
      applyActiveOrigin(origin.id, pinned);
      setFloatingAnchor({ x: 0.54, y: 0.44, placeLeft: false });
    },
    [applyActiveOrigin],
  );

  // Passive scroll progress reader (always reversible 0 -> 1 -> 0)
  useEffect(() => {
    const updateScrollProgress = () => {
      const trackEl = trackRef.current;
      if (!trackEl) return;
      const rect = trackEl.getBoundingClientRect();
      const maxScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      const raw = THREE.MathUtils.clamp(-rect.top / maxScroll, 0, 1);
      targetScrollProgressRef.current = raw;
    };

    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('resize', updateScrollProgress);
    };
  }, []);

  // Unified Three.js Stationary Earth + 6 International Shipping Corridors Scene
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    const stageEl = stageRef.current;
    if (!mountEl || !stageEl) return;

    const { supported, isSoftwareGl } = detectWebGLSupport();
    if (!supported) {
      setWebglUnavailable(true);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCompactViewport = window.innerWidth < 768;

    const scene = new THREE.Scene();
    const width = Math.max(280, mountEl.clientWidth);
    const height = Math.max(280, mountEl.clientHeight);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.08, 45);
    evaluateOrbitalCamera(0, width / height, _vA, _vB);
    camera.position.copy(_vA);
    camera.lookAt(_vB);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2),
    );
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    mountEl.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    // Environment reflections for champagne-gold beacons & cargo vessel metallic trim
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Cinematic solar + studio lighting calibrated for burgundy atmospheric integration
    const sunWorldDir = latLngToVector3(23, 82, 1).normalize();
    const hemiLight = new THREE.HemisphereLight(0xf6e9da, 0x3b0c17, 0.64);
    scene.add(hemiLight);

    const sunKeyLight = new THREE.DirectionalLight(0xfff3e0, 2.55);
    sunKeyLight.position.copy(sunWorldDir).multiplyScalar(10);
    scene.add(sunKeyLight);

    const earthshineRim = new THREE.DirectionalLight(0x8e4c5a, 0.46);
    earthshineRim.position
      .copy(sunWorldDir)
      .multiplyScalar(-8)
      .add(new THREE.Vector3(0, 2.2, 0));
    scene.add(earthshineRim);

    // Restrained deep-space starfield
    const starCount = 210;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    let starSeed = 7411;
    const nextStarRand = () => {
      starSeed = (starSeed * 16807) % 2147483647;
      return (starSeed - 1) / 2147483646;
    };
    const _starCol = new THREE.Color();
    for (let i = 0; i < starCount; i++) {
      const u = nextStarRand();
      const v = nextStarRand();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const radius = 10.5 + nextStarRand() * 7.5;
      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = radius * Math.cos(phi);
      starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const tint = nextStarRand();
      if (tint < 0.35) _starCol.set('#D8E8FF');
      else if (tint < 0.72) _starCol.set('#FFF6E5');
      else _starCol.set('#E6C994');
      const b = 0.45 + nextStarRand() * 0.55;
      starColors[i * 3] = _starCol.r * b;
      starColors[i * 3 + 1] = _starCol.g * b;
      starColors[i * 3 + 2] = _starCol.b * b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.62,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // STRICTLY STATIONARY 3D Earth Root Group (Camera performs all zoom & orbital motion)
    const globeGroup = new THREE.Group();
    globeGroup.position.set(0, 0, 0);
    globeGroup.rotation.set(0, 0, 0);
    scene.add(globeGroup);

    // Earth PBR Surface + Mountain Normal Relief + Specular Ocean + Night City Lights
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createGlobeTextures(maxAniso, isSoftwareGl || isCompactViewport);
    texturesRef.current = textures;

    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 72, 54);
    const earthMat = new THREE.MeshStandardMaterial({
      map: textures.colorTexture,
      normalMap: textures.normalTexture,
      normalScale: new THREE.Vector2(1.24, 1.24),
      roughnessMap: textures.roughnessTexture,
      roughness: 1.0,
      metalness: 0.05,
      envMapIntensity: 0.48,
    });
    earthMat.onBeforeCompile = (shader) => {
      shader.uniforms.uSunDir = { value: sunWorldDir.clone() };
      shader.uniforms.uNightMap = { value: textures.nightLightsTexture };
      shader.uniforms.uBurgundyAmbient = { value: new THREE.Color('#2B0710') };
      shader.uniforms.uHorizonWarmth = { value: new THREE.Color('#8E5A4C') };
      shader.vertexShader =
        'varying vec3 vGlobeWorldNormal;\nvarying vec2 vGlobeUv;\nvarying vec3 vGlobeViewNormal;\nvarying vec3 vGlobeViewDir;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          vGlobeWorldNormal = normalize(mat3(modelMatrix) * normal);
          vGlobeUv = uv;
          vGlobeViewNormal = normalize(normalMatrix * normal);
          vec4 mvGlobePos = modelViewMatrix * vec4(position, 1.0);
          vGlobeViewDir = normalize(-mvGlobePos.xyz);
          `,
        );
      shader.fragmentShader =
        'uniform vec3 uSunDir;\nuniform sampler2D uNightMap;\nuniform vec3 uBurgundyAmbient;\nuniform vec3 uHorizonWarmth;\nvarying vec3 vGlobeWorldNormal;\nvarying vec2 vGlobeUv;\nvarying vec3 vGlobeViewNormal;\nvarying vec3 vGlobeViewDir;\n' +
        shader.fragmentShader
          .replace(
            '#include <emissivemap_fragment>',
            `
            #include <emissivemap_fragment>
            vec3 wNorm = normalize(vGlobeWorldNormal);
            float sunDot = dot(wNorm, normalize(uSunDir));
            float nightMask = smoothstep(0.14, -0.24, sunDot);
            vec3 nightGlow = texture2D(uNightMap, vGlobeUv).rgb * nightMask * 1.25;
            float twilightBand = exp(-pow((sunDot - 0.01) * 5.6, 2.0)) * 0.12;
            totalEmissiveRadiance += nightGlow + vec3(0.88, 0.44, 0.22) * twilightBand;
            `,
          )
          .replace(
            '#include <dithering_fragment>',
            `
            // Subtle optical limb darkening & burgundy atmospheric melt at the sphere's grazing horizon
            // Keeps interior geography 100% crisp while dissolving the harsh circular CGI silhouette
            float limbNdotV = clamp(dot(normalize(vGlobeViewNormal), normalize(vGlobeViewDir)), 0.0, 1.0);
            float limbMelt = pow(1.0 - smoothstep(0.0, 0.46, limbNdotV), 1.75);
            float limbWarmRim = exp(-pow((limbNdotV - 0.18) * 6.5, 2.0)) * 0.14;
            gl_FragColor.rgb = mix(gl_FragColor.rgb, uBurgundyAmbient, limbMelt * 0.86);
            gl_FragColor.rgb += uHorizonWarmth * limbWarmRim;
            #include <dithering_fragment>
            `,
          );
    };
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.name = 'earth_surface';
    globeGroup.add(earthMesh);

    // Floating Atmospheric Cloud Layers (soft limb fade so clouds never cut a hard outer edge)
    const cloudShadowGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.004, 64, 48);
    const cloudShadowMat = new THREE.MeshBasicMaterial({
      color: 0x160509,
      map: textures.cloudTexture,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const cloudShadowMesh = new THREE.Mesh(cloudShadowGeo, cloudShadowMat);
    cloudShadowMesh.rotation.y = -0.014;
    cloudShadowMesh.renderOrder = 1;
    globeGroup.add(cloudShadowMesh);

    const cloudGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.011, 64, 48);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: textures.cloudTexture,
      transparent: true,
      opacity: 0.72,
      roughness: 0.96,
      metalness: 0.0,
      depthWrite: false,
      envMapIntensity: 0.16,
    });
    cloudMat.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec3 vCloudViewNormal;\nvarying vec3 vCloudViewDir;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          vCloudViewNormal = normalize(normalMatrix * normal);
          vec4 mvCloudPos = modelViewMatrix * vec4(position, 1.0);
          vCloudViewDir = normalize(-mvCloudPos.xyz);
          `,
        );
      shader.fragmentShader =
        'varying vec3 vCloudViewNormal;\nvarying vec3 vCloudViewDir;\n' +
        shader.fragmentShader.replace(
          '#include <dithering_fragment>',
          `
          float cloudNdotV = clamp(dot(normalize(vCloudViewNormal), normalize(vCloudViewDir)), 0.0, 1.0);
          gl_FragColor.a *= smoothstep(0.06, 0.42, cloudNdotV);
          #include <dithering_fragment>
          `,
        );
    };
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudMesh.renderOrder = 2;
    globeGroup.add(cloudMesh);

    // Subtle Atmospheric Limb Veil & Seamless Wide Burgundy-Champagne Perimeter Glow
    const innerAtmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.018, 56, 42);
    const innerAtmoMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uSunDir: { value: sunWorldDir.clone() },
        uDaySky: { value: new THREE.Color('#537DA8') },
        uWarmMist: { value: new THREE.Color('#C49566') },
        uNightRim: { value: new THREE.Color('#4A1724') },
      },
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vWorldNormal;
        varying vec3 vViewPos;
        void main() {
          vNormalView = normalize(normalMatrix * normal);
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uDaySky;
        uniform vec3 uWarmMist;
        uniform vec3 uNightRim;
        varying vec3 vNormalView;
        varying vec3 vWorldNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float ndotv = clamp(dot(vNormalView, viewDir), 0.0, 1.0);
          // Peaks softly just inside the limb and dissolves smoothly to 0 at the silhouette edge
          float innerGlow = pow(1.0 - ndotv, 3.6) * smoothstep(0.0, 0.24, ndotv);
          float sunLit = smoothstep(-0.35, 0.6, dot(normalize(vWorldNormal), normalize(uSunDir)));
          vec3 dayCol = mix(uDaySky, uWarmMist, 0.44);
          vec3 col = mix(uNightRim, dayCol, sunLit);
          float alpha = innerGlow * mix(0.10, 0.34, sunLit);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const innerAtmoMesh = new THREE.Mesh(innerAtmoGeo, innerAtmoMat);
    innerAtmoMesh.renderOrder = 3;
    globeGroup.add(innerAtmoMesh);

    const outerHaloGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.24, 56, 42);
    const outerHaloMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uSunDir: { value: sunWorldDir.clone() },
        uBurgundyMist: { value: new THREE.Color('#7A263A') },
        uChampagneGlow: { value: new THREE.Color('#C49A52') },
      },
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vWorldNormal;
        varying vec3 vViewPos;
        void main() {
          vNormalView = normalize(normalMatrix * normal);
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uBurgundyMist;
        uniform vec3 uChampagneGlow;
        varying vec3 vNormalView;
        varying vec3 vWorldNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          // Back-face radial factor smoothly decays to zero well before the outer sphere edge
          float facing = clamp(dot(-vNormalView, viewDir), 0.0, 1.0);
          float softFalloff = smoothstep(0.26, 0.92, facing);
          float intensity = pow(softFalloff, 3.2) * 0.24;
          float sunLit = smoothstep(-0.3, 0.65, dot(normalize(vWorldNormal), normalize(uSunDir)));
          vec3 col = mix(uBurgundyMist, uChampagneGlow, 0.28 * sunLit);
          gl_FragColor = vec4(col, intensity);
        }
      `,
    });
    const outerHaloMesh = new THREE.Mesh(outerHaloGeo, outerHaloMat);
    outerHaloMesh.renderOrder = 3;
    globeGroup.add(outerHaloMesh);

    // India Destination Beacon (anchored at Hyderabad, Telangana — clearly distinguished)
    const hyderabadGlobePos = latLngToVector3(
      HYDERABAD_DESTINATION.coordinates.lat,
      HYDERABAD_DESTINATION.coordinates.lng,
      GLOBE_RADIUS + 0.016,
    );
    const hydGlobeNormal = hyderabadGlobePos.clone().normalize();
    const hydGlobeGroup = new THREE.Group();
    hydGlobeGroup.position.copy(hyderabadGlobePos);
    hydGlobeGroup.quaternion.setFromUnitVectors(_upAxis, hydGlobeNormal);

    const hydRingGeo = new THREE.RingGeometry(0.032, 0.056, 32);
    hydRingGeo.rotateX(-Math.PI / 2);
    const hydRingMat = new THREE.MeshBasicMaterial({
      color: 0xf4d898,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const hydBaseRing = new THREE.Mesh(hydRingGeo, hydRingMat);
    hydBaseRing.position.y = 0.004;
    hydGlobeGroup.add(hydBaseRing);

    const hydPedGeo = new THREE.CylinderGeometry(0.014, 0.022, 0.048, 18);
    const hydGoldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c173,
      emissive: 0x9c6e22,
      emissiveIntensity: 0.55,
      metalness: 0.82,
      roughness: 0.22,
    });
    const hydPed = new THREE.Mesh(hydPedGeo, hydGoldMat);
    hydPed.position.y = 0.024;
    hydGlobeGroup.add(hydPed);

    const hydCoreGeo = new THREE.SphereGeometry(0.03, 20, 20);
    const hydCoreMat = new THREE.MeshStandardMaterial({
      color: 0xfff3cf,
      emissive: 0xf0c975,
      emissiveIntensity: 0.95,
      metalness: 0.35,
      roughness: 0.16,
    });
    const hydCore = new THREE.Mesh(hydCoreGeo, hydCoreMat);
    hydCore.position.y = 0.052;
    hydGlobeGroup.add(hydCore);

    const hydPulseGeo = new THREE.RingGeometry(0.05, 0.068, 36);
    hydPulseGeo.rotateX(-Math.PI / 2);
    const hydPulseMat = new THREE.MeshBasicMaterial({
      color: 0xebc87d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    });
    const hydPulseRing = new THREE.Mesh(hydPulseGeo, hydPulseMat);
    hydPulseRing.position.y = 0.006;
    hydGlobeGroup.add(hydPulseRing);
    globeGroup.add(hydGlobeGroup);

    // Six Refined Sourcing-Location Markers (Malaysia, Thailand, Dubai UAE, Oman, Ukraine, Poland)
    const markerRingGeo = new THREE.RingGeometry(0.024, 0.042, 28);
    markerRingGeo.rotateX(-Math.PI / 2);
    const markerPulseGeo = new THREE.RingGeometry(0.036, 0.046, 32);
    markerPulseGeo.rotateX(-Math.PI / 2);
    const markerPedGeo = new THREE.CylinderGeometry(0.0085, 0.014, 0.032, 14);
    const markerCoreGeo = new THREE.SphereGeometry(0.022, 18, 18);
    const markerHitGeo = new THREE.SphereGeometry(0.145, 12, 12);
    const markerHitMat = new THREE.MeshBasicMaterial({ visible: false });

    const markerEntries: Array<{
      origin: BrandOriginGroup;
      index: number;
      worldPosLocal: THREE.Vector3;
      group: THREE.Group;
      pedMat: THREE.MeshStandardMaterial;
      coreMat: THREE.MeshStandardMaterial;
      ringMat: THREE.MeshBasicMaterial;
      pulseRing: THREE.Mesh;
      pulseMat: THREE.MeshBasicMaterial;
      hitMesh: THREE.Mesh;
    }> = [];

    const globeRaycastTargets: THREE.Object3D[] = [earthMesh];

    BRAND_ORIGIN_GROUPS.forEach((origin, originIdx) => {
      const pos = latLngToVector3(
        origin.coordinates.lat,
        origin.coordinates.lng,
        GLOBE_RADIUS + 0.015,
      );
      const normal = pos.clone().normalize();
      const group = new THREE.Group();
      group.position.copy(pos);
      group.quaternion.setFromUnitVectors(_upAxis, normal);

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf4dfb0,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(markerRingGeo, ringMat);
      ring.position.y = 0.004;
      group.add(ring);

      const pulseMat = new THREE.MeshBasicMaterial({
        color: 0xebd08e,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      });
      const pulseRing = new THREE.Mesh(markerPulseGeo, pulseMat);
      pulseRing.position.y = 0.005;
      group.add(pulseRing);

      const pedMat = new THREE.MeshStandardMaterial({
        color: 0x4b101d,
        emissive: 0x26070d,
        emissiveIntensity: 0.35,
        metalness: 0.38,
        roughness: 0.32,
        transparent: true,
        opacity: 1,
      });
      const ped = new THREE.Mesh(markerPedGeo, pedMat);
      ped.position.y = 0.016;
      group.add(ped);

      const coreMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(origin.highlightColor).lerp(
          new THREE.Color('#FFF3D4'),
          0.56,
        ),
        emissive: new THREE.Color(origin.highlightColor),
        emissiveIntensity: 0.52,
        metalness: 0.45,
        roughness: 0.24,
        transparent: true,
        opacity: 1,
      });
      const core = new THREE.Mesh(markerCoreGeo, coreMat);
      core.position.y = 0.036;
      group.add(core);

      const hitMesh = new THREE.Mesh(markerHitGeo, markerHitMat);
      hitMesh.position.y = 0.024;
      hitMesh.userData = { originId: origin.id };
      group.add(hitMesh);

      globeGroup.add(group);
      globeRaycastTargets.push(hitMesh);
      markerEntries.push({
        origin,
        index: originIdx,
        worldPosLocal: pos.clone(),
        group,
        pedMat,
        coreMat,
        ringMat,
        pulseRing,
        pulseMat,
        hitMesh,
      });
    });

    // -------------------------------------------------------------------------
    // SIX SEPARATE INTERNATIONAL SHIPPING ROUTES & SIX 3D CARGO VESSELS
    // Plus delicate ambient route filaments & moving miniature vessel beacons at Stage 01
    // Strictly attached to globeGroup for exact 1:1 geographic lock during zoom
    // -------------------------------------------------------------------------
    const feederSegs = 24;
    const feederRadial = 5;
    const totalFeederIndices = feederSegs * feederRadial * 6;
    const seaSegs = 80;
    const seaRadial = 6;
    const totalSeaIndices = seaSegs * seaRadial * 6;
    const arrivalSegs = 24;
    const arrivalRadial = 5;
    const totalArrivalIndices = arrivalSegs * arrivalRadial * 6;

    // Shared streamlined maritime vessel-indicator geometry for subtle Stage 01 ambient motion
    const ambientVesselHullGeo = new THREE.ConeGeometry(0.0105, 0.036, 4);
    ambientVesselHullGeo.rotateX(Math.PI / 2);
    const ambientVesselGlowGeo = new THREE.RingGeometry(0.011, 0.019, 18);
    ambientVesselGlowGeo.rotateX(-Math.PI / 2);

    const routeEntries: Array<{
      seed: OriginRouteSeed;
      routeIndex: number;
      feeder: { geo: THREE.TubeGeometry; mat: THREE.MeshBasicMaterial } | null;
      seaCurve: THREE.CatmullRomCurve3;
      seaGeo: THREE.TubeGeometry;
      seaMat: THREE.MeshStandardMaterial;
      ambientGeo: THREE.TubeGeometry;
      ambientMat: THREE.MeshBasicMaterial;
      ambientShipGroup: THREE.Group;
      ambientShipHullMat: THREE.MeshStandardMaterial;
      ambientShipRingMat: THREE.MeshBasicMaterial;
      arrival: { geo: THREE.TubeGeometry; mat: THREE.MeshBasicMaterial };
      vessel: ReturnType<typeof createCargoVesselAssembly>;
    }> = [];

    SIX_INTERNATIONAL_ROUTES.forEach((seed, routeIndex) => {
      let feeder: { geo: THREE.TubeGeometry; mat: THREE.MeshBasicMaterial } | null = null;
      if (seed.originFeeder.length >= 2) {
        const fCurve = buildSphericalSurfaceCurve(seed.originFeeder, GLOBE_RADIUS + 0.011);
        const geo = new THREE.TubeGeometry(fCurve, feederSegs, 0.0046, feederRadial, false);
        geo.setDrawRange(0, 0);
        const mat = new THREE.MeshBasicMaterial({
          color: seed.routeColor,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.renderOrder = 4;
        globeGroup.add(mesh);
        feeder = { geo, mat };
      }

      const seaCurve = buildSphericalSurfaceCurve(seed.seaWaypoints, GLOBE_RADIUS + 0.012);
      const seaGeo = new THREE.TubeGeometry(seaCurve, seaSegs, 0.0062, seaRadial, false);
      seaGeo.setDrawRange(0, 0);
      const seaMat = new THREE.MeshStandardMaterial({
        color: seed.routeColor,
        emissive: seed.emissiveColor,
        emissiveIntensity: 0.56,
        metalness: 0.62,
        roughness: 0.26,
        transparent: true,
        opacity: 0,
      });
      const seaMesh = new THREE.Mesh(seaGeo, seaMat);
      seaMesh.renderOrder = 4;
      globeGroup.add(seaMesh);

      // Delicate ambient champagne filament previewing each maritime corridor at Stage 01
      const ambientGeo = new THREE.TubeGeometry(seaCurve, 56, 0.0024, 4, false);
      const ambientMat = new THREE.MeshBasicMaterial({
        color: 0xe6c885,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      });
      const ambientMesh = new THREE.Mesh(ambientGeo, ambientMat);
      ambientMesh.renderOrder = 3;
      globeGroup.add(ambientMesh);

      // Small gliding maritime vessel indicator moving naturally along each existing route at Stage 01
      const ambientShipGroup = new THREE.Group();
      const ambientShipHullMat = new THREE.MeshStandardMaterial({
        color: 0xfff3d4,
        emissive: 0xdcb464,
        emissiveIntensity: 0.85,
        metalness: 0.5,
        roughness: 0.25,
        transparent: true,
        opacity: 0.88,
      });
      const ambientShipHull = new THREE.Mesh(ambientVesselHullGeo, ambientShipHullMat);
      ambientShipHull.position.y = 0.007;
      const ambientShipRingMat = new THREE.MeshBasicMaterial({
        color: 0xf4d898,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      });
      const ambientShipRing = new THREE.Mesh(ambientVesselGlowGeo, ambientShipRingMat);
      ambientShipRing.position.y = 0.003;
      ambientShipGroup.add(ambientShipHull, ambientShipRing);
      ambientShipGroup.renderOrder = 5;
      globeGroup.add(ambientShipGroup);

      const arrivalCurve = buildSphericalSurfaceCurve(seed.indiaArrival, GLOBE_RADIUS + 0.0125);
      const arrivalGeo = new THREE.TubeGeometry(
        arrivalCurve,
        arrivalSegs,
        0.0048,
        arrivalRadial,
        false,
      );
      arrivalGeo.setDrawRange(0, 0);
      const arrivalMat = new THREE.MeshBasicMaterial({
        color: 0xf5dc9d,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const arrivalMesh = new THREE.Mesh(arrivalGeo, arrivalMat);
      arrivalMesh.renderOrder = 4;
      globeGroup.add(arrivalMesh);

      const vessel = createCargoVesselAssembly();
      vessel.root.scale.setScalar(seed.vesselScale);
      vessel.root.visible = false;
      globeGroup.add(vessel.root);

      routeEntries.push({
        seed,
        routeIndex,
        feeder,
        seaCurve,
        seaGeo,
        seaMat,
        ambientGeo,
        ambientMat,
        ambientShipGroup,
        ambientShipHullMat,
        ambientShipRingMat,
        arrival: { geo: arrivalGeo, mat: arrivalMat },
        vessel,
      });
    });

    // -------------------------------------------------------------------------
    // CONFORMAL 3D CARTOGRAPHIC INDIA RELIEF + STATE BOUNDARIES + 4 OFFICES + TRUCK FLEET
    // Mounted directly on globeGroup in the exact same spherical coordinate system so
    // the Earth transitions continuously into India with zero flat-map swap or seams.
    // -------------------------------------------------------------------------
    const isLowCostIndia = isSoftwareGl || isCompactViewport;
    const indiaReliefTex = createIndiaReliefTexture(maxAniso, isLowCostIndia);
    const indiaBumpTex = createIndiaReliefBumpTexture(isLowCostIndia);
    const indiaBordersTex = createIndiaBordersTexture(maxAniso, isLowCostIndia);

    // 1. Curved Spherical India Topographic Relief Shell
    const indiaReliefGeo = createConformalIndiaSphereGeometry(GLOBE_RADIUS, 0.0086, 48, 52);
    const indiaReliefMat = new THREE.MeshStandardMaterial({
      map: indiaReliefTex,
      bumpMap: indiaBumpTex,
      bumpScale: 0.018,
      transparent: true,
      opacity: 0,
      roughness: 0.7,
      metalness: 0.06,
      envMapIntensity: 0.45,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const indiaReliefMesh = new THREE.Mesh(indiaReliefGeo, indiaReliefMat);
    indiaReliefMesh.visible = false;
    indiaReliefMesh.renderOrder = 5;
    globeGroup.add(indiaReliefMesh);

    // 2. Progressive State Boundaries Shell (radial sweep outward from Hyderabad HQ)
    const indiaBordersGeo = createConformalIndiaSphereGeometry(GLOBE_RADIUS, 0.0108, 48, 52);
    const indiaBordersMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uMap: { value: indiaBordersTex },
        uOriginUv: { value: new THREE.Vector2(HYD_RELIEF_UV.u, HYD_RELIEF_UV.v) },
        uReveal: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec2 uOriginUv;
        uniform float uReveal;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          vec4 tex = texture2D(uMap, vUv);
          if (tex.a < 0.02) discard;
          float dist = length((vUv - uOriginUv) * vec2(1.0, 1.14));
          float frontier = uReveal * 1.12;
          float revealMask = 1.0 - smoothstep(frontier - 0.12, frontier + 0.03, dist);
          float shimmer = exp(-pow((dist - frontier) * 18.0, 2.0)) * 0.45 * step(0.02, uReveal) * (1.0 - smoothstep(0.9, 1.0, uReveal));
          vec3 col = mix(tex.rgb, vec3(0.95, 0.84, 0.56), shimmer);
          float alpha = tex.a * revealMask * uOpacity;
          if (alpha < 0.01) discard;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const indiaBordersMesh = new THREE.Mesh(indiaBordersGeo, indiaBordersMat);
    indiaBordersMesh.visible = false;
    indiaBordersMesh.renderOrder = 6;
    globeGroup.add(indiaBordersMesh);

    // 3. Whisper-Subtle Road-Like Highway Traces & Unlabelled Regional Endpoint Micro-Dots
    // Kept deliberately understated so the 3D miniature cargo trucks are the primary visual star
    const highwaySegs = 44;
    const highwayRadial = 4;
    const totalHighwayIndices = highwaySegs * highwayRadial * 6;
    const corridorCurves = new Map<string, { curve: THREE.CatmullRomCurve3; length: number }>();

    const highwayEntries: Array<{
      isPrimaryHq: boolean;
      geo: THREE.TubeGeometry;
      mat: THREE.MeshBasicMaterial;
      mesh: THREE.Mesh;
    }> = [];

    const destDotGeo = new THREE.CircleGeometry(0.0085, 18);
    destDotGeo.rotateX(-Math.PI / 2);
    const destDotRingGeo = new THREE.RingGeometry(0.0105, 0.0135, 22);
    destDotRingGeo.rotateX(-Math.PI / 2);
    const destDotMat = new THREE.MeshBasicMaterial({
      color: 0xc9a157,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const destDotMeshes: THREE.Group[] = [];

    for (const corridor of DOMESTIC_TRUCK_CORRIDORS) {
      const curve = buildSphericalSurfaceCurve(corridor.waypoints, GLOBE_RADIUS + 0.0124);
      const length = curve.getLength();
      corridorCurves.set(corridor.id, { curve, length });

      const radius = corridor.isPrimaryHqCorridor ? 0.0019 : 0.0014;
      const geo = new THREE.TubeGeometry(curve, highwaySegs, radius, highwayRadial, false);
      geo.setDrawRange(0, 0);
      const mat = new THREE.MeshBasicMaterial({
        color: corridor.isPrimaryHqCorridor ? 0x6b1d2d : 0x99733b,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      mesh.renderOrder = 6;
      globeGroup.add(mesh);
      highwayEntries.push({
        isPrimaryHq: corridor.isPrimaryHqCorridor,
        geo,
        mat,
        mesh,
      });

      if (!corridor.endsAtVerifiedHub) {
        const endWp = corridor.waypoints[corridor.waypoints.length - 1];
        const endPos = latLngToVector3(endWp.lat, endWp.lng, GLOBE_RADIUS + 0.0128);
        const endNorm = endPos.clone().normalize();
        const dotGroup = new THREE.Group();
        dotGroup.position.copy(endPos);
        dotGroup.quaternion.setFromUnitVectors(_upAxis, endNorm);

        const dot = new THREE.Mesh(destDotGeo, destDotMat);
        dot.position.y = 0.0005;
        dot.renderOrder = 6;
        const ring = new THREE.Mesh(destDotRingGeo, destDotMat);
        ring.position.y = 0.0006;
        ring.renderOrder = 6;
        dotGroup.add(dot, ring);
        dotGroup.visible = false;
        globeGroup.add(dotGroup);
        destDotMeshes.push(dotGroup);
      }
    }

    // 4. Four Verified Indian Office 3D Monuments (Hyderabad HQ dominant; Ahmedabad, Mumbai, Bangalore secondary)
    const hqPlinthGeo = new THREE.CylinderGeometry(0.022, 0.028, 0.012, 24);
    const hqSpireGeo = new THREE.CylinderGeometry(0.0085, 0.015, 0.056, 20);
    const hqCollarGeo = new THREE.TorusGeometry(0.016, 0.0026, 10, 24);
    hqCollarGeo.rotateX(Math.PI / 2);
    const hqCrownGeo = new THREE.SphereGeometry(0.018, 20, 20);
    const hqHaloRingGeo = new THREE.RingGeometry(0.032, 0.044, 36);
    hqHaloRingGeo.rotateX(-Math.PI / 2);
    const hqOuterHaloGeo = new THREE.RingGeometry(0.052, 0.058, 36);
    hqOuterHaloGeo.rotateX(-Math.PI / 2);

    const regBaseGeo = new THREE.CylinderGeometry(0.012, 0.016, 0.009, 18);
    const regPinGeo = new THREE.CylinderGeometry(0.0055, 0.0095, 0.032, 16);
    const regOrbGeo = new THREE.SphereGeometry(0.0115, 16, 16);
    const regRingGeo = new THREE.RingGeometry(0.019, 0.026, 28);
    regRingGeo.rotateX(-Math.PI / 2);
    const hubHitGeo = new THREE.SphereGeometry(0.075, 10, 10);

    const indiaHubEntries: Array<{
      hub: VerifiedIndiaHub;
      worldPosLocal: THREE.Vector3;
      group: THREE.Group;
      materials: THREE.Material[];
      ringMat: THREE.MeshBasicMaterial;
      pulseRing: THREE.Mesh | null;
      pulseMat: THREE.MeshBasicMaterial | null;
      hitMesh: THREE.Mesh;
    }> = [];
    const indiaHubRaycastTargets: THREE.Object3D[] = [];

    for (const hub of VERIFIED_INDIA_HUBS) {
      const pos = latLngToVector3(hub.lat, hub.lng, GLOBE_RADIUS + 0.0126);
      const norm = pos.clone().normalize();
      const group = new THREE.Group();
      group.position.copy(pos);
      group.quaternion.setFromUnitVectors(_upAxis, norm);
      group.visible = false;

      const hubMats: THREE.Material[] = [];

      if (hub.isHq) {
        const plinthMat = new THREE.MeshStandardMaterial({
          color: 0x4b101d,
          emissive: 0x2a0810,
          emissiveIntensity: 0.36,
          roughness: 0.34,
          metalness: 0.32,
          transparent: true,
          opacity: 0,
        });
        const spireMat = new THREE.MeshStandardMaterial({
          color: 0xdab468,
          emissive: 0x875f1f,
          emissiveIntensity: 0.42,
          roughness: 0.24,
          metalness: 0.84,
          transparent: true,
          opacity: 0,
        });
        const crownMat = new THREE.MeshStandardMaterial({
          color: 0xfff6df,
          emissive: 0xf0c975,
          emissiveIntensity: 0.82,
          roughness: 0.16,
          metalness: 0.3,
          transparent: true,
          opacity: 0,
        });
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x5a1522,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        const pulseMat = new THREE.MeshBasicMaterial({
          color: 0xc49a52,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        hubMats.push(plinthMat, spireMat, crownMat, ringMat, pulseMat);

        const plinth = new THREE.Mesh(hqPlinthGeo, plinthMat);
        plinth.position.y = 0.006;
        const spire = new THREE.Mesh(hqSpireGeo, spireMat);
        spire.position.y = 0.036;
        const collar = new THREE.Mesh(hqCollarGeo, spireMat);
        collar.position.y = 0.014;
        const crown = new THREE.Mesh(hqCrownGeo, crownMat);
        crown.position.y = 0.068;
        const halo = new THREE.Mesh(hqHaloRingGeo, ringMat);
        halo.position.y = 0.0018;
        halo.renderOrder = 7;
        const pulseRing = new THREE.Mesh(hqOuterHaloGeo, pulseMat);
        pulseRing.position.y = 0.0022;
        pulseRing.renderOrder = 7;

        const hitMesh = new THREE.Mesh(hubHitGeo, markerHitMat);
        hitMesh.position.y = 0.035;
        hitMesh.userData = { indiaHubId: hub.id };

        group.add(plinth, spire, collar, crown, halo, pulseRing, hitMesh);
        globeGroup.add(group);
        indiaHubRaycastTargets.push(hitMesh);

        indiaHubEntries.push({
          hub,
          worldPosLocal: pos.clone(),
          group,
          materials: hubMats,
          ringMat,
          pulseRing,
          pulseMat,
          hitMesh,
        });
      } else {
        const baseMat = new THREE.MeshStandardMaterial({
          color: 0x5a1522,
          emissive: 0x26070d,
          emissiveIntensity: 0.28,
          roughness: 0.38,
          metalness: 0.28,
          transparent: true,
          opacity: 0,
        });
        const pinMat = new THREE.MeshStandardMaterial({
          color: 0xd4ad62,
          emissive: 0x704e18,
          emissiveIntensity: 0.34,
          roughness: 0.28,
          metalness: 0.78,
          transparent: true,
          opacity: 0,
        });
        const orbMat = new THREE.MeshStandardMaterial({
          color: 0xfff2d2,
          emissive: 0xdcb466,
          emissiveIntensity: 0.56,
          roughness: 0.22,
          metalness: 0.32,
          transparent: true,
          opacity: 0,
        });
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x7b1e2e,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0,
          depthWrite: false,
        });
        hubMats.push(baseMat, pinMat, orbMat, ringMat);

        const base = new THREE.Mesh(regBaseGeo, baseMat);
        base.position.y = 0.0045;
        const pin = new THREE.Mesh(regPinGeo, pinMat);
        pin.position.y = 0.022;
        const orb = new THREE.Mesh(regOrbGeo, orbMat);
        orb.position.y = 0.04;
        const ring = new THREE.Mesh(regRingGeo, ringMat);
        ring.position.y = 0.0016;
        ring.renderOrder = 7;

        const hitMesh = new THREE.Mesh(hubHitGeo, markerHitMat);
        hitMesh.position.y = 0.022;
        hitMesh.userData = { indiaHubId: hub.id };

        group.add(base, pin, orb, ring, hitMesh);
        globeGroup.add(group);
        indiaHubRaycastTargets.push(hitMesh);

        indiaHubEntries.push({
          hub,
          worldPosLocal: pos.clone(),
          group,
          materials: hubMats,
          ringMat,
          pulseRing: null,
          pulseMat: null,
          hitMesh,
        });
      }
    }

    // 5. Realistic 3D Miniature Cargo Truck Fleet (14 scroll-synchronized trucks across 11 Indian corridors)
    const truckFleetResources = createCargoTruckFleetResources();
    const TRUCK_WORLD_SCALE = 1.22;
    const truckEntries: Array<{
      dispatch: (typeof DOMESTIC_TRUCK_DISPATCHES)[number];
      curve: THREE.CatmullRomCurve3;
      curveLength: number;
      truck: CargoTruckInstance;
    }> = [];

    for (const dispatch of DOMESTIC_TRUCK_DISPATCHES) {
      const corridorData = corridorCurves.get(dispatch.corridorId);
      if (!corridorData) continue;
      const truck = truckFleetResources.createTruck(dispatch.variant);
      truck.root.visible = false;
      truck.root.renderOrder = 8;
      globeGroup.add(truck.root);
      truckEntries.push({
        dispatch,
        curve: corridorData.curve,
        curveLength: corridorData.length,
        truck,
      });
    }

    // OrbitControls (Gentle camera-only orbit at opening view; blends cleanly into scroll zoom)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.5;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.78;

    let isDragging = false;
    let userOrbitedStage1 = false;
    let pointerDownXY = { x: 0, y: 0 };

    const onControlsStart = () => {
      isDragging = true;
      userOrbitedStage1 = true;
      targetCameraLatLngRef.current = null;
    };
    const onControlsEnd = () => {
      isDragging = false;
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('end', onControlsEnd);

    // Raycasting for inspecting the 6 sourcing countries/markers on the globe
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let lastMoveTs = 0;

    const computeAnchor = (worldPt: THREE.Vector3): FloatingAnchor => {
      _vProj.copy(worldPt).project(camera);
      const nx = (_vProj.x + 1) * 0.5;
      const ny = (1 - _vProj.y) * 0.5;
      return {
        x: THREE.MathUtils.clamp(nx, 0.14, 0.86),
        y: THREE.MathUtils.clamp(ny, 0.18, 0.78),
        placeLeft: nx > 0.56,
      };
    };

    const pickGlobeOrigin = (
      clientX: number,
      clientY: number,
    ): { originId: string | null; anchor?: FloatingAnchor } => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return { originId: null };
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(globeRaycastTargets, false);
      if (hits.length === 0) return { originId: null };

      for (const hit of hits) {
        const hitOriginId = hit.object.userData?.originId as string | undefined;
        if (hitOriginId) {
          _vA.copy(hit.point).sub(globeGroup.position).normalize();
          _vCamDir.copy(camera.position).sub(globeGroup.position).normalize();
          if (_vA.dot(_vCamDir) > 0.06) {
            return { originId: hitOriginId, anchor: computeAnchor(hit.point) };
          }
        }
      }
      const earthHit = hits.find((h) => h.object === earthMesh);
      if (earthHit && earthHit.uv) {
        const matched = textures.lookupOriginAtUv(earthHit.uv.x, earthHit.uv.y);
        if (matched) {
          return { originId: matched, anchor: computeAnchor(earthHit.point) };
        }
      }
      return { originId: null };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || isDragging) return;
      const now = performance.now();
      if (now - lastMoveTs < 36) return;
      lastMoveTs = now;

      const p = smoothScrollProgressRef.current;
      if (p < 0.44) {
        const { originId, anchor } = pickGlobeOrigin(e.clientX, e.clientY);
        renderer.domElement.style.cursor = originId
          ? 'pointer'
          : p < 0.07
            ? 'grab'
            : 'default';
        if (originId) {
          if (anchor) setFloatingAnchor(anchor);
          if (activeOriginRef.current !== originId || isTouchPinnedRef.current) {
            applyActiveOrigin(originId, false);
          } else {
            cancelPendingClear();
          }
        } else if (activeOriginRef.current && !isTouchPinnedRef.current) {
          scheduleClearHover();
        }
      } else if (p >= 0.58) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hubHits = raycaster.intersectObjects(indiaHubRaycastTargets, false);
        renderer.domElement.style.cursor = hubHits.length > 0 ? 'pointer' : 'default';
      } else {
        renderer.domElement.style.cursor = 'default';
      }
    };

    const handlePointerLeave = () => {
      if (activeOriginRef.current && !isTouchPinnedRef.current) {
        scheduleClearHover();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownXY = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(
        e.clientX - pointerDownXY.x,
        e.clientY - pointerDownXY.y,
      );
      if (dist > 8) return;

      const p = smoothScrollProgressRef.current;
      if (p < 0.44) {
        const { originId, anchor } = pickGlobeOrigin(e.clientX, e.clientY);
        if (originId) {
          if (anchor) setFloatingAnchor(anchor);
          applyActiveOrigin(originId, true);
        } else if (isTouchPinnedRef.current) {
          applyActiveOrigin(null, false);
        }
      } else if (p >= 0.58) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hubHits = raycaster.intersectObjects(indiaHubRaycastTargets, false);
        const hitHubId = hubHits[0]?.object.userData?.indiaHubId as
          | VerifiedIndiaHub['id']
          | undefined;
        if (hitHubId) {
          applyActiveIndiaHub(activeIndiaHubRef.current === hitHubId ? null : hitHubId);
        } else if (activeIndiaHubRef.current) {
          applyActiveIndiaHub(null);
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove, {
      passive: true,
    });
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave, {
      passive: true,
    });
    renderer.domElement.addEventListener('pointerdown', handlePointerDown, {
      passive: true,
    });
    renderer.domElement.addEventListener('pointerup', handlePointerUp, {
      passive: true,
    });

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(260, Math.round(entry.contentRect.width));
      const h = Math.max(260, Math.round(entry.contentRect.height));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(mountEl);

    let lastChapterState: ChapterStep['id'] = 'origins';
    let disposed = false;
    let isRunning = false;
    let isInView = true;
    let rafId = 0;
    let timerId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    function stopLoop() {
      isRunning = false;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      rafId = 0;
      timerId = 0;
    }

    function afterDraw(cb: () => void) {
      if (disposed || !isRunning) return;
      const gl = renderer.getContext();
      if ('fenceSync' in gl && typeof gl.fenceSync === 'function') {
        const gl2 = gl as WebGL2RenderingContext;
        const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl2.flush();
        const poll = () => {
          if (disposed || !isRunning) {
            if (sync) gl2.deleteSync(sync);
            return;
          }
          const state = sync
            ? gl2.getSyncParameter(sync, gl2.SYNC_STATUS)
            : gl2.SIGNALED;
          if (state === gl2.UNSIGNALED) {
            timerId = window.setTimeout(poll, 4);
          } else {
            if (sync) gl2.deleteSync(sync);
            timerId = window.setTimeout(cb, 16);
          }
        };
        timerId = window.setTimeout(poll, 4);
      } else {
        timerId = window.setTimeout(cb, 16);
      }
    }

    const tick = () => {
      if (disposed || !isRunning) return;
      const now = performance.now();
      const dt = Math.min(0.12, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      // 1. Snappy, Reversible Scroll Progress (zero lag on reduced-motion / software WebGL)
      const targetP = targetScrollProgressRef.current;
      const snapImmediate = prefersReducedMotion || isSoftwareGl;
      const p = snapImmediate
        ? targetP
        : THREE.MathUtils.damp(smoothScrollProgressRef.current, targetP, 18.0, dt);
      smoothScrollProgressRef.current = p;

      const nextChapter: ChapterStep['id'] =
        p < 0.07
          ? 'origins'
          : p < 0.44
            ? 'shipping'
            : p < 0.6
              ? 'india-map'
              : p < 0.75
                ? 'offices'
                : 'fleet';
      if (nextChapter !== lastChapterState) {
        lastChapterState = nextChapter;
        setActiveChapterId(nextChapter);
        if (nextChapter === 'origins' || nextChapter === 'shipping') {
          if (activeIndiaHubRef.current) applyActiveIndiaHub(null);
        } else if (activeOriginRef.current) {
          applyActiveOrigin(null, false);
        }
      }

      // 2. Hero Header vs Chapter Kicker Cross-Fade
      const heroEl = heroHeaderRef.current;
      if (heroEl) {
        const heroVis = 1 - THREE.MathUtils.smoothstep(p, 0.025, 0.085);
        heroEl.style.opacity = heroVis.toFixed(3);
        heroEl.style.transform = `translate3d(0, ${(-(1 - heroVis) * 20).toFixed(1)}px, 0)`;
        heroEl.style.pointerEvents = heroVis > 0.25 ? 'auto' : 'none';
      }
      const bannerEl = chapterBannerRef.current;
      if (bannerEl) {
        const bannerVis = THREE.MathUtils.smoothstep(p, 0.06, 0.13);
        bannerEl.style.opacity = bannerVis.toFixed(3);
        bannerEl.style.transform = `translate3d(0, ${((1 - bannerVis) * 14).toFixed(1)}px, 0)`;
      }

      // 3. Camera-Only Continuous Orbital Zoom (Earth Remains Strictly Stationary!)
      const aspect = mountEl.clientHeight > 0 ? mountEl.clientWidth / mountEl.clientHeight : 1.6;
      evaluateOrbitalCamera(p, aspect, _vB, _vC);

      if (p >= 0.06) {
        userOrbitedStage1 = false;
        targetCameraLatLngRef.current = null;
      }

      controls.enabled = p < 0.06;
      if (p < 0.06) {
        const focusLatLng = targetCameraLatLngRef.current;
        if (focusLatLng && !isDragging) {
          const camRadius = camera.position.length() || _vB.length();
          latLngToVector3(focusLatLng.lat, focusLatLng.lng, camRadius, _vA);
          camera.position.lerp(_vA, snapImmediate ? 1 : 1 - Math.exp(-8 * dt));
          controls.target.copy(_vC);
          camera.lookAt(_vC);
        } else if (isDragging || userOrbitedStage1) {
          controls.target.lerp(_vC, snapImmediate ? 1 : 1 - Math.exp(-10 * dt));
          controls.update();
        } else {
          // Restrained environmental camera breathing without rotating the Earth away from its composition
          if (!prefersReducedMotion && !isSoftwareGl) {
            const breathLat = Math.sin(elapsed * 0.32) * 0.42;
            const breathLng = Math.cos(elapsed * 0.24) * 0.65;
            const baseR = _vB.length();
            const baseLat = Math.asin(THREE.MathUtils.clamp(_vB.y / baseR, -1, 1)) * (180 / Math.PI);
            const baseLng = Math.atan2(_vB.z, -_vB.x) * (180 / Math.PI) - 180;
            latLngToVector3(baseLat + breathLat, baseLng + breathLng, baseR, _vA);
            camera.position.lerp(_vA, 1 - Math.exp(-6 * dt));
          } else {
            camera.position.lerp(_vB, snapImmediate ? 1 : 1 - Math.exp(-14 * dt));
          }
          controls.target.copy(_vC);
          camera.lookAt(_vC);
        }
      } else {
        const blendFactor = THREE.MathUtils.smoothstep(p, 0.06, 0.12);
        camera.position.lerp(
          _vB,
          snapImmediate ? 1 : Math.max(blendFactor, 1 - Math.exp(-18 * dt)),
        );
        camera.lookAt(_vC);
      }

      // 4. Keep Earth Completely Intact; Subtle Atmospheric Drift & Smooth Cloud Parting Over India
      const indiaReliefReveal = THREE.MathUtils.smoothstep(p, 0.44, 0.56);
      const cloudThin = 1 - THREE.MathUtils.smoothstep(p, 0.34, 0.52) * 0.92;
      cloudMat.opacity = 0.72 * cloudThin;
      cloudShadowMat.opacity = 0.16 * cloudThin;
      if (!prefersReducedMotion) {
        cloudMesh.rotation.y = elapsed * 0.0042;
        cloudShadowMesh.rotation.y = -0.014 + elapsed * 0.0042;
        starField.rotation.y = elapsed * 0.0055;
      }

      // Six International Origin Markers with Subtle Staggered Living Highlights & Hover Elevation
      const currentActiveOrigin = activeOriginRef.current;
      const originMarkerFade = 1 - THREE.MathUtils.smoothstep(p, 0.46, 0.56);
      for (const entry of markerEntries) {
        const isActive = entry.origin.id === currentActiveOrigin;
        const targetScale = (isActive ? 1.54 : 1.0) * THREE.MathUtils.lerp(0.65, 1.0, originMarkerFade);
        entry.group.visible = originMarkerFade > 0.02;
        if (entry.group.visible) {
          entry.group.scale.setScalar(
            THREE.MathUtils.damp(entry.group.scale.x, targetScale, 11, dt),
          );
          entry.pedMat.opacity = originMarkerFade;
          entry.coreMat.opacity = originMarkerFade;
          entry.coreMat.emissiveIntensity = isActive ? 1.08 : 0.56;
          entry.ringMat.opacity = (isActive ? 1.0 : 0.82) * originMarkerFade;

          if (!prefersReducedMotion) {
            const pPhase = (elapsed * 0.34 + entry.index * 0.17) % 1;
            const ringScale = 1 + pPhase * (isActive ? 2.6 : 1.9);
            entry.pulseRing.scale.set(ringScale, 1, ringScale);
            entry.pulseMat.opacity =
              (1 - pPhase) * (1 - pPhase) * (isActive ? 0.65 : 0.38) * originMarkerFade;
          } else {
            entry.pulseMat.opacity = 0;
          }
        }
      }

      // International India Destination Beacon (hands off seamlessly to Hyderabad HQ Monument at p ~ 0.57)
      const intlHydBeaconVis = 1 - THREE.MathUtils.smoothstep(p, 0.54, 0.61);
      hydGlobeGroup.visible = intlHydBeaconVis > 0.02;
      if (hydGlobeGroup.visible) {
        hydGlobeGroup.scale.setScalar(THREE.MathUtils.lerp(0.7, 1.0, intlHydBeaconVis));
        hydRingMat.opacity = 0.92 * intlHydBeaconVis;
        if (!prefersReducedMotion) {
          const pulsePhase = (elapsed * 0.45) % 1;
          hydPulseRing.scale.set(1 + pulsePhase * 2.4, 1, 1 + pulsePhase * 2.4);
          hydPulseMat.opacity = (1 - pulsePhase) * (1 - pulsePhase) * 0.6 * intlHydBeaconVis;
        } else {
          hydPulseMat.opacity = 0;
        }
      }

      // 5. SIX PROGRESSIVE INTERNATIONAL SHIPPING ROUTES & SIX 3D CARGO VESSELS
      // Plus delicate ambient route filaments & moving vessel beacons on the opening globe view
      const shipZoomScale = THREE.MathUtils.lerp(1.0, 0.72, THREE.MathUtils.smoothstep(p, 0.34, 0.52));
      const seaLaneDomesticDim = 1 - THREE.MathUtils.smoothstep(p, 0.46, 0.61);
      const arrivalDomesticFade = 1 - THREE.MathUtils.smoothstep(p, 0.44, 0.52);
      const ambientStageFade = 1 - THREE.MathUtils.smoothstep(p, 0.03, 0.11);

      for (const entry of routeEntries) {
        const {
          seed,
          routeIndex,
          feeder,
          seaCurve,
          seaGeo,
          seaMat,
          ambientMat,
          ambientShipGroup,
          ambientShipHullMat,
          ambientShipRingMat,
          arrival,
          vessel,
        } = entry;

        // 5.0 Subtle ambient route indicator & gliding vessel marker at Stage 01 (hands off to scroll vessels)
        const isHighlightedOrigin = currentActiveOrigin === seed.originId;
        ambientMat.opacity =
          (isHighlightedOrigin ? 0.46 : 0.19) * ambientStageFade;

        if (ambientStageFade > 0.02) {
          ambientShipGroup.visible = true;
          const ambientT = prefersReducedMotion
            ? 0.42 + (routeIndex % 3) * 0.14
            : ((elapsed * 0.075 + routeIndex * 0.19) % 0.88) + 0.06;
          seaCurve.getPointAt(ambientT, _vA);
          seaCurve.getTangentAt(ambientT, _vB);
          _vNormal.copy(_vA).normalize();
          _vTangent
            .copy(_vB)
            .addScaledVector(_vNormal, -_vB.dot(_vNormal))
            .normalize();
          _vBinormal.crossVectors(_vNormal, _vTangent).normalize();
          _mBasis.makeBasis(_vBinormal, _vNormal, _vTangent);
          ambientShipGroup.position.copy(_vA);
          ambientShipGroup.quaternion.setFromRotationMatrix(_mBasis);
          const edgeFade =
            THREE.MathUtils.smoothstep(ambientT, 0.06, 0.16) *
            (1 - THREE.MathUtils.smoothstep(ambientT, 0.82, 0.94));
          const markerAlpha = ambientStageFade * edgeFade * (isHighlightedOrigin ? 1.0 : 0.86);
          ambientShipGroup.scale.setScalar(isHighlightedOrigin ? 1.28 : 1.0);
          ambientShipHullMat.opacity = markerAlpha;
          ambientShipRingMat.opacity = 0.36 * markerAlpha;
        } else {
          ambientShipGroup.visible = false;
        }

        const routeSpan = Math.max(0.01, seed.endP - seed.startP);
        const rawT = THREE.MathUtils.clamp((p - seed.startP) / routeSpan, 0, 1);

        // Smooth S-curve inside each route window for luxurious nautical cadence
        const routeT = rawT * rawT * (3 - 2 * rawT);

        // 5a. Overland / port-exit feeder segment
        if (feeder) {
          const feederT = THREE.MathUtils.smoothstep(routeT, 0.0, 0.18);
          feeder.geo.setDrawRange(0, Math.floor(feederT * totalFeederIndices));
          feeder.mat.opacity = 0.74 * THREE.MathUtils.smoothstep(routeT, 0.0, 0.05) * seaLaneDomesticDim;
        }

        // 5b. Primary oceanic shipping lane (remains faintly visible on surrounding seas during India stage)
        const seaStart = feeder ? 0.14 : 0.0;
        const seaT = THREE.MathUtils.clamp((routeT - seaStart) / (0.94 - seaStart), 0, 1);
        const seaDrawCount = Math.floor(seaT * totalSeaIndices);
        seaGeo.setDrawRange(0, seaDrawCount);
        seaMat.opacity = 0.9 * THREE.MathUtils.smoothstep(seaT, 0.0, 0.04) * seaLaneDomesticDim;

        // 5c. Coastal arrival trace (fades cleanly before domestic India relief takes focus)
        const arrivalT = THREE.MathUtils.smoothstep(routeT, 0.86, 1.0);
        arrival.geo.setDrawRange(0, Math.floor(arrivalT * totalArrivalIndices));
        arrival.mat.opacity = 0.78 * THREE.MathUtils.smoothstep(arrivalT, 0.0, 0.15) * arrivalDomesticFade;

        // 5d. Dedicated 3D Cargo Vessel sailing forward toward India
        const shipAppear = THREE.MathUtils.smoothstep(seaT, 0.02, 0.1);
        const shipArrivalDock = 1 - THREE.MathUtils.smoothstep(p, 0.43, 0.51);
        const vesselOpacity = shipAppear * shipArrivalDock;

        if (vesselOpacity > 0.02 && seaT > 0.015) {
          vessel.root.visible = true;
          const clampedT = THREE.MathUtils.clamp(seaT, 0.008, 0.992);
          seaCurve.getPointAt(clampedT, _vA);
          seaCurve.getTangentAt(clampedT, _vB);
          _vNormal.copy(_vA).normalize();
          _vTangent
            .copy(_vB)
            .addScaledVector(_vNormal, -_vB.dot(_vNormal))
            .normalize();
          _vBinormal.crossVectors(_vNormal, _vTangent).normalize();
          _mBasis.makeBasis(_vBinormal, _vNormal, _vTangent);

          vessel.root.position.copy(_vA);
          vessel.root.quaternion.setFromRotationMatrix(_mBasis);
          if (!prefersReducedMotion) {
            vessel.root.rotateZ(Math.sin(elapsed * 1.4 + seed.startP * 20) * 0.028);
          }
          vessel.root.scale.setScalar(
            seed.vesselScale * shipZoomScale * THREE.MathUtils.smoothstep(vesselOpacity, 0, 1),
          );
          for (const m of vessel.hullMaterials) {
            m.transparent = vesselOpacity < 0.99;
            m.opacity = vesselOpacity;
          }
          vessel.wakeLeftMat.opacity = 0.28 * vesselOpacity;
          vessel.wakeRightMat.opacity = 0.28 * vesselOpacity;
        } else {
          vessel.root.visible = false;
        }
      }

      // -----------------------------------------------------------------------
      // 6. STAGE 3–5: CONFORMAL 3D INDIA CARTOGRAPHIC RELIEF, STATE BOUNDARIES,
      //    FOUR OFFICE MONUMENTS & 14 SCROLL-CONTROLLED MINIATURE CARGO TRUCKS
      // -----------------------------------------------------------------------
      // 6a. Conformal 3D India Topographic Relief rising seamlessly from the Earth
      indiaReliefMesh.visible = indiaReliefReveal > 0.01;
      if (indiaReliefMesh.visible) {
        indiaReliefMat.opacity = indiaReliefReveal;
        indiaReliefMat.bumpScale = 0.018 * indiaReliefReveal;
      }

      // 6b. Progressive State Boundaries sweeping outward from Hyderabad HQ
      const stateBordersReveal = THREE.MathUtils.smoothstep(p, 0.49, 0.62);
      const stateBordersOpacity = THREE.MathUtils.smoothstep(p, 0.48, 0.54);
      indiaBordersMesh.visible = stateBordersOpacity > 0.01;
      if (indiaBordersMesh.visible) {
        indiaBordersMat.uniforms.uReveal.value = stateBordersReveal;
        indiaBordersMat.uniforms.uOpacity.value = stateBordersOpacity * 0.95;
      }

      // 6c. Whisper-Subtle Highway Traces & Regional Destination Micro-Dots
      const highwayDraw = THREE.MathUtils.smoothstep(p, 0.67, 0.77);
      const highwayVis = highwayDraw > 0.01;
      for (const h of highwayEntries) {
        h.mesh.visible = highwayVis;
        if (highwayVis) {
          h.geo.setDrawRange(0, Math.floor(highwayDraw * totalHighwayIndices));
          h.mat.opacity = (h.isPrimaryHq ? 0.24 : 0.17) * THREE.MathUtils.smoothstep(highwayDraw, 0, 0.35);
        }
      }

      const destDotsVis = THREE.MathUtils.smoothstep(p, 0.72, 0.8);
      destDotMat.opacity = 0.52 * destDotsVis;
      for (const dotGroup of destDotMeshes) {
        dotGroup.visible = destDotsVis > 0.02;
      }

      // 6d. Four Verified Office Monuments (Hyderabad National HQ first, then Ahmedabad, Mumbai, Bangalore)
      const currentActiveHub = activeIndiaHubRef.current;
      for (const entry of indiaHubEntries) {
        const [startW, endW] = OFFICE_REVEAL_WINDOWS[entry.hub.id];
        const reveal = THREE.MathUtils.smoothstep(p, startW, endW);
        const isActive = entry.hub.id === currentActiveHub;

        entry.group.visible = reveal > 0.01;
        if (entry.group.visible) {
          const easedScale = (0.38 + 0.62 * reveal) * (isActive ? 1.24 : 1.0);
          entry.group.scale.setScalar(easedScale);
          for (const mat of entry.materials) {
            if (mat === entry.pulseMat) continue;
            mat.opacity = reveal;
          }
          entry.ringMat.opacity = (entry.hub.isHq ? 0.82 : 0.68) * reveal;

          if (entry.pulseRing && entry.pulseMat) {
            if (!prefersReducedMotion) {
              const pulsePhase = (elapsed * 0.38) % 1;
              entry.pulseRing.scale.set(1 + pulsePhase * 1.85, 1, 1 + pulsePhase * 1.85);
              entry.pulseMat.opacity = (1 - pulsePhase) * (1 - pulsePhase) * 0.55 * reveal;
            } else {
              entry.pulseRing.scale.setScalar(1.1);
              entry.pulseMat.opacity = 0.35 * reveal;
            }
          }
        }
      }

      // 6e. 14 Realistic 3D Miniature Cargo Trucks Synchronized 1:1 with Scroll Progress
      for (const entry of truckEntries) {
        const { dispatch, curve, curveLength, truck } = entry;
        const span = Math.max(0.01, dispatch.endP - dispatch.startP);
        const rawT = (p - dispatch.startP) / span;

        if (rawT <= 0.004) {
          truck.root.visible = false;
          continue;
        }

        // Smooth natural acceleration out of hub & steady cruising cadence (clamped cleanly at 0.985)
        const clampedProgress = THREE.MathUtils.clamp(rawT, 0, 1);
        const easedT =
          clampedProgress < 0.14
            ? (clampedProgress / 0.14) * (clampedProgress / 0.14) * 0.14
            : clampedProgress;
        const curveT = THREE.MathUtils.clamp(easedT * 0.975 + 0.012, 0.01, 0.99);

        const emergeFade = THREE.MathUtils.smoothstep(rawT, 0.0, 0.09);
        // Trucks stay crisply visible through the end of scroll so nationwide fleet stays rich
        const settleFade = 1 - THREE.MathUtils.smoothstep(rawT, 0.97, 1.04) * 0.12;
        const truckOpacity = emergeFade * settleFade;

        if (truckOpacity <= 0.02) {
          truck.root.visible = false;
          continue;
        }

        truck.root.visible = true;
        curve.getPointAt(curveT, _vA);
        curve.getTangentAt(curveT, _vB);
        _vNormal.copy(_vA).normalize();
        _vTangent
          .copy(_vB)
          .addScaledVector(_vNormal, -_vB.dot(_vNormal))
          .normalize();
        _vBinormal.crossVectors(_vNormal, _vTangent).normalize();
        _mBasis.makeBasis(_vBinormal, _vNormal, _vTangent);

        truck.root.position.copy(_vA);
        truck.root.quaternion.setFromRotationMatrix(_mBasis);
        truck.root.scale.setScalar(
          TRUCK_WORLD_SCALE * dispatch.scale * (0.72 + 0.28 * emergeFade),
        );
        truck.setOpacity(truckOpacity);
        truck.setWheelSpin(curveT * curveLength * 260);
      }

      // Render WebGL Frame
      renderer.render(scene, camera);

      // 7. Synchronize Projected DOM Labels (Zero React Re-renders Per Frame!)
      globeGroup.updateMatrixWorld(true);
      const cw = mountEl.clientWidth;
      const ch = mountEl.clientHeight;
      const isCompactNow = cw < 640;

      // 7a. Six International Sourcing Location Micro-Labels
      const offsetTable = isCompactNow
        ? ORIGIN_LABEL_OFFSETS_MOBILE
        : ORIGIN_LABEL_OFFSETS_DESKTOP;
      const originLabelsGlobalFade = 1 - THREE.MathUtils.smoothstep(p, 0.39, 0.48);
      for (const entry of markerEntries) {
        const tag = originTagRefs.current[entry.origin.id];
        if (!tag) continue;
        _vA.copy(entry.worldPosLocal).applyMatrix4(globeGroup.matrixWorld);
        _vNormal.copy(_vA).sub(globeGroup.position).normalize();
        _vCamDir.copy(camera.position).sub(globeGroup.position).normalize();
        const facing = _vNormal.dot(_vCamDir);
        const alpha = THREE.MathUtils.smoothstep(facing, 0.2, 0.4) * originLabelsGlobalFade;

        if (alpha > 0.02) {
          _vProj.copy(_vA).project(camera);
          const px = (_vProj.x * 0.5 + 0.5) * cw;
          const py = (-_vProj.y * 0.5 + 0.5) * ch;
          const marginX = isCompactNow ? 12 : 40;
          const topBound = isCompactNow ? 136 : 92;
          const bottomBound = ch - (isCompactNow ? 34 : 30);
          const inBounds = px > marginX && px < cw - marginX && py > topBound && py < bottomBound;
          const finalAlpha = inBounds ? alpha : 0;
          tag.style.opacity = finalAlpha.toFixed(3);
          tag.style.pointerEvents = finalAlpha > 0.45 ? 'auto' : 'none';
          const offset = offsetTable[entry.origin.id] ?? 'translate(-50%, -135%)';
          tag.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) ${offset}`;
        } else {
          tag.style.opacity = '0';
          tag.style.pointerEvents = 'none';
        }
      }

      // 7b. International India Destination Tag (hands off seamlessly to Hyderabad National HQ label)
      const hydGlobeTag = hyderabadGlobeTagRef.current;
      if (hydGlobeTag) {
        const intlTagFade = 1 - THREE.MathUtils.smoothstep(p, 0.53, 0.6);
        _vA.copy(hyderabadGlobePos).applyMatrix4(globeGroup.matrixWorld);
        _vNormal.copy(_vA).sub(globeGroup.position).normalize();
        _vCamDir.copy(camera.position).sub(globeGroup.position).normalize();
        const facing = _vNormal.dot(_vCamDir);
        const tagAlpha = THREE.MathUtils.smoothstep(facing, 0.18, 0.36) * intlTagFade;
        if (tagAlpha > 0.02) {
          _vProj.copy(_vA).project(camera);
          const px = (_vProj.x * 0.5 + 0.5) * cw;
          const py = (-_vProj.y * 0.5 + 0.5) * ch;
          hydGlobeTag.style.opacity = tagAlpha.toFixed(3);
          const hydOffset = isCompactNow
            ? 'translate(-76%, 34%)'
            : 'translate(-50%, -158%)';
          hydGlobeTag.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) ${hydOffset}`;
        } else {
          hydGlobeTag.style.opacity = '0';
        }
      }

      // 7c. Four Verified Indian Office Labels (Hyderabad National HQ + Ahmedabad, Mumbai, Bangalore)
      const hubOffsetTable = isCompactNow
        ? INDIA_HUB_LABEL_OFFSETS_MOBILE
        : INDIA_HUB_LABEL_OFFSETS_DESKTOP;
      for (const entry of indiaHubEntries) {
        const tag = indiaHubTagRefs.current[entry.hub.id];
        if (!tag) continue;
        const [startW, endW] = OFFICE_REVEAL_WINDOWS[entry.hub.id];
        const reveal = THREE.MathUtils.smoothstep(p, startW + 0.01, endW + 0.01);
        if (reveal > 0.02) {
          _vA.copy(entry.worldPosLocal).applyMatrix4(globeGroup.matrixWorld);
          _vProj.copy(_vA).project(camera);
          const px = (_vProj.x * 0.5 + 0.5) * cw;
          const py = (-_vProj.y * 0.5 + 0.5) * ch;
          const inBounds = px > 10 && px < cw - 10 && py > 84 && py < ch - 34;
          const finalAlpha = inBounds ? reveal : 0;
          tag.style.opacity = finalAlpha.toFixed(3);
          tag.style.pointerEvents = finalAlpha > 0.5 ? 'auto' : 'none';
          const offset = hubOffsetTable[entry.hub.id];
          tag.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) ${offset}`;
        } else {
          tag.style.opacity = '0';
          tag.style.pointerEvents = 'none';
        }
      }

      if (disposed || !isRunning) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed || isRunning) return;
      isRunning = true;
      lastTs = performance.now();
      tick();
    };

    const syncLoopVisibility = () => {
      if (!disposed && isInView && document.visibilityState !== 'hidden') {
        startLoop();
      } else {
        stopLoop();
      }
    };

    let visibilityObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      visibilityObserver = new IntersectionObserver(
        (entries) => {
          isInView = entries[0]?.isIntersecting ?? true;
          syncLoopVisibility();
        },
        { rootMargin: '160px 0px', threshold: 0.01 },
      );
      visibilityObserver.observe(stageEl);
    }

    document.addEventListener('visibilitychange', syncLoopVisibility);
    syncLoopVisibility();

    return () => {
      disposed = true;
      stopLoop();
      visibilityObserver?.disconnect();
      document.removeEventListener('visibilitychange', syncLoopVisibility);
      cancelPendingClear();
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('end', onControlsEnd);
      controls.dispose();

      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);

      textures.dispose();
      texturesRef.current = null;
      cameraRef.current = null;

      for (const entry of routeEntries) {
        if (entry.feeder) {
          entry.feeder.geo.dispose();
          entry.feeder.mat.dispose();
        }
        entry.seaGeo.dispose();
        entry.seaMat.dispose();
        entry.ambientGeo.dispose();
        entry.ambientMat.dispose();
        entry.ambientShipHullMat.dispose();
        entry.ambientShipRingMat.dispose();
        entry.arrival.geo.dispose();
        entry.arrival.mat.dispose();
        entry.vessel.dispose();
      }
      ambientVesselHullGeo.dispose();
      ambientVesselGlowGeo.dispose();

      // Dispose domestic India 3D relief, state boundaries, office monuments, highways & truck fleet
      indiaReliefGeo.dispose();
      indiaReliefMat.dispose();
      indiaReliefTex.dispose();
      indiaBumpTex.dispose();
      indiaBordersGeo.dispose();
      indiaBordersMat.dispose();
      indiaBordersTex.dispose();
      for (const h of highwayEntries) {
        h.geo.dispose();
        h.mat.dispose();
      }
      destDotGeo.dispose();
      destDotRingGeo.dispose();
      destDotMat.dispose();
      hqPlinthGeo.dispose();
      hqSpireGeo.dispose();
      hqCollarGeo.dispose();
      hqCrownGeo.dispose();
      hqHaloRingGeo.dispose();
      hqOuterHaloGeo.dispose();
      regBaseGeo.dispose();
      regPinGeo.dispose();
      regOrbGeo.dispose();
      regRingGeo.dispose();
      hubHitGeo.dispose();
      for (const entry of indiaHubEntries) {
        for (const m of entry.materials) m.dispose();
      }
      truckFleetResources.dispose();

      starGeo.dispose();
      starMat.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      cloudShadowGeo.dispose();
      cloudShadowMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      innerAtmoGeo.dispose();
      innerAtmoMat.dispose();
      outerHaloGeo.dispose();
      outerHaloMat.dispose();
      hydRingGeo.dispose();
      hydRingMat.dispose();
      hydPedGeo.dispose();
      hydGoldMat.dispose();
      hydCoreGeo.dispose();
      hydCoreMat.dispose();
      hydPulseGeo.dispose();
      hydPulseMat.dispose();
      markerRingGeo.dispose();
      markerPulseGeo.dispose();
      markerPedGeo.dispose();
      markerCoreGeo.dispose();
      markerHitGeo.dispose();
      markerHitMat.dispose();
      for (const m of markerEntries) {
        m.pedMat.dispose();
        m.coreMat.dispose();
        m.ringMat.dispose();
        m.pulseMat.dispose();
      }
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, [applyActiveIndiaHub, applyActiveOrigin, cancelPendingClear, scheduleClearHover]);

  // Graceful non-WebGL fallback preserving all six sourcing origins
  if (webglUnavailable) {
    return (
      <section
        data-morph-id="network-header-bg"
        className="-mt-16 sm:-mt-[74px] lg:-mt-[82px] pt-24 sm:pt-28 lg:pt-32 pb-16 bg-[#340A13] text-[#F4EBDD]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <header className="max-w-3xl mx-auto text-center space-y-4">
            <p data-morph-id="network-eyebrow" className="type-kicker text-[#DFC28D]">
              INTERNATIONAL SOURCING &amp; DISTRIBUTION
            </p>
            <h1 data-morph-id="network-title" className="type-hero-page-title text-[#FFF9F0]">
              Global Sourcing. One Indian Destination.
            </h1>
            <p className="type-lead text-[#F4EBDD]/84 max-w-2xl mx-auto">
              Six international sourcing origins across Europe, the Middle East, and Southeast Asia
              converging into India at {HYDERABAD_DESTINATION.fullLabel}.
            </p>
          </header>

          <div
            data-morph-id="network-globe-stage"
            className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-3xl mx-auto"
          >
            {BRAND_ORIGIN_GROUPS.map((origin) => (
              <button
                key={origin.id}
                type="button"
                onClick={() =>
                  applyActiveOrigin(activeOriginId === origin.id ? null : origin.id, true)
                }
                className="p-3.5 rounded-[6px] border border-[#C49A52]/35 bg-[#2A0C14] text-left cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <CountryFlag
                    countryId={origin.id}
                    label={origin.countryLabel}
                    className="w-6 h-4 shrink-0"
                  />
                  <span className="font-display text-lg font-semibold text-[#FFF9F0]">
                    {origin.shortLabel}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Safe desktop floating origin card anchor coordinates
  const panelLeftPct = floatingAnchor.placeLeft
    ? Math.max(4, floatingAnchor.x * 100 - 26)
    : Math.min(72, floatingAnchor.x * 100 + 4);
  const panelTopPct = Math.min(62, Math.max(18, floatingAnchor.y * 100 - 12));

  return (
    <div
      ref={trackRef}
      data-morph-id="network-header-bg"
      aria-label="Global to India Distribution Journey"
      className="relative -mt-16 sm:-mt-[74px] lg:-mt-[82px] h-[760vh] w-full bg-[#340A13]"
    >
      {/* PINNED FULL-VIEWPORT 3D EARTH & INDIA DISTRIBUTION CINEMA STAGE */}
      <div
        ref={stageRef}
        className="sticky top-0 h-[100svh] w-full overflow-hidden select-none bg-[#340A13]"
      >
        {/* Atmospheric burgundy studio depth framing the Earth naturally into the background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 58% at 50% 51%, rgba(92,20,36,0.44) 0%, rgba(56,12,22,0.22) 48%, rgba(28,5,11,0.52) 100%)',
          }}
        />

        {/* WebGL Fullscreen Stage Container */}
        <div
          ref={canvasMountRef}
          data-morph-id="network-globe-stage"
          className="relative z-10 w-full h-full"
          role="img"
          aria-label="Interactive scroll-controlled 3D Earth showing six international sourcing locations, ocean shipping corridors with cargo vessels converging into India, 3D India cartographic relief with state boundaries, four verified Indian offices led by Hyderabad HQ, and miniature cargo trucks representing nationwide distribution"
        />

        {/* Soft editorial top-left readability scrim so copy stays crisp over sunlit Earth & India */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-[15] w-full sm:w-[490px] lg:w-[540px] h-[300px] sm:h-[390px]"
          style={{
            background:
              'radial-gradient(ellipse 96% 92% at 10% 14%, rgba(24, 5, 10, 0.92) 0%, rgba(24, 5, 10, 0.72) 44%, rgba(24, 5, 10, 0.24) 70%, rgba(24, 5, 10, 0) 92%)',
          }}
        />

        {/* Soft borderless right-edge atmospheric scrim framing the editorial trade narrative */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 z-[15] w-[390px] xl:w-[440px]"
          style={{
            background:
              'linear-gradient(270deg, rgba(28, 5, 11, 0.88) 0%, rgba(28, 5, 11, 0.56) 52%, rgba(28, 5, 11, 0) 100%)',
          }}
        />

        {/* OPENING STAGE 1 HERO HEADER (Desktop: Top-Left Column beside Oversized Earth; Mobile: Compact Top) */}
        <div
          ref={heroHeaderRef}
          className="absolute top-0 inset-x-0 md:right-auto md:left-0 z-20 pt-20 sm:pt-24 md:pt-24 lg:pt-28 px-4 sm:px-8 lg:px-10 md:max-w-[300px] lg:max-w-[320px] pointer-events-auto"
        >
          <div className="max-w-xl mx-auto md:mx-0 text-center md:text-left space-y-2 sm:space-y-2.5 [text-shadow:0_2px_18px_rgba(24,5,10,0.92)]">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center justify-center md:justify-start gap-2 type-meta text-[#F4EBDD]/84"
            >
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="hover:text-[#DFC28D] transition-colors"
              >
                Home
              </a>
              <span aria-hidden="true">/</span>
              <span className="text-[#DFC28D] font-medium">Our Network</span>
            </nav>

            <p data-morph-id="network-eyebrow" className="type-kicker text-[#DFC28D]">
              INTERNATIONAL SOURCING &amp; DISTRIBUTION
            </p>
            <h1
              data-morph-id="network-title"
              className="font-display text-[clamp(1.55rem,2.45vw,2.4rem)] leading-[1.06] tracking-[-0.015em] text-[#FFF9F0]"
            >
              Global Sourcing. One Indian Destination.
            </h1>
            <p className="hidden sm:block font-sans text-[13px] leading-relaxed text-[#F4EBDD]/90 max-w-[244px] md:mx-0 mx-auto">
              Six sourcing origins across Europe, the Middle East, and Southeast Asia shipping
              directly into India.
            </p>
          </div>
        </div>

        {/* CHAPTER KICKER BANNER (Stages 02–05 Top Left Editorial Framing) */}
        <div
          ref={chapterBannerRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute top-20 sm:top-24 left-4 sm:left-8 lg:left-10 z-20 max-w-[300px] sm:max-w-[325px] [text-shadow:0_2px_20px_rgba(20,4,8,0.96)]"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              {activeChapterId === 'shipping' ? (
                <Ship className="w-3.5 h-3.5 text-[#E8CD96] shrink-0" strokeWidth={1.7} />
              ) : activeChapterId === 'offices' ? (
                <Building2 className="w-3.5 h-3.5 text-[#E8CD96] shrink-0" strokeWidth={1.7} />
              ) : activeChapterId === 'fleet' ? (
                <Truck className="w-3.5 h-3.5 text-[#E8CD96] shrink-0" strokeWidth={1.7} />
              ) : (
                <Compass className="w-3.5 h-3.5 text-[#E8CD96] shrink-0" strokeWidth={1.7} />
              )}
              <span className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#E8CD96]">
                {activeChapter.num} · {activeChapter.kicker}
              </span>
            </div>

            <h2 className="font-display text-[clamp(1.35rem,2.25vw,2.05rem)] leading-[1.1] text-[#FFFDF9]">
              {activeChapter.headline}
            </h2>
            <p className="font-sans text-[12px] sm:text-[13px] leading-snug max-w-[280px] text-[#F9F2E6]/92">
              {activeChapter.caption}
            </p>
          </div>
        </div>

        {/* RIGHT-SIDE EDITORIAL TRADE STORYTELLING COLUMN (Desktop Three-Part Balance; Zero Cards) */}
        <aside
          aria-label="Global trade network overview"
          className={`pointer-events-none hidden lg:flex flex-col justify-center items-end text-right absolute right-8 xl:right-12 top-24 bottom-12 z-20 w-[212px] xl:w-[228px] transition-opacity duration-300 ease-out [text-shadow:0_2px_18px_rgba(20,4,8,0.92)] ${
            activeIndiaHub ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="w-full space-y-7 xl:space-y-8">
            {/* Pillar 1: Global Sourcing */}
            {(() => {
              const isFocused = activeChapterId === 'origins' || activeChapterId === 'shipping';
              return (
                <div
                  className={`transition-[opacity,transform] duration-700 ease-out ${
                    editorialEntered
                      ? isFocused
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-48 translate-y-0'
                      : 'opacity-0 translate-y-4'
                  }`}
                >
                  <div className="flex items-center justify-end gap-3 mb-2">
                    <span
                      aria-hidden="true"
                      className={`h-px bg-gradient-to-l from-[#DFC28D] to-transparent transition-[width] duration-500 ${
                        isFocused ? 'w-12' : 'w-6 opacity-55'
                      }`}
                    />
                    <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DFC28D]">
                      Global Sourcing
                    </p>
                  </div>
                  <p className="font-display text-[clamp(2.5rem,3.6vw,3.5rem)] leading-[0.94] tracking-[-0.02em] text-[#FFF9F0] tabular-nums">
                    {String(originCountDisplay).padStart(2, '0')}
                  </p>
                  <p className="mt-1.5 font-sans text-[12.5px] xl:text-[13px] tracking-[0.02em] text-[#F4EBDD]/88">
                    International sourcing origins
                  </p>
                </div>
              );
            })()}

            {/* Pillar 2: India */}
            {(() => {
              const isFocused = activeChapterId === 'india-map';
              const isStage1 = activeChapterId === 'origins';
              return (
                <div
                  className={`transition-[opacity,transform] duration-700 delay-150 ease-out ${
                    editorialEntered
                      ? isFocused || isStage1
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-48 translate-y-0'
                      : 'opacity-0 translate-y-4'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="h-px w-24 ml-auto mb-6 bg-gradient-to-l from-[#DFC28D]/35 to-transparent"
                  />
                  <div className="flex items-center justify-end gap-3 mb-2">
                    <span
                      aria-hidden="true"
                      className={`h-px bg-gradient-to-l from-[#DFC28D] to-transparent transition-[width] duration-500 ${
                        isFocused ? 'w-12' : 'w-6 opacity-55'
                      }`}
                    />
                    <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DFC28D]">
                      India
                    </p>
                  </div>
                  <p className="font-display text-[clamp(1.85rem,2.6vw,2.55rem)] leading-[1.02] tracking-[-0.015em] text-[#FFF9F0]">
                    One
                  </p>
                  <p className="mt-1.5 font-sans text-[12.5px] xl:text-[13px] tracking-[0.02em] text-[#F4EBDD]/88">
                    Central destination
                  </p>
                </div>
              );
            })()}

            {/* Pillar 3: Distribution */}
            {(() => {
              const isFocused = activeChapterId === 'offices' || activeChapterId === 'fleet';
              const isStage1 = activeChapterId === 'origins';
              return (
                <div
                  className={`transition-[opacity,transform] duration-700 delay-300 ease-out ${
                    editorialEntered
                      ? isFocused || isStage1
                        ? 'opacity-100 translate-y-0'
                        : 'opacity-48 translate-y-0'
                      : 'opacity-0 translate-y-4'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="h-px w-24 ml-auto mb-6 bg-gradient-to-l from-[#DFC28D]/35 to-transparent"
                  />
                  <div className="flex items-center justify-end gap-3 mb-2">
                    <span
                      aria-hidden="true"
                      className={`h-px bg-gradient-to-l from-[#DFC28D] to-transparent transition-[width] duration-500 ${
                        isFocused ? 'w-12' : 'w-6 opacity-55'
                      }`}
                    />
                    <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-[#DFC28D]">
                      Distribution
                    </p>
                  </div>
                  <p className="font-display text-[clamp(1.85rem,2.6vw,2.55rem)] leading-[1.02] tracking-[-0.015em] text-[#FFF9F0]">
                    Pan-India
                  </p>
                  <p className="mt-1.5 font-sans text-[12.5px] xl:text-[13px] tracking-[0.02em] text-[#F4EBDD]/88">
                    Trade network
                  </p>
                </div>
              );
            })()}
          </div>
        </aside>

        {/* COMPACT MOBILE EDITORIAL TRADE STRIP (Shown Only on Opening View Below Oversized Earth) */}
        <div
          aria-label="Global trade network overview"
          className={`pointer-events-none lg:hidden absolute bottom-6 inset-x-4 z-20 transition-[opacity,transform] duration-500 ease-out [text-shadow:0_2px_14px_rgba(20,4,8,0.92)] ${
            activeChapterId === 'origins' && !activeOrigin && editorialEntered
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-2'
          }`}
        >
          <div className="grid grid-cols-3 divide-x divide-[#DFC28D]/24 max-w-md mx-auto text-center">
            <div className="px-2">
              <p className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#DFC28D]">
                Global Sourcing
              </p>
              <p className="mt-0.5 font-display text-2xl leading-none text-[#FFF9F0] tabular-nums">
                {String(originCountDisplay).padStart(2, '0')}
              </p>
              <p className="mt-1 font-sans text-[10px] leading-tight text-[#F4EBDD]/84">
                International origins
              </p>
            </div>
            <div className="px-2">
              <p className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#DFC28D]">
                India
              </p>
              <p className="mt-0.5 font-display text-xl leading-none text-[#FFF9F0]">One</p>
              <p className="mt-1 font-sans text-[10px] leading-tight text-[#F4EBDD]/84">
                Central destination
              </p>
            </div>
            <div className="px-2">
              <p className="font-sans text-[8.5px] font-semibold uppercase tracking-[0.16em] text-[#DFC28D]">
                Distribution
              </p>
              <p className="mt-0.5 font-display text-xl leading-none text-[#FFF9F0]">Pan-India</p>
              <p className="mt-1 font-sans text-[10px] leading-tight text-[#F4EBDD]/84">
                Trade network
              </p>
            </div>
          </div>
        </div>

        {/* PROJECTED SIX INTERNATIONAL SOURCING LOCATION LABELS */}
        {BRAND_ORIGIN_GROUPS.map((origin) => {
          const isActive = activeOriginId === origin.id;
          return (
            <div
              key={`origin-label-${origin.id}`}
              ref={(el) => {
                originTagRefs.current[origin.id] = el;
              }}
              style={{ opacity: 0 }}
              className="absolute top-0 left-0 z-20"
            >
              <button
                type="button"
                onMouseEnter={() => {
                  if (!isTouchPinnedRef.current) focusOrigin(origin, false);
                }}
                onMouseLeave={() => {
                  if (!isTouchPinnedRef.current) scheduleClearHover();
                }}
                onClick={() => {
                  if (isActive && isTouchPinned) {
                    applyActiveOrigin(null, false);
                  } else {
                    focusOrigin(origin, true);
                  }
                }}
                aria-label={`Inspect brands sourced from ${origin.countryLabel}`}
                className={`group flex items-center gap-1.5 px-2 py-[3px] rounded-[2px] border backdrop-blur-[6px] whitespace-nowrap transition-[background-color,border-color,color,transform,box-shadow] duration-200 ease-out cursor-pointer ${
                  isActive
                    ? 'bg-[#FFFDF9] border-[#E8C882] text-[#231510] scale-[1.05] shadow-[0_8px_22px_rgba(223,194,141,0.28)]'
                    : 'bg-[#1D060B]/78 border-[#DFC28D]/38 text-[#FAF0DC] hover:bg-[#2B0911]/94 hover:border-[#F2D59B]/88 hover:-translate-y-0.5 shadow-[0_6px_18px_rgba(14,3,7,0.48)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full ring-1 ring-[#F4DFB0]/45 group-hover:scale-125 transition-transform duration-200 shrink-0"
                  style={{ backgroundColor: origin.highlightColor }}
                />
                <span className="font-sans text-[9.5px] sm:text-[10px] font-medium tracking-[0.1em] uppercase">
                  {origin.shortLabel}
                </span>
              </button>
            </div>
          );
        })}

        {/* PROJECTED INTERNATIONAL INDIA DESTINATION TAG (Stages 01–02) */}
        <div
          ref={hyderabadGlobeTagRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute top-0 left-0 z-20"
        >
          <div className="flex items-center gap-1.5 px-2.5 py-[4px] rounded-[2px] bg-[#26070F]/86 backdrop-blur-[6px] border border-[#E6C57E]/75 shadow-[0_10px_24px_rgba(14,3,7,0.58)] whitespace-nowrap">
            <span className="w-1.5 h-1.5 rotate-45 bg-[#F2D184] shrink-0" />
            <span className="font-sans text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.15em] text-[#FFF6E3]">
              India<span className="hidden sm:inline text-[#E8CD96] font-medium"> · Destination</span>
            </span>
          </div>
        </div>

        {/* PROJECTED FOUR VERIFIED INDIAN OFFICE LABELS (Hyderabad National HQ Dominant; 3 Secondary Offices) */}
        {VERIFIED_INDIA_HUBS.map((hub) => {
          const isActive = activeIndiaHubId === hub.id;
          return (
            <div
              key={`india-hub-${hub.id}`}
              ref={(el) => {
                indiaHubTagRefs.current[hub.id] = el;
              }}
              style={{ opacity: 0 }}
              className="absolute top-0 left-0 z-20"
            >
              <button
                type="button"
                onClick={() => applyActiveIndiaHub(isActive ? null : hub.id)}
                aria-label={`Inspect ${hub.city} — ${hub.role}`}
                className={
                  hub.isHq
                    ? `flex items-center gap-2 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-[4px] border whitespace-nowrap transition-colors cursor-pointer shadow-[0_10px_24px_rgba(24,6,11,0.55)] ${
                        isActive
                          ? 'bg-[#FFFDF9] border-[#4B101D] text-[#4B101D]'
                          : 'bg-[#4B101D] border-[#E8C882] text-[#FFF9F0] hover:bg-[#5E1626]'
                      }`
                    : `flex items-center gap-1.5 px-2 py-0.5 rounded-[3px] border whitespace-nowrap transition-colors cursor-pointer shadow-[0_6px_16px_rgba(24,6,11,0.45)] ${
                        isActive
                          ? 'bg-[#4B101D] border-[#E8C882] text-[#FFF9F0]'
                          : 'bg-[#FFFBF3]/95 border-[#B5893D]/80 text-[#2E1419] hover:border-[#4B101D]'
                      }`
                }
              >
                <span
                  aria-hidden="true"
                  className={
                    hub.isHq
                      ? 'w-2 h-2 rotate-45 bg-[#EED296] shrink-0'
                      : 'w-1.5 h-1.5 rounded-full bg-[#7B1E2E] shrink-0'
                  }
                />
                <span
                  className={
                    hub.isHq
                      ? 'font-sans text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em]'
                      : 'font-sans text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.1em]'
                  }
                >
                  {hub.city}
                  {hub.isHq && (
                    <span className="hidden sm:inline text-[#EED296] font-medium">
                      {' '}
                      · National HQ
                    </span>
                  )}
                </span>
              </button>
            </div>
          );
        })}

        {/* FLOATING COUNTRY-TO-BRAND REVEAL PANEL (International Stages) */}
        <div
          onMouseEnter={() => {
            pointerOverPanelRef.current = true;
            cancelPendingClear();
          }}
          onMouseLeave={() => {
            pointerOverPanelRef.current = false;
            if (!isTouchPinnedRef.current) {
              scheduleClearHover();
            }
          }}
          style={{
            ['--ri-panel-left' as string]: `${panelLeftPct.toFixed(1)}%`,
            ['--ri-panel-top' as string]: `${panelTopPct.toFixed(1)}%`,
          }}
          className={`z-30 transition-[opacity,transform] duration-200 ease-out
            absolute left-1/2 -translate-x-1/2 bottom-5 w-[calc(100%-2rem)] max-w-[300px]
            md:left-[var(--ri-panel-left)] md:top-[var(--ri-panel-top)] md:bottom-auto md:translate-x-0 md:w-[276px]
            ${
              activeOrigin
                ? 'opacity-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 translate-y-2 pointer-events-none'
            }`}
        >
          {displayedOrigin && (
            <div className="rounded-[6px] bg-[#FFFDF9] text-[#231510] border border-[#C49A52]/75 shadow-[0_24px_48px_-14px_rgba(12,4,6,0.72)] overflow-hidden">
              <div
                className="h-1 w-full"
                style={{ backgroundColor: displayedOrigin.highlightColor }}
              />
              <div className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2.5 pb-2.5 border-b border-[#C49A52]/28">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CountryFlag
                      countryId={displayedOrigin.id}
                      label={displayedOrigin.countryLabel}
                      className="w-7 h-4.5 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7B1E2E] truncate">
                        {displayedOrigin.regionLabel}
                      </p>
                      <h3 className="font-display text-lg font-semibold leading-tight text-[#231510]">
                        {displayedOrigin.countryLabel}
                      </h3>
                    </div>
                  </div>
                  {isTouchPinned && (
                    <button
                      type="button"
                      onClick={() => applyActiveOrigin(null, false)}
                      aria-label="Close country information"
                      className="p-1 -mr-1 text-[#5F5047] hover:text-[#231510] cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" strokeWidth={1.7} />
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="font-sans text-[10px] font-medium uppercase tracking-[0.13em] text-[#5F5047]">
                    Sourced {displayedOrigin.brands.length === 1 ? 'Brand' : 'Brands'}
                  </p>
                  <ul className="space-y-1.5">
                    {displayedOrigin.brands.map(({ brand, productCount }) => (
                      <li key={brand.slug}>
                        <a
                          href={`/our-products/${brand.slug}/`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/our-products/${brand.slug}/`);
                          }}
                          className="group flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-[4px] bg-[#F6EFE4] border border-[#C49A52]/28 hover:border-[#5A1522]/55 transition-colors"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {brand.logo ? (
                              <div className="w-11 h-7 rounded-[3px] bg-[#FFFFFF] border border-[#C49A52]/25 px-1 flex items-center justify-center shrink-0">
                                <BrandLogoImage
                                  src={brand.logo}
                                  alt={`${brand.name} logo`}
                                  framedSizeClass="h-5"
                                  imgClassName="max-h-5 max-w-full w-auto h-auto object-contain"
                                />
                              </div>
                            ) : null}
                            <div className="min-w-0">
                              <p className="font-sans text-[13px] font-semibold text-[#231510] group-hover:text-[#5A1522] transition-colors truncate">
                                {brand.name}
                              </p>
                              <p className="font-sans text-[11px] text-[#5F5047] tabular-nums truncate">
                                {productCount} {productCount === 1 ? 'Product' : 'Products'}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            className="w-3.5 h-3.5 text-[#C49A52] group-hover:text-[#5A1522] group-hover:translate-x-0.5 transition-[color,transform] duration-200 shrink-0"
                            strokeWidth={1.7}
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FLOATING VERIFIED INDIAN OFFICE DETAIL CARD (Stages 04–05) */}
        {activeIndiaHub && (
          <div className="z-30 absolute left-1/2 -translate-x-1/2 bottom-5 md:left-auto md:right-8 md:translate-x-0 md:top-28 md:bottom-auto w-[calc(100%-2rem)] max-w-[300px] md:w-[290px]">
            <div className="rounded-[6px] bg-[#FFFDF9] text-[#231510] border border-[#C49A52]/80 shadow-[0_24px_48px_-14px_rgba(12,4,6,0.72)] overflow-hidden">
              <div
                className="h-1 w-full"
                style={{
                  backgroundColor: activeIndiaHub.isHq ? '#4B101D' : '#C49A52',
                }}
              />
              <div className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#C49A52]/28">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#7B1E2E] shrink-0" strokeWidth={1.8} />
                      <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7B1E2E]">
                        {activeIndiaHub.isHq ? 'National Headquarters' : 'Distribution Office'}
                      </p>
                    </div>
                    <h3 className="font-display text-xl font-semibold leading-tight text-[#231510]">
                      {activeIndiaHub.city}
                      {activeIndiaHub.alternateName ? ` (${activeIndiaHub.alternateName})` : ''}
                    </h3>
                    <p className="font-sans text-[11.5px] text-[#5F5047]">{activeIndiaHub.state}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => applyActiveIndiaHub(null)}
                    aria-label="Close office information"
                    className="p-1 -mr-1 text-[#5F5047] hover:text-[#231510] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" strokeWidth={1.7} />
                  </button>
                </div>
                <p className="font-sans text-[12px] leading-relaxed text-[#3B251E]/90">
                  {activeIndiaHub.detail}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Quiet unboxed illustrative-representation attribution shown only during Stage 05 Logistics Fleet */}
        {activeChapterId === 'fleet' && (
          <p className="pointer-events-none absolute bottom-3.5 sm:bottom-5 inset-x-4 z-20 text-center font-sans text-[10px] sm:text-[10.5px] tracking-[0.04em] text-[#F4EBDD]/82 [text-shadow:0_1px_12px_rgba(20,4,8,0.95)]">
            Illustrative vehicle movement representing pan-India distribution from verified offices
          </p>
        )}
      </div>
    </div>
  );
}
