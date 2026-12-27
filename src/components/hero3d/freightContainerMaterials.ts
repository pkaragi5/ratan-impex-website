import * as THREE from 'three';
import darkWalnutPhotoUrl from '../../assets/images/dark_walnut_door_grain_1797662136488.webp';
import showroomStoneFloorUrl from '../../assets/images/showroom_stone_floor.webp';
import brushedGunmetalSteelUrl from '../../assets/images/brushed_gunmetal_steel.webp';
import showroomWallBackdropUrl from '../../assets/images/showroom_wall_backdrop.webp';

import { tileableFbm2D } from './showroomAtmosphere';

export interface FreightContainerTexturePack {
  /** Authentic photographed dark brushed gunmetal steel */
  brushedSteelColor: THREE.Texture;
  brushedSteelRoughness: THREE.CanvasTexture;
  /** Procedural fBM micro-relief normal maps for stone, plaster, and brushed steel */
  proceduralStoneNormal: THREE.CanvasTexture;
  proceduralPlasterNormal: THREE.CanvasTexture;
  proceduralSteelBump: THREE.CanvasTexture;
  /** Architectural cavity ambient occlusion maps (used with geometry uv2 + aoMap) */
  architecturalPanelAo: THREE.CanvasTexture;
  floorPerimeterAo: THREE.CanvasTexture;
  /** Translucent warm honey-alabaster mineral vein texture for SSS gallery columns */
  alabasterColor: THREE.CanvasTexture;
  /** Satin brushed antique-brass hardware maps */
  brushedBrassColor: THREE.CanvasTexture;
  brushedBrassRoughness: THREE.CanvasTexture;
  /** Authentic photographed dark American walnut vertical grain */
  walnutColor: THREE.Texture;
  walnutRoughness: THREE.CanvasTexture;
  /** Photorealistic luxury burgundy Venetian plaster & walnut gallery backdrop */
  showroomWallBackdrop: THREE.Texture;
  /** Deep muted burgundy plaster texture for interior chamber & side architectural bays */
  burgundyPlasterColor: THREE.CanvasTexture;
  burgundyPlasterRoughness: THREE.CanvasTexture;
  /** Authentic photographed dark honed Nero-Marquina stone slabs */
  stoneFloorColor: THREE.Texture;
  stoneFloorRoughness: THREE.CanvasTexture;
  /** Honed dark architectural limestone/travertine pedestal cap surface */
  pedestalStoneColor: THREE.CanvasTexture;
  pedestalStoneRoughness: THREE.CanvasTexture;
  /** Layered physical contact shadows & restrained tungsten light pools */
  containerContactShadowTexture: THREE.CanvasTexture;
  productCoreShadowTexture: THREE.CanvasTexture;
  productAmbientShadowTexture: THREE.CanvasTexture;
  pedestalLightPoolTexture: THREE.CanvasTexture;
  floorGlowTexture: THREE.CanvasTexture;
  seamLightTexture: THREE.CanvasTexture;
  dispose: () => void;
}

/** Deterministic PRNG for noise-free, repeatable PBR helper maps */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D context for PBR texture generation');
  }
  return [canvas, ctx];
}

function configureCanvasTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, anisotropy));
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a calibrated, low-glare commercial architectural photography studio PMREM.
 * Designed around dark obsidian-burgundy walls and soft angled 3000K tungsten light banks
 * so brushed gunmetal steel, antique brass hardware, and honed Nero-Marquina stone catch
 * refined, physically believable reflections without artificial hotspots or plastic shine.
 */
export function createShowroomStudioEnvironment(
  renderer: THREE.WebGLRenderer,
): THREE.WebGLRenderTarget {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#0B0406');

  const disposedGeos: THREE.BufferGeometry[] = [];
  const disposedMats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposedMats.push(m);
    return m;
  };

  // Deep espresso-burgundy studio shell
  const roomBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(28, 15, 28)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: '#140609',
        side: THREE.BackSide,
      }),
    ),
  );
  roomBox.position.set(0, 6.5, 0);
  envScene.add(roomBox);

  const addSoftbox = (
    w: number,
    h: number,
    color: string,
    pos: [number, number, number],
    rot: [number, number, number],
  ) => {
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(w, h)),
      trackMat(new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })),
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(mesh);
  };

  // Angled architectural overhead tungsten softboxes (no harsh dead-center ceiling orb)
  addSoftbox(11.0, 2.2, '#EED0A2', [-4.6, 12.6, 4.4], [Math.PI / 2.2, 0, 0.14]);
  addSoftbox(11.0, 2.2, '#E6C28E', [4.6, 12.6, 4.4], [Math.PI / 2.2, 0, -0.14]);
  // Soft warm rim strip behind roofline
  addSoftbox(13.0, 1.4, '#CFA068', [0, 11.4, -7.8], [Math.PI / 2.3, 0, 0]);
  // Tall warm champagne vertical studio cards left & right (gives brushed brass & steel silky vertical sheen)
  addSoftbox(2.8, 8.2, '#C8955C', [-12.6, 4.8, 5.5], [0, Math.PI / 2, 0]);
  addSoftbox(2.8, 8.2, '#B6844E', [12.6, 4.8, 5.5], [0, -Math.PI / 2, 0]);
  // Subtle deep-burgundy architectural wall bounce
  addSoftbox(7.5, 4.8, '#5E1826', [-7.5, 4.0, -12.4], [0, 0.25, 0]);
  addSoftbox(7.5, 4.8, '#5E1826', [7.5, 4.0, -12.4], [0, -0.25, 0]);
  // Broad warm commercial photography key scrim facing the closed container doors
  addSoftbox(10.5, 3.8, '#EAD0AC', [2.2, 5.4, 13.0], [0.24, Math.PI, 0]);
  // Subtle warm low bounce fill so lower door coffers & floor stone retain rich tonal detail
  addSoftbox(8.5, 2.2, '#6E452C', [-2.2, 2.1, 13.0], [-0.08, Math.PI, 0]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileCubemapShader();
  const envRT = pmrem.fromScene(envScene, 0.055);

  pmrem.dispose();
  for (const g of disposedGeos) g.dispose();
  for (const m of disposedMats) m.dispose();

  return envRT;
}

/**
 * Loads our authentic photographed architectural WebP surfaces (dark American walnut grain,
 * honed Nero-Marquina stone flooring, dark brushed gunmetal steel, and luxury burgundy
 * Venetian-plaster showroom gallery wall) paired with calibrated roughness maps and
 * multi-layer studio contact shadows.
 *
 * ZERO generated text or artificial product assets.
 */
export function createFreightContainerTextures(
  maxAnisotropy: number,
  onPhotoTextureLoaded?: () => void,
): FreightContainerTexturePack {
  const created: THREE.Texture[] = [];
  const track = <T extends THREE.Texture>(t: T): T => {
    created.push(t);
    return t;
  };

  const loader = new THREE.TextureLoader();
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  const loadPhoto = (
    url: string,
    repeatX: number,
    repeatY: number,
    clampEdges = false,
  ): THREE.Texture => {
    const tex = loader.load(
      url,
      () => {
        tex.needsUpdate = true;
        onPhotoTextureLoaded?.();
      },
      undefined,
      () => {
        // Ignore gracefully if image fails to load
      },
    );
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = aniso;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    if (clampEdges) {
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
    } else {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    return track(tex);
  };

  // ============================================================================
  // 1. REAL PHOTOGRAPHED ARCHITECTURAL WEBP SURFACES
  // ============================================================================
  const brushedSteelColor = loadPhoto(brushedGunmetalSteelUrl, 1.35, 1.35);
  const walnutColor = loadPhoto(darkWalnutPhotoUrl, 1.5, 1.5);
  const stoneFloorColor = loadPhoto(showroomStoneFloorUrl, 4.5, 4.5);
  const showroomWallBackdrop = loadPhoto(showroomWallBackdropUrl, 1, 1, true);

  const rand = mulberry32(202612);

  // ============================================================================
  // 2. CALIBRATED PBR ROUGHNESS & SECONDARY ARCHITECTURAL MAPS
  // ============================================================================
  // Brushed Gunmetal Steel Micro-Roughness (organic patina & satin brushed roll)
  const [stR, strCtx] = makeCanvas(512, 512);
  strCtx.fillStyle = '#6C6C6C'; // ~0.42 base satin brushed steel
  strCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 95; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rad = 26 + rand() * 84;
    const g = strCtx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(138,138,138,0.12)' : 'rgba(66,66,66,0.12)');
    g.addColorStop(1, 'rgba(108,108,108,0)');
    strCtx.fillStyle = g;
    strCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const len = 24 + rand() * 96;
    strCtx.fillStyle = rand() > 0.5 ? 'rgba(154,154,154,0.055)' : 'rgba(48,48,48,0.055)';
    strCtx.fillRect(x, y, len, 1);
  }
  const brushedSteelRoughness = track(configureCanvasTexture(stR, false, aniso, 1.35, 1.35));

  // Satin Antique Brass (restrained champagne-bronze — zero loud cartoon yellow)
  const [brC, brCtx] = makeCanvas(256, 256);
  const [brR, brrCtx] = makeCanvas(256, 256);
  const brGrad = brCtx.createLinearGradient(0, 0, 256, 256);
  brGrad.addColorStop(0.0, '#8E6B35');
  brGrad.addColorStop(0.38, '#BC9655');
  brGrad.addColorStop(0.68, '#A67F40');
  brGrad.addColorStop(1.0, '#7B5B2A');
  brCtx.fillStyle = brGrad;
  brCtx.fillRect(0, 0, 256, 256);
  brrCtx.fillStyle = '#565656'; // ~0.34 brushed antique brass
  brrCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 720; i++) {
    const y = rand() * 256;
    const bright = rand() > 0.5;
    brCtx.fillStyle = bright ? 'rgba(250, 232, 192, 0.05)' : 'rgba(32, 18, 6, 0.06)';
    brCtx.fillRect(0, y, 256, 1);
    brrCtx.fillStyle = bright ? 'rgba(130,130,130,0.1)' : 'rgba(46,46,46,0.1)';
    brrCtx.fillRect(0, y, 256, 1);
  }
  const brushedBrassColor = track(configureCanvasTexture(brC, true, aniso, 2, 2));
  const brushedBrassRoughness = track(configureCanvasTexture(brR, false, aniso, 2, 2));

  // Matte Hand-Rubbed Walnut Oil Roughness (subtle vertical grain pore sheen — never glossy plastic)
  const [walR, wrCtx] = makeCanvas(512, 512);
  wrCtx.fillStyle = '#B8B8B8'; // ~0.72 matte architectural oil finish
  wrCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const h = 40 + rand() * 180;
    wrCtx.fillStyle = rand() > 0.45 ? 'rgba(220,220,220,0.08)' : 'rgba(138,138,138,0.08)';
    wrCtx.fillRect(x, y, 1.5, h);
  }
  const walnutRoughness = track(configureCanvasTexture(walR, false, aniso, 1.5, 1.5));

  // Deep Muted Burgundy Lime Plaster (for flanking showroom wing walls & recessed chamber back)
  const [plC, pCtx] = makeCanvas(512, 512);
  const [plR, prCtx] = makeCanvas(512, 512);
  pCtx.fillStyle = '#2B0B12';
  pCtx.fillRect(0, 0, 512, 512);
  prCtx.fillStyle = '#D4D4D4'; // velvety matte plaster ~0.83
  prCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 190; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rx = 28 + rand() * 96;
    const warm = rand() > 0.48;
    const cg = pCtx.createRadialGradient(x, y, 0, x, y, rx);
    cg.addColorStop(0, warm ? 'rgba(72, 20, 30, 0.14)' : 'rgba(14, 3, 6, 0.18)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    pCtx.fillStyle = cg;
    pCtx.fillRect(x - rx, y - rx, rx * 2, rx * 2);

    const rg = prCtx.createRadialGradient(x, y, 0, x, y, rx);
    rg.addColorStop(0, warm ? 'rgba(182,182,182,0.1)' : 'rgba(232,232,232,0.1)');
    rg.addColorStop(1, 'rgba(212,212,212,0)');
    prCtx.fillStyle = rg;
    prCtx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
  }
  const burgundyPlasterColor = track(configureCanvasTexture(plC, true, aniso, 2, 2));
  const burgundyPlasterRoughness = track(configureCanvasTexture(plR, false, aniso, 2, 2));

  // Honed Nero-Marquina Stone Floor Roughness (soft architectural stone reflection variation)
  const [flR, frCtx] = makeCanvas(512, 512);
  frCtx.fillStyle = '#5C5C5C'; // ~0.36 honed stone
  frCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 160; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rad = 24 + rand() * 88;
    const rg = frCtx.createRadialGradient(x, y, 0, x, y, rad);
    rg.addColorStop(0, rand() > 0.5 ? 'rgba(116,116,116,0.14)' : 'rgba(54,54,54,0.14)');
    rg.addColorStop(1, 'rgba(92,92,92,0)');
    frCtx.fillStyle = rg;
    frCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const stoneFloorRoughness = track(configureCanvasTexture(flR, false, aniso, 4.5, 4.5));

  // Honed Warm Charcoal-Obsidian Pedestal Cap Stone (Pietra Grey / Dark Emperador slab tops)
  const [pdC, pdCtx] = makeCanvas(512, 512);
  const [pdR, pdrCtx] = makeCanvas(512, 512);
  const pdGrad = pdCtx.createLinearGradient(0, 0, 512, 512);
  pdGrad.addColorStop(0.0, '#221C1B');
  pdGrad.addColorStop(0.5, '#292220');
  pdGrad.addColorStop(1.0, '#1D1717');
  pdCtx.fillStyle = pdGrad;
  pdCtx.fillRect(0, 0, 512, 512);
  pdrCtx.fillStyle = '#4E4E4E'; // honed stone cap ~0.30
  pdrCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 140; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const rad = 20 + rand() * 75;
    const cg = pdCtx.createRadialGradient(x, y, 0, x, y, rad);
    cg.addColorStop(0, rand() > 0.5 ? 'rgba(58, 48, 44, 0.14)' : 'rgba(12, 8, 8, 0.14)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    pdCtx.fillStyle = cg;
    pdCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // Fine subtle calcite mineral veins on the honed display plinth top
  for (let v = 0; v < 14; v++) {
    let vx = rand() * 512;
    let vy = rand() * 512;
    let angle = rand() * Math.PI * 2;
    const steps = 12 + Math.floor(rand() * 18);
    pdCtx.strokeStyle =
      rand() > 0.5 ? 'rgba(176, 146, 110, 0.11)' : 'rgba(155, 148, 145, 0.08)';
    pdCtx.lineWidth = 0.6 + rand() * 1.1;
    pdCtx.beginPath();
    pdCtx.moveTo(vx, vy);
    for (let s = 0; s < steps; s++) {
      angle += (rand() - 0.5) * 0.55;
      vx += Math.cos(angle) * (10 + rand() * 16);
      vy += Math.sin(angle) * (10 + rand() * 16);
      pdCtx.lineTo(vx, vy);
    }
    pdCtx.stroke();
  }
  const pedestalStoneColor = track(configureCanvasTexture(pdC, true, aniso, 1, 1));
  const pedestalStoneRoughness = track(configureCanvasTexture(pdR, false, aniso, 1, 1));

  // ============================================================================
  // 3. MULTI-LAYER CONTACT SHADOWS & RESTRAINED ARCHITECTURAL LIGHT POOLS
  // ============================================================================
  // Grounded container chassis ambient-occlusion shadow
  const [csC, csCtx] = makeCanvas(256, 256);
  csCtx.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 7; i++) {
    const pad = 18 + i * 9;
    const alpha = 0.25 - i * 0.025;
    csCtx.fillStyle = `rgba(3, 1, 2, ${Math.max(0.05, alpha)})`;
    csCtx.beginPath();
    csCtx.roundRect(pad, pad, 256 - pad * 2, 256 - pad * 2, 16 + i * 4);
    csCtx.fill();
  }
  const containerContactShadowTexture = track(configureCanvasTexture(csC, false, 1));

  // Layer 1: Tight dark physical contact-seam shadow directly under product footprint
  const [pcC, pcCtx] = makeCanvas(128, 128);
  const pcGrad = pcCtx.createRadialGradient(64, 64, 4, 64, 64, 58);
  pcGrad.addColorStop(0.0, 'rgba(3, 1, 1, 0.96)');
  pcGrad.addColorStop(0.45, 'rgba(5, 2, 2, 0.72)');
  pcGrad.addColorStop(0.76, 'rgba(6, 2, 2, 0.22)');
  pcGrad.addColorStop(1.0, 'rgba(6, 2, 2, 0.0)');
  pcCtx.fillStyle = pcGrad;
  pcCtx.fillRect(0, 0, 128, 128);
  const productCoreShadowTexture = track(configureCanvasTexture(pcC, false, 1));

  // Layer 2: Soft wider studio ambient-occlusion cast shadow on pedestal stone
  const [paC, paCtx] = makeCanvas(128, 128);
  const paGrad = paCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
  paGrad.addColorStop(0.0, 'rgba(6, 2, 2, 0.56)');
  paGrad.addColorStop(0.5, 'rgba(8, 3, 2, 0.28)');
  paGrad.addColorStop(0.82, 'rgba(8, 3, 2, 0.08)');
  paGrad.addColorStop(1.0, 'rgba(8, 3, 2, 0.0)');
  paCtx.fillStyle = paGrad;
  paCtx.fillRect(0, 0, 128, 128);
  const productAmbientShadowTexture = track(configureCanvasTexture(paC, false, 1));

  // Subtle individual museum-spotlight warm pool on each pedestal top (natural falloff)
  const [lpC, lpCtx] = makeCanvas(128, 128);
  const lpGrad = lpCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
  lpGrad.addColorStop(0.0, 'rgba(255, 224, 174, 0.26)');
  lpGrad.addColorStop(0.45, 'rgba(230, 182, 118, 0.12)');
  lpGrad.addColorStop(0.78, 'rgba(180, 122, 64, 0.03)');
  lpGrad.addColorStop(1.0, 'rgba(180, 122, 64, 0.0)');
  lpCtx.fillStyle = lpGrad;
  lpCtx.fillRect(0, 0, 128, 128);
  const pedestalLightPoolTexture = track(configureCanvasTexture(lpC, true, 1));

  // Restrained warm tungsten floor spill fanning naturally out of the open doorway
  const [fgC, fgCtx] = makeCanvas(256, 256);
  const fgGrad = fgCtx.createRadialGradient(128, 16, 4, 128, 108, 124);
  fgGrad.addColorStop(0.0, 'rgba(248, 206, 142, 0.46)');
  fgGrad.addColorStop(0.36, 'rgba(205, 148, 78, 0.20)');
  fgGrad.addColorStop(0.72, 'rgba(130, 74, 32, 0.05)');
  fgGrad.addColorStop(1.0, 'rgba(82, 38, 16, 0.0)');
  fgCtx.fillStyle = fgGrad;
  fgCtx.fillRect(0, 0, 256, 256);
  const floorGlowTexture = track(configureCanvasTexture(fgC, true, 1));

  // Subtle warm vertical interior seam glow right before doors part
  const [smC, smCtx] = makeCanvas(64, 256);
  const smGrad = smCtx.createRadialGradient(32, 128, 2, 32, 128, 32);
  smGrad.addColorStop(0.0, 'rgba(255, 226, 172, 0.85)');
  smGrad.addColorStop(0.45, 'rgba(232, 174, 96, 0.34)');
  smGrad.addColorStop(1.0, 'rgba(190, 112, 42, 0.0)');
  smCtx.fillStyle = smGrad;
  smCtx.fillRect(0, 0, 64, 256);
  const seamLightTexture = track(configureCanvasTexture(smC, true, 1));

  // ============================================================================
  // 4. PROCEDURAL fBM NORMAL / BUMP MAPS, ARCHITECTURAL AO MAPS & ALABASTER VEINS
  // ============================================================================
  const buildFbmNormalMap = (
    size: number,
    baseFreq: number,
    octaves: number,
    strength: number,
    seed: number,
    repeatX: number,
    repeatY: number,
  ): THREE.CanvasTexture => {
    const heights = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
      const v = y / size;
      for (let x = 0; x < size; x++) {
        heights[y * size + x] = tileableFbm2D(x / size, v, baseFreq, octaves, seed);
      }
    }
    const [nc, nctx] = makeCanvas(size, size);
    const img = nctx.createImageData(size, size);
    const d = img.data;
    for (let y = 0; y < size; y++) {
      const ym = (y - 1 + size) % size;
      const yp = (y + 1) % size;
      for (let x = 0; x < size; x++) {
        const xm = (x - 1 + size) % size;
        const xp = (x + 1) % size;
        const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength;
        const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength;
        const dz = 1.0;
        const invLen = 1.0 / Math.sqrt(dx * dx + dy * dy + dz * dz);
        const idx = (y * size + x) * 4;
        d[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
        d[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
        d[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
        d[idx + 3] = 255;
      }
    }
    nctx.putImageData(img, 0, 0);
    return track(configureCanvasTexture(nc, false, aniso, repeatX, repeatY));
  };

  // Honed Nero-Marquina stone micro-undulation normal map + Venetian plaster trowel normal map
  const proceduralStoneNormal = buildFbmNormalMap(192, 6, 4, 2.4, 701, 4.5, 4.5);
  const proceduralPlasterNormal = buildFbmNormalMap(192, 5, 4, 3.1, 809, 2.5, 2.5);

  // Anisotropic brushed steel procedural micro-grain bump map
  const [sbC, sbCtx] = makeCanvas(192, 192);
  const sbImg = sbCtx.createImageData(192, 192);
  for (let y = 0; y < 192; y++) {
    const v = y / 192;
    for (let x = 0; x < 192; x++) {
      const u = x / 192;
      const macro = tileableFbm2D(u, v, 4, 3, 919);
      const streak = tileableFbm2D(u * 0.35, v, 16, 2, 947);
      const val = Math.max(0, Math.min(255, Math.round((macro * 0.55 + streak * 0.45) * 255)));
      const idx = (y * 192 + x) * 4;
      sbImg.data[idx] = val;
      sbImg.data[idx + 1] = val;
      sbImg.data[idx + 2] = val;
      sbImg.data[idx + 3] = 255;
    }
  }
  sbCtx.putImageData(sbImg, 0, 0);
  const proceduralSteelBump = track(configureCanvasTexture(sbC, false, aniso, 1.35, 1.35));

  // Architectural Panel Cavity Ambient Occlusion Map (darkens recessed edges, seams & corners)
  const [aoP, aoPCtx] = makeCanvas(256, 256);
  aoPCtx.fillStyle = '#FFFFFF';
  aoPCtx.fillRect(0, 0, 256, 256);
  // Darken all 4 perimeter edges with soft multi-step crevice occlusion
  const drawEdgeAo = (
    ctx: CanvasRenderingContext2D,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    rx: number,
    ry: number,
    rw: number,
    rh: number,
  ) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0.0, 'rgba(32, 32, 32, 0.82)');
    g.addColorStop(0.42, 'rgba(95, 95, 95, 0.28)');
    g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  };
  drawEdgeAo(aoPCtx, 0, 0, 0, 52, 0, 0, 256, 52);
  drawEdgeAo(aoPCtx, 0, 256, 0, 204, 0, 204, 256, 52);
  drawEdgeAo(aoPCtx, 0, 0, 44, 0, 0, 0, 44, 256);
  drawEdgeAo(aoPCtx, 256, 0, 212, 0, 212, 0, 44, 256);
  const architecturalPanelAo = track(configureCanvasTexture(aoP, false, 1));

  // Showroom Floor Perimeter & Wall-Junction Ambient Occlusion Map
  const [aoF, aoFCtx] = makeCanvas(256, 256);
  aoFCtx.fillStyle = '#FFFFFF';
  aoFCtx.fillRect(0, 0, 256, 256);
  const floorRadAo = aoFCtx.createRadialGradient(128, 134, 48, 128, 134, 134);
  floorRadAo.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
  floorRadAo.addColorStop(0.55, 'rgba(130, 130, 130, 0.22)');
  floorRadAo.addColorStop(0.85, 'rgba(42, 42, 42, 0.62)');
  floorRadAo.addColorStop(1.0, 'rgba(18, 18, 18, 0.85)');
  aoFCtx.fillStyle = floorRadAo;
  aoFCtx.fillRect(0, 0, 256, 256);
  const floorPerimeterAo = track(configureCanvasTexture(aoF, false, 1));

  // Translucent Warm Honey-Alabaster / Onyx Vein Texture (for Subsurface Scattering Columns)
  const [alC, alCtx] = makeCanvas(256, 512);
  const alImg = alCtx.createImageData(256, 512);
  for (let y = 0; y < 512; y++) {
    const v = y / 512;
    for (let x = 0; x < 256; x++) {
      const u = x / 256;
      const warp = tileableFbm2D(u, v, 4, 3, 1201);
      const bands = Math.sin((v * 5.5 + warp * 1.45) * Math.PI * 2) * 0.5 + 0.5;
      const micro = tileableFbm2D(u, v, 10, 3, 1277);
      const t = bands * 0.62 + micro * 0.38;
      // Creamy warm ivory-amber alabaster with honey mineral bands
      const r = Math.round(208 + t * 44);
      const g = Math.round(164 + t * 56);
      const b = Math.round(112 + t * 58);
      const idx = (y * 256 + x) * 4;
      alImg.data[idx] = Math.min(255, r);
      alImg.data[idx + 1] = Math.min(255, g);
      alImg.data[idx + 2] = Math.min(255, b);
      alImg.data[idx + 3] = 255;
    }
  }
  alCtx.putImageData(alImg, 0, 0);
  const alabasterColor = track(configureCanvasTexture(alC, true, aniso, 1, 1));

  return {
    brushedSteelColor,
    brushedSteelRoughness,
    proceduralStoneNormal,
    proceduralPlasterNormal,
    proceduralSteelBump,
    architecturalPanelAo,
    floorPerimeterAo,
    alabasterColor,
    brushedBrassColor,
    brushedBrassRoughness,
    walnutColor,
    walnutRoughness,
    showroomWallBackdrop,
    burgundyPlasterColor,
    burgundyPlasterRoughness,
    stoneFloorColor,
    stoneFloorRoughness,
    pedestalStoneColor,
    pedestalStoneRoughness,
    containerContactShadowTexture,
    productCoreShadowTexture,
    productAmbientShadowTexture,
    pedestalLightPoolTexture,
    floorGlowTexture,
    seamLightTexture,
    dispose: () => {
      for (const tex of created) {
        tex.dispose();
      }
      created.length = 0;
    },
  };
}
