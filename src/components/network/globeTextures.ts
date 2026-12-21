import * as THREE from 'three';
import { feature } from 'topojson-client';
import countriesAtlas from 'world-atlas/countries-110m.json';
import {
  BRAND_ORIGIN_GROUPS,
  HYDERABAD_DESTINATION,
  type GeoPoint,
} from '../../data/distributionOrigins';
import earthAtmosUrl from '../../assets/textures/earth/earth_atmos_2048.jpg';
import earthNormalUrl from '../../assets/textures/earth/earth_normal_2048.jpg';
import earthSpecularUrl from '../../assets/textures/earth/earth_specular_2048.jpg';
import earthCloudsUrl from '../../assets/textures/earth/earth_clouds_1024.png';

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

export interface GlobeHighlightAndFallbackBundle {
  fallbackAlbedoTexture: THREE.CanvasTexture;
  fallbackRoughnessTexture: THREE.CanvasTexture;
  /** R = origin 0 (malaysia), G = origin 1 (thailand), B = origin 2 (uae-dubai) */
  maskTextureA: THREE.CanvasTexture;
  /** R = origin 3 (oman), G = origin 4 (ukraine), B = origin 5 (poland) */
  maskTextureB: THREE.CanvasTexture;
  /** R = India fill, G = India engraved border rim */
  indiaMaskTexture: THREE.CanvasTexture;
  /** Subtle origin country borders encoded in R for active origin outlines */
  borderMaskTexture: THREE.CanvasTexture;
}

/**
 * Generates geographically accurate Natural Earth boundary highlight masks for the 6 sourcing
 * origins + India, plus an immediate satellite-palette base texture so the globe never flashes blank
 * while the 2048px NASA Blue Marble maps finish decoding.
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

  // Lightweight 1024x512 immediate fallback planet surface while satellite JPGs load (~10-20ms)
  const fbW = Math.min(1024, width);
  const fbH = Math.min(512, height);
  const fbAlbedoCanvas = createCanvas(fbW, fbH);
  const fbAlbedoCtx = fbAlbedoCanvas.getContext('2d')!;
  const fbRoughCanvas = createCanvas(fbW, fbH);
  const fbRoughCtx = fbRoughCanvas.getContext('2d')!;

  const oceanGrad = fbAlbedoCtx.createLinearGradient(0, 0, 0, fbH);
  oceanGrad.addColorStop(0, '#091E3A');
  oceanGrad.addColorStop(0.5, '#0C284E');
  oceanGrad.addColorStop(1, '#091E3A');
  fbAlbedoCtx.fillStyle = oceanGrad;
  fbAlbedoCtx.fillRect(0, 0, fbW, fbH);

  // Calibrated ocean satin roughness (~0.34)
  fbRoughCtx.fillStyle = 'rgb(88, 88, 88)';
  fbRoughCtx.fillRect(0, 0, fbW, fbH);

  const maskACanvas = createCanvas();
  const maskACtx = maskACanvas.getContext('2d')!;
  const maskBCanvas = createCanvas();
  const maskBCtx = maskBCanvas.getContext('2d')!;
  const indiaCanvas = createCanvas();
  const indiaCtx = indiaCanvas.getContext('2d')!;
  const borderCanvas = createCanvas();
  const borderCtx = borderCanvas.getContext('2d')!;

  maskACtx.fillStyle = '#000000';
  maskACtx.fillRect(0, 0, width, height);
  maskBCtx.fillStyle = '#000000';
  maskBCtx.fillRect(0, 0, width, height);
  indiaCtx.fillStyle = '#000000';
  indiaCtx.fillRect(0, 0, width, height);
  borderCtx.fillStyle = '#000000';
  borderCtx.fillRect(0, 0, width, height);

  const originIndexByIso = new Map<string, number>();
  BRAND_ORIGIN_GROUPS.forEach((origin, idx) => {
    originIndexByIso.set(origin.isoNumericId, idx);
  });

  const topo = countriesAtlas as unknown as Parameters<typeof feature>[0];
  const countriesObj = (countriesAtlas as { objects: { countries: Parameters<typeof feature>[1] } })
    .objects.countries;
  const geo = feature(topo, countriesObj);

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
      fbAlbedoCtx.fillStyle = isAntarctica ? '#DDE5EE' : '#3E573B';
      fbAlbedoCtx.fill();

      fbRoughCtx.beginPath();
      for (const poly of polygons) {
        tracePolygonRings(fbRoughCtx, poly, fbW, fbH, isAntarctica);
      }
      fbRoughCtx.fillStyle = 'rgb(218, 218, 218)';
      fbRoughCtx.fill();

      // Per-origin masks (exact country polygons)
      if (originIdx !== undefined) {
        const targetCtx = originIdx < 3 ? maskACtx : maskBCtx;
        const localChannel = originIdx % 3;
        const color =
          localChannel === 0
            ? 'rgb(255, 0, 0)'
            : localChannel === 1
              ? 'rgb(0, 255, 0)'
              : 'rgb(0, 0, 255)';

        targetCtx.save();
        targetCtx.globalCompositeOperation = 'lighter';
        targetCtx.beginPath();
        for (const poly of polygons) {
          tracePolygonRings(targetCtx, poly, width, height, isAntarctica);
        }
        targetCtx.fillStyle = color;
        targetCtx.fill();
        targetCtx.restore();

        // Crisp country boundary rim for hover/focus illumination
        borderCtx.beginPath();
        for (const poly of polygons) {
          tracePolygonRings(borderCtx, poly, width, height, isAntarctica);
        }
        borderCtx.strokeStyle = 'rgb(255, 0, 0)';
        borderCtx.lineWidth = Math.max(2.2, width / 620);
        borderCtx.stroke();
      } else if (isIndia) {
        indiaCtx.beginPath();
        for (const poly of polygons) {
          tracePolygonRings(indiaCtx, poly, width, height, isAntarctica);
        }
        indiaCtx.fillStyle = 'rgb(255, 0, 0)';
        indiaCtx.strokeStyle = 'rgb(255, 255, 0)';
        indiaCtx.lineWidth = Math.max(2.6, width / 540);
        indiaCtx.fill();
        indiaCtx.stroke();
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
    indiaMaskTexture: configureTex(indiaCanvas, false),
    borderMaskTexture: configureTex(borderCanvas, false),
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
 * Loads the locally bundled NASA Blue Marble satellite maps, converts ocean specular mask
 * into a physically calibrated roughness map (ocean satin ~0.32, natural terrain ~0.85),
 * and scales smoothly for mobile texture memory budgets.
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

  // 1. Satellite Albedo Map (crisp natural ocean depth & continent terrain relief)
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = targetW;
  albedoCanvas.height = targetH;
  const aCtx = albedoCanvas.getContext('2d')!;
  aCtx.filter = 'contrast(1.06) saturate(1.18) brightness(1.12)';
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
    cData[i] = 250;
    cData[i + 1] = 253;
    cData[i + 2] = 255;
    cData[i + 3] = Math.round(smooth * 190);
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
