import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/examples/jsm/postprocessing/SSAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type { CinematicHeroProduct } from '../../data/cinematicHeroProducts';
import {
  createFreightContainerTextures,
  type FreightContainerTexturePack,
} from './freightContainerMaterials';
import {
  applyProceduralNoiseSurface,
  applySubsurfaceScattering,
  createProceduralHDRI,
  createVolumetricDustParticles,
  createVolumetricLightBeams,
} from './showroomAtmosphere';
import {
  loadAndCleanProductTexture,
  type ProcessedProductTexture,
} from './productCutoutProcessor';

export type HeroViewportMode = 'desktop' | 'tablet' | 'mobile';

export interface FreightContainerSceneOptions {
  container: HTMLElement;
  products: readonly CinematicHeroProduct[];
  viewportMode: HeroViewportMode;
  reducedMotion: boolean;
  onInspectProduct: (product: CinematicHeroProduct | null) => void;
  onSelectProduct: (product: CinematicHeroProduct) => void;
  onReady?: () => void;
  onWebGLFailed?: () => void;
}

export interface FreightContainerController {
  setScrollProgress: (progress: number) => void;
  setVisible: (visible: boolean) => void;
  setSelectedProductId: (id: string | null) => void;
  dispose: () => void;
}

interface ProductStageNode {
  product: CinematicHeroProduct;
  group: THREE.Group;
  plane: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  coreShadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  ambientShadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  reflectionPlane: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  targetPos: THREE.Vector3;
  startPos: THREE.Vector3;
  baseRotY: number;
  hoverFactor: number;
  loadedFactor: number;
  textureLoaded: boolean;
  width: number;
  height: number;
}

const OFFICIAL_LOGO_ASSET_PATH = '/assets/ratan-impex-logo-light.webp';
const OFFICIAL_LOGO_ASPECT = 720 / 191; // Exact natural aspect ratio of official logo asset

const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();
const _tmpColor = new THREE.Color();
const _dummyObj = new THREE.Object3D();

let rectAreaUniformsInitialized = false;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeOutQuart(t: number): number {
  const inv = 1 - clamp01(t);
  return 1 - inv * inv * inv * inv;
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Probes whether the active WebGL driver is a software rasterizer (SwiftShader / llvmpipe).
 * Used strictly for rendering cost tuning (AA, shadow map size, DPR, RectAreaLight, sync pacing) —
 * never alters scene architecture, materials, or layout.
 */
function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: false };
  }
  const probeCanvas = document.createElement('canvas');
  let gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
  try {
    gl =
      probeCanvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      probeCanvas.getContext('webgl');
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
  if (!gl) {
    return { supported: false, isSoftwareGl: false };
  }

  let rendererStr = '';
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    } else {
      rendererStr = String(gl.getParameter(gl.RENDERER) || '');
    }
  } catch {
    rendererStr = '';
  }

  const isSoftwareGl =
    /swiftshader|llvmpipe|softpipe|software|mesa offscreen|lavapipe|basic render/i.test(
      rendererStr,
    );

  try {
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    // Ignore probe context loss helper failure
  }

  return { supported: true, isSoftwareGl };
}

export function createFreightContainerScene(
  options: FreightContainerSceneOptions,
): FreightContainerController | null {
  const {
    container,
    products,
    viewportMode,
    reducedMotion,
    onInspectProduct,
    onSelectProduct,
    onReady,
    onWebGLFailed,
  } = options;

  const probe = detectSoftwareWebGL();
  if (!probe.supported) {
    onWebGLFailed?.();
    return null;
  }

  const isMobile = viewportMode === 'mobile';
  const isTablet = viewportMode === 'tablet';
  const isSoftwareGl = probe.isSoftwareGl;

  // ============================================================================
  // RENDERER & FILMIC COMMERCIAL COLOR PIPELINE
  // ============================================================================
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl && !isMobile,
      alpha: false,
      powerPreference: 'high-performance',
      stencil: false,
    });
  } catch {
    onWebGLFailed?.();
    return null;
  }

  const maxDpr = isSoftwareGl ? 1 : isMobile ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = !isSoftwareGl && !isMobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.appendChild(renderer.domElement);

  const width = Math.max(container.clientWidth, 320);
  const height = Math.max(container.clientHeight, 320);
  renderer.setSize(width, height, false);

  // Architectural showroom scene with true floating-point equirectangular HDRI dome
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#120608', 24, 58);

  const baseFov = isMobile ? 45 : isTablet ? 41 : 39;
  const camera = new THREE.PerspectiveCamera(baseFov, width / height, 0.2, 70);
  camera.position.set(0, 1.38, isMobile ? 12.2 : 11.4);
  camera.lookAt(0, 1.54, 0.8);

  // Floating-point Equirectangular HDRI (full-strength IBL reflections + moody atmospheric HDRI dome)
  const hdri = createProceduralHDRI(renderer);
  scene.environment = hdri.envMap;
  scene.environmentIntensity = 1.12;
  scene.background = hdri.backgroundTex;
  scene.backgroundBlurriness = 0.22;
  scene.backgroundIntensity = 0.34;

  // Lifecycle & render-on-demand variables declared early so texture callbacks can trigger renders
  let disposed = false;
  let isVisible = true;
  let needsRender = true;
  let frameTimerId = 0;
  let rafId = 0;
  let softwareSyncPending = false;
  let contextLost = false;
  let lastFrameTime = performance.now();

  let requestFrameRef: () => void = () => {
    needsRender = true;
  };

  // Load real photographed architectural textures + helper PBR maps
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures: FreightContainerTexturePack = createFreightContainerTextures(
    isSoftwareGl ? 1 : maxAniso,
    () => {
      if (!disposed) {
        requestFrameRef();
      }
    },
  );

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const loadedTextures: THREE.Texture[] = [];
  const processedProducts: ProcessedProductTexture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    // Ensure UV2 exists so Three.js PBR aoMap ambient occlusion evaluates on every architectural mesh
    if (g.attributes.uv && !g.attributes.uv2) {
      g.setAttribute('uv2', g.attributes.uv);
    }
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // ============================================================================
  // SHARED PHOTOREALISTIC ARCHITECTURAL PBR MATERIALS
  // Enhanced with Procedural fBM Noise Micro-Relief, UV2 Ambient Occlusion (aoMap),
  // Fresnel Planar Reflection Blending, and Subsurface Scattering (SSS).
  // ============================================================================
  // Photographed Dark Brushed Gunmetal Steel (Container Doors & Side Shell)
  const brushedSteelMat = trackMat(
    applyProceduralNoiseSurface(
      new THREE.MeshPhysicalMaterial({
        color: '#F2EAE2',
        map: textures.brushedSteelColor,
        roughnessMap: textures.brushedSteelRoughness,
        bumpMap: textures.proceduralSteelBump,
        bumpScale: 0.012,
        aoMap: textures.architecturalPanelAo,
        aoMapIntensity: 0.68,
        roughness: 0.44,
        metalness: 0.56,
        anisotropy: isSoftwareGl ? 0 : 0.58,
        clearcoat: 0.16,
        clearcoatRoughness: 0.36,
        envMapIntensity: 1.28,
      }),
      {
        scale: 2.3,
        tonalStrength: 0.065,
        roughnessStrength: 0.14,
        cacheKey: 'brushed_steel',
      },
    ),
  );

  // Heavy Structural Dark Forged Steel (Corner Posts, Castings, Portal Frame, Locking Rods)
  const structuralSteelMat = trackMat(
    applyProceduralNoiseSurface(
      new THREE.MeshPhysicalMaterial({
        color: '#483D3A',
        map: textures.brushedSteelColor,
        roughnessMap: textures.brushedSteelRoughness,
        bumpMap: textures.proceduralSteelBump,
        bumpScale: 0.01,
        aoMap: textures.architecturalPanelAo,
        aoMapIntensity: 0.58,
        roughness: 0.4,
        metalness: 0.64,
        clearcoat: 0.18,
        clearcoatRoughness: 0.32,
        envMapIntensity: 1.24,
      }),
      {
        scale: 2.6,
        tonalStrength: 0.055,
        roughnessStrength: 0.12,
        cacheKey: 'structural_steel',
      },
    ),
  );

  // Restrained Satin Brushed Antique Brass (Hinges, Locking Cams, Handles, Hairline Inlays)
  const antiqueBrassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      map: textures.brushedBrassColor,
      roughnessMap: textures.brushedBrassRoughness,
      roughness: 0.32,
      metalness: 0.92,
      anisotropy: isSoftwareGl ? 0 : 0.65,
      clearcoat: 0.2,
      clearcoatRoughness: 0.3,
      envMapIntensity: 1.22,
    }),
  );

  // Matte Black EPDM Rubber Weatherseal Gasket & Shadow Toe-Kick Recess
  const rubberGasketMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#090707',
      roughness: 0.94,
      metalness: 0.04,
      envMapIntensity: 0.14,
    }),
  );

  // Authentic Photographed Dark American Walnut (Hand-Rubbed Architectural Matte Oil Finish)
  const walnutMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#B89E8E',
      map: textures.walnutColor,
      roughnessMap: textures.walnutRoughness,
      aoMap: textures.architecturalPanelAo,
      aoMapIntensity: 0.62,
      roughness: 0.82,
      metalness: 0.02,
      envMapIntensity: 0.24,
    }),
  );

  // Slightly Deeper Walnut for Interior Exhibition Deck & Recessed Shadow Trim
  const darkWalnutDeckMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#8E7568',
      map: textures.walnutColor,
      roughnessMap: textures.walnutRoughness,
      aoMap: textures.architecturalPanelAo,
      aoMapIntensity: 0.68,
      roughness: 0.78,
      metalness: 0.02,
      envMapIntensity: 0.26,
    }),
  );

  // Photorealistic Luxury Burgundy Venetian-Plaster & Walnut Architectural Showroom Backdrop
  const showroomBackdropMat = trackMat(
    applyProceduralNoiseSurface(
      new THREE.MeshStandardMaterial({
        color: '#DFD2C8',
        map: textures.showroomWallBackdrop,
        normalMap: textures.proceduralPlasterNormal,
        normalScale: new THREE.Vector2(0.24, 0.24),
        aoMap: textures.architecturalPanelAo,
        aoMapIntensity: 0.62,
        roughness: 0.92,
        metalness: 0.0,
        envMapIntensity: 0.1,
      }),
      {
        scale: 1.25,
        tonalStrength: 0.075,
        roughnessStrength: 0.1,
        cacheKey: 'showroom_backdrop',
      },
    ),
  );

  // Deep Muted Burgundy Venetian Plaster (Flanking Architectural Wing Walls)
  const burgundyWallMat = trackMat(
    applyProceduralNoiseSurface(
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        map: textures.burgundyPlasterColor,
        roughnessMap: textures.burgundyPlasterRoughness,
        normalMap: textures.proceduralPlasterNormal,
        normalScale: new THREE.Vector2(0.42, 0.42),
        aoMap: textures.architecturalPanelAo,
        aoMapIntensity: 0.72,
        roughness: 0.9,
        metalness: 0.02,
        envMapIntensity: 0.22,
      }),
      {
        scale: 1.4,
        tonalStrength: 0.085,
        roughnessStrength: 0.12,
        cacheKey: 'burgundy_wall',
      },
    ),
  );

  // Recessed Deep Velvet-Burgundy Interior Exhibition Wall
  const interiorBurgundyMat = trackMat(
    applyProceduralNoiseSurface(
      new THREE.MeshStandardMaterial({
        color: '#6E1E2E',
        map: textures.burgundyPlasterColor,
        roughnessMap: textures.burgundyPlasterRoughness,
        normalMap: textures.proceduralPlasterNormal,
        normalScale: new THREE.Vector2(0.36, 0.36),
        aoMap: textures.architecturalPanelAo,
        aoMapIntensity: 0.78,
        roughness: 0.92,
        metalness: 0.02,
        envMapIntensity: 0.14,
      }),
      {
        scale: 1.6,
        tonalStrength: 0.08,
        roughnessStrength: 0.1,
        cacheKey: 'interior_burgundy',
      },
    ),
  );

  // Matte Architectural Dark Espresso Acoustic Ceiling
  const interiorCeilingMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#14090A',
      roughness: 0.98,
      metalness: 0.0,
      envMapIntensity: 0.04,
    }),
  );

  // Authentic Photographed Honed Nero-Marquina Stone Flooring Overlay
  // Semi-transparent with Fresnel + Procedural fBM Noise modulation over live planar Reflector
  const stoneFloorMat = trackMat(
    applyProceduralNoiseSurface(
      new THREE.MeshPhysicalMaterial({
        color: '#D8D5D2',
        map: textures.stoneFloorColor,
        roughnessMap: textures.stoneFloorRoughness,
        normalMap: textures.proceduralStoneNormal,
        normalScale: new THREE.Vector2(0.28, 0.28),
        aoMap: textures.floorPerimeterAo,
        aoMapIntensity: 0.85,
        roughness: 0.46,
        metalness: 0.06,
        clearcoat: 0.32,
        clearcoatRoughness: 0.28,
        envMapIntensity: 0.86,
        transparent: true,
        opacity: 0.86,
      }),
      {
        scale: 1.55,
        tonalStrength: 0.09,
        roughnessStrength: 0.18,
        fresnelReflectionMix: isMobile ? 0.72 : 0.84,
        cacheKey: 'stone_floor_planar',
      },
    ),
  );

  // Honed Pietra-Grey / Nero-Marquina Dark Stone Pedestal Cap Slabs
  const pedestalStoneMat = trackMat(
    applyProceduralNoiseSurface(
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        map: textures.pedestalStoneColor,
        roughnessMap: textures.pedestalStoneRoughness,
        normalMap: textures.proceduralStoneNormal,
        normalScale: new THREE.Vector2(0.22, 0.22),
        aoMap: textures.architecturalPanelAo,
        aoMapIntensity: 0.56,
        roughness: 0.42,
        metalness: 0.08,
        clearcoat: 0.28,
        clearcoatRoughness: 0.28,
        envMapIntensity: 0.78,
      }),
      {
        scale: 2.4,
        tonalStrength: 0.06,
        roughnessStrength: 0.12,
        cacheKey: 'pedestal_stone',
      },
    ),
  );

  // Translucent Backlit Honey-Alabaster / Onyx Material with Physically Motivated Subsurface Scattering (SSS)
  const alabasterSssMat = trackMat(
    applySubsurfaceScattering(
      new THREE.MeshPhysicalMaterial({
        color: '#F3DEC0',
        map: textures.alabasterColor,
        normalMap: textures.proceduralStoneNormal,
        normalScale: new THREE.Vector2(0.18, 0.18),
        roughness: 0.32,
        metalness: 0.0,
        clearcoat: 0.48,
        clearcoatRoughness: 0.24,
        sheen: 0.45,
        sheenRoughness: 0.55,
        sheenColor: new THREE.Color('#FFE2B6'),
        emissive: new THREE.Color('#C97A34'),
        emissiveIntensity: 0.32,
        envMapIntensity: 0.65,
      }),
      {
        color: '#FFB766',
        intensity: 1.18,
        distortion: 0.4,
        power: 2.1,
        ambientWrap: 0.42,
        lightPos: new THREE.Vector3(0, 3.6, 2.2),
        cacheKey: 'alabaster_columns',
      },
    ),
  );

  // Dark Satin Obsidian Backing for Official Ratan Impex Logo Fascia Plaque
  const plaqueBackingMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#13080A',
      roughness: 0.38,
      metalness: 0.45,
      clearcoat: 0.2,
      clearcoatRoughness: 0.32,
      envMapIntensity: 0.75,
    }),
  );

  // Subtle Warm Recessed Downlight Lens Material (tiny optical aperture inside dark-bronze cans)
  const fixtureLensMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#FFF1D4',
      emissive: new THREE.Color('#F5C882'),
      emissiveIntensity: 0,
      roughness: 0.25,
      metalness: 0.0,
    }),
  );

  // ============================================================================
  // 1. PHOTOREALISTIC ARCHITECTURAL SHOWROOM ENVIRONMENT
  //    Live Planar Floor Reflector beneath honed Nero-Marquina stone overlay,
  //    vaulted architectural HDRI dome, burgundy Venetian-plaster gallery bays,
  //    and flanking translucent backlit honey-alabaster SSS architectural columns.
  // ============================================================================
  const showroomGroup = new THREE.Group();
  scene.add(showroomGroup);

  // Live Planar Mirror Reflection Layer (Three.js Reflector) embedded beneath honed stone floor
  const reflectorTexSize = isSoftwareGl ? 256 : isMobile ? 512 : 1024;
  const floorReflector = new Reflector(trackGeo(new THREE.PlaneGeometry(24, 20)), {
    clipBias: 0.003,
    textureWidth: reflectorTexSize,
    textureHeight: reflectorTexSize,
    color: 0x9b867d,
  });
  floorReflector.rotation.x = -Math.PI / 2;
  floorReflector.position.set(0, 0.001, 2.2);
  showroomGroup.add(floorReflector);

  // Honed Dark Nero-Marquina Stone Flooring Overlay with Fresnel Planar Reflection Blend (y = 0.006)
  const hallFloor = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(36, 36)), stoneFloorMat);
  hallFloor.rotation.x = -Math.PI / 2;
  hallFloor.position.set(0, 0.006, 2);
  hallFloor.receiveShadow = true;
  hallFloor.renderOrder = 1;
  showroomGroup.add(hallFloor);

  // Monumental Photographed Architectural Gallery Rear Wall (clean full-height frame behind hero headline!)
  const roomBackZ = -5.6;
  const rearWallW = 24.4;
  const rearWallH = 10.6;
  const rearBackdropWall = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(rearWallW, rearWallH)),
    showroomBackdropMat,
  );
  rearBackdropWall.position.set(0, rearWallH * 0.5 + 0.08, roomBackZ);
  rearBackdropWall.receiveShadow = true;
  showroomGroup.add(rearBackdropWall);

  // Architectural Walnut & Satin-Brass Cornice crowning the rear gallery wall at vault ceiling height
  const rearCorniceWalnut = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(rearWallW + 0.3, 0.24, 0.34)),
    walnutMat,
  );
  rearCorniceWalnut.position.set(0, rearWallH + 0.14, roomBackZ + 0.14);
  showroomGroup.add(rearCorniceWalnut);

  const rearCorniceBrass = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(rearWallW + 0.32, 0.022, 0.36)),
    antiqueBrassMat,
  );
  rearCorniceBrass.position.set(0, rearWallH + 0.025, roomBackZ + 0.15);
  showroomGroup.add(rearCorniceBrass);

  // Dark Architectural Skirting Baseboard + Wall-Floor Ambient Occlusion Seam
  const rearSkirting = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(rearWallW, 0.16, 0.14)),
    structuralSteelMat,
  );
  rearSkirting.position.set(0, 0.08, roomBackZ + 0.07);
  showroomGroup.add(rearSkirting);

  // Flanking Translucent Backlit Honey-Alabaster Architectural Columns (Showcasing Subsurface Scattering!)
  const alabasterLights: THREE.PointLight[] = [];
  for (const side of [-1, 1] as const) {
    const colX = side * (isMobile ? 3.85 : 4.35);
    const colZ = 0.72;
    const colGroup = new THREE.Group();
    colGroup.position.set(colX, 0, colZ);
    showroomGroup.add(colGroup);

    // Grounded Contact AO Shadow beneath each architectural column
    const colShadow = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.45, 1.45)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: textures.productAmbientShadowTexture,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
        }),
      ),
    );
    colShadow.rotation.x = -Math.PI / 2;
    colShadow.position.set(0, 0.012, 0);
    colShadow.renderOrder = 2;
    colGroup.add(colShadow);

    // Honed stone + dark walnut plinth base
    const baseStone = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.68, 0.34, 0.68)),
      pedestalStoneMat,
    );
    baseStone.position.set(0, 0.17, 0);
    baseStone.castShadow = true;
    baseStone.receiveShadow = true;
    colGroup.add(baseStone);

    const baseCollar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.245, 0.255, 0.045, 28)),
      antiqueBrassMat,
    );
    baseCollar.position.set(0, 0.362, 0);
    colGroup.add(baseCollar);

    // Sculpted Translucent Honey-Alabaster Diffuser Shaft (Physical SSS material)
    const alabasterShaft = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.21, 0.22, 2.38, 32)),
      alabasterSssMat,
    );
    alabasterShaft.position.set(0, 1.57, 0);
    alabasterShaft.castShadow = true;
    alabasterShaft.receiveShadow = true;
    colGroup.add(alabasterShaft);

    // Mid-height & Top Satin Antique-Brass Architectural Binding Rings
    for (const ringY of [1.18, 1.98, 2.77]) {
      const ring = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.226, 0.226, 0.024, 28)),
        antiqueBrassMat,
      );
      ring.position.set(0, ringY, 0);
      colGroup.add(ring);
    }

    const crownCap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.225, 0.06, 28)),
      structuralSteelMat,
    );
    crownCap.position.set(0, 2.8, 0);
    colGroup.add(crownCap);

    // Warm internal alabaster bounce light sculpting nearby container ribs & floor reflection
    const colGlow = new THREE.PointLight('#FFC985', 2.4, 7.2, 1.7);
    colGlow.position.set(colX - side * 0.28, 1.68, colZ + 0.45);
    scene.add(colGlow);
    alabasterLights.push(colGlow);
  }

  // Dimensional Flanking Showroom Wing Walls (True 3D architectural depth on both sides!)
  const roomHalfW = 10.4;
  const roomHeight = 11.4;
  const wainscotH = 2.25;
  const wingLen = 20.0;
  const wingCenterZ = roomBackZ + wingLen * 0.5;
  const sideWallGeo = trackGeo(new THREE.PlaneGeometry(wingLen, roomHeight));
  const sideWainscotGeo = trackGeo(new THREE.BoxGeometry(0.14, wainscotH, wingLen));
  const sideRailGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.036, wingLen));
  const sidePierGeo = trackGeo(new THREE.BoxGeometry(0.54, roomHeight, 0.58));
  const pierRevealGeo = trackGeo(new THREE.BoxGeometry(0.02, roomHeight, 0.02));

  for (const side of [-1, 1] as const) {
    const wallX = side * roomHalfW;
    const sWall = new THREE.Mesh(sideWallGeo, burgundyWallMat);
    sWall.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    sWall.position.set(wallX, roomHeight * 0.5, wingCenterZ);
    sWall.receiveShadow = true;
    showroomGroup.add(sWall);

    const sWain = new THREE.Mesh(sideWainscotGeo, walnutMat);
    sWain.position.set(wallX - side * 0.07, wainscotH * 0.5, wingCenterZ);
    sWain.receiveShadow = true;
    showroomGroup.add(sWain);

    const sRail = new THREE.Mesh(sideRailGeo, antiqueBrassMat);
    sRail.position.set(wallX - side * 0.09, wainscotH + 0.018, wingCenterZ);
    showroomGroup.add(sRail);

    // Architectural walnut flanking columns with hairline brass reveals
    for (const cz of [-2.4, 2.2, 6.8, 11.4]) {
      const col = new THREE.Mesh(sidePierGeo, walnutMat);
      col.position.set(wallX - side * 0.27, roomHeight * 0.5, cz);
      col.receiveShadow = true;
      showroomGroup.add(col);

      const reveal = new THREE.Mesh(pierRevealGeo, antiqueBrassMat);
      reveal.position.set(wallX - side * 0.545, roomHeight * 0.5, cz - 0.28);
      showroomGroup.add(reveal);
    }
  }

  // ============================================================================
  // 2. REFINED INDUSTRIAL EXHIBITION CONTAINER PAVILION (Grounded flush at y = 0)
  //    Balanced architectural proportions: W = 5.66, H = 3.20, D = 6.26
  //    Authentic brushed gunmetal steel, sculpted double doors, forged brass hardware.
  // ============================================================================
  const containerGroup = new THREE.Group();
  scene.add(containerGroup);

  const W = 5.66;
  const H = 3.2;
  const D = 6.26;
  const frontZ = 3.04;
  const backZ = frontZ - D; // -3.22
  const centerZ = (frontZ + backZ) * 0.5; // -0.09
  const floorTopY = 0.16;
  const headerBottomY = 2.83; // Clear opening height = 2.67, header height = 0.37

  // Multi-Layer Physically Grounded Chassis Contact Shadows on Dark Stone Floor (above y=0.006 stone overlay)
  const outerShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.containerContactShadowTexture,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    }),
  );
  const outerShadow = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(W + 1.85, D + 1.68)),
    outerShadowMat,
  );
  outerShadow.rotation.x = -Math.PI / 2;
  outerShadow.position.set(0, 0.012, centerZ);
  outerShadow.renderOrder = 2;
  containerGroup.add(outerShadow);

  const tightShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.containerContactShadowTexture,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    }),
  );
  const tightShadow = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(W + 0.36, D + 0.34)),
    tightShadowMat,
  );
  tightShadow.rotation.x = -Math.PI / 2;
  tightShadow.position.set(0, 0.015, centerZ);
  tightShadow.renderOrder = 2;
  containerGroup.add(tightShadow);

  // Restrained Warm Tungsten Light Spill across the Honed Stone Threshold (expands as doors open)
  const floorSpillMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.floorGlowTexture,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const floorSpill = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(8.2, 6.8)),
    floorSpillMat,
  );
  floorSpill.rotation.x = -Math.PI / 2;
  floorSpill.position.set(0, 0.02, frontZ + 2.55);
  floorSpill.renderOrder = 2;
  containerGroup.add(floorSpill);

  // Grounded Heavy Steel Under-Frame Chassis & Bearing Rails
  const bottomChassis = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(W - 0.08, floorTopY - 0.02, D - 0.08)),
    structuralSteelMat,
  );
  bottomChassis.position.set(0, 0.02 + (floorTopY - 0.02) * 0.5, centerZ);
  bottomChassis.castShadow = true;
  bottomChassis.receiveShadow = true;
  containerGroup.add(bottomChassis);

  const sideRailBottomGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.16, D));
  for (const sx of [-W * 0.5 + 0.09, W * 0.5 - 0.09]) {
    const rail = new THREE.Mesh(sideRailBottomGeo, structuralSteelMat);
    rail.position.set(sx, 0.08, centerZ);
    rail.castShadow = true;
    rail.receiveShadow = true;
    containerGroup.add(rail);
  }

  const frontSillBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(W - 0.2, 0.16, 0.24)),
    structuralSteelMat,
  );
  frontSillBeam.position.set(0, 0.08, frontZ - 0.1);
  frontSillBeam.castShadow = true;
  frontSillBeam.receiveShadow = true;
  containerGroup.add(frontSillBeam);

  // Hairline Satin Antique-Brass Threshold Edge Trim
  const sillBrassLip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(W - 0.44, 0.014, 0.028)),
    antiqueBrassMat,
  );
  sillBrassLip.position.set(0, floorTopY + 0.004, frontZ + 0.012);
  containerGroup.add(sillBrassLip);

  // Exterior Side Walls & 3D Modeled Structural Side Corrugation Ribs
  const wallH = headerBottomY - floorTopY;
  const sideCoreGeo = trackGeo(new THREE.BoxGeometry(0.1, H - 0.28, D - 0.36));
  const leftWallCore = new THREE.Mesh(sideCoreGeo, brushedSteelMat);
  leftWallCore.position.set(-W * 0.5 + 0.11, floorTopY + (H - 0.28) * 0.5, centerZ);
  leftWallCore.castShadow = true;
  leftWallCore.receiveShadow = true;
  containerGroup.add(leftWallCore);

  const rightWallCore = new THREE.Mesh(sideCoreGeo, brushedSteelMat);
  rightWallCore.position.set(W * 0.5 - 0.11, floorTopY + (H - 0.28) * 0.5, centerZ);
  rightWallCore.castShadow = true;
  rightWallCore.receiveShadow = true;
  containerGroup.add(rightWallCore);

  const ribsPerSide = 14;
  const sideRibGeo = trackGeo(new THREE.BoxGeometry(0.06, H - 0.44, 0.18));
  const sideRibsInst = new THREE.InstancedMesh(sideRibGeo, brushedSteelMat, ribsPerSide * 2);
  sideRibsInst.castShadow = true;
  sideRibsInst.receiveShadow = true;

  let ribIdx = 0;
  const ribSpanZ = D - 0.76;
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < ribsPerSide; i++) {
      const zPos = backZ + 0.38 + (i / (ribsPerSide - 1)) * ribSpanZ;
      _dummyObj.position.set(side * (W * 0.5 - 0.055), floorTopY + (H - 0.3) * 0.5, zPos);
      _dummyObj.rotation.set(0, 0, 0);
      _dummyObj.scale.set(1, 1, 1);
      _dummyObj.updateMatrix();
      sideRibsInst.setMatrixAt(ribIdx++, _dummyObj.matrix);
    }
  }
  sideRibsInst.instanceMatrix.needsUpdate = true;
  sideRibsInst.computeBoundingSphere();
  containerGroup.add(sideRibsInst);

  // Rear Structural Wall & Roof Deck
  const rearSteelWall = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(W - 0.16, H - 0.16, 0.14)),
    brushedSteelMat,
  );
  rearSteelWall.position.set(0, H * 0.5, backZ + 0.07);
  rearSteelWall.castShadow = true;
  containerGroup.add(rearSteelWall);

  const roofDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(W - 0.12, 0.16, D - 0.12)),
    brushedSteelMat,
  );
  roofDeck.position.set(0, H - 0.08, centerZ);
  roofDeck.castShadow = true;
  roofDeck.receiveShadow = true;
  containerGroup.add(roofDeck);

  // Top Longitudinal Steel Rails & Heavy Corner Portal Columns
  const topSideRailGeo = trackGeo(new THREE.BoxGeometry(0.2, 0.22, D));
  for (const sx of [-W * 0.5 + 0.1, W * 0.5 - 0.1]) {
    const rail = new THREE.Mesh(topSideRailGeo, structuralSteelMat);
    rail.position.set(sx, H - 0.11, centerZ);
    rail.castShadow = true;
    containerGroup.add(rail);
  }

  const cornerPostGeo = trackGeo(new THREE.BoxGeometry(0.24, H, 0.26));
  for (const cx of [-W * 0.5 + 0.12, W * 0.5 - 0.12]) {
    for (const cz of [frontZ - 0.11, backZ + 0.11]) {
      const post = new THREE.Mesh(cornerPostGeo, structuralSteelMat);
      post.position.set(cx, H * 0.5, cz);
      post.castShadow = true;
      post.receiveShadow = true;
      containerGroup.add(post);
    }
  }

  // Sculpted ISO Corner Castings with Recessed Twist-Lock Pockets & Hairline Brass Collar
  const castingGeo = trackGeo(new THREE.BoxGeometry(0.27, 0.23, 0.27));
  const pocketGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.075, 0.03));
  const brassSeatGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.018, 0.28));

  for (const cx of [-W * 0.5 + 0.13, W * 0.5 - 0.13]) {
    for (const cz of [frontZ - 0.12, backZ + 0.12]) {
      for (const cy of [0.115, H - 0.115]) {
        const casting = new THREE.Mesh(castingGeo, structuralSteelMat);
        casting.position.set(cx, cy, cz);
        casting.castShadow = true;
        containerGroup.add(casting);

        if (cz > 0) {
          const pocket = new THREE.Mesh(pocketGeo, rubberGasketMat);
          pocket.position.set(cx, cy, frontZ + 0.014);
          containerGroup.add(pocket);
        }

        const brassSeat = new THREE.Mesh(brassSeatGeo, antiqueBrassMat);
        brassSeat.position.set(cx, cy > 1 ? cy - 0.12 : cy + 0.12, cz);
        containerGroup.add(brassSeat);
      }
    }
  }

  // Front Structural Header Lintel
  const headerH = H - headerBottomY; // 0.37
  const frontHeaderBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(W - 0.44, headerH, 0.26)),
    structuralSteelMat,
  );
  frontHeaderBeam.position.set(0, headerBottomY + headerH * 0.5, frontZ - 0.1);
  frontHeaderBeam.castShadow = true;
  frontHeaderBeam.receiveShadow = true;
  containerGroup.add(frontHeaderBeam);

  const headerBrassTrim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(W - 0.48, 0.014, 0.028)),
    antiqueBrassMat,
  );
  headerBrassTrim.position.set(0, headerBottomY + 0.007, frontZ + 0.026);
  containerGroup.add(headerBrassTrim);

  // ============================================================================
  // 3. OFFICIAL PHYSICAL RATAN IMPEX FASCIA BRAND MARK
  //    Uses authentic /assets/ratan-impex-logo-light.webp (exact 720x191 aspect)
  // ============================================================================
  const plaqueW = 1.92;
  const plaqueH = 0.3;
  const plaqueY = headerBottomY + headerH * 0.5 + 0.01;
  const plaqueZ = frontZ + 0.036;

  const plaqueBezel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(plaqueW + 0.028, plaqueH + 0.028, 0.022)),
    antiqueBrassMat,
  );
  plaqueBezel.position.set(0, plaqueY, plaqueZ);
  containerGroup.add(plaqueBezel);

  const plaqueFace = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(plaqueW, plaqueH, 0.028)),
    plaqueBackingMat,
  );
  plaqueFace.position.set(0, plaqueY, plaqueZ + 0.004);
  containerGroup.add(plaqueFace);

  const logoH = 0.218;
  const logoW = logoH * OFFICIAL_LOGO_ASPECT;
  const logoMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0,
      alphaTest: 0.03,
      roughness: 0.36,
      metalness: 0.18,
      envMapIntensity: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  const logoPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(logoW, logoH)), logoMat);
  logoPlane.position.set(0, plaqueY, plaqueZ + 0.02);
  containerGroup.add(logoPlane);

  const textureLoader = new THREE.TextureLoader();
  let logoLoaded = false;
  let logoFade = 0;

  textureLoader.load(
    OFFICIAL_LOGO_ASSET_PATH,
    (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = isSoftwareGl ? 1 : Math.min(8, maxAniso);
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
      loadedTextures.push(tex);
      logoMat.map = tex;
      logoMat.opacity = 1;
      logoMat.needsUpdate = true;
      logoLoaded = true;
      logoFade = 1;
      requestFrame();
    },
    undefined,
    () => {
      // Ignore failure cleanly
    },
  );

  // ============================================================================
  // 4. LUXURY EXHIBITION INTERIOR & SCULPTED ARCHITECTURAL DISPLAY PEDESTALS
  //    Photographed dark American walnut deck & framing pilasters, deep burgundy
  //    acoustic plaster rear gallery wall, matte acoustic soffit with realistic
  //    miniature dark-bronze track spotlights, and sculpted stone-capped plinths.
  // ============================================================================
  const innerW = W - 0.42; // 5.24
  const innerD = D - 0.34; // 5.92

  // Dark American Walnut Exhibition Deck
  const interiorDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(innerW, 0.03, innerD)),
    darkWalnutDeckMat,
  );
  interiorDeck.position.set(0, floorTopY + 0.005, centerZ + 0.02);
  interiorDeck.receiveShadow = true;
  containerGroup.add(interiorDeck);

  // Recessed Deep Burgundy Plaster Interior Gallery Walls
  const innerSideGeo = trackGeo(new THREE.PlaneGeometry(innerD, wallH));
  const innerLeftWall = new THREE.Mesh(innerSideGeo, interiorBurgundyMat);
  innerLeftWall.rotation.y = Math.PI / 2;
  innerLeftWall.position.set(-innerW * 0.5 + 0.01, floorTopY + wallH * 0.5, centerZ + 0.02);
  containerGroup.add(innerLeftWall);

  const innerRightWall = new THREE.Mesh(innerSideGeo, interiorBurgundyMat);
  innerRightWall.rotation.y = -Math.PI / 2;
  innerRightWall.position.set(innerW * 0.5 - 0.01, floorTopY + wallH * 0.5, centerZ + 0.02);
  containerGroup.add(innerRightWall);

  const innerBackWall = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(innerW, wallH)),
    interiorBurgundyMat,
  );
  innerBackWall.position.set(0, floorTopY + wallH * 0.5, backZ + 0.19);
  containerGroup.add(innerBackWall);

  // Photographed Dark Walnut Rear Framing Pilasters + Subtle Horizontal Dado Molding
  const innerPilasterGeo = trackGeo(new THREE.BoxGeometry(0.24, wallH, 0.07));
  const innerPilasterTrimGeo = trackGeo(new THREE.BoxGeometry(0.012, wallH, 0.012));
  for (const ix of [-2.25, -0.82, 0.82, 2.25]) {
    const pil = new THREE.Mesh(innerPilasterGeo, darkWalnutDeckMat);
    pil.position.set(ix, floorTopY + wallH * 0.5, backZ + 0.225);
    containerGroup.add(pil);

    const trim = new THREE.Mesh(innerPilasterTrimGeo, antiqueBrassMat);
    trim.position.set(ix + (ix < 0 ? 0.122 : -0.122), floorTopY + wallH * 0.5, backZ + 0.26);
    containerGroup.add(trim);
  }

  const innerBackWainscot = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(innerW, 0.72, 0.05)),
    darkWalnutDeckMat,
  );
  innerBackWainscot.position.set(0, floorTopY + 0.36, backZ + 0.21);
  containerGroup.add(innerBackWainscot);

  // Matte Architectural Dark Acoustic Ceiling (ZERO glare orb, ZERO neon LED bars!)
  const innerCeiling = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(innerW, innerD)),
    interiorCeilingMat,
  );
  innerCeiling.rotation.x = Math.PI / 2;
  innerCeiling.position.set(0, headerBottomY + 0.04, centerZ + 0.02);
  containerGroup.add(innerCeiling);

  // Architectural Dark-Bronze Recessed Gallery Track & 5 Miniature Downlight Fixtures
  const trackRail = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(innerW - 0.7, 0.024, 0.045)),
    structuralSteelMat,
  );
  trackRail.position.set(0, headerBottomY + 0.025, 1.38);
  containerGroup.add(trackRail);

  const canGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.042, 0.11, 14));
  const lensGeo = trackGeo(new THREE.CircleGeometry(0.028, 12));
  for (const fx of [-1.85, -0.95, 0.0, 0.95, 1.85]) {
    const can = new THREE.Mesh(canGeo, structuralSteelMat);
    can.position.set(fx, headerBottomY - 0.03, 1.38);
    can.rotation.x = -0.34; // Angled gracefully toward display pedestals
    containerGroup.add(can);

    const lens = new THREE.Mesh(lensGeo, fixtureLensMat);
    lens.position.set(fx, headerBottomY - 0.082, 1.36);
    lens.rotation.x = Math.PI / 2 - 0.34;
    containerGroup.add(lens);
  }

  // Track pedestal warm spotlight pools so they illuminate smoothly during Scene 02–03
  const pedestalLightPools: THREE.MeshBasicMaterial[] = [];

  /**
   * Sculpted Circular Fluted Walnut & Honed-Stone Center Dais (Center Hero Piece)
   * Features: recessed dark shadow toe-kick, fluted dark walnut drum, satin brass
   * inlay collar, overhanging honed dark stone top slab, and subtle overhead light pool.
   */
  const addCircularHeroDais = (x: number, z: number, radius: number, topY: number): void => {
    const totalH = Math.max(0.14, topY - floorTopY);
    const toeH = 0.055;
    const capH = 0.048;
    const bodyH = Math.max(0.04, totalH - toeH - capH);

    // 1. Recessed shadow toe-kick base
    const toe = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(radius * 0.86, radius * 0.88, toeH, 36)),
      rubberGasketMat,
    );
    toe.position.set(x, floorTopY + toeH * 0.5, z);
    containerGroup.add(toe);

    // 2. Photographed dark-walnut architectural drum body
    const body = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(radius * 0.94, radius * 0.95, bodyH, 36)),
      walnutMat,
    );
    body.position.set(x, floorTopY + toeH + bodyH * 0.5, z);
    body.castShadow = true;
    body.receiveShadow = true;
    containerGroup.add(body);

    // Subtle vertical architectural fluting ribs around the front 180° arc of the drum
    const fluteCount = 15;
    const fluteGeo = trackGeo(new THREE.CylinderGeometry(0.016, 0.016, bodyH - 0.01, 6));
    for (let i = 0; i < fluteCount; i++) {
      const ang = -Math.PI * 0.48 + (i / (fluteCount - 1)) * (Math.PI * 0.96);
      const flute = new THREE.Mesh(fluteGeo, darkWalnutDeckMat);
      flute.position.set(
        x + Math.sin(ang) * (radius * 0.945),
        floorTopY + toeH + bodyH * 0.5,
        z + Math.cos(ang) * (radius * 0.945),
      );
      containerGroup.add(flute);
    }

    // 3. Translucent Backlit Alabaster SSS Diffuser Collar + Hairline Satin Brass Trim
    const sssCollar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(radius * 0.955, radius * 0.955, 0.032, 36)),
      alabasterSssMat,
    );
    sssCollar.position.set(x, topY - capH - 0.016, z);
    containerGroup.add(sssCollar);

    const collar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(radius * 0.972, radius * 0.972, 0.012, 36)),
      antiqueBrassMat,
    );
    collar.position.set(x, topY - capH - 0.002, z);
    containerGroup.add(collar);

    // 4. Overhanging honed Nero-Marquina / Pietra-Grey stone cap slab
    const cap = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(radius, radius * 1.015, capH, 40)),
      pedestalStoneMat,
    );
    cap.position.set(x, topY - capH * 0.5, z);
    cap.castShadow = true;
    cap.receiveShadow = true;
    containerGroup.add(cap);

    // 5. Subtle overhead museum-spotlight pool on stone top
    const poolMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.pedestalLightPoolTexture,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    pedestalLightPools.push(poolMat);
    const pool = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(radius * 1.85, radius * 1.85)),
      poolMat,
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(x, topY + 0.002, z);
    containerGroup.add(pool);
  };

  /**
   * Sculpted Architectural Gallery Plinth (Multi-part: recessed shadow toe-kick,
   * dark walnut architectural body, hairline brushed brass inlay collar,
   * overhanging honed dark stone display slab, subtle overhead light pool).
   */
  const addArchitecturalPlinth = (
    x: number,
    z: number,
    pw: number,
    pd: number,
    topY: number,
  ): void => {
    const totalH = Math.max(0.08, topY - floorTopY);
    const capH = 0.04;
    const toeH = totalH > 0.14 ? 0.045 : 0.022;
    const bodyH = Math.max(0.018, totalH - toeH - capH);

    // 1. Recessed shadow toe-kick (creates floating gallery plinth elegance)
    const toe = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(pw - 0.09, toeH, pd - 0.09)),
      rubberGasketMat,
    );
    toe.position.set(x, floorTopY + toeH * 0.5, z);
    containerGroup.add(toe);

    // 2. Dark American walnut architectural body
    const body = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(pw - 0.04, bodyH, pd - 0.04)),
      walnutMat,
    );
    body.position.set(x, floorTopY + toeH + bodyH * 0.5, z);
    body.castShadow = true;
    body.receiveShadow = true;
    containerGroup.add(body);

    // 3. Hairline satin antique-brass architectural inlay collar
    const collar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(pw - 0.016, 0.012, pd - 0.016)),
      antiqueBrassMat,
    );
    collar.position.set(x, topY - capH - 0.004, z);
    containerGroup.add(collar);

    // 4. Slightly overhanging honed dark stone display slab top
    const cap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(pw + 0.02, capH, pd + 0.02)),
      pedestalStoneMat,
    );
    cap.position.set(x, topY - capH * 0.5, z);
    cap.castShadow = true;
    cap.receiveShadow = true;
    containerGroup.add(cap);

    // 5. Subtle warm overhead spotlight pool on honed stone slab
    const poolMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.pedestalLightPoolTexture,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    pedestalLightPools.push(poolMat);
    const pool = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(pw * 0.96, pd * 0.96)),
      poolMat,
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(x, topY + 0.002, z);
    containerGroup.add(pool);
  };

  // Sculpted Architectural Pedestal Composition matched precisely to the 6 hero products
  // 1. Center Circular Fluted Walnut & Honed Stone Dais (Roshen Konafetto Rolled Wafers)
  addCircularHeroDais(0, isMobile ? 0.28 : 0.22, isMobile ? 0.68 : 0.78, 0.54);

  // 2. Inner-Left Mid-Front Stone-Capped Plinth (Roshen Special 56% Dark Chocolate)
  addArchitecturalPlinth(
    isMobile ? -0.9 : -0.88,
    isMobile ? 1.06 : 1.08,
    isMobile ? 0.82 : 0.9,
    0.84,
    0.34,
  );

  // 3. Inner-Right Mid-Front Wide Stone-Capped Plinth (Nabil Digestive Fibre Biscuits)
  addArchitecturalPlinth(
    isMobile ? 1.04 : 1.06,
    isMobile ? 1.18 : 1.2,
    isMobile ? 1.24 : 1.44,
    0.86,
    0.34,
  );

  // 4. Elevated Rear-Left Stone-Capped Plinth (Bika Mix 'n Shake Mexican Saucy BBQ)
  addArchitecturalPlinth(
    isMobile ? -1.56 : -1.62,
    isMobile ? -0.26 : -0.28,
    isMobile ? 0.86 : 0.94,
    0.94,
    0.84,
  );

  // 5. Elevated Rear-Right Stone-Capped Plinth (Coco Royal Coconut Milk Drink, Papaya)
  addArchitecturalPlinth(
    isMobile ? 1.82 : 1.96,
    isMobile ? -0.24 : -0.26,
    isMobile ? 0.88 : 0.96,
    0.94,
    0.78,
  );

  // 6. Outer-Left Low Foreground Stone-Capped Plinth (Juicy Crush Orange)
  addArchitecturalPlinth(
    isMobile ? -1.92 : -2.02,
    isMobile ? 1.46 : 1.52,
    isMobile ? 0.78 : 0.86,
    0.76,
    0.24,
  );

  // ============================================================================
  // 5. PROPERLY MODELED HEAVY DOUBLE INDUSTRIAL DOORS
  //    Photographed brushed gunmetal steel, beveled structural coffers with
  //    subtle antique-brass frame reveals, EPDM gaskets, forged hinges & handles,
  //    and real dark American walnut architectural interior door linings.
  // ============================================================================
  const doorW = (W - 0.48) * 0.5; // 2.59 per door leaf
  const doorH = wallH - 0.02; // 2.65
  const doorThick = 0.11;

  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-doorW, floorTopY + 0.01, frontZ - 0.04);
  containerGroup.add(leftDoorPivot);

  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(doorW, floorTopY + 0.01, frontZ - 0.04);
  containerGroup.add(rightDoorPivot);

  const buildIndustrialDoorLeaf = (pivot: THREE.Group, side: 'left' | 'right'): void => {
    const dir = side === 'left' ? 1 : -1;
    const cx = dir * (doorW * 0.5);

    // 1. Primary Steel Door Core Panel
    const coreMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(doorW - 0.024, doorH - 0.02, doorThick * 0.64)),
      brushedSteelMat,
    );
    coreMesh.position.set(cx, doorH * 0.5, -0.012);
    coreMesh.castShadow = true;
    coreMesh.receiveShadow = true;
    pivot.add(coreMesh);

    // Raised Structural Steel Stiles & Rails framing 3 Clean Recessed Industrial Coffers
    const railThickZ = doorThick * 0.46;
    const stileW = 0.155;
    const railH = 0.135;

    const vStileGeo = trackGeo(new THREE.BoxGeometry(stileW, doorH - 0.03, railThickZ));
    const outerStile = new THREE.Mesh(vStileGeo, structuralSteelMat);
    outerStile.position.set(dir * (stileW * 0.5 + 0.012), doorH * 0.5, doorThick * 0.28);
    outerStile.castShadow = true;
    outerStile.receiveShadow = true;
    pivot.add(outerStile);

    const innerStile = new THREE.Mesh(vStileGeo, structuralSteelMat);
    innerStile.position.set(dir * (doorW - stileW * 0.5 - 0.018), doorH * 0.5, doorThick * 0.28);
    innerStile.castShadow = true;
    innerStile.receiveShadow = true;
    pivot.add(innerStile);

    const hRailW = doorW - stileW * 2 - 0.02;
    const hRailGeo = trackGeo(new THREE.BoxGeometry(hRailW, railH, railThickZ));
    const railYs = [
      railH * 0.5 + 0.015,
      doorH * 0.355,
      doorH * 0.655,
      doorH - railH * 0.5 - 0.015,
    ];
    for (const ry of railYs) {
      const hRail = new THREE.Mesh(hRailGeo, structuralSteelMat);
      hRail.position.set(cx, ry, doorThick * 0.28);
      hRail.castShadow = true;
      hRail.receiveShadow = true;
      pivot.add(hRail);
    }

    // Stamped Brushed Gunmetal Steel Coffer Bosses with Subtle Bevel Depth
    const cofferW = hRailW - 0.14;
    const cofferGeo = trackGeo(new THREE.BoxGeometry(cofferW, 0.5, 0.024));
    const cofferBrassH = trackGeo(new THREE.BoxGeometry(cofferW + 0.014, 0.008, 0.028));
    for (const cy of [doorH * 0.195, doorH * 0.505, doorH * 0.815]) {
      const coffer = new THREE.Mesh(cofferGeo, brushedSteelMat);
      coffer.position.set(cx, cy, doorThick * 0.15);
      coffer.receiveShadow = true;
      pivot.add(coffer);

      // Subtle hairline satin-brass edge highlight at top of recessed coffer
      const brassEdge = new THREE.Mesh(cofferBrassH, antiqueBrassMat);
      brassEdge.position.set(cx, cy + 0.252, doorThick * 0.155);
      pivot.add(brassEdge);
    }

    // 2. Matte-Black EPDM Industrial Rubber Weatherseal Gaskets
    const gasketSideGeo = trackGeo(new THREE.BoxGeometry(0.022, doorH, doorThick * 0.92));
    const centerGasket = new THREE.Mesh(gasketSideGeo, rubberGasketMat);
    centerGasket.position.set(dir * (doorW - 0.011), doorH * 0.5, 0.008);
    pivot.add(centerGasket);

    const topGasket = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(doorW, 0.022, doorThick * 0.9)),
      rubberGasketMat,
    );
    topGasket.position.set(cx, doorH - 0.011, 0.006);
    pivot.add(topGasket);

    const botGasket = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(doorW, 0.022, doorThick * 0.9)),
      rubberGasketMat,
    );
    botGasket.position.set(cx, 0.011, 0.006);
    pivot.add(botGasket);

    // 3. Authentic Photographed Dark Walnut Interior Door Paneling + Hairline Brass Frame
    const innerBacking = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(doorW - 0.2, doorH - 0.2)),
      walnutMat,
    );
    innerBacking.rotation.y = Math.PI;
    innerBacking.position.set(cx, doorH * 0.5, -doorThick * 0.45);
    pivot.add(innerBacking);

    const innerTopBrass = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(doorW - 0.2, 0.016, 0.014)),
      antiqueBrassMat,
    );
    innerTopBrass.position.set(cx, doorH - 0.11, -doorThick * 0.44);
    pivot.add(innerTopBrass);

    const innerBotBrass = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(doorW - 0.2, 0.016, 0.014)),
      antiqueBrassMat,
    );
    innerBotBrass.position.set(cx, 0.11, -doorThick * 0.44);
    pivot.add(innerBotBrass);

    // 4. Dual Forged Vertical Locking Rods + Antique-Brass Cam Keepers & Sculpted Handles
    const rodGeo = trackGeo(new THREE.CylinderGeometry(0.019, 0.019, doorH - 0.06, 12));
    const guideGeo = trackGeo(new THREE.BoxGeometry(0.072, 0.062, 0.066));
    const camKeeperGeo = trackGeo(new THREE.BoxGeometry(0.084, 0.086, 0.08));
    const handleHubGeo = trackGeo(new THREE.BoxGeometry(0.054, 0.058, 0.062));
    const handleArmGeo = trackGeo(new THREE.BoxGeometry(0.27, 0.03, 0.024));
    const retainerGeo = trackGeo(new THREE.BoxGeometry(0.052, 0.072, 0.04));

    for (const rodFrac of [0.34, 0.72]) {
      const rx = dir * (doorW * rodFrac);
      const rodZ = doorThick * 0.56;

      const rod = new THREE.Mesh(rodGeo, structuralSteelMat);
      rod.position.set(rx, doorH * 0.5, rodZ);
      rod.castShadow = true;
      pivot.add(rod);

      for (const by of [0.44, doorH * 0.52, doorH - 0.44]) {
        const guide = new THREE.Mesh(guideGeo, structuralSteelMat);
        guide.position.set(rx, by, rodZ - 0.012);
        pivot.add(guide);
      }

      for (const ky of [0.062, doorH - 0.062]) {
        const keeper = new THREE.Mesh(camKeeperGeo, antiqueBrassMat);
        keeper.position.set(rx, ky, rodZ - 0.008);
        pivot.add(keeper);
      }

      const handleY = 1.0;
      const hub = new THREE.Mesh(handleHubGeo, antiqueBrassMat);
      hub.position.set(rx, handleY, rodZ + 0.016);
      pivot.add(hub);

      const arm = new THREE.Mesh(handleArmGeo, antiqueBrassMat);
      arm.position.set(rx - dir * 0.125, handleY, rodZ + 0.033);
      arm.castShadow = true;
      pivot.add(arm);

      const retainer = new THREE.Mesh(retainerGeo, structuralSteelMat);
      retainer.position.set(rx - dir * 0.24, handleY, doorThick * 0.52);
      pivot.add(retainer);
    }

    // 5. Four Multi-Knuckle Forged Hinges Along Outer Pivot Axis
    const hingePinGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 12));
    const hingeStrapGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.058, 0.03));
    const hingeGussetGeo = trackGeo(new THREE.BoxGeometry(0.068, 0.115, 0.062));

    for (const hy of [0.27, 0.95, 1.7, 2.38]) {
      const pin = new THREE.Mesh(hingePinGeo, antiqueBrassMat);
      pin.position.set(0, hy, doorThick * 0.36);
      pivot.add(pin);

      const strap = new THREE.Mesh(hingeStrapGeo, structuralSteelMat);
      strap.position.set(dir * 0.105, hy, doorThick * 0.44);
      pivot.add(strap);

      const gusset = new THREE.Mesh(hingeGussetGeo, structuralSteelMat);
      gusset.position.set(-dir * 0.028, hy, doorThick * 0.32);
      pivot.add(gusset);
    }
    // 6. Soft Pivoting Floor Shadow beneath the heavy steel door leaf as it swings open
    const doorFloorShadow = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(doorW * 1.06, 0.72)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: textures.containerContactShadowTexture,
          transparent: true,
          opacity: 0.44,
          depthWrite: false,
        }),
      ),
    );
    doorFloorShadow.rotation.x = -Math.PI / 2;
    doorFloorShadow.position.set(cx, -floorTopY + 0.008, 0.14);
    doorFloorShadow.renderOrder = 2;
    pivot.add(doorFloorShadow);
  };

  buildIndustrialDoorLeaf(leftDoorPivot, 'left');
  buildIndustrialDoorLeaf(rightDoorPivot, 'right');

  // Subtle Recessed Warm Tungsten Seam Glow (tucked INSIDE closed doorway — fades cleanly before doors swing)
  const seamGlowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.seamLightTexture,
      color: '#FFD796',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const seamGlowMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.14, doorH - 0.14)),
    seamGlowMat,
  );
  seamGlowMesh.position.set(0, floorTopY + doorH * 0.5, frontZ - 0.075);
  containerGroup.add(seamGlowMesh);

  // ============================================================================
  // 6. PRECISION DE-FRINGED REAL-PACKAGING PRODUCTS + GROUNDING + STONE REFLECTIONS
  //    Uses actual uploaded Ratan Impex WebP assets processed through
  //    loadAndCleanProductTexture for zero white halos, 0.000mm flush bottom contact,
  //    dual-layer studio contact shadows, and subtle honed-stone surface reflections!
  // ============================================================================
  const activeProducts = products.filter((p) => {
    if (isMobile) return p.showOnMobile;
    if (isTablet) return p.showOnTablet;
    return true;
  });

  const productNodes: ProductStageNode[] = [];
  const raycastTargets: THREE.Object3D[] = [];

  for (const product of activeProducts) {
    const initialAspect = product.intrinsicWidth / product.intrinsicHeight;
    const worldH =
      isMobile && product.mobileWorldHeight ? product.mobileWorldHeight : product.worldHeight;
    const initialW = worldH * initialAspect;

    const targetTuple =
      isMobile && product.mobileTargetPos ? product.mobileTargetPos : product.targetPos;
    const targetPos = new THREE.Vector3(targetTuple[0], targetTuple[1], targetTuple[2]);
    const startPos = new THREE.Vector3(
      isMobile ? targetTuple[0] * 1.1 : product.startPos[0],
      product.startPos[1],
      product.startPos[2],
    );

    const group = new THREE.Group();
    group.position.copy(startPos);
    group.rotation.y = product.rotY;
    containerGroup.add(group);

    // Bottom-center pivoted plane so cleaned bottom packaging pixel rests flush at y = 0
    const planeGeo = trackGeo(new THREE.PlaneGeometry(initialW, worldH));
    planeGeo.translate(0, worldH * 0.5, 0);

    // Calibrated showroom-matched packaging material with subtle warm backlit Subsurface Scattering (SSS)
    const planeMat = trackMat(
      applySubsurfaceScattering(
        new THREE.MeshStandardMaterial({
          color: '#F5EFE6',
          transparent: true,
          opacity: 0,
          alphaTest: 0.05,
          roughness: 0.86,
          metalness: 0.0,
          envMapIntensity: 0.08,
          side: THREE.FrontSide,
        }),
        {
          color: '#FFD29E',
          intensity: 0.11,
          distortion: 0.24,
          power: 3.0,
          ambientWrap: 0.06,
          lightPos: new THREE.Vector3(0.4, 2.7, 3.8),
          cacheKey: 'product_packaging_sss',
        },
      ),
    );

    const plane = new THREE.Mesh(planeGeo, planeMat);
    plane.userData.productId = product.id;
    group.add(plane);
    raycastTargets.push(plane);

    // Layer 1: Tight dark physical contact-seam shadow directly beneath product base
    const coreShadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.productCoreShadowTexture,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    const coreShadow = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1, 1)),
      coreShadowMat,
    );
    coreShadow.rotation.x = -Math.PI / 2;
    coreShadow.position.set(0, 0.008, 0.0);
    coreShadow.scale.set(Math.max(0.32, initialW * 0.78), Math.max(0.18, initialW * 0.28), 1);
    group.add(coreShadow);

    // Layer 2: Soft wider studio ambient-occlusion cast shadow (offset slightly back-left from key spot)
    const ambientShadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.productAmbientShadowTexture,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    const ambientShadow = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1, 1)),
      ambientShadowMat,
    );
    ambientShadow.rotation.x = -Math.PI / 2;
    ambientShadow.position.set(-0.04, 0.005, -0.04);
    ambientShadow.scale.set(Math.max(0.48, initialW * 1.12), Math.max(0.28, initialW * 0.48), 1);
    group.add(ambientShadow);

    // Layer 3: Understated Honed-Stone Pedestal Reflection extending cleanly forward from product base
    const refDepth = Math.min(0.32, worldH * 0.26);
    const refGeo = trackGeo(new THREE.PlaneGeometry(1, 1));
    const refMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#625750',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    const reflectionPlane = new THREE.Mesh(refGeo, refMat);
    reflectionPlane.rotation.x = -Math.PI / 2;
    reflectionPlane.position.set(0, 0.004, refDepth * 0.5 + 0.004);
    reflectionPlane.scale.set(initialW * 0.92, refDepth, 1);
    group.add(reflectionPlane);

    const node: ProductStageNode = {
      product,
      group,
      plane,
      coreShadow,
      ambientShadow,
      reflectionPlane,
      targetPos,
      startPos,
      baseRotY: product.rotY,
      hoverFactor: 0,
      loadedFactor: 0,
      textureLoaded: false,
      width: initialW,
      height: worldH,
    };
    productNodes.push(node);

    // Async precision de-fringing + bottom-grounding + stone-reflection generation
    loadAndCleanProductTexture(product.imageSrc, isSoftwareGl ? 1 : maxAniso)
      .then((processed) => {
        if (disposed) {
          processed.dispose();
          return;
        }
        processedProducts.push(processed);

        // Update plane width cleanly to exact tightly bottom-grounded packaging aspect ratio
        const exactW = worldH * processed.aspect;
        const newPlaneGeo = trackGeo(new THREE.PlaneGeometry(exactW, worldH));
        newPlaneGeo.translate(0, worldH * 0.5, 0);
        plane.geometry = newPlaneGeo;
        node.width = exactW;

        planeMat.map = processed.map;
        planeMat.needsUpdate = true;

        // Match dual-layer contact shadows precisely to measured physical footprint width
        const footW = Math.max(0.26, exactW * processed.footprintWidthRatio);
        coreShadow.scale.set(footW * 1.04, Math.max(0.14, footW * 0.3), 1);
        ambientShadow.scale.set(footW * 1.38, Math.max(0.24, footW * 0.56), 1);

        // Bind understated honed-stone surface reflection
        const exactRefDepth = Math.min(0.3, worldH * 0.26);
        reflectionPlane.scale.set(exactW * 0.92, exactRefDepth, 1);
        reflectionPlane.position.set(0, 0.004, exactRefDepth * 0.5 + 0.004);
        refMat.map = processed.reflectionMap;
        refMat.needsUpdate = true;

        node.textureLoaded = true;
        requestFrame();
      })
      .catch(() => {
        // Fallback safely to raw texture if image cross-origin or canvas processing fails
        textureLoader.load(product.imageSrc, (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          loadedTextures.push(tex);
          planeMat.map = tex;
          planeMat.needsUpdate = true;
          node.textureLoaded = true;
          requestFrame();
        });
      });
  }

  // ============================================================================
  // 7. COMMERCIAL ARCHITECTURAL PHOTOGRAPHY LIGHTING RIG, SOFT SHADOWS,
  //    VOLUMETRIC LIGHT SHAFTS & FLOATING GOLDEN DUST PARTICLES
  // ============================================================================
  const hemiLight = new THREE.HemisphereLight('#F6DFC4', '#26181A', 0.56);
  scene.add(hemiLight);

  const shadowRes = isSoftwareGl ? 1024 : 2048;

  // Primary Overhead Museum Key SpotLight with Soft Penumbra Shadows
  const heroOverheadSpot = new THREE.SpotLight(
    '#FFE5C2',
    102,
    28,
    Math.PI * 0.31,
    0.9,
    1.38,
  );
  heroOverheadSpot.position.set(2.1, 7.6, 8.6);
  heroOverheadSpot.target.position.set(0, 1.25, 1.8);
  if (renderer.shadowMap.enabled) {
    heroOverheadSpot.castShadow = true;
    heroOverheadSpot.shadow.mapSize.set(shadowRes, shadowRes);
    heroOverheadSpot.shadow.camera.near = 2.0;
    heroOverheadSpot.shadow.camera.far = 24;
    heroOverheadSpot.shadow.bias = -0.0003;
    heroOverheadSpot.shadow.normalBias = 0.024;
    heroOverheadSpot.shadow.radius = 6;
  }
  scene.add(heroOverheadSpot);
  scene.add(heroOverheadSpot.target);

  // Calibrated Front-3/4 Commercial Key with Soft Orthographic Shadows & Opposite Fill
  const frontStudioKey = new THREE.DirectionalLight('#FFE5C2', 1.54);
  frontStudioKey.position.set(4.4, 4.8, 10.6);
  if (renderer.shadowMap.enabled && !isSoftwareGl) {
    frontStudioKey.castShadow = true;
    frontStudioKey.shadow.mapSize.set(2048, 2048);
    frontStudioKey.shadow.camera.near = 1.5;
    frontStudioKey.shadow.camera.far = 26;
    frontStudioKey.shadow.camera.left = -7.2;
    frontStudioKey.shadow.camera.right = 7.2;
    frontStudioKey.shadow.camera.top = 6.2;
    frontStudioKey.shadow.camera.bottom = -2.2;
    frontStudioKey.shadow.bias = -0.0003;
    frontStudioKey.shadow.normalBias = 0.022;
    frontStudioKey.shadow.radius = 5.5;
  }
  scene.add(frontStudioKey);

  const frontStudioFill = new THREE.DirectionalLight('#D8AE84', 0.64);
  frontStudioFill.position.set(-4.8, 2.8, 9.6);
  scene.add(frontStudioFill);

  // Subtle Warm Rim Light from Rear-Left High (separates dark gunmetal container silhouette from wall)
  const rimLight = new THREE.DirectionalLight('#D4965C', 0.58);
  rimLight.position.set(-5.6, 6.2, -5.0);
  scene.add(rimLight);

  // Studio Overhead Softbox (RectAreaLight on real GPUs — skipped on software WebGL)
  if (!isSoftwareGl && !isMobile) {
    if (!rectAreaUniformsInitialized) {
      RectAreaLightUniformsLib.init();
      rectAreaUniformsInitialized = true;
    }
    const overheadSoftbox = new THREE.RectAreaLight('#FFE1B8', 2.0, 6.0, 1.4);
    overheadSoftbox.position.set(0, 6.4, 4.4);
    overheadSoftbox.lookAt(0, 1.3, 1.8);
    scene.add(overheadSoftbox);
  }

  // Warm Recessed Interior Exhibition Wash (illuminates walnut & burgundy interior)
  const interiorCoreLight = new THREE.PointLight('#F5C88C', 0, 10.5, 1.65);
  interiorCoreLight.position.set(0, 2.15, -0.45);
  scene.add(interiorCoreLight);

  // Calibrated Angled Gallery Product Spotlight (warm-neutral 3200K — preserves full packaging detail!)
  const interiorProductSpot = new THREE.SpotLight(
    '#FFF2DF',
    0,
    15,
    Math.PI * 0.34,
    0.88,
    1.3,
  );
  interiorProductSpot.position.set(0.65, 2.58, 4.35);
  interiorProductSpot.target.position.set(0, 0.88, 0.35);
  scene.add(interiorProductSpot);
  scene.add(interiorProductSpot.target);

  // Soft Opposite Gallery Rim Fill inside chamber so left/right bottles & bars have crisp dimensional balance
  const interiorRimFill = new THREE.PointLight('#E6B882', 0, 8.5, 1.6);
  interiorRimFill.position.set(-2.05, 2.05, 1.65);
  scene.add(interiorRimFill);

  // Local Interactive Inspection Highlight (gently accents hovered/tapped product)
  const inspectLight = new THREE.PointLight('#FFF0D4', 0, 4.8, 1.55);
  inspectLight.position.set(0, 1.85, 2.35);
  scene.add(inspectLight);

  // Volumetric Architectural Light Beams (GLSL Fresnel + animated fBM noise shafts)
  const volumetricRig = createVolumetricLightBeams();
  scene.add(volumetricRig.group);

  // Atmospheric Floating Golden Dust Motes drifting through the volumetric beams
  const particlesRig = createVolumetricDustParticles(isMobile, renderer.getPixelRatio());
  scene.add(particlesRig.points);

  // ============================================================================
  // 7B. SCREEN-SPACE AMBIENT OCCLUSION (SSAOPass) POST-PROCESSING ON DESKTOP GPU
  //     Software WebGL & mobile render directly with full UV2 aoMaps + contact AO.
  // ============================================================================
  let composer: EffectComposer | null = null;
  let ssaoPass: SSAOPass | null = null;
  if (!isSoftwareGl && !isMobile) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    ssaoPass = new SSAOPass(scene, camera, width, height);
    ssaoPass.kernelRadius = 11;
    ssaoPass.minDistance = 0.004;
    ssaoPass.maxDistance = 0.085;
    ssaoPass.output = SSAOPass.OUTPUT.Default;
    composer.addPass(ssaoPass);

    composer.addPass(new OutputPass());
  }

  const renderScene = () => {
    if (composer) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }
  };

  // ============================================================================
  // 8. STATE, RAYCASTING & DELIBERATE 7-BEAT TIMELINE EVALUATION
  // ============================================================================
  let targetProgress = reducedMotion ? 1 : 0;
  let currentProgress = reducedMotion ? 1 : 0;
  let elapsedSec = 0;

  let pointerX = 0;
  let pointerY = 0;
  let smoothPointerX = 0;
  let smoothPointerY = 0;

  let hoveredProductId: string | null = null;
  let selectedProductId: string | null = null;
  let lastNotifiedId: string | null = null;
  let pointerDownX = 0;
  let pointerDownY = 0;

  const raycaster = new THREE.Raycaster();
  const _inspectTarget = new THREE.Vector3();

  const glCtx = isSoftwareGl ? (renderer.getContext() as WebGL2RenderingContext) : null;

  function requestFrame(): void {
    needsRender = true;
    if (disposed || !isVisible || contextLost) return;
    if (rafId === 0 && frameTimerId === 0 && !softwareSyncPending) {
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  }
  requestFrameRef = requestFrame;

  const updateHoveredState = (nextId: string | null) => {
    hoveredProductId = nextId;
    const effectiveId = hoveredProductId ?? selectedProductId;
    renderer.domElement.style.cursor = hoveredProductId ? 'pointer' : 'default';
    if (effectiveId !== lastNotifiedId) {
      lastNotifiedId = effectiveId;
      const found = productNodes.find((n) => n.product.id === effectiveId)?.product ?? null;
      onInspectProduct(found);
      requestFrame();
    }
  };

  const performRaycast = (clientX: number, clientY: number): ProductStageNode | null => {
    if (currentProgress < 0.7) return null;
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    _pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(_pointerNdc, camera);
    const hits = raycaster.intersectObjects(raycastTargets, false);
    if (hits.length === 0) return null;

    const hitId = hits[0].object.userData.productId as string | undefined;
    if (!hitId) return null;
    return productNodes.find((n) => n.product.id === hitId) ?? null;
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      requestFrame();
    }

    if (e.pointerType === 'mouse') {
      const hitNode = performRaycast(e.clientX, e.clientY);
      updateHoveredState(hitNode ? hitNode.product.id : null);
    }
  };

  const onPointerLeave = () => {
    pointerX = 0;
    pointerY = 0;
    updateHoveredState(null);
    requestFrame();
  };

  const onPointerDown = (e: PointerEvent) => {
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
  };

  const onPointerUp = (e: PointerEvent) => {
    const dist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    if (dist > 10) return;

    const hitNode = performRaycast(e.clientX, e.clientY);
    if (!hitNode) {
      if (selectedProductId !== null) {
        selectedProductId = null;
        updateHoveredState(null);
      }
      return;
    }

    if (isMobile || e.pointerType === 'touch') {
      if (selectedProductId === hitNode.product.id) {
        onSelectProduct(hitNode.product);
      } else {
        selectedProductId = hitNode.product.id;
        updateHoveredState(null);
      }
    } else {
      onSelectProduct(hitNode.product);
    }
  };

  const dom = renderer.domElement;
  dom.addEventListener('pointermove', onPointerMove, { passive: true });
  dom.addEventListener('pointerleave', onPointerLeave, { passive: true });
  dom.addEventListener('pointerdown', onPointerDown, { passive: true });
  dom.addEventListener('pointerup', onPointerUp, { passive: true });

  const handleResize = () => {
    if (disposed) return;
    const nextW = Math.max(container.clientWidth, 320);
    const nextH = Math.max(container.clientHeight, 320);
    camera.aspect = nextW / nextH;
    const aspectBoost = camera.aspect < 1.1 ? (1.1 - camera.aspect) * 14 : 0;
    camera.fov = Math.min(56, baseFov + aspectBoost);
    camera.updateProjectionMatrix();
    renderer.setSize(nextW, nextH, false);
    if (composer) {
      composer.setSize(nextW, nextH);
    }
    if (ssaoPass) {
      ssaoPass.setSize(nextW, nextH);
    }
    requestFrame();
  };

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(container);

  const onContextLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
  };
  const onContextRestored = () => {
    contextLost = false;
    requestFrame();
  };
  dom.addEventListener('webglcontextlost', onContextLost, false);
  dom.addEventListener('webglcontextrestored', onContextRestored, false);

  const evaluateTimeline = (p: number, dt: number) => {
    // Official logo fade-in once decoded
    if (logoLoaded && logoFade < 1) {
      logoFade = isSoftwareGl ? 1 : Math.min(1, logoFade + dt * 5);
      logoMat.opacity = logoFade;
    }

    // Subtle pointer parallax on desktop
    const parallaxStrength = isMobile || reducedMotion ? 0 : 1;
    smoothPointerX += (pointerX * parallaxStrength - smoothPointerX) * Math.min(1, dt * 4.5);
    smoothPointerY += (pointerY * parallaxStrength - smoothPointerY) * Math.min(1, dt * 4.5);

    // Beat 1–2: Subtle warm glow emerges inside closed seam before doors separate
    const seamIn = smoothstep(0.15, 0.23, p);
    const seamOut = 1 - smoothstep(0.24, 0.3, p);
    seamGlowMat.opacity = seamIn * seamOut * 0.72;
    seamGlowMesh.scale.x = 0.65 + seamIn * 0.8;

    // Beat 3: Heavy double doors swing smoothly outward on forged outer hinges
    const doorOpenT = easeInOutCubic(clamp01((p - 0.23) / 0.27));
    const maxSwing = isMobile ? 1.94 : 2.1;
    leftDoorPivot.rotation.y = -doorOpenT * maxSwing;
    rightDoorPivot.rotation.y = doorOpenT * maxSwing;

    // Beat 4: Warm architectural showroom lighting illuminates interior & pedestal pools
    const interiorGlowT = smoothstep(0.24, 0.54, p);
    const exhibitionBrightT = smoothstep(0.42, 0.72, p);

    interiorCoreLight.intensity = interiorGlowT * 3.0 + exhibitionBrightT * 2.2;
    interiorProductSpot.intensity = exhibitionBrightT * 6.4;
    interiorRimFill.intensity = exhibitionBrightT * 1.45;
    fixtureLensMat.emissiveIntensity = interiorGlowT * 0.7 + exhibitionBrightT * 0.9;

    const poolOpacity = (interiorGlowT * 0.25 + exhibitionBrightT * 0.45);
    for (const poolMat of pedestalLightPools) {
      poolMat.opacity = poolOpacity;
    }

    floorSpillMat.opacity = interiorGlowT * 0.32 + exhibitionBrightT * 0.12;
    floorSpill.scale.set(0.55 + interiorGlowT * 0.5, 0.45 + interiorGlowT * 0.58, 1);

    // Update Volumetric Light Cones, Floating Dust Motes, and subtle Alabaster SSS Column breath
    if (!reducedMotion) {
      elapsedSec += dt;
    }
    volumetricRig.update(elapsedSec, interiorGlowT);
    particlesRig.update(elapsedSec, interiorGlowT);
    const warmBreath = 2.35 + Math.sin(elapsedSec * 0.85) * 0.18;
    for (const al of alabasterLights) {
      al.intensity = warmBreath;
    }

    // Beat 5: De-fringed real products emerge cleanly onto stone-capped pedestals
    const scene03T = clamp01((p - 0.46) / 0.34);
    const activeFocusId = p >= 0.7 ? hoveredProductId ?? selectedProductId : null;
    let focusX = 0;
    let focusY = 1.5;
    let focusZ = 1.4;
    let anyFocused = false;

    for (const node of productNodes) {
      const localReveal = easeOutQuart(
        clamp01(
          (scene03T - node.product.revealStart) /
            Math.max(0.05, node.product.revealEnd - node.product.revealStart),
        ),
      );

      if (node.textureLoaded && node.loadedFactor < 1) {
        node.loadedFactor = isSoftwareGl ? 1 : Math.min(1, node.loadedFactor + dt * 4.5);
      }

      const isFocused = activeFocusId === node.product.id;
      const targetHover = isFocused ? 1 : 0;
      node.hoverFactor += (targetHover - node.hoverFactor) * Math.min(1, dt * 8.5);

      const posX = lerp(node.startPos.x, node.targetPos.x, localReveal);
      const posY =
        lerp(node.startPos.y, node.targetPos.y, localReveal) + node.hoverFactor * 0.06;
      const posZ =
        lerp(node.startPos.z, node.targetPos.z, localReveal) + node.hoverFactor * 0.34;

      node.group.position.set(posX, posY, posZ);
      node.group.rotation.y = node.baseRotY * (1 - node.hoverFactor * 0.6);

      const scale = lerp(0.9, 1.0, localReveal) * (1 + node.hoverFactor * 0.065);
      node.plane.scale.setScalar(scale);

      const siblingDim = activeFocusId !== null && !isFocused ? 0.55 : 1.0;
      const vis = localReveal * node.loadedFactor * siblingDim;
      node.plane.material.opacity = vis;

      // Subtle warm highlight lift on hovered product without clipping white labels
      const lift = node.hoverFactor * 0.09;
      _tmpColor.setRGB(0.96 + lift, 0.94 + lift * 0.95, 0.90 + lift * 0.88);
      node.plane.material.color.copy(_tmpColor);

      // Dual-layer grounded contact shadow + understated honed-stone surface reflection
      const groundFactor = 1 - node.hoverFactor * 0.35;
      node.coreShadow.material.opacity = vis * 0.88 * groundFactor;
      node.ambientShadow.material.opacity = vis * 0.68 * groundFactor;
      node.reflectionPlane.material.opacity = vis * 0.11 * groundFactor;

      if (isFocused) {
        anyFocused = true;
        focusX = posX;
        focusY = posY + node.height * 0.52;
        focusZ = posZ + 0.78;
      }
    }

    const targetInspect = anyFocused ? 4.2 : 0;
    inspectLight.intensity += (targetInspect - inspectLight.intensity) * Math.min(1, dt * 7);
    if (anyFocused) {
      _inspectTarget.set(focusX, focusY, focusZ);
      inspectLight.position.lerp(_inspectTarget, Math.min(1, dt * 8));
    }

    // Beat 6–7: Subtle cinematic push-in during reveal, then poised zero-overlap brand framing
    const zScale = isMobile ? 1.18 : isTablet ? 1.06 : 1.0;

    if (p <= 0.22) {
      // Scene 01 — Closed architectural exhibition container in luxury showroom
      const t = smoothstep(0.0, 0.22, p);
      _camPos.set(0, lerp(1.36, 1.46, t), lerp(11.2, 9.6, t) * zScale);
      _camTarget.set(0, lerp(1.58, 1.52, t), lerp(0.8, 0.65, t));
    } else if (p <= 0.48) {
      // Scene 02 — Smooth glide forward as double doors swing open
      const t = smoothstep(0.22, 0.48, p);
      _camPos.set(0, lerp(1.46, 1.52, t), lerp(9.6, 7.5, t) * zScale);
      _camTarget.set(0, lerp(1.52, 1.42, t), lerp(0.65, 0.5, t));
    } else if (p <= 0.78) {
      // Scene 03 — Intimate slow push-in as products emerge on stone pedestals
      const t = smoothstep(0.48, 0.78, p);
      const subtleArcX = Math.sin(t * Math.PI) * (isMobile ? 0.04 : 0.18);
      _camPos.set(subtleArcX, lerp(1.52, 1.42, t), lerp(7.5, 6.45, t) * zScale);
      _camTarget.set(0, lerp(1.42, 1.28, t), lerp(0.5, 0.42, t));
    } else if (p <= 0.94) {
      // Scene 04 — Poised pull-back framing container & logo plaque cleanly below brand headline/CTAs
      const t = easeInOutCubic((p - 0.78) / 0.16);
      const finalY = isMobile ? 1.6 : 2.02;
      const finalZ = isMobile ? 9.5 : 12.55 * zScale;
      const finalTargetY = isMobile ? 1.56 : 3.54;
      _camPos.set(0, lerp(1.42, finalY, t), lerp(6.45 * zScale, finalZ, t));
      _camTarget.set(0, lerp(1.28, finalTargetY, t), lerp(0.42, 0.35, t));
    } else {
      // Scene 05 — Settled Interactive Exhibition (Guaranteed zero overlap between CTAs and logo plaque)
      const t = smoothstep(0.94, 1.0, p);
      const finalY = isMobile ? 1.56 : 2.02;
      const finalZ = isMobile ? 9.35 : 12.4 * zScale;
      const finalTargetY = isMobile ? 1.5 : 3.5;
      _camPos.set(
        0,
        lerp(isMobile ? 1.6 : 2.02, finalY, t),
        lerp(isMobile ? 9.5 : 12.55 * zScale, finalZ, t),
      );
      _camTarget.set(0, lerp(isMobile ? 1.56 : 3.54, finalTargetY, t), lerp(0.35, 0.38, t));
    }

    camera.position.set(
      _camPos.x + smoothPointerX * 0.22,
      _camPos.y - smoothPointerY * 0.09,
      _camPos.z,
    );
    camera.lookAt(_camTarget);
  };

  /** Software-GL GPU completion pacing with bounded fenceSync + 220ms cooldown */
  const afterSoftwareDraw = (cb: () => void) => {
    const finishCooldown = () => {
      frameTimerId = window.setTimeout(() => {
        frameTimerId = 0;
        softwareSyncPending = false;
        cb();
      }, 220);
    };

    if (!glCtx || typeof glCtx.fenceSync !== 'function') {
      softwareSyncPending = true;
      finishCooldown();
      return;
    }
    const sync = glCtx.fenceSync(glCtx.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) {
      softwareSyncPending = true;
      finishCooldown();
      return;
    }
    softwareSyncPending = true;
    glCtx.flush();
    let polls = 0;
    const poll = () => {
      frameTimerId = 0;
      if (disposed) {
        try {
          glCtx.deleteSync(sync);
        } catch {
          // ignore
        }
        softwareSyncPending = false;
        return;
      }
      polls++;
      const status = glCtx.getSyncParameter(sync, glCtx.SYNC_STATUS);
      if (status === glCtx.UNSIGNALED && polls < 30) {
        frameTimerId = window.setTimeout(poll, 10);
      } else {
        try {
          glCtx.deleteSync(sync);
        } catch {
          // ignore
        }
        finishCooldown();
      }
    };
    frameTimerId = window.setTimeout(poll, 10);
  };

  const tick = (now: number) => {
    rafId = 0;
    if (disposed || !isVisible || contextLost) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    const progressDelta = targetProgress - currentProgress;
    if (Math.abs(progressDelta) > 0.0005) {
      currentProgress = isSoftwareGl
        ? targetProgress
        : currentProgress + progressDelta * Math.min(1, dt * 11);
      needsRender = true;
    } else if (currentProgress !== targetProgress) {
      currentProgress = targetProgress;
      needsRender = true;
    }

    const hasAtmosphericLoop = !reducedMotion && isVisible && !isSoftwareGl;
    const hasMotion =
      hasAtmosphericLoop ||
      Math.abs(targetProgress - currentProgress) > 0.0005 ||
      (logoLoaded && logoFade < 0.999) ||
      productNodes.some((n) => n.textureLoaded && n.loadedFactor < 0.999) ||
      productNodes.some((n) => n.hoverFactor > 0.004 && n.hoverFactor < 0.996) ||
      Math.abs(pointerX - smoothPointerX) > 0.005 ||
      Math.abs(pointerY - smoothPointerY) > 0.005;

    if (needsRender || hasMotion) {
      evaluateTimeline(currentProgress, dt);
      renderScene();
      needsRender = false;
      dom.dataset.heroProgress = currentProgress.toFixed(3);
      dom.dataset.camZ = camera.position.z.toFixed(2);

      const continueLoop = () => {
        if (disposed || !isVisible || contextLost) return;
        const stillBusy =
          hasAtmosphericLoop ||
          needsRender ||
          Math.abs(targetProgress - currentProgress) > 0.0005 ||
          (logoLoaded && logoFade < 0.999) ||
          productNodes.some((n) => n.textureLoaded && n.loadedFactor < 0.999) ||
          productNodes.some((n) => n.hoverFactor > 0.004 && n.hoverFactor < 0.996);
        if (stillBusy) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      if (isSoftwareGl) {
        afterSoftwareDraw(continueLoop);
      } else {
        continueLoop();
      }
    }
  };

  // Pre-warm shaders on real GPUs only
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Render initial establishing frame cleanly
  handleResize();
  evaluateTimeline(currentProgress, 0.016);
  renderScene();
  needsRender = false;
  onReady?.();
  if (!reducedMotion && isVisible) {
    requestFrame();
  }

  return {
    setScrollProgress(progress: number) {
      const clamped = clamp01(progress);
      if (Math.abs(clamped - targetProgress) > 0.0001) {
        targetProgress = clamped;
        requestFrame();
      }
    },
    setVisible(visible: boolean) {
      if (isVisible === visible) return;
      isVisible = visible;
      if (isVisible && !disposed) {
        requestFrame();
      } else if (!isVisible) {
        if (rafId !== 0) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (frameTimerId !== 0) {
          window.clearTimeout(frameTimerId);
          frameTimerId = 0;
          softwareSyncPending = false;
        }
      }
    },
    setSelectedProductId(id: string | null) {
      selectedProductId = id;
      updateHoveredState(hoveredProductId);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (frameTimerId !== 0) {
        window.clearTimeout(frameTimerId);
        frameTimerId = 0;
      }
      resizeObserver.disconnect();
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerleave', onPointerLeave);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('webglcontextlost', onContextLost);
      dom.removeEventListener('webglcontextrestored', onContextRestored);

      for (const proc of processedProducts) {
        proc.dispose();
      }
      processedProducts.length = 0;

      for (const tex of loadedTextures) {
        tex.dispose();
      }
      loadedTextures.length = 0;
      textures.dispose();
      hdri.dispose();
      volumetricRig.dispose();
      particlesRig.dispose();
      floorReflector.dispose();
      ssaoPass?.dispose();
      composer?.dispose();

      for (const g of geometries) {
        g.dispose();
      }
      geometries.length = 0;

      for (const m of materials) {
        m.dispose();
      }
      materials.length = 0;

      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    },
  };
}
