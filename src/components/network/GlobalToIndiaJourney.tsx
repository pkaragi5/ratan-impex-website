import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowRight, Compass, Ship, X } from 'lucide-react';
import {
  BRAND_ORIGIN_GROUPS,
  HYDERABAD_DESTINATION,
  type BrandOriginGroup,
} from '../../data/distributionOrigins';
import { createGlobeTextures, type GlobeTextureSet } from './globeTextures';
import { createCargoVesselAssembly } from './cargoVesselMesh';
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
  id: 'origins' | 'shipping' | 'india-focus';
  num: string;
  label: string;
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
    kicker: 'SCROLL-CONTROLLED OCEAN TRANSIT',
    headline: 'Six Trade Routes Converging on India.',
    caption:
      'Cargo vessels sailing from Poland, Ukraine, Dubai (UAE), Oman, Thailand, and Malaysia along international sea lanes toward Indian coasts.',
    targetProgress: 0.44,
  },
  {
    id: 'india-focus',
    num: '03',
    label: 'Arrival in India',
    kicker: 'DESTINATION SUBCONTINENT',
    headline: 'Every Global Corridor Anchored in India.',
    caption:
      'International consignments arriving across India’s western and eastern maritime gateways into our central hub.',
    targetProgress: 0.94,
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
    startP: 0.07,
    endP: 0.62,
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
    startP: 0.13,
    endP: 0.68,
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
    startP: 0.19,
    endP: 0.64,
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
    startP: 0.24,
    endP: 0.7,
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
    startP: 0.28,
    endP: 0.74,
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
    startP: 0.32,
    endP: 0.78,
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

// Smart per-location screen offsets so none of the six labels collide on desktop or mobile
const ORIGIN_LABEL_OFFSETS_DESKTOP: Record<string, string> = {
  poland: 'translate(-108%, -125%)',
  ukraine: 'translate(14%, -115%)',
  'uae-dubai': 'translate(-112%, -115%)',
  oman: 'translate(12%, 22%)',
  thailand: 'translate(14%, -110%)',
  malaysia: 'translate(-108%, 24%)',
};

const ORIGIN_LABEL_OFFSETS_MOBILE: Record<string, string> = {
  poland: 'translate(-92%, -148%)',
  ukraine: 'translate(10%, -105%)',
  'uae-dubai': 'translate(-106%, -125%)',
  oman: 'translate(-104%, 38%)',
  thailand: 'translate(-102%, -155%)',
  malaysia: 'translate(-92%, 118%)',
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
 * - p = 0.00: Dominant stationary Earth framing India + all 6 sourcing locations together.
 * - p = 0.08 -> 0.72: Smooth orbital descent over the six international shipping corridors.
 * - p = 0.72 -> 1.00: Smooth zoom directly onto India on the photorealistic 3D Earth.
 */
function evaluateOrbitalCamera(
  p: number,
  aspect: number,
  outPos: THREE.Vector3,
  outLook: THREE.Vector3,
) {
  const portraitScale = aspect < 0.98 ? 0.98 / Math.max(0.45, aspect) : 1.0;
  const mobileBlend = THREE.MathUtils.clamp((0.98 - aspect) / 0.52, 0, 1);

  const tRoutes = THREE.MathUtils.smoothstep(p, 0.08, 0.62);
  const tIndiaFocus = THREE.MathUtils.smoothstep(p, 0.56, 1.0);

  // Smooth curved orbital trajectory over stationary Earth directly toward India
  const stage1Lng = THREE.MathUtils.lerp(STAGE1_CAM_LNG, 63.2, mobileBlend);
  const lat =
    STAGE1_CAM_LAT +
    (21.0 - STAGE1_CAM_LAT) * tRoutes +
    (20.6 - 21.0) * tIndiaFocus;

  const lng =
    stage1Lng +
    (68.8 - stage1Lng) * tRoutes +
    (77.8 - 68.8) * tIndiaFocus;

  // Stage 1 fills ~85% desktop height & fits full hemisphere with all 6 origins on mobile;
  // Stage 3 zooms in close so India dominates the frame crisply on the intact 3D Earth
  const distDesktop =
    6.48 +
    (5.05 - 6.48) * tRoutes +
    (3.94 - 5.05) * tIndiaFocus;

  const distMobile =
    12.75 +
    (8.6 - 12.75) * tRoutes +
    (6.15 - 8.6) * tIndiaFocus;

  const baseDist =
    aspect < 0.98
      ? THREE.MathUtils.lerp(distDesktop, distMobile, mobileBlend)
      : distDesktop;

  latLngToVector3(lat, lng, baseDist, outPos);

  outLook.set(0, 0, 0);
  if (portraitScale > 1.1) {
    // Keep top mobile header clear of the Earth limb across the scroll
    const mobileHeaderShift = 0.36 * (1 - tIndiaFocus * 0.52);
    outLook.addScaledVector(_upAxis, mobileHeaderShift);
  }
  if (tIndiaFocus > 0.001) {
    // Frame India slightly centered-to-low so Kashmir sits cleanly beneath the top navbar
    latLngToVector3(21.6, 78.6, GLOBE_RADIUS * 0.85, _vD);
    outLook.lerp(_vD, tIndiaFocus * 0.3);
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

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState<ChapterStep['id']>('origins');

  // Origin inspection state
  const [activeOriginId, setActiveOriginId] = useState<string | null>(null);
  const [isTouchPinned, setIsTouchPinned] = useState(false);
  const [floatingAnchor, setFloatingAnchor] = useState<FloatingAnchor>({
    x: 0.5,
    y: 0.45,
    placeLeft: false,
  });

  // Mutable animation & pointer refs
  const targetScrollProgressRef = useRef(0);
  const smoothScrollProgressRef = useRef(0);
  const activeOriginRef = useRef<string | null>(null);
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
    },
    [cancelPendingClear],
  );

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

  const jumpToChapter = useCallback((targetProgress: number) => {
    const trackEl = trackRef.current;
    if (!trackEl || typeof window === 'undefined') return;
    const rect = trackEl.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const maxScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight);
    const targetY = docTop + maxScroll * THREE.MathUtils.clamp(targetProgress, 0, 1);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, []);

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

    // Cinematic solar + studio lighting calibrated for the Eurasia / Indian Ocean hemisphere
    const sunWorldDir = latLngToVector3(24, 84, 1).normalize();
    const hemiLight = new THREE.HemisphereLight(0xdbe8ff, 0x260c14, 0.58);
    scene.add(hemiLight);

    const sunKeyLight = new THREE.DirectionalLight(0xfff6e8, 2.9);
    sunKeyLight.position.copy(sunWorldDir).multiplyScalar(10);
    scene.add(sunKeyLight);

    const earthshineRim = new THREE.DirectionalLight(0x4c82bd, 0.58);
    earthshineRim.position
      .copy(sunWorldDir)
      .multiplyScalar(-8)
      .add(new THREE.Vector3(0, 2.4, 0));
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
      normalScale: new THREE.Vector2(1.28, 1.28),
      roughnessMap: textures.roughnessTexture,
      roughness: 1.0,
      metalness: 0.06,
      envMapIntensity: 0.6,
    });
    earthMat.onBeforeCompile = (shader) => {
      shader.uniforms.uSunDir = { value: sunWorldDir.clone() };
      shader.uniforms.uNightMap = { value: textures.nightLightsTexture };
      shader.vertexShader =
        'varying vec3 vGlobeWorldNormal;\nvarying vec2 vGlobeUv;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
          #include <begin_vertex>
          vGlobeWorldNormal = normalize(mat3(modelMatrix) * normal);
          vGlobeUv = uv;
          `,
        );
      shader.fragmentShader =
        'uniform vec3 uSunDir;\nuniform sampler2D uNightMap;\nvarying vec3 vGlobeWorldNormal;\nvarying vec2 vGlobeUv;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `
          #include <emissivemap_fragment>
          vec3 wNorm = normalize(vGlobeWorldNormal);
          float sunDot = dot(wNorm, normalize(uSunDir));
          float nightMask = smoothstep(0.14, -0.24, sunDot);
          vec3 nightGlow = texture2D(uNightMap, vGlobeUv).rgb * nightMask * 1.4;
          float twilightBand = exp(-pow((sunDot - 0.01) * 5.6, 2.0)) * 0.14;
          totalEmissiveRadiance += nightGlow + vec3(0.92, 0.42, 0.16) * twilightBand;
          `,
        );
    };
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.name = 'earth_surface';
    globeGroup.add(earthMesh);

    // Floating Atmospheric Cloud Layers (gently thin over India on close approach)
    const cloudShadowGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.004, 64, 48);
    const cloudShadowMat = new THREE.MeshBasicMaterial({
      color: 0x040b14,
      map: textures.cloudTexture,
      transparent: true,
      opacity: 0.18,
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
      opacity: 0.82,
      roughness: 0.94,
      metalness: 0.0,
      depthWrite: false,
      envMapIntensity: 0.22,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudMesh.renderOrder = 2;
    globeGroup.add(cloudMesh);

    // Inner & Outer Rayleigh Atmospheric Scattering Halos
    const innerAtmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.022, 56, 42);
    const innerAtmoMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uSunDir: { value: sunWorldDir.clone() },
        uDaySky: { value: new THREE.Color('#66B5FF') },
        uHorizonCyan: { value: new THREE.Color('#BCE2FF') },
        uNightRim: { value: new THREE.Color('#1B355C') },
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
        uniform vec3 uHorizonCyan;
        uniform vec3 uNightRim;
        varying vec3 vNormalView;
        varying vec3 vWorldNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float ndotv = clamp(dot(vNormalView, viewDir), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 3.4);
          float sunLit = smoothstep(-0.35, 0.55, dot(normalize(vWorldNormal), normalize(uSunDir)));
          vec3 dayCol = mix(uDaySky, uHorizonCyan, pow(1.0 - ndotv, 2.0));
          vec3 col = mix(uNightRim, dayCol, sunLit);
          float alpha = fresnel * mix(0.16, 0.52, sunLit);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const innerAtmoMesh = new THREE.Mesh(innerAtmoGeo, innerAtmoMat);
    innerAtmoMesh.renderOrder = 3;
    globeGroup.add(innerAtmoMesh);

    const outerHaloGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.11, 56, 42);
    const outerHaloMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uSunDir: { value: sunWorldDir.clone() },
        uScatterBlue: { value: new THREE.Color('#4B9BFF') },
        uWarmGold: { value: new THREE.Color('#C49A52') },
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
        uniform vec3 uScatterBlue;
        uniform vec3 uWarmGold;
        varying vec3 vNormalView;
        varying vec3 vWorldNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float rim = clamp(0.66 - dot(-vNormalView, viewDir), 0.0, 1.0);
          float sunLit = smoothstep(-0.4, 0.6, dot(normalize(vWorldNormal), normalize(uSunDir)));
          float intensity = pow(rim, 3.4) * mix(0.12, 0.5, sunLit);
          vec3 col = mix(uScatterBlue, uWarmGold, 0.14);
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
    const markerPedGeo = new THREE.CylinderGeometry(0.0085, 0.014, 0.032, 14);
    const markerCoreGeo = new THREE.SphereGeometry(0.022, 18, 18);
    const markerHitGeo = new THREE.SphereGeometry(0.145, 12, 12);
    const markerHitMat = new THREE.MeshBasicMaterial({ visible: false });

    const markerEntries: Array<{
      origin: BrandOriginGroup;
      worldPosLocal: THREE.Vector3;
      group: THREE.Group;
      pedMat: THREE.MeshStandardMaterial;
      coreMat: THREE.MeshStandardMaterial;
      ringMat: THREE.MeshBasicMaterial;
      hitMesh: THREE.Mesh;
    }> = [];

    const globeRaycastTargets: THREE.Object3D[] = [earthMesh];

    for (const origin of BRAND_ORIGIN_GROUPS) {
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
        worldPosLocal: pos.clone(),
        group,
        pedMat,
        coreMat,
        ringMat,
        hitMesh,
      });
    }

    // -------------------------------------------------------------------------
    // SIX SEPARATE INTERNATIONAL SHIPPING ROUTES & SIX 3D CARGO VESSELS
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

    const routeEntries: Array<{
      seed: OriginRouteSeed;
      feeder: { geo: THREE.TubeGeometry; mat: THREE.MeshBasicMaterial } | null;
      seaCurve: THREE.CatmullRomCurve3;
      seaGeo: THREE.TubeGeometry;
      seaMat: THREE.MeshStandardMaterial;
      arrival: { geo: THREE.TubeGeometry; mat: THREE.MeshBasicMaterial };
      vessel: ReturnType<typeof createCargoVesselAssembly>;
    }> = [];

    for (const seed of SIX_INTERNATIONAL_ROUTES) {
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
        feeder,
        seaCurve,
        seaGeo,
        seaMat,
        arrival: { geo: arrivalGeo, mat: arrivalMat },
        vessel,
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
      if (p < 0.72) {
        const { originId, anchor } = pickGlobeOrigin(e.clientX, e.clientY);
        renderer.domElement.style.cursor = originId
          ? 'pointer'
          : p < 0.08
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
      if (p < 0.72) {
        const { originId, anchor } = pickGlobeOrigin(e.clientX, e.clientY);
        if (originId) {
          if (anchor) setFloatingAnchor(anchor);
          applyActiveOrigin(originId, true);
        } else if (isTouchPinnedRef.current) {
          applyActiveOrigin(null, false);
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
        p < 0.1
          ? 'origins'
          : p < 0.76
            ? 'shipping'
            : 'india-focus';
      if (nextChapter !== lastChapterState) {
        lastChapterState = nextChapter;
        setActiveChapterId(nextChapter);
      }

      // 2. Hero Header vs Chapter Kicker Cross-Fade
      const heroEl = heroHeaderRef.current;
      if (heroEl) {
        const heroVis = 1 - THREE.MathUtils.smoothstep(p, 0.03, 0.11);
        heroEl.style.opacity = heroVis.toFixed(3);
        heroEl.style.transform = `translate3d(0, ${(-(1 - heroVis) * 20).toFixed(1)}px, 0)`;
        heroEl.style.pointerEvents = heroVis > 0.25 ? 'auto' : 'none';
      }
      const bannerEl = chapterBannerRef.current;
      if (bannerEl) {
        const bannerVis = THREE.MathUtils.smoothstep(p, 0.08, 0.16);
        bannerEl.style.opacity = bannerVis.toFixed(3);
        bannerEl.style.transform = `translate3d(0, ${((1 - bannerVis) * 14).toFixed(1)}px, 0)`;
      }

      // 3. Camera-Only Continuous Orbital Zoom (Earth Remains Strictly Stationary!)
      const aspect = mountEl.clientHeight > 0 ? mountEl.clientWidth / mountEl.clientHeight : 1.6;
      evaluateOrbitalCamera(p, aspect, _vB, _vC);

      if (p >= 0.07) {
        userOrbitedStage1 = false;
        targetCameraLatLngRef.current = null;
      }

      controls.enabled = p < 0.07;
      if (p < 0.07) {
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
          camera.position.lerp(_vB, snapImmediate ? 1 : 1 - Math.exp(-14 * dt));
          controls.target.copy(_vC);
          camera.lookAt(_vC);
        }
      } else {
        const blendFactor = THREE.MathUtils.smoothstep(p, 0.07, 0.14);
        camera.position.lerp(
          _vB,
          snapImmediate ? 1 : Math.max(blendFactor, 1 - Math.exp(-18 * dt)),
        );
        camera.lookAt(_vC);
      }

      // 4. Keep Earth Completely Solid & Photorealistic; Gently Part Clouds as India Fills Frame
      const cloudThin = 1 - THREE.MathUtils.smoothstep(p, 0.58, 0.92) * 0.62;
      cloudMat.opacity = 0.82 * cloudThin;
      cloudShadowMat.opacity = 0.18 * cloudThin;

      // Subtle marker prominence (keep markers visible throughout; slightly smaller during deep India zoom)
      const currentActiveOrigin = activeOriginRef.current;
      const zoomScaleComp = THREE.MathUtils.lerp(1.0, 0.78, THREE.MathUtils.smoothstep(p, 0.6, 1.0));
      for (const entry of markerEntries) {
        const isActive = entry.origin.id === currentActiveOrigin;
        const targetScale = (isActive ? 1.48 : 1.0) * zoomScaleComp;
        entry.group.scale.setScalar(
          THREE.MathUtils.damp(entry.group.scale.x, targetScale, 11, dt),
        );
        entry.ringMat.opacity = isActive ? 1.0 : 0.82;
      }

      // India Destination Beacon gentle pulse
      hydGlobeGroup.scale.setScalar(THREE.MathUtils.lerp(1.0, 0.86, THREE.MathUtils.smoothstep(p, 0.65, 1.0)));
      if (!prefersReducedMotion) {
        const pulsePhase = (elapsed * 0.45) % 1;
        hydPulseRing.scale.set(1 + pulsePhase * 2.4, 1, 1 + pulsePhase * 2.4);
        hydPulseMat.opacity = (1 - pulsePhase) * (1 - pulsePhase) * 0.6;
      } else {
        hydPulseMat.opacity = 0;
      }

      // 5. SIX PROGRESSIVE INTERNATIONAL SHIPPING ROUTES & SIX 3D CARGO VESSELS
      const shipZoomScale = THREE.MathUtils.lerp(1.0, 0.68, THREE.MathUtils.smoothstep(p, 0.58, 0.96));

      for (const entry of routeEntries) {
        const { seed, feeder, seaCurve, seaGeo, seaMat, arrival, vessel } = entry;
        const routeSpan = Math.max(0.01, seed.endP - seed.startP);
        const rawT = THREE.MathUtils.clamp((p - seed.startP) / routeSpan, 0, 1);

        // Smooth S-curve inside each route window for luxurious nautical cadence
        const routeT = rawT * rawT * (3 - 2 * rawT);

        // 5a. Overland / port-exit feeder segment (first 18% of route progress)
        if (feeder) {
          const feederT = THREE.MathUtils.smoothstep(routeT, 0.0, 0.18);
          feeder.geo.setDrawRange(0, Math.floor(feederT * totalFeederIndices));
          feeder.mat.opacity = 0.74 * THREE.MathUtils.smoothstep(routeT, 0.0, 0.05);
        }

        // 5b. Primary oceanic shipping lane (strictly coordinated with cargo vessel travel!)
        const seaStart = feeder ? 0.14 : 0.0;
        const seaT = THREE.MathUtils.clamp((routeT - seaStart) / (0.94 - seaStart), 0, 1);
        const seaDrawCount = Math.floor(seaT * totalSeaIndices);
        seaGeo.setDrawRange(0, seaDrawCount);
        seaMat.opacity = 0.9 * THREE.MathUtils.smoothstep(seaT, 0.0, 0.04);

        // 5c. Final coastal-to-India convergence trace on arrival
        const arrivalT = THREE.MathUtils.smoothstep(routeT, 0.86, 1.0);
        arrival.geo.setDrawRange(0, Math.floor(arrivalT * totalArrivalIndices));
        arrival.mat.opacity = 0.78 * THREE.MathUtils.smoothstep(arrivalT, 0.0, 0.15);

        // 5d. Dedicated 3D Cargo Vessel sailing forward at the leading edge of its sea lane
        const shipAppear = THREE.MathUtils.smoothstep(seaT, 0.02, 0.1);
        // Settle softly as India becomes the serene final close-up focus (p > 0.88)
        const shipArrivalDock = 1 - THREE.MathUtils.smoothstep(p, 0.86, 0.97);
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

      // Render WebGL Frame
      renderer.render(scene, camera);

      // 6. Synchronize Projected DOM Labels (Zero React Re-renders Per Frame!)
      globeGroup.updateMatrixWorld(true);
      const cw = mountEl.clientWidth;
      const ch = mountEl.clientHeight;

      // 6a. Six Sourcing Location Micro-Labels
      const isCompactViewport = cw < 640;
      const offsetTable = isCompactViewport
        ? ORIGIN_LABEL_OFFSETS_MOBILE
        : ORIGIN_LABEL_OFFSETS_DESKTOP;
      const originLabelsGlobalFade = 1 - THREE.MathUtils.smoothstep(p, 0.72, 0.88);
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
          const marginX = isCompactViewport ? 14 : 44;
          const topBound = isCompactViewport ? 142 : 94;
          const bottomBound = ch - (isCompactViewport ? 134 : 112);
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

      // 6b. India Destination Tag
      const hydGlobeTag = hyderabadGlobeTagRef.current;
      if (hydGlobeTag) {
        _vA.copy(hyderabadGlobePos).applyMatrix4(globeGroup.matrixWorld);
        _vNormal.copy(_vA).sub(globeGroup.position).normalize();
        _vCamDir.copy(camera.position).sub(globeGroup.position).normalize();
        const facing = _vNormal.dot(_vCamDir);
        const tagAlpha = THREE.MathUtils.smoothstep(facing, 0.18, 0.36);
        if (tagAlpha > 0.02) {
          _vProj.copy(_vA).project(camera);
          const px = (_vProj.x * 0.5 + 0.5) * cw;
          const py = (-_vProj.y * 0.5 + 0.5) * ch;
          hydGlobeTag.style.opacity = tagAlpha.toFixed(3);
          const hydOffset = isCompactViewport
            ? 'translate(-50%, 32%)'
            : 'translate(-50%, -145%)';
          hydGlobeTag.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) ${hydOffset}`;
        } else {
          hydGlobeTag.style.opacity = '0';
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
        entry.arrival.geo.dispose();
        entry.arrival.mat.dispose();
        entry.vessel.dispose();
      }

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
      markerPedGeo.dispose();
      markerCoreGeo.dispose();
      markerHitGeo.dispose();
      markerHitMat.dispose();
      for (const m of markerEntries) {
        m.pedMat.dispose();
        m.coreMat.dispose();
        m.ringMat.dispose();
      }
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, [applyActiveOrigin, cancelPendingClear, scheduleClearHover]);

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
      className="relative -mt-16 sm:-mt-[74px] lg:-mt-[82px] h-[420vh] w-full bg-[#340A13]"
    >
      {/* PINNED FULL-VIEWPORT 3D EARTH CINEMA STAGE */}
      <div
        ref={stageRef}
        className="sticky top-0 h-[100svh] w-full overflow-hidden select-none bg-[#340A13]"
      >
        {/* Subtle atmospheric radial sheen for cinematic depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 72% 54% at 50% 52%, rgba(94,22,38,0.36) 0%, rgba(52,10,19,0) 76%)',
          }}
        />

        {/* WebGL Fullscreen Stage Container */}
        <div
          ref={canvasMountRef}
          data-morph-id="network-globe-stage"
          className="relative z-10 w-full h-full"
          role="img"
          aria-label="Interactive scroll-controlled 3D Earth showing six international sourcing locations in Malaysia, Thailand, Dubai UAE, Oman, Ukraine, and Poland with progressive ocean shipping corridors and cargo vessels converging into India"
        />

        {/* Soft editorial top-left readability scrim so copy stays crisp over sunlit Earth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-[15] w-full sm:w-[460px] lg:w-[500px] h-[270px] sm:h-[360px]"
          style={{
            background:
              'radial-gradient(ellipse 96% 90% at 8% 12%, rgba(28, 6, 11, 0.86) 0%, rgba(28, 6, 11, 0.56) 46%, rgba(28, 6, 11, 0) 78%)',
          }}
        />

        {/* OPENING STAGE 1 HERO HEADER (Desktop: Top-Left Column beside Giant Earth; Mobile: Compact Top) */}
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

        {/* CHAPTER KICKER BANNER (Stages 02–03 Top Left Editorial Framing) */}
        <div
          ref={chapterBannerRef}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute top-20 sm:top-24 left-4 sm:left-8 lg:left-10 z-20 max-w-[300px] sm:max-w-[325px] [text-shadow:0_2px_20px_rgba(20,4,8,0.96)]"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              {activeChapterId === 'shipping' ? (
                <Ship className="w-3.5 h-3.5 text-[#E8CD96] shrink-0" strokeWidth={1.7} />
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

        {/* PROJECTED SIX SOURCING LOCATION LABELS (Refined, Clickable, Non-Cluttering) */}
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
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-[3px] border whitespace-nowrap transition-colors cursor-pointer shadow-[0_6px_16px_rgba(18,4,8,0.58)] ${
                  isActive
                    ? 'bg-[#FFFDF9] border-[#DFC28D] text-[#231510]'
                    : 'bg-[#1D060B]/92 border-[#DFC28D]/55 text-[#FFF4DC] hover:border-[#F5DC9D]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: origin.highlightColor }}
                />
                <span className="font-sans text-[9.5px] sm:text-[10px] font-medium tracking-[0.08em] uppercase">
                  {origin.shortLabel}
                </span>
              </button>
            </div>
          );
        })}

        {/* PROJECTED INDIA DESTINATION TAG */}
        <div
          ref={hyderabadGlobeTagRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute top-0 left-0 z-20"
        >
          <div className="flex items-center gap-1.5 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-[3px] bg-[#1F080E] border border-[#EED296]/85 shadow-[0_10px_24px_rgba(18,4,8,0.65)] whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F2D184] shrink-0" />
            <span className="font-sans text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#FFF4DC]">
              India<span className="hidden sm:inline"> · Destination</span>
            </span>
          </div>
        </div>

        {/* FLOATING COUNTRY-TO-BRAND REVEAL PANEL */}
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
            absolute left-1/2 -translate-x-1/2 bottom-24 w-[calc(100%-2rem)] max-w-[300px]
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

        {/* BOTTOM DOCK — SIX SOURCING ORIGINS SELECTOR + THREE-STAGE CHAPTER SCRUBBER */}
        <div className="absolute bottom-3 sm:bottom-5 inset-x-0 z-30 px-4 sm:px-6 pointer-events-none flex flex-col items-center gap-2">
          {activeChapterId !== 'india-focus' && (
            <div
              role="group"
              aria-label="Inspect sourcing origin on globe"
              className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-5 gap-y-1 px-3 py-1 rounded-[5px] bg-[#21070D] border border-[#C49A52]/30"
            >
              {BRAND_ORIGIN_GROUPS.map((origin) => {
                const active = activeOriginId === origin.id;
                return (
                  <button
                    key={origin.id}
                    type="button"
                    onMouseEnter={() => {
                      if (!isTouchPinnedRef.current) focusOrigin(origin, false);
                    }}
                    onMouseLeave={() => {
                      if (!isTouchPinnedRef.current) scheduleClearHover();
                    }}
                    onClick={() => {
                      if (active && isTouchPinned) {
                        applyActiveOrigin(null, false);
                      } else {
                        focusOrigin(origin, true);
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 min-h-[36px] px-1 text-[11.5px] sm:text-[12px] font-sans tracking-[0.03em] border-b transition-colors cursor-pointer ${
                      active
                        ? 'text-[#FFF9F0] border-[#DFC28D] font-medium'
                        : 'text-[#F6EFE4]/84 border-transparent hover:text-[#DFC28D]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: origin.highlightColor }}
                    />
                    <span>{origin.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Continuous Scroll Chapter Scrubber */}
          <nav
            aria-label="International sourcing journey chapters"
            className="pointer-events-auto flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 rounded-[5px] border bg-[#1D060B] border-[#C49A52]/35 text-[#F4EBDD]"
          >
            {CHAPTER_STEPS.map((step) => {
              const active = step.id === activeChapterId;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => jumpToChapter(step.targetProgress)}
                  className={`min-h-[36px] px-2.5 sm:px-3.5 py-1 rounded-[3px] font-sans text-[10.5px] sm:text-[11px] tracking-[0.04em] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#DFC28D] text-[#231510] font-semibold'
                      : 'text-[#F4EBDD]/78 hover:text-[#DFC28D]'
                  }`}
                >
                  <span className="hidden sm:inline">{step.num}. </span>
                  {step.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
