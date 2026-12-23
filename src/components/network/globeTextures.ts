import * as THREE from 'three';
import { feature } from 'topojson-client';
import countriesAtlas from 'world-atlas/countries-110m.json';
import {
  BRAND_ORIGIN_GROUPS,
  HYDERABAD_DESTINATION,
  type GeoPoint,
} from '../../data/distributionOrigins';
import earthAtmosUrl from '../../assets/textures/earth/earth_atmos_2048.webp';
import earthNormalUrl from '../../assets/textures/earth/earth_normal_2048.webp';
import earthSpecularUrl from '../../assets/textures/earth/earth_specular_2048.webp';
import earthCloudsUrl from '../../assets/textures/earth/earth_clouds_1024.webp';

export type RingCoords = number[][];

export function latLngToVector3(
  lat: number,
  lng: number,
  radius: number,
  out = new THREE.Vector3(),
): THREE.Vector3 {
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

export function createGreatCircleCurve(
  from: GeoPoint,
  to: GeoPoint,
  radius: number,
): THREE.CatmullRomCurve3 {
  const start = latLngToVector3(from.lat, from.lng, 1).normalize();
  const end = latLngToVector3(to.lat, to.lng, 1).normalize();
  const angle = start.angleTo(end);
  const arcPeak = THREE.MathUtils.clamp(angle * 0.27, 0.11, 0.32);

  const points: THREE.Vector3[] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const interp = new THREE.Vector3().copy(start).lerp(end, t).normalize();
    // Float cleanly above Earth's surface and subtle cloud layer (1.012 * R)
    const elevation = radius + 0.019 + Math.sin(t * Math.PI) * arcPeak;
    points.push(interp.multiplyScalar(elevation));
  }
  return new THREE.CatmullRomCurve3(points);
}

export function normalizeRingForEquirectangular(
  ring: RingCoords,
  isAntarctica: boolean,
): RingCoords[] {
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

export interface CountryHitLookup {
  width: number;
  height: number;
  /** 0 = none, 1..6 = BRAND_ORIGIN_GROUPS index + 1 */
  data: Uint8Array;
}

export function lookupOriginIndexAtUv(
  lookup: CountryHitLookup,
  u: number,
  v: number,
): number | null {
  const wrappedU = ((u % 1) + 1) % 1;
  const clampedV = Math.max(0, Math.min(1, v));
  const x = Math.min(lookup.width - 1, Math.floor(wrappedU * lookup.width));
  // CanvasTexture uses flipY = true, so v=1 is top (row 0) and v=0 is bottom
  const y = Math.min(lookup.height - 1, Math.floor((1 - clampedV) * lookup.height));
  const id = lookup.data[y * lookup.width + x];
  return id > 0 ? id - 1 : null;
}

export interface GlobeHighlightAndFallbackBundle {
  fallbackAlbedoTexture: THREE.CanvasTexture;
  fallbackRoughnessTexture: THREE.CanvasTexture;
  /** R = origin 0 (malaysia), G = origin 1 (thailand), B = origin 2 (uae-dubai) */
  maskTextureA: THREE.CanvasTexture;
  /** R = origin 3 (oman), G = origin 4 (ukraine), B = origin 5 (poland) */
  maskTextureB: THREE.CanvasTexture;
  /** Per-origin crisp geographical borders: R = 0, G = 1, B = 2 */
  borderMaskTextureA: THREE.CanvasTexture;
  /** Per-origin crisp geographical borders: R = 3, G = 4, B = 5 */
  borderMaskTextureB: THREE.CanvasTexture;
  /** R = India fill, G = India engraved border rim */
  indiaMaskTexture: THREE.CanvasTexture;
  /** Exact equirectangular UV country hit lookup (0 = none, 1..6 = origin index + 1) */
  countryHitLookup: CountryHitLookup;
}

/**
 * Generates geographically accurate Natural Earth boundary highlight masks, per-country
 * outline masks, and a fast equirectangular UV hit-detection lookup table for all 6 sourcing
 * countries + India, alongside an immediate satellite-palette fallback surface.
 */
export function buildCountryMasksAndFallback(
  width: number,
  height: number,
  maxAnisotropy: number,
): GlobeHighlightAndFallbackBundle {
  const createCanvas = (w = width, h = height) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };

  // Immediate fallback planet surface while 2048px NASA Blue Marble maps decode (~10-20ms)
  const fbW = Math.min(1024, width);
  const fbH = Math.min(512, height);
  const fbAlbedoCanvas = createCanvas(fbW, fbH);
  const fbAlbedoCtx = fbAlbedoCanvas.getContext('2d')!;
  const fbRoughCanvas = createCanvas(fbW, fbH);
  const fbRoughCtx = fbRoughCanvas.getContext('2d')!;

  const oceanGrad = fbAlbedoCtx.createLinearGradient(0, 0, 0, fbH);
  oceanGrad.addColorStop(0, '#0E294D');
  oceanGrad.addColorStop(0.5, '#133768');
  oceanGrad.addColorStop(1, '#0E294D');
  fbAlbedoCtx.fillStyle = oceanGrad;
  fbAlbedoCtx.fillRect(0, 0, fbW, fbH);

  // Calibrated ocean satin roughness (~0.34)
  fbRoughCtx.fillStyle = 'rgb(88, 88, 88)';
  fbRoughCtx.fillRect(0, 0, fbW, fbH);

  const maskACanvas = createCanvas();
  const maskACtx = maskACanvas.getContext('2d')!;
  const maskBCanvas = createCanvas();
  const maskBCtx = maskBCanvas.getContext('2d')!;
  const borderACanvas = createCanvas();
  const borderACtx = borderACanvas.getContext('2d')!;
  const borderBCanvas = createCanvas();
  const borderBCtx = borderBCanvas.getContext('2d')!;
  const indiaCanvas = createCanvas();
  const indiaCtx = indiaCanvas.getContext('2d')!;

  // Exact equirectangular UV country-ID lookup canvas (1024x512)
  const hitW = 1024;
  const hitH = 512;
  const hitCanvas = createCanvas(hitW, hitH);
  const hitCtx = hitCanvas.getContext('2d', { willReadFrequently: true })!;
  hitCtx.imageSmoothingEnabled = false;

  maskACtx.fillStyle = '#000000';
  maskACtx.fillRect(0, 0, width, height);
  maskBCtx.fillStyle = '#000000';
  maskBCtx.fillRect(0, 0, width, height);
  borderACtx.fillStyle = '#000000';
  borderACtx.fillRect(0, 0, width, height);
  borderBCtx.fillStyle = '#000000';
  borderBCtx.fillRect(0, 0, width, height);
  indiaCtx.fillStyle = '#000000';
  indiaCtx.fillRect(0, 0, width, height);
  hitCtx.fillStyle = '#000000';
  hitCtx.fillRect(0, 0, hitW, hitH);

  const originIndexByIso = new Map<string, number>();
  BRAND_ORIGIN_GROUPS.forEach((origin, idx) => {
    originIndexByIso.set(origin.isoNumericId, idx);
  });

  const topo = countriesAtlas as unknown as Parameters<typeof feature>[0];
  const countriesObj = (countriesAtlas as { objects: { countries: Parameters<typeof feature>[1] } })
    .objects.countries;
  const geo = feature(topo, countriesObj);

  const originPolygons: Array<{ originIdx: number; polygons: RingCoords[][]; isAntarctica: boolean }> =
    [];

  if (geo.type === 'FeatureCollection') {
    for (const feat of geo.features) {
      if (!feat.geometry) continue;
      const isoId = String(feat.id ?? '').padStart(3, '0');
      const isAntarctica = isoId === '010';
      const isIndia = isoId === HYDERABAD_DESTINATION.isoNumericId;
      const originIdx = originIndexByIso.get(isoId);

      const polygons =
        feat.geometry.type === 'Polygon'
          ? [feat.geometry.coordinates]
          : feat.geometry.type === 'MultiPolygon'
            ? feat.geometry.coordinates
            : [];

      if (polygons.length === 0) continue;

      // Fallback natural landmass colors
      fbAlbedoCtx.beginPath();
      for (const poly of polygons) {
        tracePolygonRings(fbAlbedoCtx, poly, fbW, fbH, isAntarctica);
      }
      fbAlbedoCtx.fillStyle = isAntarctica ? '#E4ECF4' : '#4C6947';
      fbAlbedoCtx.fill();

      fbRoughCtx.beginPath();
      for (const poly of polygons) {
        tracePolygonRings(fbRoughCtx, poly, fbW, fbH, isAntarctica);
      }
      fbRoughCtx.fillStyle = 'rgb(218, 218, 218)';
      fbRoughCtx.fill();

      // Per-origin masks & dedicated per-origin champagne-gold borders
      if (originIdx !== undefined) {
        originPolygons.push({ originIdx, polygons, isAntarctica });

        const targetMaskCtx = originIdx < 3 ? maskACtx : maskBCtx;
        const targetBorderCtx = originIdx < 3 ? borderACtx : borderBCtx;
        const localChannel = originIdx % 3;
        const color =
          localChannel === 0
            ? 'rgb(255, 0, 0)'
            : localChannel === 1
              ? 'rgb(0, 255, 0)'
              : 'rgb(0, 0, 255)';

        targetMaskCtx.save();
        targetMaskCtx.globalCompositeOperation = 'lighter';
        targetMaskCtx.beginPath();
        for (const poly of polygons) {
          tracePolygonRings(targetMaskCtx, poly, width, height, isAntarctica);
        }
        targetMaskCtx.fillStyle = color;
        targetMaskCtx.fill();
        targetMaskCtx.restore();

        targetBorderCtx.save();
        targetBorderCtx.globalCompositeOperation = 'lighter';
        targetBorderCtx.lineJoin = 'round';
        targetBorderCtx.lineCap = 'round';
        targetBorderCtx.beginPath();
        for (const poly of polygons) {
          tracePolygonRings(targetBorderCtx, poly, width, height, isAntarctica);
        }
        targetBorderCtx.strokeStyle = color;
        targetBorderCtx.lineWidth = Math.max(2.6, width / 520);
        targetBorderCtx.stroke();
        targetBorderCtx.restore();
      } else if (isIndia) {
        indiaCtx.lineJoin = 'round';
        indiaCtx.beginPath();
        for (const poly of polygons) {
          tracePolygonRings(indiaCtx, poly, width, height, isAntarctica);
        }
        indiaCtx.fillStyle = 'rgb(255, 0, 0)';
        indiaCtx.strokeStyle = 'rgb(255, 255, 0)';
        indiaCtx.lineWidth = Math.max(2.8, width / 500);
        indiaCtx.fill();
        indiaCtx.stroke();
      }
    }
  }

  // Build exact equirectangular country hit lookup:
  // Pass 1: subtle 5px perimeter cushion so compact countries (Dubai UAE, Malaysia) are effortless to hover/tap
  // Pass 2: exact interior fills overwrite cleanly so adjacent borders (UAE/Oman, Poland/Ukraine) stay exact
  for (const item of originPolygons) {
    const code = (item.originIdx + 1) * 32;
    hitCtx.beginPath();
    for (const poly of item.polygons) {
      tracePolygonRings(hitCtx, poly, hitW, hitH, item.isAntarctica);
    }
    hitCtx.strokeStyle = `rgb(${code}, 0, 0)`;
    hitCtx.lineWidth = 5;
    hitCtx.lineJoin = 'round';
    hitCtx.stroke();
  }
  for (const item of originPolygons) {
    const code = (item.originIdx + 1) * 32;
    hitCtx.beginPath();
    for (const poly of item.polygons) {
      tracePolygonRings(hitCtx, poly, hitW, hitH, item.isAntarctica);
    }
    hitCtx.fillStyle = `rgb(${code}, 0, 0)`;
    hitCtx.fill();
  }

  const hitImg = hitCtx.getImageData(0, 0, hitW, hitH).data;
  const hitLookupData = new Uint8Array(hitW * hitH);
  for (let p = 0; p < hitW * hitH; p++) {
    const r = hitImg[p * 4];
    if (r >= 16) {
      const idx = Math.round(r / 32);
      if (idx >= 1 && idx <= BRAND_ORIGIN_GROUPS.length) {
        hitLookupData[p] = idx;
      }
    }
  }

  const configureTex = (canvas: HTMLCanvasElement, srgb: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = maxAnisotropy;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    fallbackAlbedoTexture: configureTex(fbAlbedoCanvas, true),
    fallbackRoughnessTexture: configureTex(fbRoughCanvas, false),
    maskTextureA: configureTex(maskACanvas, false),
    maskTextureB: configureTex(maskBCanvas, false),
    borderMaskTextureA: configureTex(borderACanvas, false),
    borderMaskTextureB: configureTex(borderBCanvas, false),
    indiaMaskTexture: configureTex(indiaCanvas, false),
    countryHitLookup: {
      width: hitW,
      height: hitH,
      data: hitLookupData,
    },
  };
}

export interface PhotorealisticEarthMaps {
  albedoTexture: THREE.Texture;
  normalTexture: THREE.Texture;
  roughnessTexture: THREE.Texture;
  cloudsTexture: THREE.Texture;
  dispose: () => void;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Loads the locally bundled NASA Blue Marble satellite maps, calibrates them for vivid
 * legibility against the deep burgundy backdrop, converts ocean specular mask into a PBR
 * roughness map, and extracts smooth wispy cloud alpha without clear-sky block noise.
 */
export async function loadPhotorealisticEarthTextures(
  maxAnisotropy: number,
  isMobile: boolean,
): Promise<PhotorealisticEarthMaps> {
  const [atmosImg, normalImg, specularImg, cloudsImg] = await Promise.all([
    loadImageElement(earthAtmosUrl),
    loadImageElement(earthNormalUrl),
    loadImageElement(earthSpecularUrl),
    loadImageElement(earthCloudsUrl),
  ]);

  const targetW = isMobile ? 1024 : 2048;
  const targetH = isMobile ? 512 : 1024;

  // 1. Satellite Albedo Map (luminous natural oceans & detailed terrain against dark wine burgundy)
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = targetW;
  albedoCanvas.height = targetH;
  const aCtx = albedoCanvas.getContext('2d')!;
  aCtx.filter = 'contrast(1.07) saturate(1.22) brightness(1.19)';
  aCtx.drawImage(atmosImg, 0, 0, targetW, targetH);
  aCtx.filter = 'none';

  const albedoTexture = new THREE.CanvasTexture(albedoCanvas);
  albedoTexture.colorSpace = THREE.SRGBColorSpace;
  albedoTexture.anisotropy = maxAnisotropy;
  albedoTexture.wrapS = THREE.RepeatWrapping;
  albedoTexture.wrapT = THREE.ClampToEdgeWrapping;
  albedoTexture.needsUpdate = true;

  // 2. Terrain Relief Tangent-Space Normal Map
  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = targetW;
  normalCanvas.height = targetH;
  const nCtx = normalCanvas.getContext('2d')!;
  nCtx.drawImage(normalImg, 0, 0, targetW, targetH);

  const normalTexture = new THREE.CanvasTexture(normalCanvas);
  normalTexture.colorSpace = THREE.NoColorSpace;
  normalTexture.anisotropy = maxAnisotropy;
  normalTexture.wrapS = THREE.RepeatWrapping;
  normalTexture.wrapT = THREE.ClampToEdgeWrapping;
  normalTexture.needsUpdate = true;

  // 3. Convert Specular Water Mask (white=water, black=land) -> Calibrated PBR Roughness Map
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = targetW;
  roughCanvas.height = targetH;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.drawImage(specularImg, 0, 0, targetW, targetH);
  const roughImgData = rCtx.getImageData(0, 0, targetW, targetH);
  const data = roughImgData.data;

  // Ocean specular=255 -> satin roughness ~0.34 (87); Land specular=0 -> natural matte ~0.88 (224)
  for (let i = 0; i < data.length; i += 4) {
    const specNorm = data[i] / 255;
    const roughnessVal = Math.round(224 - specNorm * 137);
    data[i] = roughnessVal;
    data[i + 1] = roughnessVal;
    data[i + 2] = roughnessVal;
    data[i + 3] = 255;
  }
  rCtx.putImageData(roughImgData, 0, 0);

  const roughnessTexture = new THREE.CanvasTexture(roughCanvas);
  roughnessTexture.colorSpace = THREE.NoColorSpace;
  roughnessTexture.anisotropy = maxAnisotropy;
  roughnessTexture.wrapS = THREE.RepeatWrapping;
  roughnessTexture.wrapT = THREE.ClampToEdgeWrapping;
  roughnessTexture.needsUpdate = true;

  // 4. Subtle Satellite Cloud Cover Texture (premultiplied luminance*alpha eliminates blocky clear-sky PNG noise)
  const cloudW = isMobile ? 768 : 1024;
  const cloudH = isMobile ? 384 : 512;
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = cloudW;
  cloudCanvas.height = cloudH;
  const cCtx = cloudCanvas.getContext('2d')!;
  cCtx.drawImage(cloudsImg, 0, 0, cloudW, cloudH);
  const cloudImgData = cCtx.getImageData(0, 0, cloudW, cloudH);
  const cData = cloudImgData.data;
  for (let i = 0; i < cData.length; i += 4) {
    const effLum = cData[i] * (cData[i + 3] / 255);
    const t = Math.max(0, Math.min(1, (effLum - 26) / 180));
    const smooth = t * t * (3 - 2 * t);
    cData[i] = 252;
    cData[i + 1] = 254;
    cData[i + 2] = 255;
    cData[i + 3] = Math.round(smooth * 195);
  }
  cCtx.putImageData(cloudImgData, 0, 0);

  const cloudsTexture = new THREE.CanvasTexture(cloudCanvas);
  cloudsTexture.colorSpace = THREE.SRGBColorSpace;
  cloudsTexture.anisotropy = maxAnisotropy;
  cloudsTexture.wrapS = THREE.RepeatWrapping;
  cloudsTexture.wrapT = THREE.ClampToEdgeWrapping;
  cloudsTexture.needsUpdate = true;

  return {
    albedoTexture,
    normalTexture,
    roughnessTexture,
    cloudsTexture,
    dispose: () => {
      albedoTexture.dispose();
      normalTexture.dispose();
      roughnessTexture.dispose();
      cloudsTexture.dispose();
    },
  };
}
