import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { feature } from 'topojson-client';
import {
  BRAND_ORIGIN_GROUPS,
  HYDERABAD_DESTINATION,
  ORIGIN_ISO_IDS,
  type BrandOriginGroup,
} from '../data/distributionOrigins';
import {
  buildCountryMasksAndFallback,
  countriesAtlas,
  createGreatCircleCurve,
  latLngToVector3,
  loadPhotorealisticEarthTextures,
  lookupOriginIndexAtUv,
  normalizeRingForEquirectangular,
  type PhotorealisticEarthMaps,
} from './network/globeTextures';

export interface DistributionGlobeProps {
  selectedOriginId: string | null;
  hoveredOriginId?: string | null;
  onSelectOrigin: (originId: string | null, anchorSide?: 'left' | 'right') => void;
  onHoverOrigin?: (originId: string | null, anchorSide?: 'left' | 'right') => void;
  onSelectBrand?: (brandSlug: string) => void;
}

const GLOBE_RADIUS = 1.0;
const UP_VECTOR = new THREE.Vector3(0, 1, 0);
const CAMERA_CENTER_LAT = 23.0;
const CAMERA_CENTER_LNG = 66.0;
const CAMERA_FOV_DEG = 32;
const BASE_ROTATION_SPEED = 0.055; // Calm, smooth axial rotation (~3.15 deg/s)

// Sculpted daylight sun angle giving strong dimensional shading across Eurasia, India & SE Asia
const SUN_DIRECTION = new THREE.Vector3(4.3, 2.3, 3.8).normalize();

// Module-scoped scratch vectors for zero-GC animation loop
const _hydWorldPos = new THREE.Vector3();
const _hydWorldNormal = new THREE.Vector3();
const _camToHyd = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _originWorldPos = new THREE.Vector3();

function computeFitDistance(width: number, height: number): number {
  const aspect = Math.max(0.55, width / Math.max(1, height));
  const tanHalfV = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV_DEG / 2));
  const minHalfTan = Math.min(tanHalfV, tanHalfV * aspect);
  // Desktop sphere renders ~90% of container height (~550-575px diameter inside 620px viewport)
  const desiredFraction = width < 640 ? 0.85 : 0.9;
  return Math.hypot(GLOBE_RADIUS, GLOBE_RADIUS / (desiredFraction * minHalfTan));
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
  activeOriginId,
  onSelectOrigin,
  onHoverOrigin,
}: {
  activeOriginId: string | null;
  onSelectOrigin: (id: string | null, anchorSide?: 'left' | 'right') => void;
  onHoverOrigin?: (id: string | null, anchorSide?: 'left' | 'right') => void;
}) {
  const vbX = 460;
  const vbY = 55;
  const vbW = 360;
  const vbH = 225;
  const fullW = 960;
  const fullH = 480;

  const projectPoint = (lat: number, lng: number) => ({
    x: ((lng + 180) / 360) * fullW,
    y: ((90 - lat) / 180) * fullH,
  });

  const originByIso = useMemo(() => {
    const map = new Map<string, BrandOriginGroup>();
    for (const o of BRAND_ORIGIN_GROUPS) {
      map.set(o.isoNumericId, o);
    }
    return map;
  }, []);

  const countryPaths = useMemo(() => {
    const topo = countriesAtlas as unknown as Parameters<typeof feature>[0];
    const countriesObj = (countriesAtlas as { objects: { countries: Parameters<typeof feature>[1] } })
      .objects.countries;
    const geo = feature(topo, countriesObj);
    if (geo.type !== 'FeatureCollection') return [];

    const paths: Array<{
      id: string;
      d: string;
      originId: string | null;
      highlightColor: string | null;
      isOrigin: boolean;
      isIndia: boolean;
      side: 'left' | 'right';
    }> = [];
    for (const feat of geo.features) {
      if (!feat.geometry) continue;
      const isoId = String(feat.id ?? '').padStart(3, '0');
      if (isoId === '010') continue;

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
        const origin = originByIso.get(isoId);
        paths.push({
          id: isoId,
          d: parts.join(' '),
          originId: origin?.id ?? null,
          highlightColor: origin?.highlightColor ?? null,
          isOrigin: ORIGIN_ISO_IDS.has(isoId),
          isIndia: isoId === HYDERABAD_DESTINATION.isoNumericId,
          side: origin && origin.coordinates.lng > 80 ? 'right' : 'left',
        });
      }
    }
    return paths;
  }, [originByIso]);

  const hydPos = projectPoint(
    HYDERABAD_DESTINATION.coordinates.lat,
    HYDERABAD_DESTINATION.coordinates.lng,
  );

  return (
    <div className="relative w-full h-full flex items-center justify-center p-2">
      <svg
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        className="w-full h-full max-h-[540px] select-none rounded-[10px] border border-[#C49A52]/30 bg-[#0B2344]"
        role="img"
        aria-label="Interactive global sourcing map centred on Hyderabad, India"
      >
        <rect
          x={vbX}
          y={vbY}
          width={vbW}
          height={vbH}
          fill="#0B2344"
          onClick={() => onSelectOrigin(null)}
        />
        {countryPaths.map((c, index) => {
          const isActive = c.originId !== null && activeOriginId === c.originId;
          return (
            <path
              key={`${c.id}-${index}`}
              d={c.d}
              fill={
                c.isIndia
                  ? HYDERABAD_DESTINATION.highlightColor
                  : c.highlightColor
                    ? c.highlightColor
                    : '#3B553A'
              }
              fillOpacity={
                c.isIndia ? 0.96 : c.isOrigin ? (isActive ? 1 : 0.9) : 0.85
              }
              stroke={
                c.isIndia
                  ? '#FCE1A0'
                  : isActive
                    ? '#FFF2CE'
                    : c.isOrigin
                      ? '#F7DFAC'
                      : 'rgba(216,208,192,0.3)'
              }
              strokeWidth={c.isIndia ? 1.7 : isActive ? 1.5 : c.isOrigin ? 1.0 : 0.45}
              className={c.originId ? 'cursor-pointer transition-colors' : undefined}
              onMouseEnter={() => {
                if (c.originId) onHoverOrigin?.(c.originId, c.side);
              }}
              onMouseLeave={() => {
                if (c.originId) onHoverOrigin?.(null);
              }}
              onClick={() => {
                if (c.originId) {
                  onSelectOrigin(activeOriginId === c.originId ? null : c.originId, c.side);
                } else {
                  onSelectOrigin(null);
                }
              }}
            />
          );
        })}

        {BRAND_ORIGIN_GROUPS.map((origin) => {
          const start = projectPoint(origin.coordinates.lat, origin.coordinates.lng);
          const midX = (start.x + hydPos.x) / 2;
          const midY = Math.min(start.y, hydPos.y) - 18;
          const active = activeOriginId === origin.id;
          const dimmed = activeOriginId !== null && !active;
          const side: 'left' | 'right' = origin.coordinates.lng > 80 ? 'right' : 'left';
          return (
            <g key={origin.id} opacity={dimmed ? 0.3 : 1}>
              <path
                d={`M ${start.x} ${start.y} Q ${midX} ${midY} ${hydPos.x} ${hydPos.y}`}
                fill="none"
                stroke={active ? '#FFF1C8' : '#F2D082'}
                strokeWidth={active ? 2.4 : 1.55}
              />
              <circle
                cx={start.x}
                cy={start.y}
                r={active ? 5.2 : 4.1}
                fill={active ? '#FFF3CF' : '#F4D489'}
                stroke="#1E070D"
                strokeWidth="1.3"
                className="cursor-pointer"
                onMouseEnter={() => onHoverOrigin?.(origin.id, side)}
                onMouseLeave={() => onHoverOrigin?.(null)}
                onClick={() => onSelectOrigin(active ? null : origin.id, side)}
              />
            </g>
          );
        })}

        <circle cx={hydPos.x} cy={hydPos.y} r="13" fill="none" stroke="rgba(250,221,150,0.45)" strokeWidth="1" />
        <circle cx={hydPos.x} cy={hydPos.y} r="8.5" fill="rgba(244,205,116,0.26)" />
        <circle cx={hydPos.x} cy={hydPos.y} r="4.8" fill="#F8D88A" stroke="#3A0D18" strokeWidth="1.5" />
        <text
          x={hydPos.x + 14}
          y={hydPos.y + 12}
          fill="#FFF8EC"
          fontSize="8.5"
          fontWeight="600"
          fontFamily="Figtree, sans-serif"
        >
          HYDERABAD · CENTRAL DISTRIBUTION HUB
        </text>
      </svg>
    </div>
  );
}

export function DistributionGlobe({
  selectedOriginId,
  hoveredOriginId = null,
  onSelectOrigin,
  onHoverOrigin,
}: DistributionGlobeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const hydLabelElRef = useRef<HTMLDivElement | null>(null);
  const hydLeaderLineRef = useRef<SVGLineElement | null>(null);

  const webglCheck = useMemo(() => detectWebGLSupport(), []);
  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  const [contextLost, setContextLost] = useState(false);
  const [isCountryHovered, setIsCountryHovered] = useState(false);

  const effectiveFocusOriginId = hoveredOriginId ?? selectedOriginId;

  const selectedOriginRef = useRef<string | null>(selectedOriginId);
  selectedOriginRef.current = selectedOriginId;

  const focusOriginRef = useRef<string | null>(effectiveFocusOriginId);
  focusOriginRef.current = effectiveFocusOriginId;

  const onSelectOriginRef = useRef(onSelectOrigin);
  onSelectOriginRef.current = onSelectOrigin;

  const onHoverOriginRef = useRef(onHoverOrigin);
  onHoverOriginRef.current = onHoverOrigin;

  useEffect(() => {
    if (!webglCheck.supported || contextLost) return;
    const mountEl = canvasMountRef.current;
    const wrapperEl = containerRef.current;
    if (!mountEl || !wrapperEl) return;

    const isSoftwareGl = webglCheck.isSoftwareGl;
    const isMobile = wrapperEl.clientWidth < 640;

    // 1. Scene, Camera & Transparent Studio Renderer
    const scene = new THREE.Scene();

    let curWidth = Math.max(1, wrapperEl.clientWidth);
    let curHeight = Math.max(1, wrapperEl.clientHeight);
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV_DEG, curWidth / curHeight, 0.1, 40);
    latLngToVector3(
      CAMERA_CENTER_LAT,
      CAMERA_CENTER_LNG,
      computeFitDistance(curWidth, curHeight),
      camera.position,
    );
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(curWidth, curHeight);
    const maxDpr = curWidth < 640 ? 1.5 : 2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, maxDpr));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    // 2. Studio Environment Map & Sculpted High-Contrast Planetary Lighting Rig
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0x709fd6, 0x1e0711, 0.44);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7ea, 2.38);
    sunLight.position.copy(SUN_DIRECTION).multiplyScalar(6);
    scene.add(sunLight);

    const atmosRimLight = new THREE.DirectionalLight(0x7dbaff, 0.66);
    atmosRimLight.position.set(-4.8, -0.8, -3.4);
    scene.add(atmosRimLight);

    // Subtle Ground Contact Shadow under the Large Rotating Planet
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 124);
    sGrad.addColorStop(0, 'rgba(10, 2, 5, 0.56)');
    sGrad.addColorStop(0.55, 'rgba(16, 4, 8, 0.24)');
    sGrad.addColorStop(1, 'rgba(16, 4, 8, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlaneGeo = new THREE.PlaneGeometry(2.1, 2.1);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -GLOBE_RADIUS * 1.12;
    scene.add(shadowPlane);

    // 3. Rotating Globe Root Group
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const maskWidth = isMobile ? 1024 : 2048;
    const maskHeight = isMobile ? 512 : 1024;
    const masksAndFallback = buildCountryMasksAndFallback(maskWidth, maskHeight, maxAniso);

    const earthUniforms = {
      uFocusA: { value: new THREE.Vector3(0, 0, 0) },
      uFocusB: { value: new THREE.Vector3(0, 0, 0) },
      uCountryOverlay: { value: masksAndFallback.countryOverlayTexture },
      uCountryBorder: { value: masksAndFallback.countryBorderTexture },
      uMaskA: { value: masksAndFallback.maskTextureA },
      uMaskB: { value: masksAndFallback.maskTextureB },
      uBorderA: { value: masksAndFallback.borderMaskTextureA },
      uBorderB: { value: masksAndFallback.borderMaskTextureB },
      uIndiaMask: { value: masksAndFallback.indiaMaskTexture },
    };

    const earthMaterial = new THREE.MeshPhysicalMaterial({
      map: masksAndFallback.fallbackAlbedoTexture,
      roughnessMap: masksAndFallback.fallbackRoughnessTexture,
      roughness: 1.0,
      metalness: 0.02,
      specularIntensity: 0.56,
      specularColor: new THREE.Color(0xcce8ff),
      normalScale: new THREE.Vector2(isMobile ? 1.1 : 1.38, isMobile ? 1.1 : 1.38),
      envMapIntensity: 0.24,
    });

    earthMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uFocusA = earthUniforms.uFocusA;
      shader.uniforms.uFocusB = earthUniforms.uFocusB;
      shader.uniforms.uCountryOverlay = earthUniforms.uCountryOverlay;
      shader.uniforms.uCountryBorder = earthUniforms.uCountryBorder;
      shader.uniforms.uMaskA = earthUniforms.uMaskA;
      shader.uniforms.uMaskB = earthUniforms.uMaskB;
      shader.uniforms.uBorderA = earthUniforms.uBorderA;
      shader.uniforms.uBorderB = earthUniforms.uBorderB;
      shader.uniforms.uIndiaMask = earthUniforms.uIndiaMask;

      shader.fragmentShader =
        `
        uniform vec3 uFocusA;
        uniform vec3 uFocusB;
        uniform sampler2D uCountryOverlay;
        uniform sampler2D uCountryBorder;
        uniform sampler2D uMaskA;
        uniform sampler2D uMaskB;
        uniform sampler2D uBorderA;
        uniform sampler2D uBorderB;
        uniform sampler2D uIndiaMask;
        ` + shader.fragmentShader;

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        vec4 cOverlay = texture2D(uCountryOverlay, vMapUv);
        vec4 cBorder = texture2D(uCountryBorder, vMapUv);
        vec3 cMaskA = texture2D(uMaskA, vMapUv).rgb;
        vec3 cMaskB = texture2D(uMaskB, vMapUv).rgb;

        float activeOriginMask = clamp(dot(cMaskA, uFocusA) + dot(cMaskB, uFocusB), 0.0, 1.0);

        // Bold, opaque country highlights for India (#8E2438) and all 6 sourcing nations while keeping 3D relief
        diffuseColor.rgb = mix(diffuseColor.rgb, cOverlay.rgb, cOverlay.a * 0.90);

        // Subtle luminous lift on the hovered/selected sourcing country
        vec3 focusedCountryTone = min(cOverlay.rgb * 1.32 + vec3(0.14, 0.10, 0.04), vec3(1.0));
        diffuseColor.rgb = mix(diffuseColor.rgb, focusedCountryTone, activeOriginMask * 0.56);

        // Crisp world & highlighted geographical border outlines
        diffuseColor.rgb = mix(diffuseColor.rgb, cBorder.rgb, cBorder.a * 0.94);
        `,
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
        #include <emissivemap_fragment>
        vec4 eOverlay = texture2D(uCountryOverlay, vMapUv);
        vec4 eBorder = texture2D(uCountryBorder, vMapUv);
        vec3 mA = texture2D(uMaskA, vMapUv).rgb;
        vec3 mB = texture2D(uMaskB, vMapUv).rgb;
        vec3 bA = texture2D(uBorderA, vMapUv).rgb;
        vec3 bB = texture2D(uBorderB, vMapUv).rgb;
        vec2 mInd = texture2D(uIndiaMask, vMapUv).rg;

        float anyOriginBorder = clamp(
          max(max(bA.r, bA.g), bA.b) + max(max(bB.r, bB.g), bB.b),
          0.0,
          1.0
        );
        float focusOriginFill = clamp(dot(mA, uFocusA) + dot(mB, uFocusB), 0.0, 1.0);
        float focusOriginBorder = clamp(dot(bA, uFocusA) + dot(bB, uFocusB), 0.0, 1.0);

        // Controlled inner illumination keeps every highlighted country vivid and readable even near the limb
        vec3 countryInnerGlow = eOverlay.rgb * eOverlay.a * 0.30;

        // Crisp illuminated edges on all 6 sourcing countries; warm gold surge on active focus
        vec3 highlightedBorderGlow = eBorder.rgb * eBorder.a * (0.14 + 0.42 * anyOriginBorder);
        vec3 activeBorderGlow = vec3(1.0, 0.85, 0.52) * focusOriginBorder * 1.18;
        vec3 activeSurfaceGlow = eOverlay.rgb * focusOriginFill * 0.34;

        // India rich burgundy inner presence + stronger luminous antique-gold rim
        vec3 destBurgundyEmissive = vec3(0.11, 0.018, 0.036) * mInd.r;
        vec3 destGoldRim = vec3(0.98, 0.82, 0.44) * mInd.g * 0.88;

        totalEmissiveRadiance +=
          countryInnerGlow +
          highlightedBorderGlow +
          activeBorderGlow +
          activeSurfaceGlow +
          destBurgundyEmissive +
          destGoldRim;
        `,
      );
    };

    const segmentsW = isMobile ? 56 : 80;
    const segmentsH = isMobile ? 42 : 60;
    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, segmentsW, segmentsH);
    const earthMesh = new THREE.Mesh(earthGeo, earthMaterial);
    globeGroup.add(earthMesh);

    // 4. Delicate Atmospheric Cloud Layer (kept subtle so highlighted countries & borders stay razor-sharp)
    const cloudGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.008, segmentsW, segmentsH);
    const cloudMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
      visible: false,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    globeGroup.add(cloudMesh);

    // 5. Physical Rayleigh Blue Atmospheric Scattering Rim (Seamless Outer Fade)
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.052, 64, 48);
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uSunDir: { value: SUN_DIRECTION.clone() },
        uDayScatter: { value: new THREE.Color('#6BB7FF') },
        uTerminatorScatter: { value: new THREE.Color('#A8D6FF') },
      },
      vertexShader: `
        varying vec3 vNormalWorld;
        varying vec3 vViewDirWorld;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vNormalWorld = normalize(mat3(modelMatrix) * normal);
          vViewDirWorld = normalize(cameraPosition - worldPos.xyz);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uDayScatter;
        uniform vec3 uTerminatorScatter;
        varying vec3 vNormalWorld;
        varying vec3 vViewDirWorld;
        void main() {
          vec3 n = normalize(vNormalWorld);
          vec3 v = normalize(vViewDirWorld);
          float ndotv = clamp(dot(n, -v), 0.0, 1.0);
          float halo = smoothstep(0.0, 0.31, ndotv);
          float limb = pow(halo, 2.35);
          float sunFacing = smoothstep(-0.35, 0.58, dot(n, normalize(uSunDir)));
          vec3 scatterColor = mix(uDayScatter, uTerminatorScatter, limb * 0.45);
          float alpha = limb * (0.16 + 0.44 * sunFacing);
          gl_FragColor = vec4(scatterColor, alpha);
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    scene.add(atmoMesh);

    // 6. Clearly Visible Illuminated Origin-Country Connection Points (6 Countries)
    const clickableBeaconMeshes: THREE.Object3D[] = [];
    const markerGeoBaseDisc = new THREE.CircleGeometry(0.02, 24);
    const markerGeoRing = new THREE.RingGeometry(0.019, 0.029, 28);
    const markerGeoStem = new THREE.CylinderGeometry(0.0028, 0.0028, 0.017, 10);
    const markerGeoHead = new THREE.SphereGeometry(0.0155, 16, 16);
    const markerGeoGlowHalo = new THREE.RingGeometry(0.029, 0.041, 28);
    const markerGeoHit = new THREE.SphereGeometry(0.072, 10, 10);

    const originMarkers: Array<{
      index: number;
      origin: BrandOriginGroup;
      group: THREE.Group;
      headMat: THREE.MeshStandardMaterial;
      ringMat: THREE.MeshBasicMaterial;
      glowMat: THREE.MeshBasicMaterial;
      localPos: THREE.Vector3;
    }> = [];

    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const markerBaseDiscMat = new THREE.MeshBasicMaterial({
      color: 0x1d060b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    });
    const markerStemMat = new THREE.MeshStandardMaterial({
      color: 0xf4d58d,
      emissive: 0xc9963e,
      emissiveIntensity: 0.45,
      roughness: 0.24,
      metalness: 0.72,
    });

    BRAND_ORIGIN_GROUPS.forEach((origin, index) => {
      const normal = latLngToVector3(origin.coordinates.lat, origin.coordinates.lng, 1).normalize();
      const surfacePos = normal.clone().multiplyScalar(GLOBE_RADIUS + 0.0035);

      const group = new THREE.Group();
      group.position.copy(surfacePos);
      group.quaternion.setFromUnitVectors(UP_VECTOR, normal);

      const baseDisc = new THREE.Mesh(markerGeoBaseDisc, markerBaseDiscMat);
      baseDisc.rotation.x = -Math.PI / 2;
      baseDisc.position.y = 0.0012;
      group.add(baseDisc);

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xfce4a8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.96,
      });
      const ringMesh = new THREE.Mesh(markerGeoRing, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = 0.0024;
      group.add(ringMesh);

      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xf5d484,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const glowMesh = new THREE.Mesh(markerGeoGlowHalo, glowMat);
      glowMesh.rotation.x = -Math.PI / 2;
      glowMesh.position.y = 0.0022;
      group.add(glowMesh);

      const stemMesh = new THREE.Mesh(markerGeoStem, markerStemMat);
      stemMesh.position.y = 0.0085;
      group.add(stemMesh);

      const headMat = new THREE.MeshStandardMaterial({
        color: 0xfff7df,
        emissive: 0xe6b454,
        emissiveIntensity: 1.25,
        roughness: 0.16,
        metalness: 0.55,
      });
      const headMesh = new THREE.Mesh(markerGeoHead, headMat);
      headMesh.position.y = 0.017;
      group.add(headMesh);

      const hitProxy = new THREE.Mesh(markerGeoHit, hitMat);
      hitProxy.position.y = 0.018;
      hitProxy.userData.originId = origin.id;
      hitProxy.userData.originIndex = index;
      group.add(hitProxy);
      clickableBeaconMeshes.push(hitProxy);

      globeGroup.add(group);
      originMarkers.push({
        index,
        origin,
        group,
        headMat,
        ringMat,
        glowMat,
        localPos: surfacePos,
      });
    });

    // 7. Prominent Illuminated Hyderabad Central Destination Hub + 3 Expanding Concentric Pulse Rings
    const hydNormal = latLngToVector3(
      HYDERABAD_DESTINATION.coordinates.lat,
      HYDERABAD_DESTINATION.coordinates.lng,
      1,
    ).normalize();
    const hydGroup = new THREE.Group();
    hydGroup.position.copy(hydNormal).multiplyScalar(GLOBE_RADIUS + 0.004);
    hydGroup.quaternion.setFromUnitVectors(UP_VECTOR, hydNormal);

    const hydPedestalDiscGeo = new THREE.CircleGeometry(0.03, 32);
    const hydPedestalDiscMat = new THREE.MeshBasicMaterial({
      color: 0x26060d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const hydPedestalDisc = new THREE.Mesh(hydPedestalDiscGeo, hydPedestalDiscMat);
    hydPedestalDisc.rotation.x = -Math.PI / 2;
    hydPedestalDisc.position.y = 0.0014;
    hydGroup.add(hydPedestalDisc);

    const hydInnerRingGeo = new THREE.RingGeometry(0.023, 0.032, 36);
    const hydInnerRingMat = new THREE.MeshBasicMaterial({
      color: 0xfde5a8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.98,
    });
    const hydInnerRing = new THREE.Mesh(hydInnerRingGeo, hydInnerRingMat);
    hydInnerRing.rotation.x = -Math.PI / 2;
    hydInnerRing.position.y = 0.0028;
    hydGroup.add(hydInnerRing);

    // Three subtle staggered expanding concentric rings around Hyderabad
    const hydPulseRingGeo = new THREE.RingGeometry(0.028, 0.0345, 48);
    const hydPulseRings: Array<{
      mesh: THREE.Mesh;
      material: THREE.MeshBasicMaterial;
      phaseOffset: number;
    }> = [];
    for (let r = 0; r < 3; r++) {
      const pMat = new THREE.MeshBasicMaterial({
        color: r === 0 ? 0xffe9b2 : 0xf2cb77,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: prefersReducedMotion ? 0.55 - r * 0.16 : 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const pMesh = new THREE.Mesh(hydPulseRingGeo, pMat);
      pMesh.rotation.x = -Math.PI / 2;
      pMesh.position.y = 0.0032 + r * 0.0003;
      if (prefersReducedMotion) {
        pMesh.scale.setScalar(1.35 + r * 0.65);
      }
      hydGroup.add(pMesh);
      hydPulseRings.push({
        mesh: pMesh,
        material: pMat,
        phaseOffset: r / 3,
      });
    }

    const hydBaseGeo = new THREE.CylinderGeometry(0.015, 0.023, 0.012, 24);
    const hydBaseMat = new THREE.MeshStandardMaterial({
      color: 0x7b1a2d,
      emissive: 0x3a0b15,
      emissiveIntensity: 0.4,
      roughness: 0.3,
      metalness: 0.55,
    });
    const hydBase = new THREE.Mesh(hydBaseGeo, hydBaseMat);
    hydBase.position.y = 0.006;
    hydGroup.add(hydBase);

    const hydSpireGeo = new THREE.CylinderGeometry(0.0038, 0.0078, 0.032, 14);
    const hydSpireMat = new THREE.MeshStandardMaterial({
      color: 0xfae2a2,
      emissive: 0xdba646,
      emissiveIntensity: 1.0,
      roughness: 0.18,
      metalness: 0.72,
    });
    const hydSpire = new THREE.Mesh(hydSpireGeo, hydSpireMat);
    hydSpire.position.y = 0.022;
    hydGroup.add(hydSpire);

    const hydJewelGeo = new THREE.SphereGeometry(0.023, 20, 20);
    const hydJewelMat = new THREE.MeshStandardMaterial({
      color: 0xfff9e6,
      emissive: 0xf4c45a,
      emissiveIntensity: 1.55,
      roughness: 0.12,
      metalness: 0.48,
    });
    const hydJewel = new THREE.Mesh(hydJewelGeo, hydJewelMat);
    hydJewel.position.y = 0.04;
    hydGroup.add(hydJewel);

    const hydCoreAuraGeo = new THREE.SphereGeometry(0.036, 18, 18);
    const hydCoreAuraMat = new THREE.MeshBasicMaterial({
      color: 0xf7d688,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const hydCoreAura = new THREE.Mesh(hydCoreAuraGeo, hydCoreAuraMat);
    hydCoreAura.position.y = 0.04;
    hydGroup.add(hydCoreAura);

    globeGroup.add(hydGroup);

    const hydLabelAnchorLocal = hydNormal.clone().multiplyScalar(GLOBE_RADIUS + 0.042);

    // 8. Bold, High-Contrast Champagne-Gold Trade Routes Converging at Hyderabad
    const arcEntries: Array<{
      originId: string;
      index: number;
      coreGeo: THREE.TubeGeometry;
      coreMat: THREE.MeshStandardMaterial;
      glowGeo: THREE.TubeGeometry;
      glowMat: THREE.MeshBasicMaterial;
    }> = [];

    BRAND_ORIGIN_GROUPS.forEach((origin, index) => {
      const curve = createGreatCircleCurve(
        origin.coordinates,
        HYDERABAD_DESTINATION.coordinates,
        GLOBE_RADIUS,
      );

      // Thickened primary champagne-gold trade route line
      const coreGeo = new THREE.TubeGeometry(curve, 64, 0.0062, 8, false);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0xf8e2a6,
        emissive: 0xdca84a,
        emissiveIntensity: 0.94,
        metalness: 0.5,
        roughness: 0.22,
        transparent: true,
        opacity: 0.95,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      globeGroup.add(coreMesh);

      // Controlled outer champagne-gold sheen for crisp contrast across both oceans and sunlit terrain
      const glowGeo = new THREE.TubeGeometry(curve, 64, 0.0114, 8, false);
      const glowMat = new THREE.MeshBasicMaterial({
        color: 0xf4d284,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const glowMesh = new THREE.Mesh(glowGeo, glowMat);
      globeGroup.add(glowMesh);

      arcEntries.push({
        originId: origin.id,
        index,
        coreGeo,
        coreMat,
        glowGeo,
        glowMat,
      });
    });

    // 9. Smooth Gentle OrbitControls (Allows Manual Exploration; Zoom Disabled for Natural Page Scroll)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.rotateSpeed = 0.52;
    controls.minPolarAngle = 0.42;
    controls.maxPolarAngle = Math.PI - 0.42;
    controls.autoRotate = false;

    let isDragging = false;
    const onControlsStart = () => {
      isDragging = true;
    };
    const onControlsEnd = () => {
      isDragging = false;
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('end', onControlsEnd);

    // 10. Exact Geographical Country-Level Raycasting (UV Lookup + Front-Hemisphere Beacons)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const resolveOriginAtPointer = (
      e: PointerEvent,
    ): { originId: string; anchorSide: 'left' | 'right' } | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;

      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const earthHits = raycaster.intersectObject(earthMesh, false);
      const earthDist = earthHits.length > 0 ? earthHits[0].distance : Infinity;

      // Primary check: exact 50m Natural Earth geographical polygon via surface UV lookup
      if (earthHits.length > 0 && earthHits[0].uv) {
        const originIdx = lookupOriginIndexAtUv(
          masksAndFallback.countryHitLookup,
          earthHits[0].uv.x,
          earthHits[0].uv.y,
        );
        if (originIdx !== null && BRAND_ORIGIN_GROUPS[originIdx]) {
          const marker = originMarkers[originIdx];
          _originWorldPos.copy(marker.localPos).applyMatrix4(globeGroup.matrixWorld).project(camera);
          const anchorSide: 'left' | 'right' = _originWorldPos.x >= 0 ? 'right' : 'left';
          return { originId: BRAND_ORIGIN_GROUPS[originIdx].id, anchorSide };
        }
      }

      // Secondary check: front-hemisphere country beacon hit (aids compact UAE/Malaysia tap targets)
      const beaconHits = raycaster.intersectObjects(clickableBeaconMeshes, false);
      if (beaconHits.length > 0) {
        const bestBeacon = beaconHits[0];
        if (bestBeacon.distance <= earthDist + 0.09) {
          const originId = bestBeacon.object.userData.originId as string | undefined;
          const originIdx = bestBeacon.object.userData.originIndex as number | undefined;
          if (originId && originIdx !== undefined) {
            const marker = originMarkers[originIdx];
            _originWorldPos
              .copy(marker.localPos)
              .applyMatrix4(globeGroup.matrixWorld)
              .project(camera);
            const anchorSide: 'left' | 'right' = _originWorldPos.x >= 0 ? 'right' : 'left';
            return { originId, anchorSide };
          }
        }
      }

      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || e.buttons !== 0) return;

      const resolved = resolveOriginAtPointer(e);
      if (resolved) {
        setIsCountryHovered(true);
        onHoverOriginRef.current?.(resolved.originId, resolved.anchorSide);
      } else {
        setIsCountryHovered(false);
        onHoverOriginRef.current?.(null);
      }
    };

    const onPointerLeave = () => {
      setIsCountryHovered(false);
      onHoverOriginRef.current?.(null);
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 7) return;

      const resolved = resolveOriginAtPointer(e);
      if (resolved) {
        const next = selectedOriginRef.current === resolved.originId ? null : resolved.originId;
        onSelectOriginRef.current(next, resolved.anchorSide);
      } else {
        onSelectOriginRef.current(null);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 11. Smooth Continuous Rotation + Hyderabad Pulse Animation Loop
    const focusWeights = new Float32Array(originMarkers.length);
    let rotSpeedBlend = prefersReducedMotion ? 0 : 1;
    let pulseElapsed = 0;

    let disposed = false;
    let loadedMaps: PhotorealisticEarthMaps | null = null;
    let frameId = 0;
    let isVisibleOnScreen = true;
    let isTabVisible =
      typeof document === 'undefined' ? true : document.visibilityState === 'visible';
    let lastTimestamp = performance.now();

    const updateHyderabadOverlay = () => {
      const el = hydLabelElRef.current;
      const lineEl = hydLeaderLineRef.current;
      if (!el) return;

      _hydWorldNormal.copy(hydNormal).transformDirection(globeGroup.matrixWorld).normalize();
      _hydWorldPos.copy(hydLabelAnchorLocal).applyMatrix4(globeGroup.matrixWorld);
      _camToHyd.copy(camera.position).sub(_hydWorldPos).normalize();

      const facing = _hydWorldNormal.dot(_camToHyd);
      const opacity = THREE.MathUtils.smoothstep(facing, 0.08, 0.28);

      if (opacity <= 0.005) {
        el.style.opacity = '0';
        if (lineEl) lineEl.setAttribute('opacity', '0');
        return;
      }

      _projVec.copy(_hydWorldPos).project(camera);
      const rawX = (_projVec.x * 0.5 + 0.5) * curWidth;
      const rawY = (-_projVec.y * 0.5 + 0.5) * curHeight;

      // Offset label cleanly into open ocean (southeast of Hyderabad / Bay of Bengal) so India stays unobstructed
      const compact = curWidth < 460;
      const panelHalfW = compact ? 74 : 88;
      const panelH = compact ? 38 : 44;
      const offsetX = compact ? 18 : 30;
      const offsetY = compact ? 30 : 42;

      const placeRight = rawX + offsetX + panelHalfW * 2 < curWidth - 10;
      const targetBoxLeft = placeRight
        ? Math.min(curWidth - panelHalfW * 2 - 10, rawX + offsetX)
        : Math.max(10, rawX - offsetX - panelHalfW * 2);
      const targetBoxTop = Math.max(12, Math.min(curHeight - panelH - 12, rawY + offsetY));

      el.style.transform = `translate3d(${targetBoxLeft.toFixed(1)}px, ${targetBoxTop.toFixed(1)}px, 0)`;
      el.style.opacity = opacity.toFixed(3);

      if (lineEl) {
        const lineEndX = placeRight ? targetBoxLeft + 6 : targetBoxLeft + panelHalfW * 2 - 6;
        const lineEndY = targetBoxTop + 4;
        lineEl.setAttribute('x1', rawX.toFixed(1));
        lineEl.setAttribute('y1', rawY.toFixed(1));
        lineEl.setAttribute('x2', lineEndX.toFixed(1));
        lineEl.setAttribute('y2', lineEndY.toFixed(1));
        lineEl.setAttribute('opacity', (opacity * 0.86).toFixed(3));
      }
    };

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

    const scheduleNextFrame = () => {
      if (disposed || !isVisibleOnScreen || !isTabVisible) return;
      if (isSoftwareGl) {
        afterDraw(() => tick(performance.now()));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      if (disposed || !isVisibleOnScreen || !isTabVisible) return;

      const delta = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const curFocus = focusOriginRef.current;
      const isInteracting = isDragging || curFocus !== null;
      const targetRotBlend = prefersReducedMotion || isInteracting ? 0 : 1;
      rotSpeedBlend = THREE.MathUtils.damp(rotSpeedBlend, targetRotBlend, 7.5, delta);

      if (rotSpeedBlend > 0.001) {
        globeGroup.rotation.y += BASE_ROTATION_SPEED * rotSpeedBlend * delta;
        if (cloudMat.visible) {
          cloudMesh.rotation.y += 0.008 * rotSpeedBlend * delta;
        }
      }

      // Restrained concentric expanding pulse around Hyderabad central hub
      if (!prefersReducedMotion) {
        pulseElapsed += delta;
        const cycleSeconds = 3.2;
        for (let r = 0; r < hydPulseRings.length; r++) {
          const ring = hydPulseRings[r];
          const phase = ((pulseElapsed / cycleSeconds) + ring.phaseOffset) % 1;
          const eased = 1 - Math.pow(1 - phase, 2);
          ring.mesh.scale.setScalar(1.0 + eased * 2.45);
          const fadeIn = Math.min(1, phase / 0.14);
          const fadeOut = Math.pow(1 - phase, 1.55);
          ring.material.opacity = 0.86 * fadeIn * fadeOut;
        }
        hydCoreAuraMat.opacity = 0.2 + 0.08 * Math.sin(pulseElapsed * 2.2);
      }

      const lerpAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-13 * delta);
      for (let i = 0; i < originMarkers.length; i++) {
        const m = originMarkers[i];
        const targetFocus = curFocus === m.origin.id ? 1 : 0;
        const diff = targetFocus - focusWeights[i];
        focusWeights[i] = Math.abs(diff) > 0.003 ? focusWeights[i] + diff * lerpAlpha : targetFocus;

        const f = focusWeights[i];
        const dimFactor = curFocus !== null ? 1 - f : 0;
        const markerScale = 1 + 0.34 * f - 0.12 * dimFactor;
        m.group.scale.setScalar(markerScale);
        m.headMat.emissiveIntensity = 1.25 + 0.85 * f - 0.5 * dimFactor;
        m.ringMat.opacity = 0.96 + 0.04 * f - 0.45 * dimFactor;
        m.glowMat.opacity = 0.34 + 0.36 * f - 0.22 * dimFactor;
      }

      earthUniforms.uFocusA.value.set(focusWeights[0], focusWeights[1], focusWeights[2]);
      earthUniforms.uFocusB.value.set(focusWeights[3], focusWeights[4], focusWeights[5]);

      for (let i = 0; i < arcEntries.length; i++) {
        const arc = arcEntries[i];
        const f = focusWeights[i];
        const dimFactor = curFocus !== null ? 1 - f : 0;
        arc.coreMat.opacity = 0.95 + 0.05 * f - 0.6 * dimFactor;
        arc.coreMat.emissiveIntensity = 0.94 + 0.58 * f - 0.52 * dimFactor;
        arc.coreMat.color.setHex(f > 0.35 ? 0xfff0c4 : 0xf8e2a6);
        arc.glowMat.opacity = 0.24 + 0.22 * f - 0.18 * dimFactor;
      }

      controls.update();
      globeGroup.updateMatrixWorld(true);
      updateHyderabadOverlay();
      renderer.render(scene, camera);

      scheduleNextFrame();
    };

    const startLoop = () => {
      if (disposed || !isVisibleOnScreen || !isTabVisible) return;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      lastTimestamp = performance.now();
      scheduleNextFrame();
    };

    // Async Upgrade to High-Resolution 2048x1024 NASA Blue Marble Satellite Maps
    loadPhotorealisticEarthTextures(maxAniso, isMobile)
      .then((maps) => {
        if (disposed) {
          maps.dispose();
          return;
        }
        loadedMaps = maps;
        earthMaterial.map = maps.albedoTexture;
        earthMaterial.normalMap = maps.normalTexture;
        earthMaterial.roughnessMap = maps.roughnessTexture;
        earthMaterial.needsUpdate = true;

        cloudMat.map = maps.cloudsTexture;
        cloudMat.visible = true;
        cloudMat.needsUpdate = true;
      })
      .catch(() => {
        // Fallback satellite-palette continent/ocean textures remain active
      });

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              const nextVis = entry.isIntersecting;
              if (nextVis !== isVisibleOnScreen) {
                isVisibleOnScreen = nextVis;
                if (nextVis) startLoop();
              }
            },
            { threshold: 0.05 },
          )
        : null;
    io?.observe(wrapperEl);

    const onVisibilityChange = () => {
      isTabVisible = document.visibilityState === 'visible';
      if (isTabVisible) startLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Initial synchronous draw & start calm rotation loop
    globeGroup.updateMatrixWorld(true);
    updateHyderabadOverlay();
    renderer.render(scene, camera);
    startLoop();

    const onResize = () => {
      if (disposed) return;
      curWidth = Math.max(1, wrapperEl.clientWidth);
      curHeight = Math.max(1, wrapperEl.clientHeight);
      camera.aspect = curWidth / curHeight;
      camera.updateProjectionMatrix();
      const targetDist = computeFitDistance(curWidth, curHeight);
      camera.position.setLength(targetDist);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();

      renderer.setSize(curWidth, curHeight);
      const maxDpr = curWidth < 640 ? 1.5 : 2;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, maxDpr));
      updateHyderabadOverlay();
      renderer.render(scene, camera);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(wrapperEl);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver.disconnect();

      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('end', onControlsEnd);
      controls.dispose();

      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      earthGeo.dispose();
      earthMaterial.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      shadowTex.dispose();

      markerGeoBaseDisc.dispose();
      markerGeoRing.dispose();
      markerGeoStem.dispose();
      markerGeoHead.dispose();
      markerGeoGlowHalo.dispose();
      markerGeoHit.dispose();
      hitMat.dispose();
      markerBaseDiscMat.dispose();
      markerStemMat.dispose();
      originMarkers.forEach((m) => {
        m.headMat.dispose();
        m.ringMat.dispose();
        m.glowMat.dispose();
      });

      hydPedestalDiscGeo.dispose();
      hydPedestalDiscMat.dispose();
      hydInnerRingGeo.dispose();
      hydInnerRingMat.dispose();
      hydPulseRingGeo.dispose();
      hydPulseRings.forEach((r) => r.material.dispose());
      hydBaseGeo.dispose();
      hydBaseMat.dispose();
      hydSpireGeo.dispose();
      hydSpireMat.dispose();
      hydJewelGeo.dispose();
      hydJewelMat.dispose();
      hydCoreAuraGeo.dispose();
      hydCoreAuraMat.dispose();

      arcEntries.forEach((arc) => {
        arc.coreGeo.dispose();
        arc.coreMat.dispose();
        arc.glowGeo.dispose();
        arc.glowMat.dispose();
      });

      masksAndFallback.fallbackAlbedoTexture.dispose();
      masksAndFallback.fallbackRoughnessTexture.dispose();
      masksAndFallback.countryOverlayTexture.dispose();
      masksAndFallback.countryBorderTexture.dispose();
      masksAndFallback.maskTextureA.dispose();
      masksAndFallback.maskTextureB.dispose();
      masksAndFallback.borderMaskTextureA.dispose();
      masksAndFallback.borderMaskTextureB.dispose();
      masksAndFallback.indiaMaskTexture.dispose();
      loadedMaps?.dispose();

      envTarget.dispose();
      renderer.dispose();
    };
  }, [webglCheck.supported, webglCheck.isSoftwareGl, contextLost, prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[345px] min-[390px]:h-[365px] sm:h-[520px] lg:h-[600px] xl:h-[620px] select-none overflow-hidden ${
        isCountryHovered ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
      }`}
    >
      {/* Subtle Luminous Halo Framing the Large Rotating Earth Against Deep Burgundy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 49%, rgba(112, 174, 240, 0.14) 0%, rgba(196, 154, 82, 0.08) 40%, rgba(53, 16, 23, 0) 68%)',
        }}
      />

      {/* WebGL Canvas OR Graceful Interactive 2D Fallback */}
      {webglCheck.supported && !contextLost ? (
        <div ref={canvasMountRef} className="w-full h-full" />
      ) : (
        <Fallback2DWorldMap
          activeOriginId={effectiveFocusOriginId}
          onSelectOrigin={onSelectOrigin}
          onHoverOrigin={onHoverOrigin}
        />
      )}

      {/* Angled Leader Line + Offset Dark Burgundy Glass Panel for Hyderabad (Never Obscures India) */}
      {webglCheck.supported && !contextLost && (
        <>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 w-full h-full overflow-visible"
          >
            <line
              ref={hydLeaderLineRef}
              x1="0"
              y1="0"
              x2="0"
              y2="0"
              stroke="#F3D28B"
              strokeWidth="1.25"
              strokeLinecap="round"
              opacity="0"
            />
          </svg>

          <div
            ref={hydLabelElRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-10 will-change-transform transition-opacity duration-200"
            style={{ opacity: 0 }}
          >
            <div
              className="px-3 py-1.5 rounded-[5px] border border-[#DFB566]/80 shadow-[0_10px_24px_rgba(10,2,4,0.86)] text-left"
              style={{
                background:
                  'linear-gradient(155deg, rgba(72, 16, 29, 0.92) 0%, rgba(30, 6, 12, 0.96) 100%)',
                boxShadow:
                  'inset 0 1px 0 rgba(255, 242, 206, 0.24), 0 10px 24px rgba(10, 2, 4, 0.86)',
              }}
            >
              <p className="font-sans text-[10px] sm:text-[11px] font-semibold tracking-[0.16em] uppercase text-[#FFFBF4] leading-tight whitespace-nowrap">
                Hyderabad
              </p>
              <p className="mt-0.5 font-sans text-[8px] sm:text-[8.5px] font-medium tracking-[0.12em] uppercase text-[#F0CC82] leading-tight whitespace-nowrap">
                Central Distribution Hub
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
