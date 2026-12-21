import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { feature } from 'topojson-client';
import countriesAtlas from 'world-atlas/countries-110m.json';
import {
  BRAND_ORIGIN_GROUPS,
  HYDERABAD_DESTINATION,
  ORIGIN_ISO_IDS,
  type BrandOriginGroup,
} from '../data/distributionOrigins';
import {
  buildCountryMasksAndFallback,
  createGreatCircleCurve,
  latLngToVector3,
  loadPhotorealisticEarthTextures,
  normalizeRingForEquirectangular,
  type PhotorealisticEarthMaps,
} from './network/globeTextures';

export interface DistributionGlobeProps {
  selectedOriginId: string | null;
  hoveredOriginId?: string | null;
  onSelectOrigin: (originId: string | null) => void;
  onHoverOrigin?: (originId: string | null) => void;
  onSelectBrand?: (brandSlug: string) => void;
}

const GLOBE_RADIUS = 1.0;
const UP_VECTOR = new THREE.Vector3(0, 1, 0);
const CAMERA_CENTER_LAT = 23.5;
const CAMERA_CENTER_LNG = 64.5;
const CAMERA_FOV_DEG = 34;

// Sun direction illuminating Europe, Middle East, India & Southeast Asia naturally
const SUN_DIRECTION = new THREE.Vector3(4.6, 2.3, 3.8).normalize();

const _projVec = new THREE.Vector3();

function computeFitDistance(width: number, height: number): number {
  const aspect = Math.max(0.55, width / Math.max(1, height));
  const tanHalfV = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV_DEG / 2));
  const minHalfTan = Math.min(tanHalfV, tanHalfV * aspect);
  // Fit outer atmospheric rim + contact shadow comfortably with clean top/bottom breathing room
  return Math.max(3.65, (GLOBE_RADIUS * 1.13) / (minHalfTan * 0.88));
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
  onSelectOrigin: (id: string | null) => void;
  onHoverOrigin?: (id: string | null) => void;
}) {
  // Cropped Eastern Hemisphere frame centered over Europe, Middle East, India & SE Asia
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
    <div className="relative w-full h-full flex items-center justify-center p-2">
      <svg
        viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
        className="w-full h-full max-h-[380px] select-none rounded-[8px] border border-[#C49A52]/30 bg-[#0D213B]"
        role="img"
        aria-label="Static global sourcing map centred on Hyderabad, India"
      >
        <rect x={vbX} y={vbY} width={vbW} height={vbH} fill="#0D213B" />
        {countryPaths.map((c, index) => (
          <path
            key={`${c.id}-${index}`}
            d={c.d}
            fill={c.isIndia ? '#6E1626' : c.isOrigin ? '#5B704A' : '#3C533B'}
            stroke={c.isIndia ? '#E8C680' : c.isOrigin ? '#DFBA72' : 'rgba(180,210,235,0.22)'}
            strokeWidth={c.isIndia ? 1.3 : c.isOrigin ? 0.9 : 0.45}
          />
        ))}

        {BRAND_ORIGIN_GROUPS.map((origin) => {
          const start = projectPoint(origin.coordinates.lat, origin.coordinates.lng);
          const midX = (start.x + hydPos.x) / 2;
          const midY = Math.min(start.y, hydPos.y) - 18;
          const active = activeOriginId === origin.id;
          const dimmed = activeOriginId !== null && !active;
          return (
            <g key={origin.id} opacity={dimmed ? 0.3 : 1}>
              <path
                d={`M ${start.x} ${start.y} Q ${midX} ${midY} ${hydPos.x} ${hydPos.y}`}
                fill="none"
                stroke={active ? '#F6DEB0' : '#DFB970'}
                strokeWidth={active ? 1.8 : 1.1}
              />
              <circle
                cx={start.x}
                cy={start.y}
                r={active ? 4.8 : 3.6}
                fill={active ? '#F6DEB0' : '#DFB970'}
                stroke="#0D213B"
                strokeWidth="1.2"
                className="cursor-pointer"
                onMouseEnter={() => onHoverOrigin?.(origin.id)}
                onMouseLeave={() => onHoverOrigin?.(null)}
                onClick={() => onSelectOrigin(active ? null : origin.id)}
              />
            </g>
          );
        })}

        <circle cx={hydPos.x} cy={hydPos.y} r="9" fill="rgba(196,154,82,0.24)" />
        <circle cx={hydPos.x} cy={hydPos.y} r="4.5" fill="#7A1828" stroke="#F4D594" strokeWidth="1.6" />
        <text
          x={hydPos.x + 8}
          y={hydPos.y + 3}
          fill="#FFF8EC"
          fontSize="9"
          fontWeight="600"
          fontFamily="Figtree, sans-serif"
        >
          HYDERABAD · CENTRAL HUB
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

  const webglCheck = useMemo(() => detectWebGLSupport(), []);
  const prefersReducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  const [contextLost, setContextLost] = useState(false);
  const [isBeaconHovered, setIsBeaconHovered] = useState(false);
  const [hydLabelVisible, setHydLabelVisible] = useState(prefersReducedMotion);
  const [hydLabelPos, setHydLabelPos] = useState<{ x: number; y: number } | null>(null);

  const effectiveFocusOriginId = hoveredOriginId ?? selectedOriginId;

  const selectedOriginRef = useRef<string | null>(selectedOriginId);
  selectedOriginRef.current = selectedOriginId;

  const focusOriginRef = useRef<string | null>(effectiveFocusOriginId);
  focusOriginRef.current = effectiveFocusOriginId;

  const onSelectOriginRef = useRef(onSelectOrigin);
  onSelectOriginRef.current = onSelectOrigin;

  const onHoverOriginRef = useRef(onHoverOrigin);
  onHoverOriginRef.current = onHoverOrigin;

  const wakeRenderRef = useRef<() => void>(() => {});

  // Trigger clean on-demand render frames whenever focus/selection prop changes
  useEffect(() => {
    wakeRenderRef.current();
  }, [effectiveFocusOriginId]);

  useEffect(() => {
    if (!webglCheck.supported || contextLost) return;
    const mountEl = canvasMountRef.current;
    const wrapperEl = containerRef.current;
    if (!mountEl || !wrapperEl) return;

    const isSoftwareGl = webglCheck.isSoftwareGl;
    const isMobile = wrapperEl.clientWidth < 640;

    // 1. Scene, Static India-Centred Camera & Transparent Renderer
    const scene = new THREE.Scene();

    const width = Math.max(1, wrapperEl.clientWidth);
    const height = Math.max(1, wrapperEl.clientHeight);
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV_DEG, width / height, 0.1, 40);
    latLngToVector3(
      CAMERA_CENTER_LAT,
      CAMERA_CENTER_LNG,
      computeFitDistance(width, height),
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
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    // 2. Subtle Studio Environment Reflection & Physical Planetary Lighting Rig
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0x527cb0, 0x260910, 0.48);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff9ee, 2.55);
    sunLight.position.copy(SUN_DIRECTION).multiplyScalar(6);
    scene.add(sunLight);

    const atmosRimLight = new THREE.DirectionalLight(0x78b2f0, 0.42);
    atmosRimLight.position.set(-4.6, -1.2, -3.8);
    scene.add(atmosRimLight);

    // Subtle Ground Contact Shadow under the Static Suspended Planet
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d')!;
    const sGrad = sCtx.createRadialGradient(128, 128, 10, 128, 128, 124);
    sGrad.addColorStop(0, 'rgba(14, 3, 6, 0.48)');
    sGrad.addColorStop(0.55, 'rgba(18, 4, 8, 0.2)');
    sGrad.addColorStop(1, 'rgba(18, 4, 8, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlaneGeo = new THREE.PlaneGeometry(2.15, 2.15);
    const shadowPlaneMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -GLOBE_RADIUS * 1.15;
    scene.add(shadowPlane);

    // 3. Static Globe Group
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const maskWidth = isMobile ? 1024 : 2048;
    const maskHeight = isMobile ? 512 : 1024;
    const masksAndFallback = buildCountryMasksAndFallback(maskWidth, maskHeight, maxAniso);

    const earthUniforms = {
      uRevealA: { value: new THREE.Vector3(prefersReducedMotion ? 1 : 0, prefersReducedMotion ? 1 : 0, prefersReducedMotion ? 1 : 0) },
      uRevealB: { value: new THREE.Vector3(prefersReducedMotion ? 1 : 0, prefersReducedMotion ? 1 : 0, prefersReducedMotion ? 1 : 0) },
      uFocusA: { value: new THREE.Vector3(0, 0, 0) },
      uFocusB: { value: new THREE.Vector3(0, 0, 0) },
      uDestGlow: { value: prefersReducedMotion ? 1 : 0 },
      uMaskA: { value: masksAndFallback.maskTextureA },
      uMaskB: { value: masksAndFallback.maskTextureB },
      uIndiaMask: { value: masksAndFallback.indiaMaskTexture },
      uBorderMask: { value: masksAndFallback.borderMaskTexture },
    };

    const earthMaterial = new THREE.MeshPhysicalMaterial({
      map: masksAndFallback.fallbackAlbedoTexture,
      roughnessMap: masksAndFallback.fallbackRoughnessTexture,
      roughness: 1.0,
      metalness: 0.02,
      specularIntensity: 0.42,
      specularColor: new THREE.Color(0xc8e4ff),
      normalScale: new THREE.Vector2(isMobile ? 0.95 : 1.15, isMobile ? 0.95 : 1.15),
      envMapIntensity: 0.28,
    });

    earthMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uRevealA = earthUniforms.uRevealA;
      shader.uniforms.uRevealB = earthUniforms.uRevealB;
      shader.uniforms.uFocusA = earthUniforms.uFocusA;
      shader.uniforms.uFocusB = earthUniforms.uFocusB;
      shader.uniforms.uDestGlow = earthUniforms.uDestGlow;
      shader.uniforms.uMaskA = earthUniforms.uMaskA;
      shader.uniforms.uMaskB = earthUniforms.uMaskB;
      shader.uniforms.uIndiaMask = earthUniforms.uIndiaMask;
      shader.uniforms.uBorderMask = earthUniforms.uBorderMask;

      shader.fragmentShader =
        `
        uniform vec3 uRevealA;
        uniform vec3 uRevealB;
        uniform vec3 uFocusA;
        uniform vec3 uFocusB;
        uniform float uDestGlow;
        uniform sampler2D uMaskA;
        uniform sampler2D uMaskB;
        uniform sampler2D uIndiaMask;
        uniform sampler2D uBorderMask;
        ` + shader.fragmentShader;

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        vec3 cMaskA = texture2D(uMaskA, vMapUv).rgb;
        vec3 cMaskB = texture2D(uMaskB, vMapUv).rgb;
        vec2 cInd = texture2D(uIndiaMask, vMapUv).rg;

        float activeOriginMask = clamp(dot(cMaskA, uFocusA) + dot(cMaskB, uFocusB), 0.0, 1.0);
        // Tasteful antique-gold fill highlight when an origin country is hovered or selected
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.77, 0.59, 0.28), activeOriginMask * 0.52);

        // Prominent wine-burgundy highlight strictly following India's geographical borders
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.47, 0.08, 0.16), cInd.r * uDestGlow * 0.72);
        `,
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
        #include <emissivemap_fragment>
        vec3 mA = texture2D(uMaskA, vMapUv).rgb;
        vec3 mB = texture2D(uMaskB, vMapUv).rgb;
        vec2 mInd = texture2D(uIndiaMask, vMapUv).rg;
        float bRim = texture2D(uBorderMask, vMapUv).r;

        float revealedOrigin = clamp(dot(mA, uRevealA) + dot(mB, uRevealB), 0.0, 1.0);
        float focusOrigin = clamp(dot(mA, uFocusA) + dot(mB, uFocusB), 0.0, 1.0);

        vec3 originBorderWarm = vec3(0.45, 0.33, 0.14) * bRim * revealedOrigin * 0.5;
        vec3 originFocusGlow = vec3(0.68, 0.49, 0.19) * (focusOrigin * 0.34 + bRim * focusOrigin * 0.62);

        vec3 destBurgundyEmissive = vec3(0.18, 0.03, 0.05) * mInd.r * uDestGlow;
        vec3 destGoldRim = vec3(0.78, 0.58, 0.24) * mInd.g * uDestGlow * 0.92;

        totalEmissiveRadiance += originBorderWarm + originFocusGlow + destBurgundyEmissive + destGoldRim;
        `,
      );
    };

    const segmentsW = isMobile ? 48 : 72;
    const segmentsH = isMobile ? 36 : 54;
    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, segmentsW, segmentsH);
    const earthMesh = new THREE.Mesh(earthGeo, earthMaterial);
    globeGroup.add(earthMesh);

    // 4. Static Subtle Cloud Cover Sphere (fixed, wispy, clear oceans untouched)
    const cloudGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.011, segmentsW, segmentsH);
    const cloudMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
      visible: false,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    globeGroup.add(cloudMesh);

    // 5. Physical Rayleigh Blue Atmospheric Rim
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.044, 56, 40);
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uSunDir: { value: SUN_DIRECTION.clone() },
        uDayScatter: { value: new THREE.Color('#6BB4F5') },
        uTerminatorScatter: { value: new THREE.Color('#9CCBFF') },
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
          float limb = pow(clamp(0.65 - dot(n, -v), 0.0, 1.0), 2.8);
          float sunFacing = smoothstep(-0.32, 0.58, dot(n, normalize(uSunDir)));
          vec3 scatterColor = mix(uDayScatter, uTerminatorScatter, limb * 0.45);
          float alpha = limb * (0.08 + 0.36 * sunFacing);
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

    // 6. Sculpted Origin Beacons (6 Countries) + Hyderabad Central Hub Spire
    const clickableMeshes: THREE.Object3D[] = [];
    const markerGeoRing = new THREE.RingGeometry(0.015, 0.023, 24);
    const markerGeoStem = new THREE.CylinderGeometry(0.0022, 0.0022, 0.028, 8);
    const markerGeoHead = new THREE.SphereGeometry(0.014, 16, 16);
    const markerGeoHit = new THREE.SphereGeometry(0.072, 10, 10);

    const originMarkers: Array<{
      index: number;
      origin: BrandOriginGroup;
      group: THREE.Group;
      headMat: THREE.MeshStandardMaterial;
      ringMat: THREE.MeshBasicMaterial;
    }> = [];

    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const markerStemMat = new THREE.MeshStandardMaterial({
      color: 0xd9b36e,
      roughness: 0.28,
      metalness: 0.85,
    });

    BRAND_ORIGIN_GROUPS.forEach((origin, index) => {
      const normal = latLngToVector3(origin.coordinates.lat, origin.coordinates.lng, 1).normalize();
      const surfacePos = normal.clone().multiplyScalar(GLOBE_RADIUS + 0.003);

      const group = new THREE.Group();
      group.position.copy(surfacePos);
      group.quaternion.setFromUnitVectors(UP_VECTOR, normal);
      group.scale.setScalar(prefersReducedMotion ? 1 : 0.001);

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xe6c178,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.88,
      });
      const ringMesh = new THREE.Mesh(markerGeoRing, ringMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = 0.002;
      group.add(ringMesh);

      const stemMesh = new THREE.Mesh(markerGeoStem, markerStemMat);
      stemMesh.position.y = 0.014;
      group.add(stemMesh);

      const headMat = new THREE.MeshStandardMaterial({
        color: 0xf9e8c2,
        emissive: 0xc99c4e,
        emissiveIntensity: 0.78,
        roughness: 0.18,
        metalness: 0.85,
      });
      const headMesh = new THREE.Mesh(markerGeoHead, headMat);
      headMesh.position.y = 0.031;
      group.add(headMesh);

      const hitProxy = new THREE.Mesh(markerGeoHit, hitMat);
      hitProxy.position.y = 0.025;
      hitProxy.userData.originId = origin.id;
      group.add(hitProxy);
      clickableMeshes.push(hitProxy);

      globeGroup.add(group);
      originMarkers.push({
        index,
        origin,
        group,
        headMat,
        ringMat,
      });
    });

    // Hyderabad Central Distribution Hub Spire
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
      color: 0xf6db9d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.82,
    });
    const hydOuterRing = new THREE.Mesh(hydOuterRingGeo, hydOuterRingMat);
    hydOuterRing.rotation.x = -Math.PI / 2;
    hydOuterRing.position.y = 0.002;
    hydGroup.add(hydOuterRing);

    const hydInnerRingGeo = new THREE.RingGeometry(0.02, 0.028, 36);
    const hydInnerRingMat = new THREE.MeshBasicMaterial({
      color: 0xc99c4e,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.94,
    });
    const hydInnerRing = new THREE.Mesh(hydInnerRingGeo, hydInnerRingMat);
    hydInnerRing.rotation.x = -Math.PI / 2;
    hydInnerRing.position.y = 0.003;
    hydGroup.add(hydInnerRing);

    const hydBaseGeo = new THREE.CylinderGeometry(0.015, 0.022, 0.014, 20);
    const hydBaseMat = new THREE.MeshStandardMaterial({
      color: 0x6d1825,
      roughness: 0.34,
      metalness: 0.52,
    });
    const hydBase = new THREE.Mesh(hydBaseGeo, hydBaseMat);
    hydBase.position.y = 0.007;
    hydGroup.add(hydBase);

    const hydSpireGeo = new THREE.CylinderGeometry(0.0032, 0.0072, 0.052, 12);
    const hydSpireMat = new THREE.MeshStandardMaterial({
      color: 0xf3d99e,
      emissive: 0xc49a52,
      emissiveIntensity: 0.82,
      roughness: 0.2,
      metalness: 0.88,
    });
    const hydSpire = new THREE.Mesh(hydSpireGeo, hydSpireMat);
    hydSpire.position.y = 0.036;
    hydGroup.add(hydSpire);

    const hydJewelGeo = new THREE.SphereGeometry(0.02, 18, 18);
    const hydJewelMat = new THREE.MeshStandardMaterial({
      color: 0xfff5dc,
      emissive: 0xd9aa58,
      emissiveIntensity: 1.15,
      roughness: 0.14,
      metalness: 0.88,
    });
    const hydJewel = new THREE.Mesh(hydJewelGeo, hydJewelMat);
    hydJewel.position.y = 0.065;
    hydGroup.add(hydJewel);

    const hydHitProxy = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 10), hitMat);
    hydHitProxy.position.y = 0.035;
    hydHitProxy.userData.originId = null;
    clickableMeshes.push(hydHitProxy);
    hydGroup.add(hydHitProxy);

    globeGroup.add(hydGroup);

    // World point for projecting the Hyderabad label neatly onto 2D viewport coordinates
    const hydLabelAnchorWorld = hydNormal.clone().multiplyScalar(GLOBE_RADIUS + 0.065);
    const syncHyderabadLabelPosition = (viewW: number, viewH: number) => {
      _projVec.copy(hydLabelAnchorWorld).project(camera);
      const x = (_projVec.x * 0.5 + 0.5) * viewW;
      const y = (-_projVec.y * 0.5 + 0.5) * viewH;
      setHydLabelPos({ x: Math.round(x), y: Math.round(y) });
    };
    syncHyderabadLabelPosition(width, height);

    // 7. Delicate Curved Antique-Gold Sourcing Arcs (No Moving Particles)
    const arcEntries: Array<{
      originId: string;
      index: number;
      geometry: THREE.TubeGeometry;
      material: THREE.MeshStandardMaterial;
      totalIndices: number;
      staggerOffset: number;
    }> = [];

    BRAND_ORIGIN_GROUPS.forEach((origin, index) => {
      const curve = createGreatCircleCurve(
        origin.coordinates,
        HYDERABAD_DESTINATION.coordinates,
        GLOBE_RADIUS,
      );
      const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.0036, 6, false);
      const totalIndices = tubeGeo.index ? tubeGeo.index.count : tubeGeo.attributes.position.count;
      tubeGeo.setDrawRange(0, prefersReducedMotion ? totalIndices : 0);

      const tubeMat = new THREE.MeshStandardMaterial({
        color: 0xe8c376,
        emissive: 0xbd8d38,
        emissiveIntensity: 0.65,
        metalness: 0.84,
        roughness: 0.24,
        transparent: true,
        opacity: 0.9,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      globeGroup.add(tubeMesh);

      arcEntries.push({
        originId: origin.id,
        index,
        geometry: tubeGeo,
        material: tubeMat,
        totalIndices,
        staggerOffset: index * 0.08,
      });
    });

    // 8. Pointer Raycasting Only (Static Globe — Zero Orbital Camera Drag)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const updateRayFromEvent = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      return raycaster.intersectObjects(clickableMeshes, false);
    };

    const onPointerMove = (e: PointerEvent) => {
      const hits = updateRayFromEvent(e);
      if (hits.length > 0) {
        setIsBeaconHovered(true);
        const hitOrigin = (hits[0].object.userData.originId ?? null) as string | null;
        onHoverOriginRef.current?.(hitOrigin);
      } else {
        setIsBeaconHovered(false);
        onHoverOriginRef.current?.(null);
      }
    };

    const onPointerLeave = () => {
      setIsBeaconHovered(false);
      onHoverOriginRef.current?.(null);
    };

    const onPointerUp = (e: PointerEvent) => {
      const hits = updateRayFromEvent(e);
      if (hits.length > 0) {
        const hitOrigin = (hits[0].object.userData.originId ?? null) as string | null;
        if (hitOrigin) {
          const next = selectedOriginRef.current === hitOrigin ? null : hitOrigin;
          onSelectOriginRef.current(next);
        } else {
          onSelectOriginRef.current(null);
        }
      }
    };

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

    // 9. Bounded Choreography & On-Demand Render Loop (Stops completely when settled)
    const REVEAL_END_TIME = 1.95;
    let seqStartNow = performance.now();
    let seqTime = prefersReducedMotion ? REVEAL_END_TIME : 0;
    let hydVisibleReported = prefersReducedMotion;
    const focusWeights = new Float32Array(originMarkers.length);

    let disposed = false;
    let loadedMaps: PhotorealisticEarthMaps | null = null;
    let frameId = 0;
    let isLoopRunning = false;
    let isVisibleOnScreen = true;
    let isTabVisible =
      typeof document === 'undefined' ? true : document.visibilityState === 'visible';
    let lastTimestamp = performance.now();

    const applySceneState = (now: number, delta: number) => {
      if (!prefersReducedMotion && seqTime < REVEAL_END_TIME) {
        seqTime = Math.min(REVEAL_END_TIME, Math.max(0, (now - seqStartNow) / 1000));
      }

      // Stage 1 (0.0 -> 0.55s): Static Globe & Highlighted India appear
      const destGlowT = prefersReducedMotion
        ? 1
        : THREE.MathUtils.smoothstep(seqTime, 0.1, 0.62);
      earthUniforms.uDestGlow.value = destGlowT;

      // Stage 2 (0.45 -> 0.92s): Hyderabad Location Point & Label illuminate
      const hydScaleT = prefersReducedMotion
        ? 1
        : THREE.MathUtils.smoothstep(seqTime, 0.42, 0.9);
      hydGroup.scale.setScalar(Math.max(0.001, hydScaleT));

      if (!hydVisibleReported && seqTime >= 0.48) {
        hydVisibleReported = true;
        setHydLabelVisible(true);
      }

      const curFocus = focusOriginRef.current;
      const revealVals = [0, 0, 0, 0, 0, 0];
      let focusAnimating = false;
      const lerpAlpha = prefersReducedMotion ? 1 : 1 - Math.exp(-14 * delta);

      for (let i = 0; i < originMarkers.length; i++) {
        const m = originMarkers[i];
        const r = prefersReducedMotion
          ? 1
          : THREE.MathUtils.smoothstep(seqTime, 0.08 + i * 0.06, 0.48 + i * 0.06);
        revealVals[i] = r;

        const targetFocus = curFocus === m.origin.id ? 1 : 0;
        const diff = targetFocus - focusWeights[i];
        if (Math.abs(diff) > 0.003) {
          focusWeights[i] += diff * lerpAlpha;
          focusAnimating = true;
        } else {
          focusWeights[i] = targetFocus;
        }

        const f = focusWeights[i];
        const dimFactor = curFocus !== null ? 1 - f : 0;
        const markerScale = Math.max(0.001, r * (1 + 0.36 * f - 0.14 * dimFactor));
        m.group.scale.setScalar(markerScale);
        m.headMat.emissiveIntensity = 0.78 + 0.85 * f - 0.38 * dimFactor;
        m.ringMat.opacity = 0.88 + 0.12 * f - 0.48 * dimFactor;
      }

      earthUniforms.uRevealA.value.set(revealVals[0], revealVals[1], revealVals[2]);
      earthUniforms.uRevealB.value.set(revealVals[3], revealVals[4], revealVals[5]);
      earthUniforms.uFocusA.value.set(focusWeights[0], focusWeights[1], focusWeights[2]);
      earthUniforms.uFocusB.value.set(focusWeights[3], focusWeights[4], focusWeights[5]);

      // Stage 3 (0.85 -> 1.85s): Delicate antique-gold arcs reveal cleanly into Hyderabad, then remain static
      for (let i = 0; i < arcEntries.length; i++) {
        const arc = arcEntries[i];
        const rawProgress = prefersReducedMotion
          ? 1
          : THREE.MathUtils.smoothstep(
              seqTime,
              0.84 + arc.staggerOffset,
              1.48 + arc.staggerOffset,
            );
        const rawCount = Math.floor(rawProgress * arc.totalIndices);
        const alignedCount = rawCount - (rawCount % 3);
        arc.geometry.setDrawRange(0, alignedCount);

        const f = focusWeights[i];
        const dimFactor = curFocus !== null ? 1 - f : 0;
        arc.material.opacity = 0.88 + 0.12 * f - 0.56 * dimFactor;
        arc.material.emissiveIntensity = 0.65 + 0.72 * f - 0.42 * dimFactor;
        arc.material.color.setHex(f > 0.35 ? 0xfbe3ac : 0xe8c376);
      }

      renderer.render(scene, camera);

      return (!prefersReducedMotion && seqTime < REVEAL_END_TIME) || focusAnimating;
    };

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 40);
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
          frameId = window.setTimeout(cb, 32);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = (now: number) => {
      if (disposed || !isVisibleOnScreen || !isTabVisible) {
        isLoopRunning = false;
        return;
      }
      const delta = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;

      const needsMore = applySceneState(now, delta);
      if (needsMore) {
        if (isSoftwareGl) {
          afterDraw(() => tick(performance.now()));
        } else {
          frameId = requestAnimationFrame(tick);
        }
      } else {
        isLoopRunning = false;
      }
    };

    const wakeRender = () => {
      if (disposed || !isVisibleOnScreen || !isTabVisible) return;
      if (!isLoopRunning) {
        isLoopRunning = true;
        lastTimestamp = performance.now();
        if (isSoftwareGl) {
          afterDraw(() => tick(performance.now()));
        } else {
          frameId = requestAnimationFrame(tick);
        }
      }
    };
    wakeRenderRef.current = wakeRender;

    // Async Upgrade to High-Resolution NASA Blue Marble Satellite Textures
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

        renderer.render(scene, camera);
        wakeRender();
      })
      .catch(() => {
        // Fallback satellite-palette continent/ocean textures stay active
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
                if (nextVis) wakeRender();
              }
            },
            { threshold: 0.05 },
          )
        : null;
    io?.observe(wrapperEl);

    const onVisibilityChange = () => {
      isTabVisible = document.visibilityState === 'visible';
      if (isTabVisible) wakeRender();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // Initial synchronous draw & start bounded reveal if needed
    seqStartNow = performance.now();
    const needsInitialLoop = applySceneState(seqStartNow, 0);
    if (needsInitialLoop) {
      wakeRender();
    }

    const onResize = () => {
      if (disposed) return;
      const nextW = Math.max(1, wrapperEl.clientWidth);
      const nextH = Math.max(1, wrapperEl.clientHeight);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      latLngToVector3(
        CAMERA_CENTER_LAT,
        CAMERA_CENTER_LNG,
        computeFitDistance(nextW, nextH),
        camera.position,
      );
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();

      renderer.setSize(nextW, nextH);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.render(scene, camera);
      syncHyderabadLabelPosition(nextW, nextH);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(wrapperEl);

    return () => {
      disposed = true;
      isLoopRunning = false;
      wakeRenderRef.current = () => {};
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver.disconnect();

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

      markerGeoRing.dispose();
      markerGeoStem.dispose();
      markerGeoHead.dispose();
      markerGeoHit.dispose();
      hitMat.dispose();
      markerStemMat.dispose();
      originMarkers.forEach((m) => {
        m.headMat.dispose();
        m.ringMat.dispose();
      });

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

      arcEntries.forEach((arc) => {
        arc.geometry.dispose();
        arc.material.dispose();
      });

      masksAndFallback.fallbackAlbedoTexture.dispose();
      masksAndFallback.fallbackRoughnessTexture.dispose();
      masksAndFallback.maskTextureA.dispose();
      masksAndFallback.maskTextureB.dispose();
      masksAndFallback.indiaMaskTexture.dispose();
      masksAndFallback.borderMaskTexture.dispose();
      loadedMaps?.dispose();

      envTarget.dispose();
      renderer.dispose();
    };
  }, [webglCheck.supported, webglCheck.isSoftwareGl, contextLost, prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[265px] min-[390px]:h-[285px] sm:h-[325px] lg:h-[336px] select-none overflow-hidden ${
        isBeaconHovered ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      {/* Subtle Radial Warm Halo Behind Static Earth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(110, 165, 224, 0.13) 0%, rgba(196, 154, 82, 0.08) 38%, rgba(58, 16, 24, 0) 70%)',
        }}
      />

      {/* WebGL Canvas OR Graceful 2D Planet Fallback */}
      {webglCheck.supported && !contextLost ? (
        <div ref={canvasMountRef} className="w-full h-full" />
      ) : (
        <Fallback2DWorldMap
          activeOriginId={effectiveFocusOriginId}
          onSelectOrigin={onSelectOrigin}
          onHoverOrigin={onHoverOrigin}
        />
      )}

      {/* Projected Semantic DOM Callout Anchored Cleanly in the Open Ocean Below Hyderabad */}
      {webglCheck.supported && !contextLost && hydLabelPos && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute z-10 transition-opacity duration-500 ease-out ${
            hydLabelVisible ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            left: `${hydLabelPos.x}px`,
            top: `${hydLabelPos.y}px`,
            transform: 'translate(-50%, 10px)',
          }}
        >
          <div className="flex flex-col items-center">
            <span className="w-px h-3 sm:h-4 bg-[#F0D39A]/85" />
            <div
              className="px-2.5 py-1 rounded-[4px] border border-[#C49A52]/65 shadow-[0_8px_18px_rgba(14,2,5,0.78)] text-center"
              style={{
                background:
                  'linear-gradient(155deg, rgba(66, 16, 27, 0.94) 0%, rgba(36, 7, 13, 0.96) 100%)',
              }}
            >
              <p className="font-sans text-[9.5px] sm:text-[10px] font-semibold tracking-[0.14em] uppercase text-[#FFF8ED] leading-tight whitespace-nowrap">
                Hyderabad
              </p>
              <p className="font-sans text-[8px] sm:text-[8.5px] tracking-[0.1em] uppercase text-[#E6C584] leading-tight whitespace-nowrap">
                Central Distribution Hub
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
