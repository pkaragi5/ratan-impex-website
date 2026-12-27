import * as THREE from 'three';
import { feature, mesh } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlasRaw from 'world-atlas/countries-110m.json';
import {
  BRAND_ORIGIN_GROUPS,
  HYDERABAD_DESTINATION,
  type BrandOriginGroup,
} from '../../data/distributionOrigins';

type LonLat = [number, number];
type Ring = LonLat[];
type PolygonCoords = Ring[];
type MultiPolygonCoords = PolygonCoords[];

interface CountryFeature {
  id: string;
  geometry:
    | { type: 'Polygon'; coordinates: PolygonCoords }
    | { type: 'MultiPolygon'; coordinates: MultiPolygonCoords };
}

export interface GlobeTextureSet {
  colorTexture: THREE.CanvasTexture;
  normalTexture: THREE.CanvasTexture;
  roughnessTexture: THREE.CanvasTexture;
  cloudTexture: THREE.CanvasTexture;
  nightLightsTexture: THREE.CanvasTexture;
  setActiveCountry: (originId: string | null) => void;
  lookupOriginAtUv: (u: number, v: number) => string | null;
  dispose: () => void;
}

const ORIGIN_BY_ISO = new Map<string, BrandOriginGroup>(
  BRAND_ORIGIN_GROUPS.map((g) => [g.isoNumericId.padStart(3, '0'), g]),
);
const INDIA_ISO = HYDERABAD_DESTINATION.isoNumericId.padStart(3, '0');

let cachedCountries: CountryFeature[] | null = null;
let cachedTopology: Topology<{ countries: GeometryCollection }> | null = null;

function getCountriesData(): {
  countries: CountryFeature[];
  topology: Topology<{ countries: GeometryCollection }>;
} {
  if (cachedCountries && cachedTopology) {
    return { countries: cachedCountries, topology: cachedTopology };
  }
  const topology = worldAtlasRaw as unknown as Topology<{
    countries: GeometryCollection;
  }>;
  const fc = feature(topology, topology.objects.countries);
  const countries: CountryFeature[] = [];
  if (fc.type === 'FeatureCollection') {
    for (const f of fc.features) {
      if (!f.geometry) continue;
      if (f.geometry.type === 'Polygon' || f.geometry.type === 'MultiPolygon') {
        countries.push({
          id: String(f.id ?? '').padStart(3, '0'),
          geometry: f.geometry as CountryFeature['geometry'],
        });
      }
    }
  }
  cachedCountries = countries;
  cachedTopology = topology;
  return { countries, topology };
}

function lonToX(lon: number, width: number): number {
  return ((lon + 180) / 360) * width;
}

function latToY(lat: number, height: number): number {
  return ((90 - lat) / 180) * height;
}

function traceRing(
  ctx: CanvasRenderingContext2D,
  ring: Ring,
  width: number,
  height: number,
) {
  if (ring.length < 2) return;
  let prevLon = ring[0][0];
  ctx.moveTo(lonToX(prevLon, width), latToY(ring[0][1], height));
  for (let i = 1; i < ring.length; i++) {
    const [lon, lat] = ring[i];
    const x = lonToX(lon, width);
    const y = latToY(lat, height);
    if (Math.abs(lon - prevLon) > 180) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
    prevLon = lon;
  }
  ctx.closePath();
}

function traceCountryPath(
  ctx: CanvasRenderingContext2D,
  country: CountryFeature,
  width: number,
  height: number,
) {
  if (country.geometry.type === 'Polygon') {
    for (const ring of country.geometry.coordinates) {
      traceRing(ctx, ring, width, height);
    }
  } else {
    for (const poly of country.geometry.coordinates) {
      for (const ring of poly) {
        traceRing(ctx, ring, width, height);
      }
    }
  }
}

function traceMultiLine(
  ctx: CanvasRenderingContext2D,
  lines: LonLat[][],
  width: number,
  height: number,
) {
  for (const line of lines) {
    if (line.length < 2) continue;
    let prevLon = line[0][0];
    ctx.moveTo(lonToX(prevLon, width), latToY(line[0][1], height));
    for (let i = 1; i < line.length; i++) {
      const [lon, lat] = line[i];
      const x = lonToX(lon, width);
      const y = latToY(lat, height);
      if (Math.abs(lon - prevLon) > 180) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
      prevLon = lon;
    }
  }
}

// --- Fast Deterministic 3D Spherical Value / FBM Noise (Zero Polar Distortion, Zero Seam) ---
const PERM = new Uint8Array(512);
const VALS = new Float32Array(256);
(() => {
  let s = 1337;
  const next = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    p[i] = i;
    VALS[i] = next();
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 512; i++) {
    PERM[i] = p[i & 255];
  }
})();

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function noise3(x: number, y: number, z: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = x - xi;
  const yf = y - yi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);

  const X = xi & 255;
  const Y = yi & 255;
  const Z = zi & 255;

  const a = PERM[X] + Y;
  const aa = PERM[a] + Z;
  const ab = PERM[a + 1] + Z;
  const b = PERM[X + 1] + Y;
  const ba = PERM[b] + Z;
  const bb = PERM[b + 1] + Z;

  const n000 = VALS[PERM[aa]];
  const n100 = VALS[PERM[ba]];
  const n010 = VALS[PERM[ab]];
  const n110 = VALS[PERM[bb]];
  const n001 = VALS[PERM[aa + 1]];
  const n101 = VALS[PERM[ba + 1]];
  const n011 = VALS[PERM[ab + 1]];
  const n111 = VALS[PERM[bb + 1]];

  const nx00 = n000 + (n100 - n000) * u;
  const nx10 = n010 + (n110 - n010) * u;
  const nx01 = n001 + (n101 - n001) * u;
  const nx11 = n011 + (n111 - n011) * u;

  const nxy0 = nx00 + (nx10 - nx00) * v;
  const nxy1 = nx01 + (nx11 - nx01) * v;
  return nxy0 + (nxy1 - nxy0) * w;
}

function fbm3(x: number, y: number, z: number, octaves: number): number {
  let sum = 0;
  let amp = 0.52;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise3(x * freq, y * freq, z * freq);
    norm += amp;
    freq *= 2.07;
    amp *= 0.49;
  }
  return sum / norm;
}

function ridged3(x: number, y: number, z: number, octaves: number): number {
  let sum = 0;
  let amp = 0.55;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    const n = 1 - Math.abs(noise3(x * freq, y * freq, z * freq) * 2 - 1);
    sum += amp * n * n;
    norm += amp;
    freq *= 2.12;
    amp *= 0.48;
  }
  return sum / norm;
}

/**
 * Generates high-realism satellite Earth color, elevation heightfield (for true Sobel normal map),
 * and water/land roughness map using 3D spherical FBM terrain, mountain ridges, deserts,
 * rainforests, glacial poles, and bathymetric ocean trenches.
 */
function synthesizeSatelliteEarthFields(
  countries: CountryFeature[],
  fieldW: number,
  fieldH: number,
): {
  earthFieldCanvas: HTMLCanvasElement;
  normalCanvas: HTMLCanvasElement;
  roughnessCanvas: HTMLCanvasElement;
} {
  // 1. Rasterize land mask + soft coastal shelf mask at field resolution
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = fieldW;
  maskCanvas.height = fieldH;
  const maskCtx = maskCanvas.getContext('2d')!;
  maskCtx.fillStyle = '#000';
  maskCtx.fillRect(0, 0, fieldW, fieldH);
  maskCtx.beginPath();
  for (const c of countries) {
    traceCountryPath(maskCtx, c, fieldW, fieldH);
  }
  maskCtx.fillStyle = '#fff';
  maskCtx.fill();
  const landMask = maskCtx.getImageData(0, 0, fieldW, fieldH).data;

  // Soft dilated coastal shelf canvas for realistic turquoise shallow reefs around continents
  const shelfCanvas = document.createElement('canvas');
  shelfCanvas.width = fieldW;
  shelfCanvas.height = fieldH;
  const shelfCtx = shelfCanvas.getContext('2d')!;
  shelfCtx.fillStyle = '#000';
  shelfCtx.fillRect(0, 0, fieldW, fieldH);
  shelfCtx.filter = `blur(${Math.max(3, Math.round(fieldW / 115))}px)`;
  shelfCtx.drawImage(maskCanvas, 0, 0);
  shelfCtx.filter = 'none';
  const shelfData = shelfCtx.getImageData(0, 0, fieldW, fieldH).data;

  const earthFieldCanvas = document.createElement('canvas');
  earthFieldCanvas.width = fieldW;
  earthFieldCanvas.height = fieldH;
  const earthCtx = earthFieldCanvas.getContext('2d')!;
  const earthImg = earthCtx.createImageData(fieldW, fieldH);
  const earthPx = earthImg.data;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = fieldW;
  roughCanvas.height = fieldH;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(fieldW, fieldH);
  const roughPx = roughImg.data;

  const heightField = new Float32Array(fieldW * fieldH);

  // Key satellite biome anchors (in lon/lat degrees) for authentic regional geography
  const desertInfluence = (lon: number, lat: number): number => {
    // Sahara
    const sahara = Math.exp(-(((lon - 12) / 28) ** 2 + ((lat - 23) / 10.5) ** 2));
    // Arabian Peninsula
    const arabia = Math.exp(-(((lon - 47) / 12) ** 2 + ((lat - 23) / 8.5) ** 2));
    // Central Asia / Gobi / Iranian Plateau
    const gobi = Math.exp(-(((lon - 76) / 24) ** 2 + ((lat - 40) / 8.5) ** 2)) * 0.82;
    // Thar / Western India arid edge
    const thar = Math.exp(-(((lon - 70) / 7) ** 2 + ((lat - 26) / 5.5) ** 2)) * 0.72;
    // Australian Outback
    const outback = Math.exp(-(((lon - 133) / 16) ** 2 + ((lat + 25) / 8) ** 2)) * 0.9;
    // SW North America
    const sonora = Math.exp(-(((lon + 111) / 11) ** 2 + ((lat - 32) / 7) ** 2)) * 0.72;
    // Atacama / Kalahari
    const kalahari = Math.exp(-(((lon - 20) / 8) ** 2 + ((lat + 24) / 7) ** 2)) * 0.65;
    return Math.min(1, sahara + arabia + gobi + thar + outback + sonora + kalahari);
  };

  const mountainBelt = (lon: number, lat: number): number => {
    // Himalayas & Tibetan Plateau
    const himalayas = Math.exp(-(((lon - 86) / 15) ** 2 + ((lat - 32) / 5.5) ** 2));
    // Alps / Caucasus / Zagros
    const alps = Math.exp(-(((lon - 12) / 9) ** 2 + ((lat - 46) / 3.5) ** 2)) * 0.8;
    const zagros = Math.exp(-(((lon - 48) / 10) ** 2 + ((lat - 34) / 5) ** 2)) * 0.75;
    // Andes
    const andes = Math.exp(-(((lon + 70) / 5) ** 2 + ((lat + 20) / 24) ** 2)) * 0.95;
    // Rockies
    const rockies = Math.exp(-(((lon + 112) / 8) ** 2 + ((lat - 45) / 16) ** 2)) * 0.85;
    return Math.min(1, himalayas + alps + zagros + andes + rockies);
  };

  const rainforestInfluence = (lon: number, lat: number): number => {
    const amazon = Math.exp(-(((lon + 62) / 16) ** 2 + ((lat + 4) / 11) ** 2));
    const congo = Math.exp(-(((lon - 21) / 11) ** 2 + ((lat - 0) / 8) ** 2));
    const seAsia = Math.exp(-(((lon - 107) / 19) ** 2 + ((lat - 4) / 12) ** 2));
    return Math.min(1, amazon + congo + seAsia);
  };

  for (let y = 0; y < fieldH; y++) {
    const v = (y + 0.5) / fieldH;
    const lat = 90 - v * 180;
    const latRad = (lat * Math.PI) / 180;
    const cosLat = Math.cos(latRad);
    const sinLat = Math.sin(latRad);
    const absLat = Math.abs(lat);

    for (let x = 0; x < fieldW; x++) {
      const u = (x + 0.5) / fieldW;
      const lon = u * 360 - 180;
      const lonRad = (lon * Math.PI) / 180;

      const sx = cosLat * Math.cos(lonRad);
      const sy = sinLat;
      const sz = cosLat * Math.sin(lonRad);

      const idx = y * fieldW + x;
      const p4 = idx * 4;
      const landAlpha = landMask[p4] / 255;
      const shelfVal = shelfData[p4] / 255;

      // Multi-scale 3D spherical noise
      const nMacro = fbm3(sx * 3.1 + 1.3, sy * 3.1 - 0.7, sz * 3.1 + 2.1, 4);
      const nDetail = fbm3(sx * 11.5 - 4.2, sy * 11.5 + 1.9, sz * 11.5 - 2.6, 3);
      const nRidge = ridged3(sx * 6.8 + 5.1, sy * 6.8 + 3.2, sz * 6.8 - 1.4, 4);

      if (landAlpha < 0.45) {
        // --- REALISTIC SATELLITE OCEAN BATHYMETRY ---
        const deepFactor = smoothstep(0.18, 0.75, nMacro);
        const trenchFactor = smoothstep(0.35, 0.85, nDetail);
        const coastalShelf = smoothstep(0.06, 0.58, shelfVal);

        // Deep sapphire ocean -> mid-ocean indigo -> coastal turquoise shallows
        let r = lerp(5, 13, deepFactor) + trenchFactor * 3;
        let g = lerp(22, 46, deepFactor) + trenchFactor * 5;
        let b = lerp(48, 86, deepFactor) + trenchFactor * 8;

        // Continental shelf turquoise-cerulean glow around coastlines & islands
        r = lerp(r, 22, coastalShelf * 0.68);
        g = lerp(g, 92, coastalShelf * 0.72);
        b = lerp(b, 128, coastalShelf * 0.65);

        // Polar sea ice sheen at extreme latitudes
        const polarSea = smoothstep(76, 86, absLat) * smoothstep(0.42, 0.72, nMacro);
        r = lerp(r, 185, polarSea * 0.55);
        g = lerp(g, 204, polarSea * 0.55);
        b = lerp(b, 218, polarSea * 0.55);

        earthPx[p4] = r;
        earthPx[p4 + 1] = g;
        earthPx[p4 + 2] = b;
        earthPx[p4 + 3] = 255;

        // Smooth satin ocean specular reflection (roughness ~0.27)
        const rough = Math.round(lerp(66, 86, nDetail));
        roughPx[p4] = rough;
        roughPx[p4 + 1] = rough;
        roughPx[p4 + 2] = rough;
        roughPx[p4 + 3] = 255;

        heightField[idx] = 0.04 + coastalShelf * 0.03;
      } else {
        // --- REALISTIC SATELLITE CONTINENTAL TERRAIN ---
        const arid = desertInfluence(lon, lat);
        const mtn = mountainBelt(lon, lat);
        const jungle = rainforestInfluence(lon, lat);

        // Base vegetation color driven by latitude + moisture
        const moisture = Math.max(
          0,
          Math.min(1, nMacro * 0.75 + jungle * 0.55 - arid * 0.85),
        );

        // Lush forest deep green -> temperate olive meadow -> dry savanna ochre
        let r = lerp(118, 34, moisture);
        let g = lerp(114, 72, moisture);
        let b = lerp(74, 34, moisture);

        // Dense tropical emerald richness
        r = lerp(r, 24, jungle * 0.58);
        g = lerp(g, 62, jungle * 0.58);
        b = lerp(b, 28, jungle * 0.58);

        // Boreal northern conifer dark green-slate
        const boreal = smoothstep(48, 66, absLat) * (1 - smoothstep(66, 75, absLat));
        r = lerp(r, 42, boreal * 0.52);
        g = lerp(g, 64, boreal * 0.52);
        b = lerp(b, 46, boreal * 0.52);

        // Arid golden desert dunes & sandstone variation
        const desertTone = smoothstep(0.18, 0.82, arid + (nMacro - 0.5) * 0.22);
        const sandR = lerp(176, 214, nDetail);
        const sandG = lerp(146, 184, nDetail);
        const sandB = lerp(104, 138, nDetail);
        r = lerp(r, sandR, desertTone);
        g = lerp(g, sandG, desertTone);
        b = lerp(b, sandB, desertTone);

        // Elevation & ridged mountains (Himalayas, Alps, Rockies, Andes, continental highlands)
        const elevation = Math.min(
          1,
          0.18 + nMacro * 0.28 + nRidge * (0.28 + mtn * 0.62) + mtn * 0.34,
        );
        const rockMask = smoothstep(0.56, 0.84, elevation);
        r = lerp(r, 124 + nDetail * 24, rockMask * 0.75);
        g = lerp(g, 114 + nDetail * 22, rockMask * 0.75);
        b = lerp(b, 102 + nDetail * 20, rockMask * 0.75);

        // Alpine snow-capped peaks & polar ice sheets (Greenland, Antarctica, Himalayas)
        const alpineSnow = smoothstep(0.78, 0.94, elevation);
        const polarIce = smoothstep(66, 79, absLat + (nMacro - 0.5) * 10);
        const greenland =
          Math.exp(-(((lon + 42) / 16) ** 2 + ((lat - 73) / 9) ** 2)) * 0.95;
        const snowMask = Math.min(1, Math.max(alpineSnow, polarIce, greenland));

        r = lerp(r, 224 + nDetail * 20, snowMask);
        g = lerp(g, 231 + nDetail * 18, snowMask);
        b = lerp(b, 238 + nDetail * 14, snowMask);

        // Micro satellite terrain texture contrast
        const micro = (nDetail - 0.5) * 26;
        earthPx[p4] = Math.max(0, Math.min(255, r + micro));
        earthPx[p4 + 1] = Math.max(0, Math.min(255, g + micro));
        earthPx[p4 + 2] = Math.max(0, Math.min(255, b + micro * 0.85));
        earthPx[p4 + 3] = 255;

        // Matte terrestrial land roughness (~0.84–0.92; ice slightly smoother ~0.68)
        const rough = Math.round(lerp(222, 174, snowMask));
        roughPx[p4] = rough;
        roughPx[p4 + 1] = rough;
        roughPx[p4 + 2] = rough;
        roughPx[p4 + 3] = 255;

        heightField[idx] = 0.2 + elevation * 0.8;
      }
    }
  }

  earthCtx.putImageData(earthImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  // 2. Compute true Tangent-Space Sobel Normal Map from heightField for crisp orbital terrain relief
  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = fieldW;
  normalCanvas.height = fieldH;
  const normalCtx = normalCanvas.getContext('2d')!;
  const normalImg = normalCtx.createImageData(fieldW, fieldH);
  const nPx = normalImg.data;
  const strength = 2.8;

  for (let y = 0; y < fieldH; y++) {
    const ym = Math.max(0, y - 1);
    const yp = Math.min(fieldH - 1, y + 1);
    for (let x = 0; x < fieldW; x++) {
      const xm = (x - 1 + fieldW) % fieldW;
      const xp = (x + 1) % fieldW;

      const tl = heightField[ym * fieldW + xm];
      const t = heightField[ym * fieldW + x];
      const tr = heightField[ym * fieldW + xp];
      const l = heightField[y * fieldW + xm];
      const r = heightField[y * fieldW + xp];
      const bl = heightField[yp * fieldW + xm];
      const b = heightField[yp * fieldW + x];
      const br = heightField[yp * fieldW + xp];

      const dX = tr + 2 * r + br - (tl + 2 * l + bl);
      const dY = bl + 2 * b + br - (tl + 2 * t + tr);

      let nx = -dX * strength;
      let ny = -dY * strength;
      let nz = 1.0;
      const invLen = 1 / Math.hypot(nx, ny, nz);
      nx *= invLen;
      ny *= invLen;
      nz *= invLen;

      const p4 = (y * fieldW + x) * 4;
      nPx[p4] = Math.round((nx * 0.5 + 0.5) * 255);
      nPx[p4 + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      nPx[p4 + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      nPx[p4 + 3] = 255;
    }
  }
  normalCtx.putImageData(normalImg, 0, 0);

  return { earthFieldCanvas, normalCanvas, roughnessCanvas: roughCanvas };
}

/**
 * Generates realistic swirling Earth cloud bands (domain-warped 3D spherical FBM)
 * with wispy trade winds, cyclonic curls, and soft cumulus density — zero seams!
 */
function createCloudCanvas(cloudW: number, cloudH: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = cloudW;
  canvas.height = cloudH;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(cloudW, cloudH);
  const px = img.data;

  for (let y = 0; y < cloudH; y++) {
    const v = (y + 0.5) / cloudH;
    const lat = 90 - v * 180;
    const latRad = (lat * Math.PI) / 180;
    const cosLat = Math.cos(latRad);
    const sinLat = Math.sin(latRad);
    const absLat = Math.abs(lat);

    // Realistic atmospheric moisture belts (equatorial ITCZ + mid-latitude storm tracks)
    const itcz = Math.exp(-((lat / 13) ** 2)) * 0.14;
    const midLatStorm = Math.exp(-(((absLat - 48) / 17) ** 2)) * 0.16;
    const subtropClear = Math.exp(-(((absLat - 23) / 11) ** 2)) * 0.1;

    for (let x = 0; x < cloudW; x++) {
      const u = (x + 0.5) / cloudW;
      const lonRad = ((u * 360 - 180) * Math.PI) / 180;

      // Slight zonal shear for swirling trade-wind streaks
      const swirlAngle = lonRad + Math.sin(latRad * 3.0) * 0.22;
      const sx = cosLat * Math.cos(swirlAngle);
      const sy = sinLat;
      const sz = cosLat * Math.sin(swirlAngle);

      // Domain warp for authentic cyclonic cloud filaments
      const wx = fbm3(sx * 2.6 + 7.1, sy * 2.6 - 3.4, sz * 2.6 + 1.8, 3) - 0.5;
      const wy = fbm3(sx * 2.6 - 2.3, sy * 2.6 + 6.2, sz * 2.6 - 4.1, 3) - 0.5;
      const wz = fbm3(sx * 2.6 + 4.5, sy * 2.6 + 1.1, sz * 2.6 + 5.7, 3) - 0.5;

      const cMacro = fbm3(
        (sx + wx * 0.82) * 3.8,
        (sy + wy * 0.82) * 4.4,
        (sz + wz * 0.82) * 3.8,
        4,
      );
      const cWisp = fbm3(
        (sx + wx * 0.45) * 10.2 + 9.2,
        (sy + wy * 0.45) * 10.2 - 5.1,
        (sz + wz * 0.45) * 10.2 + 2.4,
        3,
      );

      // Combine macro cloud decks + crisp wispy details, keeping continents clearly readable!
      const rawDensity = cMacro * 0.72 + cWisp * 0.28 + itcz + midLatStorm - subtropClear;
      const alpha = smoothstep(0.54, 0.84, rawDensity);

      const p4 = (y * cloudW + x) * 4;
      // Subtle bright cloud top shading
      const lum = Math.round(lerp(228, 255, smoothstep(0.56, 0.88, rawDensity)));
      px[p4] = lum;
      px[p4 + 1] = lum;
      px[p4 + 2] = Math.min(255, lum + 3);
      px[p4 + 3] = Math.round(alpha * 228);
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

/**
 * Subtle warm golden city-lights texture visible ONLY across the planet's night hemisphere.
 */
function createNightLightsCanvas(w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  // Real major metropolitan population clusters (emphasis across India, Europe, Middle East, SE Asia)
  const hubs: Array<{ lon: number; lat: number; radius: number; intensity: number; count: number }> = [
    // India & South Asia
    { lon: 78.49, lat: 17.39, radius: 3.5, intensity: 1.0, count: 22 }, // Hyderabad
    { lon: 72.88, lat: 19.08, radius: 4.0, intensity: 0.95, count: 26 }, // Mumbai
    { lon: 77.21, lat: 28.61, radius: 5.5, intensity: 0.95, count: 34 }, // Delhi NCR
    { lon: 77.59, lat: 12.97, radius: 3.8, intensity: 0.88, count: 22 }, // Bangalore / Chennai
    { lon: 72.57, lat: 23.02, radius: 3.2, intensity: 0.82, count: 16 }, // Ahmedabad
    { lon: 88.36, lat: 22.57, radius: 4.0, intensity: 0.8, count: 20 }, // Kolkata
    // Middle East
    { lon: 55.27, lat: 25.2, radius: 3.2, intensity: 0.95, count: 20 }, // Dubai / UAE
    { lon: 58.38, lat: 23.59, radius: 2.2, intensity: 0.72, count: 12 }, // Muscat / Oman
    { lon: 46.7, lat: 24.7, radius: 3.5, intensity: 0.72, count: 15 }, // Riyadh
    { lon: 31.24, lat: 30.04, radius: 3.2, intensity: 0.85, count: 20 }, // Cairo / Nile
    // Southeast Asia
    { lon: 101.69, lat: 3.14, radius: 3.4, intensity: 0.92, count: 20 }, // Kuala Lumpur / Singapore
    { lon: 100.5, lat: 13.76, radius: 3.6, intensity: 0.9, count: 20 }, // Bangkok
    { lon: 106.8, lat: -6.2, radius: 4.2, intensity: 0.78, count: 18 }, // Java
    { lon: 114.1, lat: 22.3, radius: 5.2, intensity: 0.88, count: 26 }, // Pearl River Delta
    { lon: 121.5, lat: 31.2, radius: 5.0, intensity: 0.85, count: 26 }, // Shanghai
    { lon: 139.7, lat: 35.7, radius: 4.5, intensity: 0.9, count: 24 }, // Tokyo
    // Europe
    { lon: 19.48, lat: 52.07, radius: 4.2, intensity: 0.88, count: 22 }, // Poland
    { lon: 30.52, lat: 50.45, radius: 4.4, intensity: 0.84, count: 22 }, // Ukraine
    { lon: 4.9, lat: 50.8, radius: 6.5, intensity: 0.92, count: 38 }, // Western Europe
    { lon: 12.5, lat: 43.5, radius: 4.8, intensity: 0.82, count: 24 }, // Italy
    { lon: 28.98, lat: 41.01, radius: 3.5, intensity: 0.82, count: 18 }, // Istanbul
    // Americas & Africa
    { lon: -74.0, lat: 40.7, radius: 6.5, intensity: 0.9, count: 36 }, // US East Coast
    { lon: -118.2, lat: 34.0, radius: 4.5, intensity: 0.82, count: 20 }, // US West Coast
    { lon: -46.6, lat: -23.5, radius: 4.2, intensity: 0.76, count: 18 }, // Sao Paulo
    { lon: 28.0, lat: -26.2, radius: 3.0, intensity: 0.7, count: 14 }, // Johannesburg
  ];

  let seed = 9187;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  ctx.globalCompositeOperation = 'lighter';
  for (const hItem of hubs) {
    const cx = lonToX(hItem.lon, w);
    const cy = latToY(hItem.lat, h);
    const radPx = (hItem.radius / 360) * w;

    // Soft metropolitan halo
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radPx * 1.15);
    g.addColorStop(0, `rgba(255, 214, 138, ${0.42 * hItem.intensity})`);
    g.addColorStop(0.45, `rgba(240, 168, 76, ${0.18 * hItem.intensity})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, radPx * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Individual tiny city light pinpricks
    for (let i = 0; i < hItem.count; i++) {
      const angle = rand() * Math.PI * 2;
      const dist = Math.pow(rand(), 1.35) * radPx;
      const px = cx + Math.cos(angle) * dist;
      const py = cy + Math.sin(angle) * dist * 0.72;
      const dotR = (0.55 + rand() * 1.15) * (w / 1024);
      ctx.fillStyle = `rgba(255, 224, 158, ${(0.35 + rand() * 0.55) * hItem.intensity})`;
      ctx.beginPath();
      ctx.arc(px, py, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  return canvas;
}

function buildHitLookup(countries: CountryFeature[]): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  indexToOriginId: Map<number, string>;
} {
  const hitW = 512;
  const hitH = 256;
  const canvas = document.createElement('canvas');
  canvas.width = hitW;
  canvas.height = hitH;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.clearRect(0, 0, hitW, hitH);

  const indexToOriginId = new Map<number, string>();

  BRAND_ORIGIN_GROUPS.forEach((origin, idx) => {
    const code = (idx + 1) * 30;
    indexToOriginId.set(code, origin.id);

    const countryFeature = countries.find(
      (c) => c.id === origin.isoNumericId.padStart(3, '0'),
    );
    const fillHex = `rgb(${code}, 0, 0)`;

    ctx.save();
    ctx.fillStyle = fillHex;
    ctx.strokeStyle = fillHex;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = origin.id === 'uae-dubai' ? 7 : 4.5;

    if (countryFeature) {
      ctx.beginPath();
      traceCountryPath(ctx, countryFeature, hitW, hitH);
      ctx.fill();
      ctx.stroke();
    }

    const px = lonToX(origin.coordinates.lng, hitW);
    const py = latToY(origin.coordinates.lat, hitH);
    ctx.beginPath();
    ctx.arc(px, py, origin.id === 'uae-dubai' ? 5.5 : 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  return { canvas, ctx, indexToOriginId };
}

export function createGlobeTextures(
  maxAnisotropy: number,
  isLowCost: boolean,
): GlobeTextureSet {
  const width = isLowCost ? 1024 : 2048;
  const height = isLowCost ? 512 : 1024;
  const scale = width / 2048;

  // Synthesize pixel-level 3D spherical satellite biomes, Sobel normal map, and roughness map
  const fieldW = isLowCost ? 384 : 640;
  const fieldH = isLowCost ? 192 : 320;
  const { countries, topology } = getCountriesData();

  const { earthFieldCanvas, normalCanvas, roughnessCanvas } =
    synthesizeSatelliteEarthFields(countries, fieldW, fieldH);

  // Build crisp full-resolution base satellite canvas
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = width;
  baseCanvas.height = height;
  const baseCtx = baseCanvas.getContext('2d')!;
  baseCtx.imageSmoothingEnabled = true;
  baseCtx.imageSmoothingQuality = 'high';
  baseCtx.drawImage(earthFieldCanvas, 0, 0, width, height);

  // Subtle crisp country boundaries & coastlines so geopolitical shapes read clearly over real satellite relief
  const interiorBorders = mesh(
    topology,
    topology.objects.countries,
    (a, b) => a !== b,
  );
  const exteriorCoasts = mesh(
    topology,
    topology.objects.countries,
    (a, b) => a === b,
  );

  baseCtx.save();
  baseCtx.beginPath();
  traceMultiLine(
    baseCtx,
    interiorBorders.coordinates as LonLat[][],
    width,
    height,
  );
  baseCtx.strokeStyle = 'rgba(246, 238, 220, 0.28)';
  baseCtx.lineWidth = Math.max(0.7, 1.05 * scale);
  baseCtx.stroke();

  baseCtx.beginPath();
  traceMultiLine(
    baseCtx,
    exteriorCoasts.coordinates as LonLat[][],
    width,
    height,
  );
  baseCtx.strokeStyle = 'rgba(220, 236, 245, 0.34)';
  baseCtx.lineWidth = Math.max(0.8, 1.2 * scale);
  baseCtx.stroke();
  baseCtx.restore();

  // Translucent jewel glaze on India (preserves underlying Himalayas & satellite terrain while standing out clearly!)
  const indiaFeature = countries.find((c) => c.id === INDIA_ISO);
  if (indiaFeature) {
    baseCtx.save();
    baseCtx.beginPath();
    traceCountryPath(baseCtx, indiaFeature, width, height);
    baseCtx.fillStyle = '#8E2438';
    baseCtx.globalAlpha = 0.72;
    baseCtx.fill();
    baseCtx.globalAlpha = 1;
    baseCtx.strokeStyle = '#F0D594';
    baseCtx.lineWidth = Math.max(1.5, 2.6 * scale);
    baseCtx.lineJoin = 'round';
    baseCtx.stroke();
    baseCtx.restore();
  }

  // Translucent jewel glazes + luminous borders on the 6 verified sourcing origins
  for (const country of countries) {
    const origin = ORIGIN_BY_ISO.get(country.id);
    if (!origin) continue;
    baseCtx.save();
    baseCtx.beginPath();
    traceCountryPath(baseCtx, country, width, height);
    baseCtx.fillStyle = origin.highlightColor;
    baseCtx.globalAlpha = 0.68;
    baseCtx.fill();
    baseCtx.globalAlpha = 1;
    baseCtx.strokeStyle = 'rgba(248, 236, 206, 0.88)';
    baseCtx.lineWidth = Math.max(1.15, 2.0 * scale);
    baseCtx.lineJoin = 'round';
    baseCtx.stroke();
    baseCtx.restore();
  }

  // Live display canvas for instant hover illumination
  const displayCanvas = document.createElement('canvas');
  displayCanvas.width = width;
  displayCanvas.height = height;
  const displayCtx = displayCanvas.getContext('2d')!;
  displayCtx.drawImage(baseCanvas, 0, 0);

  const colorTexture = new THREE.CanvasTexture(displayCanvas);
  colorTexture.colorSpace = THREE.SRGBColorSpace;
  colorTexture.anisotropy = Math.min(8, maxAnisotropy);
  colorTexture.wrapS = THREE.RepeatWrapping;
  colorTexture.wrapT = THREE.ClampToEdgeWrapping;
  colorTexture.needsUpdate = true;

  // Tangent-space normal map (Linear / NoColorSpace)
  const normalTexture = new THREE.CanvasTexture(normalCanvas);
  normalTexture.wrapS = THREE.RepeatWrapping;
  normalTexture.wrapT = THREE.ClampToEdgeWrapping;
  normalTexture.needsUpdate = true;

  // Ocean/land roughness map (Linear / NoColorSpace)
  const roughnessTexture = new THREE.CanvasTexture(roughnessCanvas);
  roughnessTexture.wrapS = THREE.RepeatWrapping;
  roughnessTexture.wrapT = THREE.ClampToEdgeWrapping;
  roughnessTexture.needsUpdate = true;

  // Drifting volumetric cloud sphere canvas (sRGB + alpha)
  const cloudW = isLowCost ? 384 : 640;
  const cloudH = isLowCost ? 192 : 320;
  const cloudCanvas = createCloudCanvas(cloudW, cloudH);
  const cloudTexture = new THREE.CanvasTexture(cloudCanvas);
  cloudTexture.colorSpace = THREE.SRGBColorSpace;
  cloudTexture.anisotropy = Math.min(4, maxAnisotropy);
  cloudTexture.wrapS = THREE.RepeatWrapping;
  cloudTexture.wrapT = THREE.ClampToEdgeWrapping;
  cloudTexture.needsUpdate = true;

  // Night-side city lights canvas (sRGB)
  const nightCanvas = createNightLightsCanvas(isLowCost ? 512 : 1024, isLowCost ? 256 : 512);
  const nightLightsTexture = new THREE.CanvasTexture(nightCanvas);
  nightLightsTexture.colorSpace = THREE.SRGBColorSpace;
  nightLightsTexture.wrapS = THREE.RepeatWrapping;
  nightLightsTexture.wrapT = THREE.ClampToEdgeWrapping;
  nightLightsTexture.needsUpdate = true;

  const hitLookup = buildHitLookup(countries);

  let currentActiveId: string | null = null;

  const setActiveCountry = (originId: string | null) => {
    if (originId === currentActiveId) return;
    currentActiveId = originId;

    displayCtx.clearRect(0, 0, width, height);
    displayCtx.drawImage(baseCanvas, 0, 0);

    if (originId) {
      const origin = BRAND_ORIGIN_GROUPS.find((g) => g.id === originId);
      const activeFeature = origin
        ? countries.find((c) => c.id === origin.isoNumericId.padStart(3, '0'))
        : undefined;

      if (origin && activeFeature) {
        displayCtx.save();
        displayCtx.beginPath();
        traceCountryPath(displayCtx, activeFeature, width, height);

        displayCtx.shadowColor = '#F4D896';
        displayCtx.shadowBlur = 14 * scale;
        displayCtx.fillStyle = origin.highlightColor;
        displayCtx.globalAlpha = 0.92;
        displayCtx.fill();

        displayCtx.fillStyle = 'rgba(255, 242, 208, 0.3)';
        displayCtx.fill();

        displayCtx.strokeStyle = '#FFF5D8';
        displayCtx.lineWidth = Math.max(1.9, 3.4 * scale);
        displayCtx.lineJoin = 'round';
        displayCtx.stroke();
        displayCtx.restore();
      }
    }

    colorTexture.needsUpdate = true;
  };

  const lookupOriginAtUv = (u: number, v: number): string | null => {
    const x = Math.min(
      hitLookup.canvas.width - 1,
      Math.max(0, Math.floor(u * hitLookup.canvas.width)),
    );
    const y = Math.min(
      hitLookup.canvas.height - 1,
      Math.max(0, Math.floor((1 - v) * hitLookup.canvas.height)),
    );
    const pixel = hitLookup.ctx.getImageData(x, y, 1, 1).data;
    if (pixel[3] < 128) return null;
    const snapped = Math.round(pixel[0] / 30) * 30;
    return hitLookup.indexToOriginId.get(snapped) ?? null;
  };

  const dispose = () => {
    colorTexture.dispose();
    normalTexture.dispose();
    roughnessTexture.dispose();
    cloudTexture.dispose();
    nightLightsTexture.dispose();
  };

  return {
    colorTexture,
    normalTexture,
    roughnessTexture,
    cloudTexture,
    nightLightsTexture,
    setActiveCountry,
    lookupOriginAtUv,
    dispose,
  };
}
