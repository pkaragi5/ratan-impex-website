import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowRight, MapPin, X } from 'lucide-react';
import {
  BRAND_ORIGIN_GROUPS,
  HYDERABAD_DESTINATION,
  type BrandOriginGroup,
} from '../data/distributionOrigins';
import { createGlobeTextures, type GlobeTextureSet } from './network/globeTextures';
import { CountryFlag } from './network/CountryFlag';
import { BrandLogoImage } from './BrandLogoImage';

interface DistributionGlobeProps {
  onNavigate: (path: string) => void;
}

interface FloatingAnchor {
  x: number;
  y: number;
  placeLeft: boolean;
}

const GLOBE_RADIUS = 2.08;
// Initial longitude facing camera: 64°E centers Eurasia/Indian Ocean so India & all 6 sourcing nations appear immediately
const INITIAL_CENTER_LNG = 64;
const AUTO_ROTATE_RAD_PER_SEC = 0.068;

// Module-scoped reusable vectors to guarantee zero per-frame GC allocations
const _tmpWorldPos = new THREE.Vector3();
const _tmpProjected = new THREE.Vector3();
const _tmpCamDir = new THREE.Vector3();
const _tmpNormal = new THREE.Vector3();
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

function rotationYForLongitude(lng: number): number {
  const phi = ((lng + 180) / 360) * Math.PI * 2;
  return Math.PI / 2 - phi;
}

function normalizeAngleDelta(from: number, to: number): number {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

/**
 * Builds a smooth great-circle elevated 3D curve starting at Hyderabad
 * and arching cleanly outward to a sourcing country on the sphere.
 */
function buildRouteArcCurve(
  startSurfacePos: THREE.Vector3,
  endSurfacePos: THREE.Vector3,
  baseRadius: number,
): THREE.CatmullRomCurve3 {
  const startDir = startSurfacePos.clone().normalize();
  const endDir = endSurfacePos.clone().normalize();
  const dot = THREE.MathUtils.clamp(startDir.dot(endDir), -1, 1);
  const angle = Math.acos(dot);
  const sinAngle = Math.sin(angle);

  // Proportional elevation so both nearby (UAE/Oman) and distant (Poland/Ukraine) arcs clear the globe gracefully
  const peakLift = THREE.MathUtils.clamp(0.18 + angle * 0.52, 0.24, 0.68);
  const segments = 32;
  const points: THREE.Vector3[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    let dir: THREE.Vector3;
    if (sinAngle < 1e-4) {
      dir = startDir.clone().lerp(endDir, t).normalize();
    } else {
      const wA = Math.sin((1 - t) * angle) / sinAngle;
      const wB = Math.sin(t * angle) / sinAngle;
      dir = startDir
        .clone()
        .multiplyScalar(wA)
        .addScaledVector(endDir, wB)
        .normalize();
    }
    const lift = Math.sin(t * Math.PI) * peakLift;
    points.push(dir.multiplyScalar(baseRadius + lift));
  }

  return new THREE.CatmullRomCurve3(points);
}

function detectWebGLSupport(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: true };
  }
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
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

export function DistributionGlobe({ onNavigate }: DistributionGlobeProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const hyderabadTagRef = useRef<HTMLDivElement | null>(null);

  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [activeOriginId, setActiveOriginId] = useState<string | null>(null);
  const [isTouchPinned, setIsTouchPinned] = useState(false);
  const [floatingAnchor, setFloatingAnchor] = useState<FloatingAnchor>({
    x: 0.5,
    y: 0.45,
    placeLeft: false,
  });

  // Mutable refs for the WebGL loop so React state never tears down the canvas
  const activeOriginRef = useRef<string | null>(null);
  const pointerOverPanelRef = useRef(false);
  const clearHoverTimerRef = useRef<number | null>(null);
  const targetRotationYRef = useRef<number | null>(null);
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
      }
      clearHoverTimerRef.current = null;
    }, 150);
  }, [cancelPendingClear]);

  // Focus a country smoothly (used by keyboard / mobile quick origin bar)
  const focusOrigin = useCallback(
    (origin: BrandOriginGroup, pinned: boolean) => {
      const cam = cameraRef.current;
      const camAzimuth = cam ? Math.atan2(cam.position.x, cam.position.z) : 0;
      targetRotationYRef.current =
        rotationYForLongitude(origin.coordinates.lng) + camAzimuth;
      applyActiveOrigin(origin.id, pinned);
      setFloatingAnchor({ x: 0.52, y: 0.44, placeLeft: false });
    },
    [applyActiveOrigin],
  );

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

    // 1. Scene & Renderer
    const scene = new THREE.Scene();

    const width = Math.max(280, mountEl.clientWidth);
    const height = Math.max(280, mountEl.clientHeight);

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 40);
    camera.position.set(0, 1.48, 6.9);
    camera.lookAt(0, 0, 0);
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

    // 2. Studio Environment Map for refined champagne-gold metallic reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // 3. Realistic Orbital Solar Lighting Rig (crisp sunlight, cool deep-space fill, twilight terminator contrast)
    const sunWorldDir = new THREE.Vector3(6.8, 3.1, 5.6).normalize();

    const hemiLight = new THREE.HemisphereLight(0xbcd8ff, 0x160a14, 0.42);
    scene.add(hemiLight);

    const sunKeyLight = new THREE.DirectionalLight(0xfff6e8, 2.85);
    sunKeyLight.position.copy(sunWorldDir).multiplyScalar(10);
    scene.add(sunKeyLight);

    const earthshineRim = new THREE.DirectionalLight(0x4c82bd, 0.48);
    earthshineRim.position.set(-7.5, 2.0, -5.5);
    scene.add(earthshineRim);

    // 3b. Restrained Deep-Space Orbital Starfield (gives authentic outer-space viewing depth)
    const starCount = 210;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    let starSeed = 7411;
    const nextStarRand = () => {
      starSeed = (starSeed * 16807) % 2147483647;
      return (starSeed - 1) / 2147483646;
    };
    const _starColor = new THREE.Color();
    for (let i = 0; i < starCount; i++) {
      const u = nextStarRand();
      const v = nextStarRand();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const radius = 9.5 + nextStarRand() * 6.5;
      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = radius * Math.cos(phi);
      starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      const tint = nextStarRand();
      if (tint < 0.35) _starColor.set('#D8E8FF');
      else if (tint < 0.72) _starColor.set('#FFF6E5');
      else _starColor.set('#E6C994');
      const brightness = 0.45 + nextStarRand() * 0.55;
      starColors[i * 3] = _starColor.r * brightness;
      starColors[i * 3 + 1] = _starColor.g * brightness;
      starColors[i * 3 + 2] = _starColor.b * brightness;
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

    // 4. Globe Root Group
    const globeGroup = new THREE.Group();
    globeGroup.rotation.y = rotationYForLongitude(INITIAL_CENTER_LNG);
    globeGroup.rotation.x = 0.06;
    scene.add(globeGroup);

    // 5. High-Realism Satellite Earth Textures + PBR Surface with Mountain Normal Relief & Night City Lights
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createGlobeTextures(maxAniso, isSoftwareGl || isCompactViewport);
    texturesRef.current = textures;

    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 72, 54);
    const earthMat = new THREE.MeshStandardMaterial({
      map: textures.colorTexture,
      normalMap: textures.normalTexture,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: textures.roughnessTexture,
      roughness: 1.0,
      metalness: 0.06,
      envMapIntensity: 0.58,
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
          vec3 nightGlow = texture2D(uNightMap, vGlobeUv).rgb * nightMask * 1.45;
          float twilightBand = exp(-pow((sunDot - 0.01) * 5.6, 2.0)) * 0.16;
          totalEmissiveRadiance += nightGlow + vec3(0.92, 0.42, 0.16) * twilightBand;
          `,
        );
    };
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.name = 'earth_surface';
    globeGroup.add(earthMesh);

    // 5b. Real-Time Drifting 3D Floating Cloud Layer + Subtle Cloud Drop-Shadow Layer
    const cloudShadowGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.004, 64, 48);
    const cloudShadowMat = new THREE.MeshBasicMaterial({
      color: 0x040b14,
      map: textures.cloudTexture,
      transparent: true,
      opacity: 0.22,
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
      opacity: 0.9,
      roughness: 0.94,
      metalness: 0.0,
      depthWrite: false,
      envMapIntensity: 0.22,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    cloudMesh.renderOrder = 2;
    globeGroup.add(cloudMesh);

    // 6. Sun-Aware Outer-Space Rayleigh Atmospheric Scattering Halo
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
          float alpha = fresnel * mix(0.18, 0.54, sunLit);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const innerAtmoMesh = new THREE.Mesh(innerAtmoGeo, innerAtmoMat);
    innerAtmoMesh.renderOrder = 3;
    scene.add(innerAtmoMesh);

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
          float intensity = pow(rim, 3.4) * mix(0.12, 0.52, sunLit);
          vec3 col = mix(uScatterBlue, uWarmGold, 0.14);
          gl_FragColor = vec4(col, intensity);
        }
      `,
    });
    const outerHaloMesh = new THREE.Mesh(outerHaloGeo, outerHaloMat);
    outerHaloMesh.renderOrder = 3;
    scene.add(outerHaloMesh);

    // 7. Hyderabad Central Distribution Hub Marker (multi-part illuminated champagne-gold beacon + golden pulse)
    const hyderabadPos = latLngToVector3(
      HYDERABAD_DESTINATION.coordinates.lat,
      HYDERABAD_DESTINATION.coordinates.lng,
      GLOBE_RADIUS + 0.025,
    );
    const hyderabadNormal = hyderabadPos.clone().normalize();
    const hyderabadGroup = new THREE.Group();
    hyderabadGroup.position.copy(hyderabadPos);
    hyderabadGroup.quaternion.setFromUnitVectors(_upAxis, hyderabadNormal);

    const hubBaseGeo = new THREE.RingGeometry(0.032, 0.056, 32);
    hubBaseGeo.rotateX(-Math.PI / 2);
    const hubBaseMat = new THREE.MeshBasicMaterial({
      color: 0xf4d898,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const hubBaseRing = new THREE.Mesh(hubBaseGeo, hubBaseMat);
    hubBaseRing.position.y = 0.004;
    hyderabadGroup.add(hubBaseRing);

    const hubPedestalGeo = new THREE.CylinderGeometry(0.016, 0.026, 0.052, 20);
    const hubGoldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c173,
      emissive: 0x9c6e22,
      emissiveIntensity: 0.55,
      metalness: 0.82,
      roughness: 0.22,
    });
    const hubPedestal = new THREE.Mesh(hubPedestalGeo, hubGoldMat);
    hubPedestal.position.y = 0.026;
    hyderabadGroup.add(hubPedestal);

    const hubCoreGeo = new THREE.SphereGeometry(0.034, 24, 24);
    const hubCoreMat = new THREE.MeshStandardMaterial({
      color: 0xfff3cf,
      emissive: 0xf0c975,
      emissiveIntensity: 1.05,
      metalness: 0.35,
      roughness: 0.16,
    });
    const hubCore = new THREE.Mesh(hubCoreGeo, hubCoreMat);
    hubCore.position.y = 0.058;
    hyderabadGroup.add(hubCore);

    // Subtle expanding golden pulse rings around Hyderabad
    const pulseGeo = new THREE.RingGeometry(0.052, 0.072, 40);
    pulseGeo.rotateX(-Math.PI / 2);
    const pulseMatA = new THREE.MeshBasicMaterial({
      color: 0xebc87d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    const pulseRingA = new THREE.Mesh(pulseGeo, pulseMatA);
    pulseRingA.position.y = 0.007;
    hyderabadGroup.add(pulseRingA);

    const pulseMatB = new THREE.MeshBasicMaterial({
      color: 0xebc87d,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const pulseRingB = new THREE.Mesh(pulseGeo, pulseMatB);
    pulseRingB.position.y = 0.006;
    hyderabadGroup.add(pulseRingB);

    globeGroup.add(hyderabadGroup);

    // 8. Six Sourcing Country Markers + Generous Invisible Raycast Hit Spheres
    const markerRingGeo = new THREE.RingGeometry(0.022, 0.038, 24);
    markerRingGeo.rotateX(-Math.PI / 2);
    const markerCoreGeo = new THREE.SphereGeometry(0.026, 20, 20);
    const markerHitGeo = new THREE.SphereGeometry(0.14, 12, 12);
    const markerHitMat = new THREE.MeshBasicMaterial({ visible: false });

    const markerEntries: Array<{
      origin: BrandOriginGroup;
      group: THREE.Group;
      coreMat: THREE.MeshStandardMaterial;
      ringMat: THREE.MeshBasicMaterial;
      hitMesh: THREE.Mesh;
      localPos: THREE.Vector3;
    }> = [];

    const raycastTargets: THREE.Object3D[] = [earthMesh];

    for (const origin of BRAND_ORIGIN_GROUPS) {
      const pos = latLngToVector3(
        origin.coordinates.lat,
        origin.coordinates.lng,
        GLOBE_RADIUS + 0.025,
      );
      const normal = pos.clone().normalize();
      const group = new THREE.Group();
      group.position.copy(pos);
      group.quaternion.setFromUnitVectors(_upAxis, normal);

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf4e4c4,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(markerRingGeo, ringMat);
      ring.position.y = 0.004;
      group.add(ring);

      const coreMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(origin.highlightColor).lerp(new THREE.Color('#FFF3D4'), 0.48),
        emissive: new THREE.Color(origin.highlightColor),
        emissiveIntensity: 0.45,
        metalness: 0.42,
        roughness: 0.28,
      });
      const core = new THREE.Mesh(markerCoreGeo, coreMat);
      core.position.y = 0.022;
      group.add(core);

      const hitMesh = new THREE.Mesh(markerHitGeo, markerHitMat);
      hitMesh.position.y = 0.022;
      hitMesh.userData = { originId: origin.id };
      group.add(hitMesh);

      globeGroup.add(group);
      raycastTargets.push(hitMesh);
      markerEntries.push({
        origin,
        group,
        coreMat,
        ringMat,
        hitMesh,
        localPos: pos.clone(),
      });
    }

    // 8b. Refined 3D Antique-Gold Trade Corridors Connecting Sourcing Origins & Hyderabad Central Hub
    const routeArrowGeo = new THREE.ConeGeometry(0.03, 0.088, 12);
    const routeBeadGeo = new THREE.SphereGeometry(0.024, 12, 12);

    const routeEntries: Array<{
      originId: string;
      curve: THREE.CatmullRomCurve3;
      tubeGeo: THREE.TubeGeometry;
      tubeMat: THREE.MeshStandardMaterial;
      arrowMesh: THREE.Mesh;
      arrowMat: THREE.MeshStandardMaterial;
      beadMesh: THREE.Mesh;
      beadMat: THREE.MeshBasicMaterial;
      phaseOffset: number;
    }> = [];

    const hyderabadArcTarget = latLngToVector3(
      HYDERABAD_DESTINATION.coordinates.lat,
      HYDERABAD_DESTINATION.coordinates.lng,
      GLOBE_RADIUS + 0.028,
    );

    BRAND_ORIGIN_GROUPS.forEach((origin, idx) => {
      const originArcStart = latLngToVector3(
        origin.coordinates.lat,
        origin.coordinates.lng,
        GLOBE_RADIUS + 0.028,
      );

      // Curve starts at international sourcing origin and converges into Hyderabad Hub
      const curve = buildRouteArcCurve(
        originArcStart,
        hyderabadArcTarget,
        GLOBE_RADIUS + 0.028,
      );

      // Refined champagne-gold 3D arc tube (crisp without visually obscuring continents)
      const tubeGeo = new THREE.TubeGeometry(curve, 52, 0.0105, 8, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: 0xe6c37a,
        emissive: 0xb88936,
        emissiveIntensity: 0.62,
        metalness: 0.7,
        roughness: 0.25,
        transparent: true,
        opacity: 0.86,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
      globeGroup.add(tubeMesh);

      // Subtle directional pointer cone near Hyderabad convergence point
      const arrowT = 0.88;
      const arrowPos = curve.getPoint(arrowT);
      const arrowTangent = curve.getTangent(arrowT).normalize();
      const arrowMat = new THREE.MeshStandardMaterial({
        color: 0xf4dc9c,
        emissive: 0xc49a52,
        emissiveIntensity: 0.78,
        metalness: 0.64,
        roughness: 0.22,
        transparent: true,
        opacity: 0.9,
      });
      const arrowMesh = new THREE.Mesh(routeArrowGeo, arrowMat);
      arrowMesh.position.copy(arrowPos);
      arrowMesh.quaternion.setFromUnitVectors(_upAxis, arrowTangent);
      globeGroup.add(arrowMesh);

      // Restrained golden light pulse flowing from sourcing origin into Hyderabad
      const beadMat = new THREE.MeshBasicMaterial({
        color: 0xfff1c9,
        transparent: true,
        opacity: 0.88,
      });
      const beadMesh = new THREE.Mesh(routeBeadGeo, beadMat);
      beadMesh.position.copy(curve.getPoint(0.5));
      globeGroup.add(beadMesh);

      routeEntries.push({
        originId: origin.id,
        curve,
        tubeGeo,
        tubeMat,
        arrowMesh,
        arrowMat,
        beadMesh,
        beadMat,
        phaseOffset: idx / BRAND_ORIGIN_GROUPS.length,
      });
    });

    // 9. OrbitControls (smooth drag-to-inspect; zoom & pan disabled so page scrolling is never hijacked)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.rotateSpeed = 0.58;
    controls.minPolarAngle = Math.PI * 0.24;
    controls.maxPolarAngle = Math.PI * 0.76;

    let isDragging = false;
    let pointerDownXY = { x: 0, y: 0 };

    const onControlsStart = () => {
      isDragging = true;
      targetRotationYRef.current = null;
    };
    const onControlsEnd = () => {
      isDragging = false;
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('end', onControlsEnd);

    // 10. Pointer Raycasting (Hover on desktop, Tap-to-Select on touch)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let lastMoveRaycastTs = 0;

    const computeAnchorFromWorldPoint = (worldPt: THREE.Vector3): FloatingAnchor => {
      _tmpProjected.copy(worldPt).project(camera);
      const nx = (_tmpProjected.x + 1) * 0.5;
      const ny = (1 - _tmpProjected.y) * 0.5;
      return {
        x: THREE.MathUtils.clamp(nx, 0.14, 0.86),
        y: THREE.MathUtils.clamp(ny, 0.14, 0.82),
        placeLeft: nx > 0.56,
      };
    };

    const pickOriginAtClientPoint = (
      clientX: number,
      clientY: number,
    ): { originId: string | null; anchor?: FloatingAnchor } => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return { originId: null };
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(raycastTargets, false);
      if (hits.length === 0) return { originId: null };

      // Check direct marker hits first (only if facing camera hemisphere)
      for (const hit of hits) {
        const hitOriginId = hit.object.userData?.originId as string | undefined;
        if (hitOriginId) {
          _tmpWorldPos.copy(hit.point);
          _tmpNormal.copy(_tmpWorldPos).normalize();
          _tmpCamDir.copy(camera.position).normalize();
          if (_tmpNormal.dot(_tmpCamDir) > 0.08) {
            return {
              originId: hitOriginId,
              anchor: computeAnchorFromWorldPoint(_tmpWorldPos),
            };
          }
        }
      }

      // Otherwise check Earth surface UV hit-lookup (exact country polygon hover!)
      const earthHit = hits.find((h) => h.object === earthMesh);
      if (earthHit && earthHit.uv) {
        const matchedOriginId = textures.lookupOriginAtUv(earthHit.uv.x, earthHit.uv.y);
        if (matchedOriginId) {
          return {
            originId: matchedOriginId,
            anchor: computeAnchorFromWorldPoint(earthHit.point),
          };
        }
      }

      return { originId: null };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || isDragging) return;
      const now = performance.now();
      if (now - lastMoveRaycastTs < 36) return;
      lastMoveRaycastTs = now;

      const { originId, anchor } = pickOriginAtClientPoint(e.clientX, e.clientY);
      renderer.domElement.style.cursor = originId ? 'pointer' : 'grab';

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
    };

    const handlePointerLeave = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      renderer.domElement.style.cursor = 'grab';
      if (activeOriginRef.current && !isTouchPinnedRef.current) {
        scheduleClearHover();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownXY = { x: e.clientX, y: e.clientY };
      if (e.pointerType === 'mouse') {
        renderer.domElement.style.cursor = 'grabbing';
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        renderer.domElement.style.cursor = activeOriginRef.current ? 'pointer' : 'grab';
      }
      const dist = Math.hypot(
        e.clientX - pointerDownXY.x,
        e.clientY - pointerDownXY.y,
      );
      // Treat short tap/click (< 8px movement) as country selection
      if (dist > 8) return;

      const { originId, anchor } = pickOriginAtClientPoint(e.clientX, e.clientY);
      if (originId) {
        if (anchor) setFloatingAnchor(anchor);
        // On touch or click, pin the panel cleanly
        applyActiveOrigin(originId, true);
      } else if (isTouchPinnedRef.current) {
        applyActiveOrigin(null, false);
      }
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointermove', handlePointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    renderer.domElement.addEventListener('pointerdown', handlePointerDown, { passive: true });
    renderer.domElement.addEventListener('pointerup', handlePointerUp, { passive: true });

    // 11. Responsive ResizeObserver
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

    // 12. Animation Loop (GPU rAF + Software-WebGL fenceSync afterDraw pacing)
    let disposed = false;
    let isRunning = false;
    let isInView = true;
    let rafId = 0;
    let timerId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    // Pre-warm shaders on hardware GPU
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
          const state = sync ? gl2.getSyncParameter(sync, gl2.SYNC_STATUS) : gl2.SIGNALED;
          if (state === gl2.UNSIGNALED) {
            timerId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl2.deleteSync(sync);
            timerId = window.setTimeout(cb, 80);
          }
        };
        timerId = window.setTimeout(poll, 8);
      } else {
        timerId = window.setTimeout(cb, 90);
      }
    }

    const tick = () => {
      if (disposed || !isRunning) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      // Smooth focus rotation when user clicks a country pill, or gentle idle rotation
      if (targetRotationYRef.current !== null && !isDragging) {
        const deltaAngle = normalizeAngleDelta(
          globeGroup.rotation.y,
          targetRotationYRef.current,
        );
        if (Math.abs(deltaAngle) < 0.004) {
          globeGroup.rotation.y = targetRotationYRef.current;
          targetRotationYRef.current = null;
        } else {
          const factor = 1 - Math.exp(-5.2 * dt);
          globeGroup.rotation.y += deltaAngle * factor;
        }
      } else if (
        !prefersReducedMotion &&
        !isDragging &&
        !activeOriginRef.current
      ) {
        globeGroup.rotation.y += AUTO_ROTATE_RAD_PER_SEC * dt;
      }

      // Independent live atmospheric cloud drift & subtle cloud shadow offset
      if (!prefersReducedMotion) {
        cloudMesh.rotation.y += 0.016 * dt;
        cloudShadowMesh.rotation.y = cloudMesh.rotation.y - 0.014;
        starField.rotation.y += 0.0025 * dt;
      }

      // Subtle golden pulse around Hyderabad (respects prefers-reduced-motion)
      if (!prefersReducedMotion) {
        const phaseA = (elapsed * 0.48) % 1;
        const scaleA = 1 + phaseA * 2.5;
        pulseRingA.scale.set(scaleA, 1, scaleA);
        pulseMatA.opacity = (1 - phaseA) * (1 - phaseA) * 0.62;

        const phaseB = ((elapsed * 0.48) + 0.5) % 1;
        const scaleB = 1 + phaseB * 2.5;
        pulseRingB.scale.set(scaleB, 1, scaleB);
        pulseMatB.opacity = (1 - phaseB) * (1 - phaseB) * 0.46;
      } else {
        pulseRingA.scale.set(1.5, 1, 1.5);
        pulseMatA.opacity = 0.28;
        pulseMatB.opacity = 0;
      }

      // Smoothly elevate active country marker scale & emphasize active Hyderabad -> Country route line
      const currentActive = activeOriginRef.current;
      for (const entry of markerEntries) {
        const isActive = entry.origin.id === currentActive;
        const targetScale = isActive ? 1.55 : 1.0;
        const nextScale = THREE.MathUtils.damp(
          entry.group.scale.x,
          targetScale,
          9,
          dt,
        );
        entry.group.scale.setScalar(nextScale);
        entry.coreMat.emissiveIntensity = isActive ? 1.15 : 0.42;
        entry.ringMat.opacity = isActive ? 1.0 : 0.72;
      }

      for (const route of routeEntries) {
        const isActive = route.originId === currentActive;
        const hasAnyActive = currentActive !== null;
        const targetOpacity = isActive ? 1.0 : hasAnyActive ? 0.34 : 0.9;
        const targetEmissive = isActive ? 1.32 : hasAnyActive ? 0.32 : 0.74;

        route.tubeMat.opacity = THREE.MathUtils.damp(
          route.tubeMat.opacity,
          targetOpacity,
          8,
          dt,
        );
        route.tubeMat.emissiveIntensity = THREE.MathUtils.damp(
          route.tubeMat.emissiveIntensity,
          targetEmissive,
          8,
          dt,
        );
        route.arrowMat.opacity = THREE.MathUtils.damp(
          route.arrowMat.opacity,
          isActive ? 1.0 : hasAnyActive ? 0.4 : 0.95,
          8,
          dt,
        );
        const targetArrowScale = isActive ? 1.3 : 1.0;
        const nextArrowScale = THREE.MathUtils.damp(
          route.arrowMesh.scale.x,
          targetArrowScale,
          9,
          dt,
        );
        route.arrowMesh.scale.setScalar(nextArrowScale);

        if (!prefersReducedMotion) {
          const speed = isActive ? 0.42 : 0.28;
          const progress = (elapsed * speed + route.phaseOffset) % 1;
          const t = 0.04 + progress * 0.88;
          route.curve.getPoint(t, _tmpWorldPos);
          route.beadMesh.position.copy(_tmpWorldPos);
          const edgeFade =
            THREE.MathUtils.smoothstep(progress, 0.0, 0.12) *
            (1 - THREE.MathUtils.smoothstep(progress, 0.85, 1.0));
          route.beadMat.opacity = edgeFade * (isActive ? 1.0 : hasAnyActive ? 0.3 : 0.9);
          route.beadMesh.scale.setScalar(isActive ? 1.25 : 0.95);
        } else {
          route.beadMat.opacity = 0;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected Hyderabad label smoothly without React re-renders
      const tagEl = hyderabadTagRef.current;
      if (tagEl) {
        globeGroup.updateMatrixWorld();
        _tmpWorldPos.copy(hyderabadPos).applyMatrix4(globeGroup.matrixWorld);
        _tmpNormal.copy(_tmpWorldPos).normalize();
        _tmpCamDir.copy(camera.position).normalize();
        const facing = _tmpNormal.dot(_tmpCamDir);
        if (facing > 0.16) {
          _tmpProjected.copy(_tmpWorldPos).project(camera);
          const px = (_tmpProjected.x * 0.5 + 0.5) * mountEl.clientWidth;
          const py = (-_tmpProjected.y * 0.5 + 0.5) * mountEl.clientHeight;
          const opacity = THREE.MathUtils.smoothstep(facing, 0.16, 0.36);
          tagEl.style.opacity = opacity.toFixed(3);
          tagEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -145%)`;
        } else {
          tagEl.style.opacity = '0';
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
        { rootMargin: '140px 0px', threshold: 0.01 },
      );
      visibilityObserver.observe(mountEl);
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
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);

      textures.dispose();
      texturesRef.current = null;
      cameraRef.current = null;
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
      hubBaseGeo.dispose();
      hubBaseMat.dispose();
      hubPedestalGeo.dispose();
      hubGoldMat.dispose();
      hubCoreGeo.dispose();
      hubCoreMat.dispose();
      pulseGeo.dispose();
      pulseMatA.dispose();
      pulseMatB.dispose();
      markerRingGeo.dispose();
      markerCoreGeo.dispose();
      markerHitGeo.dispose();
      markerHitMat.dispose();
      for (const entry of markerEntries) {
        entry.coreMat.dispose();
        entry.ringMat.dispose();
      }
      routeArrowGeo.dispose();
      routeBeadGeo.dispose();
      for (const route of routeEntries) {
        route.tubeGeo.dispose();
        route.tubeMat.dispose();
        route.arrowMat.dispose();
        route.beadMat.dispose();
      }
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, [applyActiveOrigin, cancelPendingClear, scheduleClearHover]);

  // Graceful non-WebGL fallback
  if (webglUnavailable) {
    return (
      <div className="w-full max-w-3xl mx-auto rounded-[8px] bg-[#20080E]/80 border border-[#C49A52]/35 p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-center gap-2 text-[#DFC28D] type-kicker-sm">
          <MapPin className="w-4 h-4 shrink-0" strokeWidth={1.6} />
          <span>Central Hub: {HYDERABAD_DESTINATION.fullLabel}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {BRAND_ORIGIN_GROUPS.map((origin) => {
            const selected = activeOriginId === origin.id;
            return (
              <button
                key={origin.id}
                type="button"
                onClick={() =>
                  applyActiveOrigin(selected ? null : origin.id, !selected)
                }
                className={`p-3.5 rounded-[6px] border text-left transition-colors cursor-pointer ${
                  selected
                    ? 'bg-[#5A1522] border-[#DFC28D] text-[#FFF9F0]'
                    : 'bg-[#2A0C14] border-[#C49A52]/30 text-[#F6EFE4] hover:border-[#DFC28D]/70'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CountryFlag
                    countryId={origin.id}
                    label={origin.countryLabel}
                    className="w-6 h-4 shrink-0"
                  />
                  <span className="font-display text-lg font-semibold leading-tight">
                    {origin.shortLabel}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
        {activeOrigin && (
          <div className="rounded-[6px] bg-[#FFFDF9] text-[#231510] p-5 border border-[#C49A52]/55 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CountryFlag
                  countryId={activeOrigin.id}
                  label={activeOrigin.countryLabel}
                  className="w-6 h-4 shrink-0"
                />
                <h3 className="font-display text-xl font-semibold">
                  {activeOrigin.countryLabel}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => applyActiveOrigin(null, false)}
                aria-label="Close country details"
                className="p-1 text-[#5F5047] hover:text-[#231510] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeOrigin.brands.map(({ brand, productCount }) => (
                <a
                  key={brand.slug}
                  href={`/our-products/${brand.slug}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/our-products/${brand.slug}/`);
                  }}
                  className="flex items-center justify-between gap-2.5 p-2.5 rounded-[4px] bg-[#F6EFE4] border border-[#C49A52]/30 hover:border-[#5A1522]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {brand.logo && (
                      <div className="w-10 h-7 bg-[#FFFFFF] rounded-[3px] px-1 flex items-center justify-center shrink-0">
                        <BrandLogoImage
                          src={brand.logo}
                          alt={`${brand.name} logo`}
                          framedSizeClass="h-5"
                          imgClassName="max-h-5 max-w-full w-auto h-auto object-contain"
                        />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-sans text-xs font-semibold truncate">{brand.name}</p>
                      <p className="text-[11px] text-[#5F5047] tabular-nums">
                        {productCount} {productCount === 1 ? 'Product' : 'Products'}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#5A1522] shrink-0" />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Compute safe desktop floating coordinates positioned cleanly beside the globe stage
  const panelLeftPct = floatingAnchor.placeLeft
    ? Math.max(-16, floatingAnchor.x * 100 - 52)
    : Math.min(72, floatingAnchor.x * 100 + 8);
  const panelTopPct = Math.min(64, Math.max(6, floatingAnchor.y * 100 - 12));

  return (
    <div className="w-full flex flex-col items-center">
      {/* Large, Balanced Centred 3D Globe Stage */}
      <div
        ref={stageRef}
        className="relative w-full max-w-[350px] sm:max-w-[460px] lg:max-w-[540px] aspect-square mx-auto select-none"
      >
        {/* Subtle radial atmospheric grounding behind sphere (no cartoon glow) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[8%] rounded-full"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(196,154,82,0.11) 0%, rgba(30,68,108,0.14) 52%, rgba(40,11,18,0) 74%)',
          }}
        />

        {/* Isolated WebGL Mount Container */}
        <div
          ref={canvasMountRef}
          className="relative z-10 w-full h-full"
          role="img"
          aria-label="Interactive 3D Earth globe showing Ratan Impex sourcing countries (Malaysia, Thailand, UAE, Oman, Ukraine, Poland) and Hyderabad central distribution hub in India"
        />

        {/* Dynamic Projected Hyderabad Hub Marker Label */}
        <div
          ref={hyderabadTagRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute top-0 left-0 z-20 transition-opacity duration-200"
        >
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] bg-[#1F080E]/92 border border-[#DFC28D]/70 shadow-[0_8px_20px_rgba(24,6,10,0.54)] whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#F2D184] shrink-0" />
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.15em] text-[#FFF4DC]">
              Hyderabad Hub
            </span>
          </div>
        </div>

        {/* Floating Country-to-Brand Reveal Panel (Desktop: anchored beside country; Mobile: anchored at bottom) */}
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
            absolute left-1/2 -translate-x-1/2 bottom-3 w-[calc(100%-1.5rem)] max-w-[300px]
            md:left-[var(--ri-panel-left)] md:top-[var(--ri-panel-top)] md:bottom-auto md:translate-x-0 md:w-[276px]
            ${
              activeOrigin
                ? 'opacity-100 translate-y-0 pointer-events-auto'
                : 'opacity-0 translate-y-2 pointer-events-none'
            }`}
        >
          {displayedOrigin && (
            <div className="rounded-[6px] bg-[#FFFDF9] text-[#231510] border border-[#C49A52]/70 shadow-[0_24px_48px_-14px_rgba(12,4,6,0.72)] overflow-hidden">
              {/* Top Country Accent Rule */}
              <div
                className="h-1 w-full"
                style={{ backgroundColor: displayedOrigin.highlightColor }}
              />

              <div className="p-4 space-y-3">
                {/* Country Header */}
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
                      <h3 className="font-display text-xl font-semibold leading-tight text-[#231510] truncate">
                        {displayedOrigin.countryLabel}
                      </h3>
                    </div>
                  </div>

                  {isTouchPinned && (
                    <button
                      type="button"
                      onClick={() => applyActiveOrigin(null, false)}
                      aria-label="Close country information"
                      className="p-1 -mr-1 text-[#5F5047] hover:text-[#231510] transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" strokeWidth={1.7} />
                    </button>
                  )}
                </div>

                {/* Sourced Brands with Official Logos */}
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
                          className="group flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-[4px] bg-[#F6EFE4]/80 hover:bg-[#F6EFE4] border border-[#C49A52]/28 hover:border-[#5A1522]/55 transition-colors"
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
      </div>

      {/* Discreet Single-Row Origin Selector & Interaction Cue (Accessible on Keyboard & Mobile, Zero Cards) */}
      <div className="mt-4 sm:mt-6 w-full max-w-3xl flex flex-col items-center gap-3.5 text-center">
        <div
          role="group"
          aria-label="Inspect sourcing origin on globe"
          className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-6"
        >
          {BRAND_ORIGIN_GROUPS.map((origin) => {
            const active = activeOriginId === origin.id;
            return (
              <button
                key={origin.id}
                type="button"
                onMouseEnter={() => {
                  if (!isTouchPinnedRef.current) {
                    focusOrigin(origin, false);
                  }
                }}
                onMouseLeave={() => {
                  if (!isTouchPinnedRef.current) {
                    scheduleClearHover();
                  }
                }}
                onClick={() => {
                  if (active && isTouchPinned) {
                    applyActiveOrigin(null, false);
                  } else {
                    focusOrigin(origin, true);
                  }
                }}
                className={`inline-flex items-center gap-2 py-1 text-[12px] font-sans tracking-[0.04em] border-b transition-colors cursor-pointer ${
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

        <p className="font-sans text-[11.5px] tracking-[0.04em] text-[#DFC28D]/88">
          Hover or tap a highlighted country to inspect sourced brands · Drag to rotate
        </p>
      </div>
    </div>
  );
}
