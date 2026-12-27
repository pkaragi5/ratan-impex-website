import * as THREE from 'three';

// ============================================================================
// DETERMINISTIC PROCEDURAL VALUE / fBM NOISE UTILITIES (CPU + GLSL)
// ============================================================================

function hash2D(ix: number, iy: number, periodX: number, periodY: number, seed: number): number {
  const x = ((ix % periodX) + periodX) % periodX;
  const y = ((iy % periodY) + periodY) % periodY;
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function tileableValueNoise(
  u: number,
  v: number,
  freqX: number,
  freqY: number,
  seed: number,
): number {
  const x = u * freqX;
  const y = v * freqY;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy, freqX, freqY, seed);
  const b = hash2D(ix + 1, iy, freqX, freqY, seed);
  const c = hash2D(ix, iy + 1, freqX, freqY, seed);
  const d = hash2D(ix + 1, iy + 1, freqX, freqY, seed);

  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

/**
 * Tileable multi-octave fractal Brownian motion (fBM) noise in [0, 1].
 */
export function tileableFbm2D(
  u: number,
  v: number,
  baseFreq = 6,
  octaves = 4,
  seed = 101,
): number {
  let sum = 0;
  let amp = 0.5;
  let norm = 0;
  let freq = baseFreq;

  for (let o = 0; o < octaves; o++) {
    sum += amp * tileableValueNoise(u, v, freq, freq, seed + o * 37);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / Math.max(0.0001, norm);
}

// ============================================================================
// 1. TRUE FLOATING-POINT EQUIRRECTANGULAR ARCHITECTURAL HDRI ENVIRONMENT
// ============================================================================

export interface ProceduralHDRIResult {
  envMap: THREE.Texture;
  backgroundTex: THREE.DataTexture;
  dispose: () => void;
}

/**
 * Generates a high-dynamic-range floating-point equirectangular architectural
 * showroom HDRI (linear radiance values up to ~5.8 in overhead softbox banks).
 * Feeds both PMREM image-based lighting (`scene.environment`) and an atmospheric
 * architectural studio backdrop dome (`scene.background`).
 */
export function createProceduralHDRI(renderer: THREE.WebGLRenderer): ProceduralHDRIResult {
  const w = 512;
  const h = 256;
  const data = new Float32Array(w * h * 4);

  const smooth = (e0: number, e1: number, x: number): number => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };

  for (let y = 0; y < h; y++) {
    // v = 0 at top (+Y zenith), v = 1 at bottom (-Y nadir)
    const v = (y + 0.5) / h;
    const theta = v * Math.PI; // [0, PI]
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta); // +1 zenith, 0 horizon, -1 nadir

    for (let x = 0; x < w; x++) {
      const u = (x + 0.5) / w;
      const phi = (u - 0.5) * Math.PI * 2; // [-PI, PI]
      const dx = sinT * Math.sin(phi);
      const dy = cosT;
      const dz = sinT * Math.cos(phi);

      // Subtle procedural architectural plaster/vault fBM variation
      const fbm = tileableFbm2D(u, v, 8, 3, 409);

      // Base luxury espresso-burgundy gallery vault gradient
      const horizonBand = Math.exp(-Math.pow((dy - 0.08) * 3.1, 2));
      const zenithGrad = smooth(0.05, 0.95, dy);
      const floorGrad = smooth(0.02, -0.7, dy);

      let r = 0.065 + horizonBand * 0.185 + zenithGrad * 0.035 - floorGrad * 0.045;
      let g = 0.018 + horizonBand * 0.046 + zenithGrad * 0.022 - floorGrad * 0.012;
      let b = 0.024 + horizonBand * 0.052 + zenithGrad * 0.024 - floorGrad * 0.015;

      // Subtle organic fBM modulation across gallery walls & dome
      const noiseMod = 0.88 + fbm * 0.24;
      r *= noiseMod;
      g *= noiseMod;
      b *= noiseMod;

      // Warm architectural clerestory dome cove light (high ceiling ring)
      const clerestoryBand =
        Math.exp(-Math.pow((dy - 0.56) * 5.2, 2)) * (0.55 + 0.45 * Math.cos(phi * 2.0));
      r += clerestoryBand * 0.72;
      g += clerestoryBand * 0.44;
      b += clerestoryBand * 0.22;

      // Overhead twin angled 3000K tungsten studio softbox banks (true HDR radiance > 3.5)
      if (dy > 0.35) {
        const sx1 = Math.exp(-Math.pow((dx + 0.36) * 4.2, 2) - Math.pow((dz - 0.26) * 3.0, 2));
        const sx2 = Math.exp(-Math.pow((dx - 0.36) * 4.2, 2) - Math.pow((dz - 0.26) * 3.0, 2));
        const topKey = (sx1 + sx2) * smooth(0.4, 0.78, dy);
        r += topKey * 4.4;
        g += topKey * 3.25;
        b += topKey * 1.98;
      }

      // Broad front-facing warm commercial key scrim (illuminates brushed steel doors & brass)
      if (dz > 0.15) {
        const frontScrim =
          Math.exp(-Math.pow((dx - 0.14) * 2.3, 2) - Math.pow((dy - 0.26) * 3.6, 2)) *
          smooth(0.25, 0.75, dz);
        r += frontScrim * 3.2;
        g += frontScrim * 2.38;
        b += frontScrim * 1.52;
      }

      // Tall champagne-gold architectural vertical reflection strips left & right
      const sideStripL =
        Math.exp(-Math.pow((dx + 0.92) * 5.5, 2)) *
        Math.exp(-Math.pow((dy - 0.18) * 2.4, 2)) *
        smooth(-0.3, 0.45, dz);
      const sideStripR =
        Math.exp(-Math.pow((dx - 0.92) * 5.5, 2)) *
        Math.exp(-Math.pow((dy - 0.18) * 2.4, 2)) *
        smooth(-0.3, 0.45, dz);
      const sideStrips = sideStripL + sideStripR;
      r += sideStrips * 2.25;
      g += sideStrips * 1.58;
      b += sideStrips * 0.92;

      // Subtle warm rear rim strip separating dark container roofline from gallery dome
      if (dz < -0.25) {
        const rearRim =
          Math.exp(-Math.pow(dx * 1.8, 2) - Math.pow((dy - 0.46) * 6.5, 2)) *
          smooth(-0.25, -0.7, dz);
        r += rearRim * 2.1;
        g += rearRim * 1.38;
        b += rearRim * 0.72;
      }

      // Warm dark obsidian floor bounce below horizon
      if (dy < -0.02) {
        const bounce = Math.exp(-Math.pow((dy + 0.22) * 3.6, 2));
        r += bounce * 0.085;
        g += bounce * 0.042;
        b += bounce * 0.024;
      }

      const idx = (y * w + x) * 4;
      data[idx] = Math.max(0.002, r);
      data[idx + 1] = Math.max(0.001, g);
      data[idx + 2] = Math.max(0.0015, b);
      data[idx + 3] = 1.0;
    }
  }

  const backgroundTex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType);
  backgroundTex.mapping = THREE.EquirectangularReflectionMapping;
  backgroundTex.colorSpace = THREE.LinearSRGBColorSpace;
  backgroundTex.magFilter = THREE.LinearFilter;
  backgroundTex.minFilter = THREE.LinearFilter;
  backgroundTex.generateMipmaps = false;
  backgroundTex.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(backgroundTex);
  pmrem.dispose();

  return {
    envMap: envRT.texture,
    backgroundTex,
    dispose: () => {
      envRT.dispose();
      backgroundTex.dispose();
    },
  };
}

// ============================================================================
// 2. VOLUMETRIC SPOTLIGHT BEAMS (CUSTOM GLSL + PROCEDURAL fBM NOISE)
// ============================================================================

export interface VolumetricLightRig {
  group: THREE.Group;
  update: (elapsedSec: number, interiorStrength: number) => void;
  dispose: () => void;
}

const VOLUMETRIC_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const VOLUMETRIC_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColor;
  uniform float uSeed;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * vNoise(p);
      p = p * 2.03 + vec2(17.1, 31.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // View-dependent Fresnel edge softness: completely dissolves cone silhouettes into air
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    float ndotv = abs(dot(normalize(vWorldNormal), viewDir));
    float edgeSoft = pow(clamp(ndotv, 0.0, 1.0), 3.0);

    // vUv.y = 1 at top aperture, 0 at floor base
    float topFade = smoothstep(1.0, 0.78, vUv.y);
    float bottomFade = smoothstep(0.0, 0.38, vUv.y);
    float lengthFalloff = pow(vUv.y, 0.78) * topFade * bottomFade;

    // Animated procedural fBM light-ray filaments & drifting atmospheric haze
    vec2 rayCoord = vec2(vUv.x * 7.5 + uSeed, vUv.y * 2.2 - uTime * 0.055);
    float rays = fbm(rayCoord);
    float fineMist = fbm(vec2(vWorldPosition.x * 0.55 + uTime * 0.04, vWorldPosition.y * 0.48 - uTime * 0.03));
    float volumetricMod = 0.58 + 0.42 * rays * (0.72 + 0.45 * fineMist);

    float alpha = edgeSoft * lengthFalloff * volumetricMod * uOpacity;
    if (alpha < 0.0015) discard;

    // Subtle warm-core to amber-edge spectral tint
    vec3 col = mix(uColor * 0.86, uColor * 1.18, vUv.y * edgeSoft);
    gl_FragColor = vec4(col, alpha);
  }
`;

export function createVolumetricLightBeams(): VolumetricLightRig {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const exteriorMats: THREE.ShaderMaterial[] = [];
  const interiorMats: THREE.ShaderMaterial[] = [];
  const exteriorBaseOpacities: number[] = [];
  const interiorBaseOpacities: number[] = [];

  const createBeam = (cfg: {
    topR: number;
    botR: number;
    height: number;
    pos: [number, number, number];
    rot: [number, number, number];
    color: string;
    opacity: number;
    seed: number;
    isInterior: boolean;
  }) => {
    const geo = new THREE.CylinderGeometry(cfg.topR, cfg.botR, cfg.height, 28, 1, true);
    // Anchor pivot at top light aperture so rotations aim naturally downward
    geo.translate(0, -cfg.height * 0.5, 0);
    geometries.push(geo);

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: cfg.isInterior ? 0 : cfg.opacity },
        uColor: { value: new THREE.Color(cfg.color) },
        uSeed: { value: cfg.seed },
      },
      vertexShader: VOLUMETRIC_VERTEX_SHADER,
      fragmentShader: VOLUMETRIC_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    if (cfg.isInterior) {
      interiorMats.push(mat);
      interiorBaseOpacities.push(cfg.opacity);
    } else {
      exteriorMats.push(mat);
      exteriorBaseOpacities.push(cfg.opacity);
    }

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    mesh.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
    mesh.renderOrder = 4;
    mesh.frustumCulled = false;
    group.add(mesh);
  };

  // 3 Overhead Showroom Architectural Volumetric Spotlights (visible on initial landing!)
  // Center hero volumetric spotlight bathing the Ratan Impex fascia & container doors
  createBeam({
    topR: 0.34,
    botR: 3.15,
    height: 7.4,
    pos: [0.3, 6.8, 3.65],
    rot: [-0.2, 0, -0.04],
    color: '#FFE0AE',
    opacity: 0.13,
    seed: 1.7,
    isInterior: false,
  });

  // Left angled architectural showroom volumetric shaft skimming left alabaster column & door wing
  createBeam({
    topR: 0.28,
    botR: 2.55,
    height: 7.6,
    pos: [-4.25, 6.9, 2.35],
    rot: [-0.14, 0, 0.24],
    color: '#F5C787',
    opacity: 0.115,
    seed: 5.3,
    isInterior: false,
  });

  // Right angled architectural showroom volumetric shaft balancing right bay & stone floor
  createBeam({
    topR: 0.28,
    botR: 2.55,
    height: 7.6,
    pos: [4.25, 6.9, 2.35],
    rot: [-0.14, 0, -0.24],
    color: '#F5C787',
    opacity: 0.115,
    seed: 9.1,
    isInterior: false,
  });

  // 3 Subtle Interior Gallery Track Spotlight Cones (emerge smoothly as doors open!)
  for (const [idx, fx] of [-1.45, 0.0, 1.45].entries()) {
    createBeam({
      topR: 0.08,
      botR: 1.05,
      height: 2.55,
      pos: [fx, 2.78, 1.32],
      rot: [-0.32, 0, 0],
      color: '#FFE6BE',
      opacity: idx === 1 ? 0.085 : 0.068,
      seed: 14.0 + idx * 3.7,
      isInterior: true,
    });
  }

  return {
    group,
    update(elapsedSec: number, interiorStrength: number) {
      for (let i = 0; i < exteriorMats.length; i++) {
        exteriorMats[i].uniforms.uTime.value = elapsedSec;
        // Gently soften exterior beam slightly when user enters interior exhibition
        exteriorMats[i].uniforms.uOpacity.value =
          exteriorBaseOpacities[i] * (1.0 - interiorStrength * 0.22);
      }
      for (let i = 0; i < interiorMats.length; i++) {
        interiorMats[i].uniforms.uTime.value = elapsedSec;
        interiorMats[i].uniforms.uOpacity.value = interiorBaseOpacities[i] * interiorStrength;
      }
    },
    dispose() {
      for (const g of geometries) g.dispose();
      for (const m of exteriorMats) m.dispose();
      for (const m of interiorMats) m.dispose();
    },
  };
}

// ============================================================================
// 3. ATMOSPHERIC FLOATING GOLDEN DUST PARTICLES (GPU-DRIVEN GLSL POINTS)
// ============================================================================

export interface VolumetricParticlesRig {
  points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  update: (elapsedSec: number, interiorStrength: number) => void;
  dispose: () => void;
}

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aDrift;

  uniform float uTime;
  uniform float uPixelRatio;

  varying float vAlpha;
  varying float vWarmth;

  void main() {
    vec3 pos = position;

    // Gentle, organic 3D thermal buoyancy drift inside volumetric showroom air
    float t = uTime * 0.26 + aPhase;
    pos.x += sin(t * 1.15 + pos.y * 0.65) * aDrift.x;
    pos.y += mod(uTime * aDrift.y + aPhase * 1.7, 4.6) - 2.3;
    pos.z += cos(t * 0.92 + pos.x * 0.55) * aDrift.z;

    // Wrap vertically inside showroom height band [0.22, 5.4]
    pos.y = 0.22 + mod(pos.y + 5.2, 5.18);

    // Brighten motes passing through the 3 overhead volumetric spotlight zones
    float beamCenter = exp(-pow(pos.x * 0.45, 2.0) - pow((pos.z - 2.6) * 0.36, 2.0));
    float beamLeft = exp(-pow((pos.x + 3.4) * 0.52, 2.0) - pow((pos.z - 1.8) * 0.42, 2.0));
    float beamRight = exp(-pow((pos.x - 3.4) * 0.52, 2.0) - pow((pos.z - 1.8) * 0.42, 2.0));
    float beamBoost = clamp(beamCenter + (beamLeft + beamRight) * 0.78, 0.22, 1.35);

    // Soft natural shimmer twinkle
    float twinkle = 0.62 + 0.38 * sin(uTime * 1.45 + aPhase * 6.2831);

    // Fade gently near floor and ceiling edges
    float heightFade = smoothstep(0.22, 0.75, pos.y) * smoothstep(5.4, 4.4, pos.y);

    vAlpha = beamBoost * twinkle * heightFade;
    vWarmth = fract(aPhase * 1.73);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = clamp(aScale * uPixelRatio * (135.0 / max(2.2, -mvPos.z)), 1.6, 11.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;
  varying float vAlpha;
  varying float vWarmth;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float r2 = dot(centered, centered);
    if (r2 > 0.25) discard;

    // Soft circular Gaussian bokeh disc (zero hard square pixels)
    float disc = exp(-r2 * 18.0);
    vec3 col = mix(vec3(1.0, 0.87, 0.66), vec3(0.95, 0.74, 0.46), vWarmth);
    float alpha = disc * vAlpha * uOpacity;
    if (alpha < 0.008) discard;

    gl_FragColor = vec4(col, alpha);
  }
`;

export function createVolumetricDustParticles(
  isMobile: boolean,
  pixelRatio: number,
): VolumetricParticlesRig {
  const count = isMobile ? 110 : 240;
  const positions = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);
  const drifts = new Float32Array(count * 3);

  // Deterministic PRNG so initial dust constellation is artistically composed
  let s = 918273;
  const rand = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    // Cluster 60% inside central & flanking volumetric cones, 40% across wider showroom
    const inCone = rand() < 0.62;
    let px: number;
    let pz: number;
    if (inCone) {
      const conePick = rand();
      const cx = conePick < 0.5 ? 0 : conePick < 0.75 ? -3.4 : 3.4;
      const cz = conePick < 0.5 ? 2.8 : 1.9;
      px = cx + (rand() - 0.5) * 4.2;
      pz = cz + (rand() - 0.5) * 3.8;
    } else {
      px = (rand() - 0.5) * 11.2;
      pz = -1.6 + rand() * 8.2;
    }
    const py = 0.35 + rand() * 4.85;

    positions[i * 3] = px;
    positions[i * 3 + 1] = py;
    positions[i * 3 + 2] = pz;

    scales[i] = 0.22 + Math.pow(rand(), 1.8) * 0.55;
    phases[i] = rand() * 10.0;
    drifts[i * 3] = 0.08 + rand() * 0.22;
    drifts[i * 3 + 1] = 0.03 + rand() * 0.08;
    drifts[i * 3 + 2] = 0.08 + rand() * 0.2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aDrift', new THREE.BufferAttribute(drifts, 3));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uOpacity: { value: 0.62 },
    },
    vertexShader: PARTICLE_VERTEX_SHADER,
    fragmentShader: PARTICLE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);
  points.renderOrder = 5;
  points.frustumCulled = false;

  return {
    points,
    update(elapsedSec: number, interiorStrength: number) {
      mat.uniforms.uTime.value = elapsedSec;
      mat.uniforms.uOpacity.value = 0.58 + interiorStrength * 0.16;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}

// ============================================================================
// 4. PHYSICALLY MOTIVATED SUBSURFACE SCATTERING (SSS) SHADER EXTENSION
// ============================================================================

export interface SubsurfaceOptions {
  color: string;
  intensity: number;
  distortion?: number;
  power?: number;
  ambientWrap?: number;
  lightPos?: THREE.Vector3;
  cacheKey: string;
}

/**
 * Extends MeshStandardMaterial / MeshPhysicalMaterial via `onBeforeCompile` with
 * view-dependent translucent Subsurface Scattering (SSS) wrap-lighting and warm
 * back-scatter transmission (Barré-Brisebois / Colin Barré-Brisebois GDC fast SSS).
 */
export function applySubsurfaceScattering<T extends THREE.MeshStandardMaterial>(
  material: T,
  options: SubsurfaceOptions,
): T {
  const sssColor = new THREE.Color(options.color);
  const sssIntensity = options.intensity;
  const sssDistortion = options.distortion ?? 0.32;
  const sssPower = options.power ?? 2.6;
  const sssAmbientWrap = options.ambientWrap ?? 0.24;
  const sssLightPos = (options.lightPos ?? new THREE.Vector3(0.4, 4.8, 3.8)).clone();

  material.customProgramCacheKey = () => `ri_sss_${options.cacheKey}`;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSssColor = { value: sssColor };
    shader.uniforms.uSssIntensity = { value: sssIntensity };
    shader.uniforms.uSssDistortion = { value: sssDistortion };
    shader.uniforms.uSssPower = { value: sssPower };
    shader.uniforms.uSssAmbientWrap = { value: sssAmbientWrap };
    shader.uniforms.uSssLightPos = { value: sssLightPos };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vSssWorldPos;
        varying vec3 vSssWorldNormal;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vSssWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vSssWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uSssColor;
        uniform float uSssIntensity;
        uniform float uSssDistortion;
        uniform float uSssPower;
        uniform float uSssAmbientWrap;
        uniform vec3 uSssLightPos;
        varying vec3 vSssWorldPos;
        varying vec3 vSssWorldNormal;`,
      )
      .replace(
        '#include <opaque_fragment>',
        `
        {
          vec3 sssN = normalize(vSssWorldNormal);
          vec3 sssV = normalize(cameraPosition - vSssWorldPos);
          vec3 sssL = normalize(uSssLightPos - vSssWorldPos);
          // View-dependent translucent back-scatter through medium
          vec3 sssH = normalize(sssL + sssN * uSssDistortion);
          float sssBack = pow(clamp(dot(sssV, -sssH), 0.0, 1.0), uSssPower);
          // Soft wrap-around diffuse scatter + Fresnel rim glow inside translucent stone/packaging
          float sssWrap = clamp((dot(sssN, sssL) + 0.55) / 1.55, 0.0, 1.0);
          float sssRim = pow(1.0 - abs(dot(sssN, sssV)), 2.2);
          float sssTerm = (sssBack * 1.35 + sssWrap * uSssAmbientWrap + sssRim * 0.42) * uSssIntensity;
          outgoingLight += uSssColor * diffuseColor.rgb * sssTerm;
        }
        #include <opaque_fragment>
        `,
      );
  };

  return material;
}

// ============================================================================
// 5. WORLD-SPACE PROCEDURAL fBM NOISE MICRO-RELIEF + FRESNEL FLOOR SHADER
// ============================================================================

export interface ProceduralSurfaceNoiseOptions {
  scale?: number;
  tonalStrength?: number;
  roughnessStrength?: number;
  /** Optional grazing-angle planar reflection transparency (for honed stone floor over Reflector) */
  fresnelReflectionMix?: number;
  cacheKey: string;
}

/**
 * Injects world-space 2D multi-octave procedural fBM noise into a PBR material's
 * diffuse micro-variation & roughness, plus optional Fresnel grazing-angle alpha
 * blending so planar floor reflections intensify naturally at shallow viewing angles.
 */
export function applyProceduralNoiseSurface<T extends THREE.MeshStandardMaterial>(
  material: T,
  options: ProceduralSurfaceNoiseOptions,
): T {
  const scale = options.scale ?? 1.45;
  const tonalStrength = options.tonalStrength ?? 0.09;
  const roughnessStrength = options.roughnessStrength ?? 0.14;
  const fresnelMix = options.fresnelReflectionMix ?? 0.0;

  material.customProgramCacheKey = () => `ri_pnoise_${options.cacheKey}`;

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPNoiseScale = { value: scale };
    shader.uniforms.uPNoiseTonal = { value: tonalStrength };
    shader.uniforms.uPNoiseRough = { value: roughnessStrength };
    shader.uniforms.uFresnelRefMix = { value: fresnelMix };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vPNoiseWorldPos;
        varying vec3 vPNoiseWorldNormal;`,
      )
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vPNoiseWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vPNoiseWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uPNoiseScale;
        uniform float uPNoiseTonal;
        uniform float uPNoiseRough;
        uniform float uFresnelRefMix;
        varying vec3 vPNoiseWorldPos;
        varying vec3 vPNoiseWorldNormal;

        float riHash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        float riNoise2(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(riHash21(i), riHash21(i + vec2(1.0, 0.0)), u.x),
            mix(riHash21(i + vec2(0.0, 1.0)), riHash21(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }

        float riFbm(vec2 p) {
          float sum = 0.0;
          float amp = 0.5;
          for (int i = 0; i < 3; i++) {
            sum += amp * riNoise2(p);
            p = p * 2.06 + vec2(13.7, 29.3);
            amp *= 0.5;
          }
          return sum / 0.875;
        }`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float riProcNoise = riFbm((vPNoiseWorldPos.xz + vPNoiseWorldPos.xy * 0.45) * uPNoiseScale);
        float riFineGrain = riNoise2((vPNoiseWorldPos.xz + vPNoiseWorldPos.xy) * (uPNoiseScale * 9.5));
        float riCombinedNoise = (riProcNoise * 0.72 + riFineGrain * 0.28) - 0.5;
        diffuseColor.rgb *= (1.0 + riCombinedNoise * uPNoiseTonal * 2.0);
        if (uFresnelRefMix > 0.001) {
          vec3 pnV = normalize(cameraPosition - vPNoiseWorldPos);
          vec3 pnN = normalize(vPNoiseWorldNormal);
          float fresnel = pow(1.0 - clamp(abs(dot(pnN, pnV)), 0.0, 1.0), 2.1);
          // Grazing angles reveal stronger planar stone mirror reflection, modulated by honed stone fBM noise
          float reflectionWindow = clamp((0.24 + fresnel * 0.52) * uFresnelRefMix * (0.82 + riProcNoise * 0.36), 0.0, 0.62);
          diffuseColor.a *= (1.0 - reflectionWindow);
        }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + riCombinedNoise * uPNoiseRough, 0.08, 0.98);`,
      );
  };

  return material;
}
