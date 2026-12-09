import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { feature } from 'topojson-client';
import countriesAtlas from 'world-atlas/countries-110m.json';
import { Pause, Play, RotateCcw, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import {
  BRAND_ORIGIN_GROUPS,
  HYDERABAD_DESTINATION,
  ORIGIN_ISO_IDS,
  type BrandOriginGroup,
  type GeoPoint,
} from '../data/distributionOrigins';

interface DistributionGlobeProps {
  selectedOriginId: string | null;
  onSelectOrigin: (originId: string | null) => void;
  onSelectBrand: (brandSlug: string) => void;
}

interface ProjectedLabelState {
  id: string;
  label: string;
  sublabel?: string;
  isDestination: boolean;
  x: number;
  y: number;
  visible: boolean;
  opacity: number;
}

const GLOBE_RADIUS = 1.05;
const UP_VECTOR = new THREE.Vector3(0, 1, 0);

// Pre-allocated scratch math objects for zero-GC render loop
const _scratchPos = new THREE.Vector3();
const _scratchDir = new THREE.Vector3();
const _scratchScale = new THREE.Vector3();
const _scratchQuat = new THREE.Quaternion();
const _scratchMat = new THREE.Matrix4();
const _scratchProj = new THREE.Vector3();
const _scratchCamNormal = new THREE.Vector3();
const _scratchMarkerWorld = new THREE.Vector3();
const _scratchTargetPos = new THREE.Vector3();
const _scratchColor = new THREE.Color();

function latLngToVector3(lat: number, lng: number, radius: number, out = new THREE.Vector3()): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lng);
  const sinPhi = Math.sin(phi);
  out.set(
    radius * sinPhi * Math.cos(theta),
    radius * Math.cos(phi),
    -radius * sinPhi * Math.sin(theta),
  );
  return out;
}

function createGreatCircleCurve(from: GeoPoint, to: GeoPoint, radius: number): THREE.CatmullRomCurve3 {
  const start = latLngToVector3(from.lat, from.lng, 1).normalize();
  const end = latLngToVector3(to.lat, to.lng, 1).normalize();
  const angle = start.angleTo(end);
  const arcPeak = THREE.MathUtils.clamp(angle * 0.24, 0.09, 0.28);

  const points: THREE.Vector3[] = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const interp = new THREE.Vector3().copy(start).lerp(end, t).normalize();
    const elevation = radius + 0.006 + Math.sin(t * Math.PI) * arcPeak;
    points.push(interp.multiplyScalar(elevation));
  }
  return new THREE.CatmullRomCurve3(points);
}

type RingCoords = number[][];

function normalizeRingForEquirectangular(ring: RingCoords, isAntarctica: boolean): RingCoords[] {
  if (ring.length === 0) return [];

  if (isAntarctica) {
    const out: RingCoords = [];
    for (let i = 0; i < ring.length; i++) {
      const [lng, lat] = ring[i];
      if (i > 0 && Math.abs(lng - ring[i - 1][0]) > 180) {
        const prevLng = ring[i - 1][0];
        if (prevLng > 0) {
          out.push([180, -90], [-180, -90]);
        } else {
          out.push([-180, -90], [180, -90]);
        }
      }
      out.push([lng, lat]);
    }
    return [out];
  }

  // Unwrap longitudes relative to previous vertex so cross-antimeridian polygons don't stripe
  const unwrapped: RingCoords = [[ring[0][0], ring[0][1]]];
  let minLng = ring[0][0];
  let maxLng = ring[0][0];

  for (let i = 1; i < ring.length; i++) {
    let lng = ring[i][0];
    const prev = unwrapped[i - 1][0];
    while (lng - prev > 180) lng -= 360;
    while (lng - prev < -180) lng += 360;
    minLng = Math.min(minLng, lng);
    maxLng = Math.max(maxLng, lng);
    unwrapped.push([lng, ring[i][1]]);
  }

  const results: RingCoords[] = [unwrapped];
  if (minLng < -180) {
    results.push(unwrapped.map(([lng, lat]) => [lng + 360, lat]));
  }
  if (maxLng > 180) {
    results.push(unwrapped.map(([lng, lat]) => [lng - 360, lat]));
  }
  return results;
}

function tracePolygonRings(
  ctx: CanvasRenderingContext2D,
  coordinates: RingCoords[],
  width: number,
  height: number,
  isAntarctica: boolean,
) {
  for (const rawRing of coordinates) {
    const unwrappedRings = normalizeRingForEquirectangular(rawRing, isAntarctica);
    for (const ring of unwrappedRings) {
      if (ring.length < 2) continue;
      for (let i = 0; i < ring.length; i++) {
        const x = ((ring[i][0] + 180) / 360) * width;
        const y = ((90 - ring[i][1]) / 180) * height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }
  }
}

interface EarthTexturesBundle {
  albedoTexture: THREE.CanvasTexture;
  roughnessTexture: THREE.CanvasTexture;
  highlightMaskTexture: THREE.CanvasTexture;
}

function buildEarthTextures(width: number, height: number, maxAnisotropy: number): EarthTexturesBundle {
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = width;
  albedoCanvas.height = height;
  const albedoCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const roughCtx = roughCanvas.getContext('2d')!;

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = width;
  maskCanvas.height = height;
  const maskCtx = maskCanvas.getContext('2d')!;

  // 1. Ocean base (warm parchment ivory matching Ratan Impex editorial palette)
  const oceanGrad = albedoCtx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#EEE3D3');
  oceanGrad.addColorStop(0.5, '#F6EFE4');
  oceanGrad.addColorStop(1, '#EEE3D3');
  albedoCtx.fillStyle = oceanGrad;
  albedoCtx.fillRect(0, 0, width, height);

  // Ocean roughness: softly matte parchment satin (~0.58)
  roughCtx.fillStyle = 'rgb(148, 148, 148)';
  roughCtx.fillRect(0, 0, width, height);

  // Highlight mask base: pure black
  maskCtx.fillStyle = '#000000';
  maskCtx.fillRect(0, 0, width, height);

  // Subtle editorial 15° latitude / longitude graticule on ocean
  albedoCtx.strokeStyle = 'rgba(140, 107, 53, 0.16)';
  albedoCtx.lineWidth = Math.max(1, width / 1800);
  for (let lng = -165; lng <= 180; lng += 15) {
    const x = ((lng + 180) / 360) * width;
    albedoCtx.beginPath();
    albedoCtx.moveTo(x, 0);
    albedoCtx.lineTo(x, height);
    albedoCtx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * height;
    albedoCtx.beginPath();
    albedoCtx.moveTo(0, y);
    albedoCtx.lineTo(width, y);
    albedoCtx.stroke();
  }
  // Slightly crisper equator hairline
  albedoCtx.strokeStyle = 'rgba(140, 107, 53, 0.28)';
  albedoCtx.beginPath();
  albedoCtx.moveTo(0, height / 2);
  albedoCtx.lineTo(width, height / 2);
  albedoCtx.stroke();

  // 2. Parse Natural Earth 110m countries from bundled world-atlas TopoJSON
  const topo = countriesAtlas as unknown as Parameters<typeof feature>[0];
  const countriesObj = (countriesAtlas as { objects: { countries: Parameters<typeof feature>[1] } }).objects
    .countries;
  const geo = feature(topo, countriesObj);

  if (geo.type === 'FeatureCollection') {
    for (const feat of geo.features) {
      if (!feat.geometry) continue;
      const isoId = String(feat.id ?? '').padStart(3, '0');
      const isAntarctica = isoId === '010';
      const isOrigin = ORIGIN_ISO_IDS.has(isoId);
      const isIndia = isoId === HYDERABAD_DESTINATION.isoNumericId;

      const polygons =
        feat.geometry.type === 'Polygon'
          ? [feat.geometry.coordinates]
          : feat.geometry.type === 'MultiPolygon'
            ? feat.geometry.coordinates
            : [];

      if (polygons.length === 0) continue;

      // Draw on Albedo
      albedoCtx.beginPath();
      for (const poly of polygons) {
        tracePolygonRings(albedoCtx, poly, width, height, isAntarctica);
      }

      if (isOrigin) {
        albedoCtx.fillStyle = '#C6A46A';
        albedoCtx.strokeStyle = '#8C6B35';
        albedoCtx.lineWidth = Math.max(1.3, width / 920);
      } else if (isIndia) {
        albedoCtx.fillStyle = '#42121F';
        albedoCtx.strokeStyle = '#C6A46A';
        albedoCtx.lineWidth = Math.max(1.5, width / 820);
      } else {
        albedoCtx.fillStyle = '#DFD0BC';
        albedoCtx.strokeStyle = 'rgba(138, 114, 92, 0.45)';
        albedoCtx.lineWidth = Math.max(0.85, width / 1500);
      }
      albedoCtx.fill();
      albedoCtx.stroke();

      // Matte land roughness (~0.86)
      roughCtx.beginPath();
      for (const poly of polygons) {
        tracePolygonRings(roughCtx, poly, width, height, isAntarctica);
      }
      roughCtx.fillStyle = 'rgb(220, 220, 220)';
      roughCtx.fill();

      // Highlight Mask (R = origin country fill, G = India fill, B = crisp origin/India edge)
      if (isOrigin || isIndia) {
        maskCtx.beginPath();
        for (const poly of polygons) {
          tracePolygonRings(maskCtx, poly, width, height, isAntarctica);
        }
        if (isOrigin) {
          maskCtx.fillStyle = 'rgb(255, 0, 0)';
          maskCtx.strokeStyle = 'rgb(255, 0, 255)';
          maskCtx.lineWidth = Math.max(2.0, width / 650);
        } else {
          maskCtx.fillStyle = 'rgb(0, 255, 0)';
          maskCtx.strokeStyle = 'rgb(0, 255, 255)';
          maskCtx.lineWidth = Math.max(2.2, width / 600);
        }
        maskCtx.fill();
        maskCtx.stroke();
      }
    }
  }

  const albedoTexture = new THREE.CanvasTexture(albedoCanvas);
  albedoTexture.colorSpace = THREE.SRGBColorSpace;
  albedoTexture.anisotropy = maxAnisotropy;
  albedoTexture.wrapS = THREE.RepeatWrapping;
  albedoTexture.wrapT = THREE.ClampToEdgeWrapping;

  const roughnessTexture = new THREE.CanvasTexture(roughCanvas);
  roughnessTexture.colorSpace = THREE.NoColorSpace;
  roughnessTexture.anisotropy = maxAnisotropy;
  roughnessTexture.wrapS = THREE.RepeatWrapping;
  roughnessTexture.wrapT = THREE.ClampToEdgeWrapping;

  const highlightMaskTexture = new THREE.CanvasTexture(maskCanvas);
  highlightMaskTexture.colorSpace = THREE.NoColorSpace;
  highlightMaskTexture.anisotropy = maxAnisotropy;
  highlightMaskTexture.wrapS = THREE.RepeatWrapping;
  highlightMaskTexture.wrapT = THREE.ClampToEdgeWrapping;

  return { albedoTexture, roughnessTexture, highlightMaskTexture };
}

function detectWebGLSupport(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: false };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl2 = canvas.getContext('webgl2');
    const gl = gl2 || canvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftwareGl: false };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

function Fallback2DWorldMap({
  selectedOriginId,
  onSelectOrigin,
}: {
  selectedOriginId: string | null;
  onSelectOrigin: (id: string | null) => void;
}) {
  const width = 960;
  const height = 460;

  const projectPoint = (lat: number, lng: number) => ({
    x: ((lng + 180) / 360) * width,
    y: ((90 - lat) / 180) * height,
  });

  const countryPaths = useMemo(() => {
    const topo = countriesAtlas as unknown as Parameters<typeof feature>[0];
    const countriesObj = (countriesAtlas as { objects: { countries: Parameters<typeof feature>[1] } })
      .objects.countries;
    const geo = feature(topo, countriesObj);
    if (geo.type !== 'FeatureCollection') return [];

    const paths: Array<{ id: string; d: string; isOrigin: boolean; isIndia: boolean }> = [];
    for (const feat of geo.features) {
      if (!feat.geometry) continue;
      const isoId = String(feat.id ?? '').padStart(3, '0');
      const isAntarctica = isoId === '010';
      if (isAntarctica) continue;

      const polygons =
        feat.geometry.type === 'Polygon'
          ? [feat.geometry.coordinates]
          : feat.geometry.type === 'MultiPolygon'
            ? feat.geometry.coordinates
            : [];

      const parts: string[] = [];
      for (const poly of polygons) {
        for (const rawRing of poly) {
          const rings = normalizeRingForEquirectangular(rawRing, false);
          for (const ring of rings) {
            if (ring.length < 2) continue;
            const cmds = ring.map(([lng, lat], idx) => {
              const p = projectPoint(lat, lng);
              return `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            });
            parts.push(`${cmds.join(' ')} Z`);
          }
        }
      }
      if (parts.length > 0) {
        paths.push({
          id: isoId,
          d: parts.join(' '),
          isOrigin: ORIGIN_ISO_IDS.has(isoId),
          isIndia: isoId === HYDERABAD_DESTINATION.isoNumericId,
        });
      }
    }
    return paths;
  }, []);

  const hydPos = projectPoint(
    HYDERABAD_DESTINATION.coordinates.lat,
    HYDERABAD_DESTINATION.coordinates.lng,
  );

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[#F4ECE0] p-4 sm:p-8">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full max-h-[520px] select-none"
        role="img"
        aria-label="Global origins map showing brand origin countries connected to Hyderabad, India"
      >
        <rect width={width} height={height} fill="#FBF3E8" rx="2" stroke="#E5D8C7" />
        {countryPaths.map((c, index) => (
          <path
            key={`${c.id}-${index}`}
            d={c.d}
            fill={c.isIndia ? '#42121F' : c.isOrigin ? '#C6A46A' : '#E2D4C0'}
            stroke={c.isIndia || c.isOrigin ? '#8C6B35' : '#C8B69F'}
            strokeWidth={c.isIndia || c.isOrigin ? 1 : 0.6}
          />
        ))}

        {BRAND_ORIGIN_GROUPS.map((origin) => {
          const start = projectPoint(origin.coordinates.lat, origin.coordinates.lng);
          const midX = (start.x + hydPos.x) / 2;
          const midY = Math.min(start.y, hydPos.y) - 34;
          const active = selectedOriginId === origin.id;
          return (
            <g key={origin.id}>
              <path
                d={`M ${start.x} ${start.y} Q ${midX} ${midY} ${hydPos.x} ${hydPos.y}`}
                fill="none"
                stroke={active ? '#42121F' : '#8C6B35'}
                strokeWidth={active ? 2 : 1.3}
                strokeOpacity={active ? 0.95 : 0.7}
                strokeDasharray="4 4"
              />
              <circle
                cx={start.x}
                cy={start.y}
                r={active ? 6 : 4.5}
                fill={active ? '#42121F' : '#8C6B35'}
                stroke="#FFFDF9"
                strokeWidth="1.5"
                className="cursor-pointer"
                onClick={() => onSelectOrigin(active ? null : origin.id)}
              />
              <text
                x={start.x}
                y={start.y - 10}
                textAnchor="middle"
                fill="#260B13"
                fontSize="10"
                fontWeight="500"
                fontFamily="Figtree, sans-serif"
              >
                {origin.shortLabel}
              </text>
            </g>
          );
        })}

        <circle cx={hydPos.x} cy={hydPos.y} r="13" fill="rgba(66,18,31,0.16)" />
        <circle cx={hydPos.x} cy={hydPos.y} r="5.5" fill="#42121F" stroke="#FAF7F2" strokeWidth="2" />
        <text
          x={hydPos.x + 12}
          y={hydPos.y + 4}
          fill="#260B13"
          fontSize="11"
          fontWeight="600"
          fontFamily="Figtree, sans-serif"
        >
          Hyderabad, India
        </text>
      </svg>
    </div>
  );
}

export function DistributionGlobe({
  selectedOriginId,
  onSelectOrigin,
  onSelectBrand,
}: DistributionGlobeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const webglCheck = useMemo(() => detectWebGLSupport(), []);
  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  const [contextLost, setContextLost] = useState(false);
  const [isPaused, setIsPaused] = useState(prefersReducedMotion);
  const [projectedLabels, setProjectedLabels] = useState<ProjectedLabelState[]>([]);
  const [activeStageIndex, setActiveStageIndex] = useState(prefersReducedMotion ? 5 : 0);

  // Refs synced to animation loop without re-creating the Three.js scene
  const selectedOriginRef = useRef<string | null>(selectedOriginId);
  selectedOriginRef.current = selectedOriginId;

  const isPausedRef = useRef<boolean>(isPaused);
  isPausedRef.current = isPaused;

  const onSelectOriginRef = useRef(onSelectOrigin);
  onSelectOriginRef.current = onSelectOrigin;

  const replayRequestRef = useRef<() => void>(() => {});
  const zoomActionRef = useRef<(delta: number) => void>(() => {});
  const resetViewRef = useRef<() => void>(() => {});

  const focusOriginOnGlobe = useCallback((originId: string | null) => {
    onSelectOrigin(originId);
  }, [onSelectOrigin]);

  useEffect(() => {
    if (!webglCheck.supported || contextLost) return;
    const mountEl = canvasMountRef.current;
    const wrapperEl = containerRef.current;
    if (!mountEl || !wrapperEl) return;

    const isSoftwareGl = webglCheck.isSoftwareGl;
    const isMobile = wrapperEl.clientWidth < 640;

    // 1. Scene, Camera & Warm Editorial Studio Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F4ECE0');
    scene.fog = new THREE.FogExp2('#F4ECE0', 0.035);

    const width = Math.max(1, wrapperEl.clientWidth);
    const height = Math.max(1, wrapperEl.clientHeight);
    const defaultDistance = isMobile ? 3.55 : 2.95;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    // Aim initially toward the Eurasia / Arabian Sea / India / SE Asia corridor (lat ~24°, lng ~64°)
    latLngToVector3(24, 64, defaultDistance, camera.position);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    // Mandatory studio environment reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Warm Editorial Studio Lighting for Archival Ivory Globe
    const hemiLight = new THREE.HemisphereLight(0xfffaf2, 0xd9c7b2, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6e9, 1.45);
    keyLight.position.set(4.5, 3.2, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc6a46a, 0.85);
    rimLight.position.set(-4.2, -1.6, -3.5);
    scene.add(rimLight);

    // Subtle warm parchment dust motes (very restrained on light backdrop)
    const starCount = 120;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 6.5 + (i % 7) * 0.85;
      const theta = ((i * 137.508) % 360) * (Math.PI / 180);
      const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xb89b6a,
      size: 0.022,
      transparent: true,
      opacity: 0.22,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 2. Globe Root Group (rotates gently or gets inspected via OrbitControls)
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // Procedural Natural Earth textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const texWidth = isMobile ? 1536 : 2048;
    const texHeight = isMobile ? 768 : 1024;
    const { albedoTexture, roughnessTexture, highlightMaskTexture } = buildEarthTextures(
      texWidth,
      texHeight,
      maxAniso,
    );

    const earthUniforms = {
      uOriginGlow: { value: prefersReducedMotion ? 1 : 0 },
      uDestGlow: { value: prefersReducedMotion ? 1 : 0 },
      uPulseTime: { value: 0 },
      uHighlightMask: { value: highlightMaskTexture },
    };

    const earthMaterial = new THREE.MeshStandardMaterial({
      map: albedoTexture,
      roughnessMap: roughnessTexture,
      bumpMap: roughnessTexture,
      bumpScale: 0.006,
      metalness: 0.04,
      roughness: 0.9,
    });

    earthMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uOriginGlow = earthUniforms.uOriginGlow;
      shader.uniforms.uDestGlow = earthUniforms.uDestGlow;
      shader.uniforms.uPulseTime = earthUniforms.uPulseTime;
      shader.uniforms.uHighlightMask = earthUniforms.uHighlightMask;

      shader.fragmentShader =
        `
        uniform float uOriginGlow;
        uniform float uDestGlow;
        uniform float uPulseTime;
        uniform sampler2D uHighlightMask;
        ` + shader.fragmentShader;

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
        #include <emissivemap_fragment>
        vec3 maskSample = texture2D(uHighlightMask, vMapUv).rgb;
        float originFill = maskSample.r;
        float destFill = maskSample.g;
        float edgeRim = maskSample.b;

        vec3 originWarmGold = vec3(0.24, 0.16, 0.06) * originFill * uOriginGlow;
        vec3 originBorderGlow = vec3(0.32, 0.22, 0.08) * edgeRim * originFill * uOriginGlow * 0.5;

        float hydPulse = 0.88 + 0.12 * sin(uPulseTime * 1.9);
        vec3 destCrimson = vec3(0.18, 0.04, 0.08) * destFill * uDestGlow * hydPulse;
        vec3 destBorder = vec3(0.36, 0.26, 0.11) * edgeRim * destFill * uDestGlow * 0.55;

        totalEmissiveRadiance += originWarmGold + originBorderGlow + destCrimson + destBorder;
        `,
      );
    };

    const segmentsW = isMobile ? 48 : 72;
    const segmentsH = isMobile ? 36 : 54;
    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, segmentsW, segmentsH);
    const earthMesh = new THREE.Mesh(earthGeo, earthMaterial);
    globeGroup.add(earthMesh);

    // Subtle Warm Antique-Gold Rim Halo
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.055, 48, 36);
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uGlowColor: { value: new THREE.Color('#C6A46A') },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uGlowColor;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float facingAway = clamp(dot(normalize(vNormal), -viewDir), 0.0, 1.0);
          float limb = smoothstep(0.0, 0.45, facingAway);
          gl_FragColor = vec4(uGlowColor, limb * 0.16);
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    globeGroup.add(atmoMesh);

    // 3. Composite Origin Markers + Prominent Hyderabad Beacon
    const clickableMeshes: THREE.Object3D[] = [];
    const markerGeoRing = new THREE.RingGeometry(0.017, 0.026, 24);
    const markerGeoStem = new THREE.CylinderGeometry(0.0026, 0.0026, 0.032, 8);
    const markerGeoHead = new THREE.SphereGeometry(0.015, 14, 14);
    const markerGeoHit = new THREE.SphereGeometry(0.06, 10, 10);

    const originMarkers: Array<{
      origin: BrandOriginGroup;
      group: THREE.Group;
      headMat: THREE.MeshStandardMaterial;
      ringMat: THREE.MeshBasicMaterial;
      worldAnchorLocal: THREE.Vector3;
    }> = [];

    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const markerStemMat = new THREE.MeshStandardMaterial({
      color: 0xd8b87a,
      roughness: 0.35,
      metalness: 0.7,
    });

    for (const origin of BRAND_ORIGIN_GROUPS) {
      const normal = latLngToVector3(origin.coordinates.lat, origin.coordinates.lng, 1).normalize();
      const surfacePos = normal.clone().multiplyScalar(GLOBE_RADIUS + 0.002);

      const group = new THREE.Group();
      group.position.copy(surfacePos);
      group.quaternion.setFromUnitVectors(UP_VECTOR, normal);
      group.scale.setScalar(prefersReducedMotion ? 1 : 0.001);

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xc6a46a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
      });
      const ringMesh = new THREE.Mesh(markerGeoRing, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = 0.002;
      group.add(ringMesh);

      const stemMesh = new THREE.Mesh(markerGeoStem, markerStemMat);
      stemMesh.position.y = 0.016;
      group.add(stemMesh);

      const headMat = new THREE.MeshStandardMaterial({
        color: 0xf5d68e,
        emissive: 0xc6a46a,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.75,
      });
      const headMesh = new THREE.Mesh(markerGeoHead, headMat);
      headMesh.position.y = 0.035;
      group.add(headMesh);

      const hitProxy = new THREE.Mesh(markerGeoHit, hitMat);
      hitProxy.position.y = 0.025;
      hitProxy.userData.originId = origin.id;
      group.add(hitProxy);
      clickableMeshes.push(hitProxy);

      globeGroup.add(group);
      originMarkers.push({
        origin,
        group,
        headMat,
        ringMat,
        worldAnchorLocal: normal.clone().multiplyScalar(GLOBE_RADIUS + 0.055),
      });
    }

    // Prominent Hyderabad Destination Composite Beacon
    const hydNormal = latLngToVector3(
      HYDERABAD_DESTINATION.coordinates.lat,
      HYDERABAD_DESTINATION.coordinates.lng,
      1,
    ).normalize();
    const hydGroup = new THREE.Group();
    hydGroup.position.copy(hydNormal).multiplyScalar(GLOBE_RADIUS + 0.003);
    hydGroup.quaternion.setFromUnitVectors(UP_VECTOR, hydNormal);
    hydGroup.scale.setScalar(prefersReducedMotion ? 1 : 0.001);

    const hydOuterRingGeo = new THREE.RingGeometry(0.036, 0.046, 36);
    const hydOuterRingMat = new THREE.MeshBasicMaterial({
      color: 0xf5d68e,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
    });
    const hydOuterRing = new THREE.Mesh(hydOuterRingGeo, hydOuterRingMat);
    hydOuterRing.rotation.x = -Math.PI / 2;
    hydOuterRing.position.y = 0.002;
    hydGroup.add(hydOuterRing);

    const hydInnerRingGeo = new THREE.RingGeometry(0.02, 0.028, 36);
    const hydInnerRingMat = new THREE.MeshBasicMaterial({
      color: 0xc6a46a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const hydInnerRing = new THREE.Mesh(hydInnerRingGeo, hydInnerRingMat);
    hydInnerRing.rotation.x = -Math.PI / 2;
    hydInnerRing.position.y = 0.003;
    hydGroup.add(hydInnerRing);

    const hydBaseGeo = new THREE.CylinderGeometry(0.015, 0.022, 0.014, 20);
    const hydBaseMat = new THREE.MeshStandardMaterial({
      color: 0x42121f,
      roughness: 0.38,
      metalness: 0.55,
    });
    const hydBase = new THREE.Mesh(hydBaseGeo, hydBaseMat);
    hydBase.position.y = 0.007;
    hydGroup.add(hydBase);

    const hydSpireGeo = new THREE.CylinderGeometry(0.003, 0.007, 0.054, 12);
    const hydSpireMat = new THREE.MeshStandardMaterial({
      color: 0xf5d68e,
      emissive: 0xc6a46a,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.85,
    });
    const hydSpire = new THREE.Mesh(hydSpireGeo, hydSpireMat);
    hydSpire.position.y = 0.038;
    hydGroup.add(hydSpire);

    const hydJewelGeo = new THREE.SphereGeometry(0.022, 18, 18);
    const hydJewelMat = new THREE.MeshStandardMaterial({
      color: 0xfff0cc,
      emissive: 0xe6b963,
      emissiveIntensity: 0.95,
      roughness: 0.15,
      metalness: 0.85,
    });
    const hydJewel = new THREE.Mesh(hydJewelGeo, hydJewelMat);
    hydJewel.position.y = 0.068;
    hydGroup.add(hydJewel);

    const hydHitProxy = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), hitMat);
    hydHitProxy.position.y = 0.035;
    hydHitProxy.userData.originId = null;
    clickableMeshes.push(hydHitProxy);
    hydGroup.add(hydHitProxy);

    globeGroup.add(hydGroup);
    const hydWorldAnchorLocal = hydNormal.clone().multiplyScalar(GLOBE_RADIUS + 0.095);

    // 4. Curved Connection Arcs + Instanced Travelling Particles
    const arcEntries: Array<{
      originId: string;
      curve: THREE.CatmullRomCurve3;
      geometry: THREE.TubeGeometry;
      material: THREE.MeshBasicMaterial;
      totalIndices: number;
      staggerOffset: number;
    }> = [];

    BRAND_ORIGIN_GROUPS.forEach((origin, index) => {
      const curve = createGreatCircleCurve(
        origin.coordinates,
        HYDERABAD_DESTINATION.coordinates,
        GLOBE_RADIUS,
      );
      const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.0044, 6, false);
      const totalIndices = tubeGeo.index ? tubeGeo.index.count : tubeGeo.attributes.position.count;
      tubeGeo.setDrawRange(0, prefersReducedMotion ? totalIndices : 0);

      const tubeMat = new THREE.MeshBasicMaterial({
        color: 0x8c6b35,
        transparent: true,
        opacity: 0.78,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      globeGroup.add(tubeMesh);

      arcEntries.push({
        originId: origin.id,
        curve,
        geometry: tubeGeo,
        material: tubeMat,
        totalIndices,
        staggerOffset: index * 0.14,
      });
    });

    const PARTICLES_PER_ARC = 3;
    const totalParticles = arcEntries.length * PARTICLES_PER_ARC;
    const particleGeo = new THREE.SphereGeometry(0.012, 10, 10);
    const particleMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.94,
    });
    const particlesMesh = new THREE.InstancedMesh(particleGeo, particleMat, totalParticles);
    particlesMesh.frustumCulled = false;
    globeGroup.add(particlesMesh);

    // Pre-initialize instanced particle matrices hidden until Stage 4
    for (let i = 0; i < totalParticles; i++) {
      _scratchMat.makeScale(0.0001, 0.0001, 0.0001);
      particlesMesh.setMatrixAt(i, _scratchMat);
      _scratchColor.set('#42121F');
      particlesMesh.setColorAt(i, _scratchColor);
    }
    particlesMesh.instanceMatrix.needsUpdate = true;
    if (particlesMesh.instanceColor) particlesMesh.instanceColor.needsUpdate = true;

    // 5. OrbitControls (smooth drag & rotation; wheel disabled so page scroll remains effortless)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false; // Handled via discreet +/- buttons so page scroll never gets trapped
    controls.rotateSpeed = 0.65;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI - 0.35;
    controls.autoRotate = false;

    let cameraFocusTarget: THREE.Vector3 | null = null;

    const handleControlStart = () => {
      cameraFocusTarget = null;
    };
    controls.addEventListener('start', handleControlStart);

    // Focus camera smoothly whenever selectedOriginId changes externally
    let lastObservedSelection: string | null | undefined = undefined;
    const updateCameraGoalForSelection = (originId: string | null) => {
      const currentDist = camera.position.length();
      if (!originId) {
        latLngToVector3(24, 64, currentDist, _scratchTargetPos);
      } else {
        const origin = BRAND_ORIGIN_GROUPS.find((o) => o.id === originId);
        if (origin) {
          // Midpoint slightly biased toward the selected origin & Hyderabad so the entire connection stays framed
          const midLat = (origin.coordinates.lat * 0.65 + HYDERABAD_DESTINATION.coordinates.lat * 0.35);
          const midLng = (origin.coordinates.lng * 0.65 + HYDERABAD_DESTINATION.coordinates.lng * 0.35);
          latLngToVector3(midLat, midLng, currentDist, _scratchTargetPos);
        }
      }
      // Account for current globeGroup Y rotation
      _scratchTargetPos.applyAxisAngle(UP_VECTOR, globeGroup.rotation.y);
      cameraFocusTarget = _scratchTargetPos.clone();
    };

    // Raycasting on click/tap (ignoring drag gestures)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const originId = (hits[0].object.userData.originId ?? null) as string | null;
        onSelectOriginRef.current(originId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    // Expose Replay / Zoom / Reset hooks
    let seqTime = prefersReducedMotion ? 6.5 : 0;
    let lastStageReported = prefersReducedMotion ? 5 : 0;

    replayRequestRef.current = () => {
      seqTime = 0;
      lastStageReported = 0;
      setActiveStageIndex(0);
      earthUniforms.uOriginGlow.value = 0;
      earthUniforms.uDestGlow.value = 0;
      for (const arc of arcEntries) {
        arc.geometry.setDrawRange(0, 0);
      }
    };

    zoomActionRef.current = (delta: number) => {
      const len = camera.position.length();
      const nextLen = THREE.MathUtils.clamp(len + delta, 1.95, 4.4);
      camera.position.setLength(nextLen);
    };

    resetViewRef.current = () => {
      onSelectOriginRef.current(null);
      const nextLen = isMobile ? 3.55 : 2.95;
      latLngToVector3(24, 64, nextLen, _scratchTargetPos);
      _scratchTargetPos.applyAxisAngle(UP_VECTOR, globeGroup.rotation.y);
      cameraFocusTarget = _scratchTargetPos.clone();
    };

    // Pre-warm shaders on GPU devices
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 6. Main Animation Loop with Software-WebGL Pacing
    let frameId = 0;
    let disposed = false;
    let lastTimestamp = performance.now();
    let labelTick = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = (now: number) => {
      if (disposed) return;

      const delta = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      // Sync external origin focus requests
      if (lastObservedSelection !== selectedOriginRef.current) {
        if (lastObservedSelection !== undefined) {
          updateCameraGoalForSelection(selectedOriginRef.current);
        }
        lastObservedSelection = selectedOriginRef.current;
      }

      const activeMotion = !isPausedRef.current;

      if (!prefersReducedMotion) {
        seqTime += delta;
      }

      // Report current cinematic stage cleanly for minimal caption cue
      const stageNow =
        seqTime < 0.9
          ? 0
          : seqTime < 2.1
            ? 1
            : seqTime < 3.6
              ? 2
              : seqTime < 4.4
                ? 3
                : seqTime < 5.2
                  ? 4
                  : 5;
      if (stageNow !== lastStageReported) {
        lastStageReported = stageNow;
        setActiveStageIndex(stageNow);
      }

      // Stage 1 (0.0s - 1.2s): Earth subtly emerges
      const earthIntroT = prefersReducedMotion ? 1 : THREE.MathUtils.smoothstep(seqTime, 0, 1.15);
      const introScale = THREE.MathUtils.lerp(0.92, 1, earthIntroT);
      globeGroup.scale.setScalar(introScale);

      // Slow dignified axial rotation
      if (activeMotion && !cameraFocusTarget) {
        globeGroup.rotation.y += delta * 0.048;
      }

      // Stage 2 (0.85s - 2.25s): Origin countries illuminate + markers rise
      const originGlowT = prefersReducedMotion ? 1 : THREE.MathUtils.smoothstep(seqTime, 0.85, 2.25);
      earthUniforms.uOriginGlow.value = originGlowT;

      const curSelected = selectedOriginRef.current;
      for (const m of originMarkers) {
        const isSel = curSelected === m.origin.id;
        const targetPinScale = originGlowT * (isSel ? 1.32 : 1.0);
        m.group.scale.setScalar(Math.max(0.001, targetPinScale));
        m.headMat.emissiveIntensity = isSel ? 1.25 : 0.55;
        m.ringMat.opacity = isSel ? 1 : 0.78;
      }

      // Stage 3 (2.05s - 3.95s): Curved connection paths appear from origins toward Hyderabad
      for (const arc of arcEntries) {
        const rawProgress = prefersReducedMotion
          ? 1
          : THREE.MathUtils.smoothstep(seqTime, 2.0 + arc.staggerOffset, 3.35 + arc.staggerOffset);
        const rawCount = Math.floor(rawProgress * arc.totalIndices);
        const alignedCount = rawCount - (rawCount % 3);
        arc.geometry.setDrawRange(0, alignedCount);

        const isSel = curSelected === arc.originId;
        const dimUnselected = curSelected !== null && !isSel;
        arc.material.opacity = dimUnselected ? 0.25 : isSel ? 0.95 : 0.75;
        arc.material.color.setHex(isSel ? 0x42121f : 0x8c6b35);
      }

      // Stage 4 (3.3s+): Subtle luminous particles travel smoothly along each arc toward Hyderabad
      const particleReveal = prefersReducedMotion ? 1 : THREE.MathUtils.smoothstep(seqTime, 3.25, 4.1);
      const particlePhase = now * 0.00024;
      let pIdx = 0;

      for (let a = 0; a < arcEntries.length; a++) {
        const arc = arcEntries[a];
        const isSel = curSelected === arc.originId;
        const dimUnselected = curSelected !== null && !isSel;

        for (let k = 0; k < PARTICLES_PER_ARC; k++) {
          if (particleReveal <= 0.01) {
            _scratchScale.setScalar(0.0001);
            _scratchPos.set(0, 0, 0);
          } else {
            const tRaw = prefersReducedMotion
              ? (k + 0.5) / PARTICLES_PER_ARC
              : (particlePhase + a * 0.19 + k / PARTICLES_PER_ARC) % 1;
            arc.curve.getPointAt(tRaw, _scratchPos);
            const edgeFade = Math.sin(tRaw * Math.PI);
            const sizeMul =
              particleReveal *
              (0.45 + 0.75 * edgeFade) *
              (isSel ? 1.32 : dimUnselected ? 0.55 : 1.0);
            _scratchScale.setScalar(Math.max(0.0001, sizeMul));
          }

          _scratchQuat.identity();
          _scratchMat.compose(_scratchPos, _scratchQuat, _scratchScale);
          particlesMesh.setMatrixAt(pIdx, _scratchMat);
          pIdx++;
        }
      }
      particlesMesh.instanceMatrix.needsUpdate = true;

      // Stage 5 (3.7s - 4.9s): Hyderabad illuminates as the central destination
      const destGlowT = prefersReducedMotion ? 1 : THREE.MathUtils.smoothstep(seqTime, 3.65, 4.85);
      earthUniforms.uDestGlow.value = destGlowT;
      earthUniforms.uPulseTime.value = prefersReducedMotion ? 0 : now * 0.001;

      const hydBreath = prefersReducedMotion ? 1 : 0.94 + 0.1 * Math.sin(now * 0.0024);
      hydGroup.scale.setScalar(Math.max(0.001, destGlowT));
      hydOuterRing.scale.setScalar(hydBreath);
      hydOuterRingMat.opacity = 0.52 + 0.25 * Math.sin(now * 0.0024);

      // Smooth damped camera focus transition (if active)
      if (cameraFocusTarget) {
        const alpha = 1 - Math.exp(-4.5 * delta);
        const curLen = camera.position.length();
        camera.position.lerp(cameraFocusTarget, alpha).setLength(curLen);
        if (camera.position.distanceTo(cameraFocusTarget) < 0.015) {
          camera.position.copy(cameraFocusTarget);
          cameraFocusTarget = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected DOM labels cleanly at ~20Hz
      labelTick = (labelTick + 1) % 3;
      if (labelTick === 0) {
        const w = wrapperEl.clientWidth;
        const h = wrapperEl.clientHeight;
        _scratchCamNormal.copy(camera.position).normalize();

        const nextLabels: ProjectedLabelState[] = [];

        // Hyderabad Destination Label
        _scratchMarkerWorld.copy(hydWorldAnchorLocal).applyMatrix4(globeGroup.matrixWorld);
        _scratchDir.copy(_scratchMarkerWorld).normalize();
        const hydFacing = _scratchDir.dot(_scratchCamNormal);
        _scratchProj.copy(_scratchMarkerWorld).project(camera);
        nextLabels.push({
          id: 'hyderabad',
          label: 'Hyderabad, India',
          sublabel: 'Central Destination',
          isDestination: true,
          x: ((_scratchProj.x + 1) / 2) * w,
          y: (-(_scratchProj.y - 1) / 2) * h,
          visible: hydFacing > 0.12 && destGlowT > 0.25,
          opacity: THREE.MathUtils.clamp((hydFacing - 0.12) * 3.5, 0, 1) * destGlowT,
        });

        // 6 Origin Country Labels
        for (const m of originMarkers) {
          _scratchMarkerWorld.copy(m.worldAnchorLocal).applyMatrix4(globeGroup.matrixWorld);
          _scratchDir.copy(_scratchMarkerWorld).normalize();
          const facing = _scratchDir.dot(_scratchCamNormal);
          _scratchProj.copy(_scratchMarkerWorld).project(camera);
          nextLabels.push({
            id: m.origin.id,
            label: m.origin.shortLabel,
            sublabel: `${m.origin.brands.length} ${m.origin.brands.length === 1 ? 'Brand' : 'Brands'}`,
            isDestination: false,
            x: ((_scratchProj.x + 1) / 2) * w,
            y: (-(_scratchProj.y - 1) / 2) * h,
            visible: facing > 0.18 && originGlowT > 0.3,
            opacity: THREE.MathUtils.clamp((facing - 0.18) * 3.2, 0, 1) * originGlowT,
          });
        }

        setProjectedLabels(nextLabels);
      }

      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(() => tick(performance.now()));
    } else {
      frameId = requestAnimationFrame(tick);
    }

    // Responsive resize observer
    const onResize = () => {
      if (disposed) return;
      const nextW = Math.max(1, wrapperEl.clientWidth);
      const nextH = Math.max(1, wrapperEl.clientHeight);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(wrapperEl);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      earthGeo.dispose();
      earthMaterial.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      markerGeoRing.dispose();
      markerGeoStem.dispose();
      markerGeoHead.dispose();
      markerGeoHit.dispose();
      hitMat.dispose();
      markerStemMat.dispose();
      hydOuterRingGeo.dispose();
      hydOuterRingMat.dispose();
      hydInnerRingGeo.dispose();
      hydInnerRingMat.dispose();
      hydBaseGeo.dispose();
      hydBaseMat.dispose();
      hydSpireGeo.dispose();
      hydSpireMat.dispose();
      hydJewelGeo.dispose();
      hydJewelMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();

      for (const arc of arcEntries) {
        arc.geometry.dispose();
        arc.material.dispose();
      }
      for (const m of originMarkers) {
        m.headMat.dispose();
        m.ringMat.dispose();
      }

      albedoTexture.dispose();
      roughnessTexture.dispose();
      highlightMaskTexture.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [webglCheck.supported, webglCheck.isSoftwareGl, contextLost, prefersReducedMotion]);

  const activeOrigin = useMemo(
    () => BRAND_ORIGIN_GROUPS.find((o) => o.id === selectedOriginId) || null,
    [selectedOriginId],
  );

  const stageCaption = useMemo(() => {
    switch (activeStageIndex) {
      case 0:
        return 'Earth rising in orbit';
      case 1:
        return 'Illuminating six brand countries of origin';
      case 2:
        return 'Connecting origins to Hyderabad, India';
      case 3:
        return 'Streaming origin pathways into India';
      case 4:
        return 'Hyderabad illuminated as destination';
      default:
        return 'Drag to rotate globe · Select any country marker to inspect its brands';
    }
  }, [activeStageIndex]);

  const showFallback = !webglCheck.supported || contextLost;

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[540px] sm:h-[640px] lg:h-[700px] overflow-hidden bg-[#F4ECE0] select-none"
    >
      {/* Isolated WebGL Mount Container or Graceful 2D Map Fallback */}
      {showFallback ? (
        <Fallback2DWorldMap
          selectedOriginId={selectedOriginId}
          onSelectOrigin={focusOriginOnGlobe}
        />
      ) : (
        <div
          ref={canvasMountRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D globe showing brand origin countries connected to Hyderabad, India"
        />
      )}

      {/* Subtle Screen-Projected Geographic Labels (Non-obstructive DOM overlay) */}
      {!showFallback && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
          {projectedLabels.map((item) => {
            if (!item.visible) return null;
            const isSelected = !item.isDestination && selectedOriginId === item.id;
            const offsetTransform =
              item.id === 'hyderabad'
                ? 'translate(-50%, 14px)'
                : item.id === 'poland'
                  ? 'translate(-96%, -115%)'
                  : item.id === 'ukraine'
                    ? 'translate(10%, -115%)'
                    : item.id === 'uae-dubai'
                      ? 'translate(-100%, -115%)'
                      : item.id === 'oman'
                        ? 'translate(10%, -25%)'
                        : item.id === 'thailand'
                          ? 'translate(10%, -115%)'
                          : item.id === 'malaysia'
                            ? 'translate(10%, 10%)'
                            : 'translate(-50%, -115%)';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  focusOriginOnGlobe(item.isDestination ? null : isSelected ? null : item.id)
                }
                style={{
                  transform: `translate3d(${item.x}px, ${item.y}px, 0) ${offsetTransform}`,
                  opacity: item.opacity,
                }}
                className={`pointer-events-auto absolute top-0 left-0 px-2.5 py-1 rounded-[2px] transition-colors duration-150 cursor-pointer whitespace-nowrap text-left border ${
                  item.isDestination
                    ? 'bg-[#FFFDF9]/96 border-[#42121F] text-[#260B13]'
                    : isSelected
                      ? 'bg-[#42121F] border-[#42121F] text-[#FAF7F2]'
                      : 'bg-[#FFFDF9]/92 border-[#C6A46A]/85 text-[#260B13] hover:border-[#42121F]'
                }`}
              >
                <span className="block font-sans text-[11px] font-medium leading-tight tracking-[0.02em]">
                  {item.label}
                </span>
                {item.sublabel && (
                  <span
                    className={`block font-sans text-[9.5px] leading-tight mt-0.5 ${
                      isSelected
                        ? 'text-[#FAF7F2]/80'
                        : item.isDestination
                          ? 'text-[#8C6B35]'
                          : 'text-[#6B5B53]'
                    }`}
                  >
                    {item.sublabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Active Country Inspection Drawer (Appears cleanly bottom-left only when a country is selected) */}
      {activeOrigin && (
        <div className="absolute bottom-20 left-4 right-4 sm:right-auto sm:w-[340px] z-20 bg-[#FFFDF9]/96 border border-[#C6A46A] rounded-[2px] p-4 text-[#260B13]">
          <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-[#E5D8C7]">
            <div>
              <p className="type-kicker-sm text-[#8C6B35]">
                {activeOrigin.regionLabel}
              </p>
              <h3 className="type-card-title text-[#260B13] mt-0.5">
                {activeOrigin.countryLabel}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => focusOriginOnGlobe(null)}
              className="type-btn-sm text-[#6B5B53] hover:text-[#42121F] px-2 py-1 cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="pt-3 space-y-2">
            <p className="type-meta text-[#6B5B53]">
              Represented brands connected to Hyderabad:
            </p>
            <div className="flex flex-wrap gap-2">
              {activeOrigin.brands.map(({ brand }) => (
                <button
                  key={brand.slug}
                  type="button"
                  onClick={() => onSelectBrand(brand.slug)}
                  className="min-h-[34px] px-3 py-1.5 rounded-[2px] bg-[#42121F] hover:bg-[#260B13] text-[#FAF7F2] type-btn-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  {brand.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Compact Bottom Control Dock (Zero Viewport Center Occlusion, No backdrop-filter over WebGL) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-2rem)] max-w-4xl">
        <div className="bg-[#FAF7F2]/96 border border-[#DFD1BE] rounded-[2px] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-[#260B13]">
          {/* Origin Quick-Focus Selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-0.5 sm:pb-0">
            <button
              type="button"
              onClick={() => focusOriginOnGlobe(null)}
              className={`min-h-[34px] px-2.5 py-1 rounded-[2px] type-btn-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedOriginId === null
                  ? 'bg-[#42121F] text-[#FAF7F2]'
                  : 'text-[#4A3F3A] hover:text-[#260B13] hover:bg-[#FBF3E8]'
              }`}
            >
              All Origins
            </button>
            {BRAND_ORIGIN_GROUPS.map((origin) => {
              const active = selectedOriginId === origin.id;
              return (
                <button
                  key={origin.id}
                  type="button"
                  onClick={() => focusOriginOnGlobe(active ? null : origin.id)}
                  className={`min-h-[34px] px-2.5 py-1 rounded-[2px] type-btn-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#42121F] text-[#FAF7F2]'
                      : 'text-[#4A3F3A] hover:text-[#260B13] hover:bg-[#FBF3E8]'
                  }`}
                >
                  {origin.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Playback & Camera Controls */}
          {!showFallback && (
            <div className="flex items-center gap-1.5 shrink-0 ml-auto">
              <span className="hidden lg:inline type-meta text-[#6B5B53] mr-2">
                {stageCaption}
              </span>
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? 'Resume globe rotation' : 'Pause globe rotation'}
                title={isPaused ? 'Resume rotation' : 'Pause rotation'}
                className="w-8 h-8 inline-flex items-center justify-center rounded-[2px] bg-[#FFFDF9] hover:bg-[#FBF3E8] border border-[#DFD1BE] text-[#260B13] transition-colors cursor-pointer"
              >
                {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => zoomActionRef.current(-0.35)}
                aria-label="Zoom in globe"
                title="Zoom in"
                className="w-8 h-8 inline-flex items-center justify-center rounded-[2px] bg-[#FFFDF9] hover:bg-[#FBF3E8] border border-[#DFD1BE] text-[#260B13] transition-colors cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => zoomActionRef.current(0.35)}
                aria-label="Zoom out globe"
                title="Zoom out"
                className="w-8 h-8 inline-flex items-center justify-center rounded-[2px] bg-[#FFFDF9] hover:bg-[#FBF3E8] border border-[#DFD1BE] text-[#260B13] transition-colors cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => replayRequestRef.current()}
                aria-label="Replay animation sequence"
                title="Replay sequence"
                className="w-8 h-8 inline-flex items-center justify-center rounded-[2px] bg-[#FFFDF9] hover:bg-[#FBF3E8] border border-[#DFD1BE] text-[#260B13] transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => resetViewRef.current()}
                aria-label="Reset globe view"
                title="Reset view"
                className="w-8 h-8 inline-flex items-center justify-center rounded-[2px] bg-[#FFFDF9] hover:bg-[#FBF3E8] border border-[#DFD1BE] text-[#260B13] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
