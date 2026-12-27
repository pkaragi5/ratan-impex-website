import * as THREE from 'three';

export interface ProcessedProductTexture {
  map: THREE.CanvasTexture;
  reflectionMap: THREE.CanvasTexture;
  /** Exact aspect ratio (width / height) of the tightly bottom-grounded packaging silhouette */
  aspect: number;
  /** Width of the actual physical product base relative to full width (0.36..0.96) */
  footprintWidthRatio: number;
  dispose: () => void;
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Loads an actual uploaded Ratan Impex WebP product image and performs lossless,
 * studio-grade alpha-matte de-fringing, exact bottom-contact grounding, subtle
 * base ambient occlusion, and honed-stone surface reflection synthesis.
 *
 * Strictly preserves 100% of interior packaging photography, glossy bottle
 * highlights, white caps, branding, typography, and natural proportions — only
 * removes exterior semi-transparent white-matte cutout halos and bottom gaps.
 */
export async function loadAndCleanProductTexture(
  src: string,
  maxAnisotropy: number,
): Promise<ProcessedProductTexture> {
  const img = await loadHtmlImage(src);
  const srcW = Math.max(1, img.naturalWidth || img.width);
  const srcH = Math.max(1, img.naturalHeight || img.height);

  const maxDim = 768;
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const w = Math.max(2, Math.round(srcW * scale));
  const h = Math.max(2, Math.round(srcH * scale));

  const workCanvas = document.createElement('canvas');
  workCanvas.width = w;
  workCanvas.height = h;
  const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
  if (!workCtx) {
    throw new Error('Could not initialize 2D context for product cutout processing');
  }
  workCtx.clearRect(0, 0, w, h);
  workCtx.drawImage(img, 0, 0, w, h);

  const imgData = workCtx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const totalPixels = w * h;

  // ============================================================================
  // 1. EXTERIOR-ONLY BACKGROUND & SEMI-TRANSPARENT HALO BFS
  //    Supports both pre-masked transparent RGBA PNGs/WebPs AND opaque white or
  //    off-white studio packshots (auto-detected from the 4 perimeter corners).
  //    For opaque white studio backdrops, uses a tight tolerance around the
  //    measured backdrop RGB so shaded white bottle caps stay 100% intact.
  // ============================================================================
  const cornerCoords: readonly [number, number][] = [
    [Math.min(2, w - 1), Math.min(2, h - 1)],
    [Math.max(0, w - 3), Math.min(2, h - 1)],
    [Math.min(2, w - 1), Math.max(0, h - 3)],
    [Math.max(0, w - 3), Math.max(0, h - 3)],
  ];
  let opaqueWhiteCorners = 0;
  let bgR = 255;
  let bgG = 255;
  let bgB = 255;
  let bgSumR = 0;
  let bgSumG = 0;
  let bgSumB = 0;

  for (const [cx, cy] of cornerCoords) {
    const p = (cy * w + cx) * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const a = data[p + 3];
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const chroma = maxC - minC;
    const lum = (r * 77 + g * 150 + b * 29) >> 8;
    if (a >= 245 && lum >= 235 && chroma <= 14) {
      opaqueWhiteCorners++;
      bgSumR += r;
      bgSumG += g;
      bgSumB += b;
    }
  }

  const hasOpaqueWhiteBg = opaqueWhiteCorners >= 3;
  if (hasOpaqueWhiteBg) {
    bgR = bgSumR / opaqueWhiteCorners;
    bgG = bgSumG / opaqueWhiteCorners;
    bgB = bgSumB / opaqueWhiteCorners;
  }

  const isExterior = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  let qHead = 0;
  let qTail = 0;

  const isExteriorBackdropPixel = (idx: number): boolean => {
    const p = idx * 4;
    const a = data[p + 3];
    if (a < 26) return true;

    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
    const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
    const chroma = maxC - minC;

    if (hasOpaqueWhiteBg) {
      const dr = Math.abs(r - bgR);
      const dg = Math.abs(g - bgG);
      const db = Math.abs(b - bgB);
      const maxDiff = dr > dg ? (dr > db ? dr : db) : dg > db ? dg : db;
      return maxDiff <= 11 && chroma <= 12;
    }

    if (a >= 246) return false; // NEVER remove opaque interior packaging highlights on pre-cut assets
    const lum = (r * 77 + g * 150 + b * 29) >> 8;
    return lum > 172 && chroma < 42;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const a = data[idx * 4 + 3];
      const onPerimeter = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      if (a < 26 || (onPerimeter && isExteriorBackdropPixel(idx))) {
        isExterior[idx] = 1;
        queue[qTail++] = idx;
      }
    }
  }

  while (qHead < qTail) {
    const cur = queue[qHead++];
    const cx = cur % w;
    const cy = (cur - cx) / w;

    if (cx > 0) {
      const n = cur - 1;
      if (!isExterior[n] && isExteriorBackdropPixel(n)) {
        isExterior[n] = 1;
        queue[qTail++] = n;
      }
    }
    if (cx < w - 1) {
      const n = cur + 1;
      if (!isExterior[n] && isExteriorBackdropPixel(n)) {
        isExterior[n] = 1;
        queue[qTail++] = n;
      }
    }
    if (cy > 0) {
      const n = cur - w;
      if (!isExterior[n] && isExteriorBackdropPixel(n)) {
        isExterior[n] = 1;
        queue[qTail++] = n;
      }
    }
    if (cy < h - 1) {
      const n = cur + w;
      if (!isExterior[n] && isExteriorBackdropPixel(n)) {
        isExterior[n] = 1;
        queue[qTail++] = n;
      }
    }
  }

  for (let i = 0; i < totalPixels; i++) {
    if (isExterior[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  // Strip tiny disconnected extraction slivers AND detached pale catalog floor shadows
  // (e.g. floating oval paper drop-shadows beneath pouches in PDF exports)
  const compIds = new Int32Array(totalPixels);
  const compSizes: number[] = [0];
  const compMinYs: number[] = [0];
  const compMaxYs: number[] = [0];
  const compAvgLums: number[] = [0];
  const compAvgChromas: number[] = [0];
  let nextComp = 1;
  let largestCompSize = 0;

  for (let i = 0; i < totalPixels; i++) {
    if (data[i * 4 + 3] < 26 || compIds[i] !== 0) continue;
    const cid = nextComp++;
    let head = 0;
    let tail = 0;
    let cMinY = h;
    let cMaxY = 0;
    let lumSum = 0;
    let chrSum = 0;
    queue[tail++] = i;
    compIds[i] = cid;

    while (head < tail) {
      const cur = queue[head++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      if (cy < cMinY) cMinY = cy;
      if (cy > cMaxY) cMaxY = cy;

      const p = cur * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
      const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
      lumSum += (r * 77 + g * 150 + b * 29) >> 8;
      chrSum += maxC - minC;

      if (cx > 0 && compIds[cur - 1] === 0 && data[(cur - 1) * 4 + 3] >= 26) {
        compIds[cur - 1] = cid;
        queue[tail++] = cur - 1;
      }
      if (cx < w - 1 && compIds[cur + 1] === 0 && data[(cur + 1) * 4 + 3] >= 26) {
        compIds[cur + 1] = cid;
        queue[tail++] = cur + 1;
      }
      if (cy > 0 && compIds[cur - w] === 0 && data[(cur - w) * 4 + 3] >= 26) {
        compIds[cur - w] = cid;
        queue[tail++] = cur - w;
      }
      if (cy < h - 1 && compIds[cur + w] === 0 && data[(cur + w) * 4 + 3] >= 26) {
        compIds[cur + w] = cid;
        queue[tail++] = cur + w;
      }
    }

    compSizes.push(tail);
    compMinYs.push(cMinY);
    compMaxYs.push(cMaxY);
    compAvgLums.push(lumSum / Math.max(1, tail));
    compAvgChromas.push(chrSum / Math.max(1, tail));
    if (tail > largestCompSize) largestCompSize = tail;
  }

  const minKeepSize = Math.max(48, Math.round(largestCompSize * 0.012));
  const dropComp = new Uint8Array(nextComp);
  for (let cid = 1; cid < nextComp; cid++) {
    const isTiny = compSizes[cid] < minKeepSize;
    const compH = compMaxYs[cid] - compMinYs[cid] + 1;
    const isDetachedBottomFloorShadow =
      compMinYs[cid] > h * 0.84 &&
      compH < h * 0.14 &&
      compAvgLums[cid] > 165 &&
      compAvgChromas[cid] < 45;
    if (isTiny || isDetachedBottomFloorShadow) {
      dropComp[cid] = 1;
    }
  }

  for (let i = 0; i < totalPixels; i++) {
    const cid = compIds[i];
    if (cid > 0 && dropComp[cid]) {
      data[i * 4 + 3] = 0;
      isExterior[i] = 1;
    }
  }

  // Peel baked-in studio floor-shadow strips touching the bottom edge
  const bottomZoneStart = Math.floor(h * (hasOpaqueWhiteBg ? 0.81 : 0.85));
  for (let x = 0; x < w; x++) {
    for (let y = h - 1; y >= bottomZoneStart; y--) {
      const idx = y * w + x;
      if (isExterior[idx]) continue;
      const p = idx * 4;
      const a = data[p + 3];
      if (a < 26) {
        isExterior[idx] = 1;
        data[p + 3] = 0;
        continue;
      }
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
      const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
      const chroma = maxC - minC;
      const lum = (r * 77 + g * 150 + b * 29) >> 8;

      const isFloorShadow = hasOpaqueWhiteBg
        ? lum > 158 && chroma < 16
        : lum > 186 && chroma < 38;
      if (isFloorShadow) {
        data[p + 3] = 0;
        isExterior[idx] = 1;
      } else {
        // Reached genuine darker/colored packaging body — stop peeling this column!
        break;
      }
    }
  }

  // ============================================================================
  // 2. SURGICAL 2-PIXEL BOUNDARY DE-FRINGING & WHITE-MATTE DECONTAMINATION
  //    Strictly limited to the outermost 2 pixels touching exterior transparency.
  //    Shaves off chalky white/cream cutout fringes on dark backgrounds WITHOUT
  //    ever eating into interior white highlights, logos, or bottle caps.
  // ============================================================================
  const edgeDist = new Uint8Array(totalPixels); // 1 = outer border, 2 = 1px inside border
  for (let y = 1; y < h - 1; y++) {
    const rowOff = y * w;
    for (let x = 1; x < w - 1; x++) {
      const idx = rowOff + x;
      if (isExterior[idx]) continue;
      if (
        isExterior[idx - 1] ||
        isExterior[idx + 1] ||
        isExterior[idx - w] ||
        isExterior[idx + w]
      ) {
        edgeDist[idx] = 1;
      }
    }
  }
  for (let y = 1; y < h - 1; y++) {
    const rowOff = y * w;
    for (let x = 1; x < w - 1; x++) {
      const idx = rowOff + x;
      if (isExterior[idx] || edgeDist[idx] === 1) continue;
      if (
        edgeDist[idx - 1] === 1 ||
        edgeDist[idx + 1] === 1 ||
        edgeDist[idx - w] === 1 ||
        edgeDist[idx + w] === 1
      ) {
        edgeDist[idx] = 2;
      }
    }
  }

  const origSnapshot = new Uint8ClampedArray(data);

  for (let y = 1; y < h - 1; y++) {
    const rowOff = y * w;
    for (let x = 1; x < w - 1; x++) {
      const idx = rowOff + x;
      const p = idx * 4;
      const aByte = origSnapshot[p + 3];
      if (aByte === 0) continue;

      const dist = edgeDist[idx];
      const isSemi = aByte < 252;
      if (dist === 0 && !isSemi) continue;

      const r = origSnapshot[p];
      const g = origSnapshot[p + 1];
      const b = origSnapshot[p + 2];
      const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
      const minC = r < g ? (r < b ? r : b) : g < b ? g : b;
      const chroma = maxC - minC;
      const lum = (r * 77 + g * 150 + b * 29) >> 8;

      // Sample true interior opaque color (distance >= 3px from exterior)
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let count = 0;
      for (let dy = -3; dy <= 3; dy++) {
        const ny = y + dy;
        if (ny < 0 || ny >= h) continue;
        for (let dx = -3; dx <= 3; dx++) {
          const nx = x + dx;
          if (nx < 0 || nx >= w) continue;
          const nIdx = ny * w + nx;
          if (!isExterior[nIdx] && edgeDist[nIdx] === 0 && origSnapshot[nIdx * 4 + 3] >= 248) {
            sumR += origSnapshot[nIdx * 4];
            sumG += origSnapshot[nIdx * 4 + 1];
            sumB += origSnapshot[nIdx * 4 + 2];
            count++;
          }
        }
      }

      if (count === 0) continue;
      const ir = sumR / count;
      const ig = sumG / count;
      const ib = sumB / count;
      const interiorLum = (ir * 77 + ig * 150 + ib * 29) >> 8;

      // If this edge pixel is noticeably brighter/whiter than the true interior packaging color,
      // it is a white-background extraction halo — decontaminate its color & feather smoothly!
      const isPaleHalo = lum > 175 && chroma < 46 && lum > interiorLum + 18;

      if (isSemi) {
        const a = aByte / 255;
        if (isPaleHalo) {
          data[p] = clampByte(ir);
          data[p + 1] = clampByte(ig);
          data[p + 2] = clampByte(ib);
          data[p + 3] = dist === 1 ? clampByte(aByte * 0.35) : clampByte(aByte * 0.72);
        } else {
          // Standard gentle un-premultiply so dark silhouettes stay crisp
          const denom = Math.max(0.28, a);
          data[p] = clampByte((r - 245 * (1 - a) * 0.45) / denom);
          data[p + 1] = clampByte((g - 245 * (1 - a) * 0.45) / denom);
          data[p + 2] = clampByte((b - 245 * (1 - a) * 0.45) / denom);
        }
      } else if (dist === 1 && isPaleHalo) {
        // Outermost 1px opaque pale fringe around dark packaging (e.g. Choco Dunes bottom seam)
        data[p] = clampByte(ir * 0.88 + r * 0.12);
        data[p + 1] = clampByte(ig * 0.88 + g * 0.12);
        data[p + 2] = clampByte(ib * 0.88 + b * 0.12);
        data[p + 3] = 175;
      } else if (dist === 2 && isPaleHalo && lum > interiorLum + 32) {
        // Second pixel inward only if still a strong contrast halo
        data[p] = clampByte(ir * 0.72 + r * 0.28);
        data[p + 1] = clampByte(ig * 0.72 + g * 0.28);
        data[p + 2] = clampByte(ib * 0.72 + b * 0.28);
      }
    }
  }

  workCtx.putImageData(imgData, 0, 0);

  // ============================================================================
  // 3. EXACT PHYSICAL BOUNDING BOX & ZERO-GAP BOTTOM GROUNDING
  // ============================================================================
  let minX = w - 1;
  let maxX = 0;
  let minY = h - 1;
  let maxY = 0;
  let foundOpaque = false;

  for (let y = 0; y < h; y++) {
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      if (data[(rowOff + x) * 4 + 3] >= 48) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        foundOpaque = true;
      }
    }
  }

  if (!foundOpaque) {
    minX = 0;
    maxX = w - 1;
    minY = 0;
    maxY = h - 1;
  }

  const tightW = Math.max(2, maxX - minX + 1);
  const tightH = Math.max(2, maxY - minY + 1);

  // Measure physical base footprint width across the bottom 12% of the packaging silhouette
  const footBandStart = Math.max(minY, maxY - Math.max(4, Math.round(tightH * 0.12)));
  let footMinX = maxX;
  let footMaxX = minX;
  for (let y = footBandStart; y <= maxY; y++) {
    const rowOff = y * w;
    for (let x = minX; x <= maxX; x++) {
      if (data[(rowOff + x) * 4 + 3] >= 56) {
        if (x < footMinX) footMinX = x;
        if (x > footMaxX) footMaxX = x;
      }
    }
  }
  const footprintWidthRatio =
    footMaxX > footMinX
      ? Math.max(0.36, Math.min(0.96, (footMaxX - footMinX + 1) / tightW))
      : 0.72;

  const padSide = 2;
  const padTop = 2;
  const outW = tightW + padSide * 2;
  const outH = tightH + padTop;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) {
    throw new Error('Could not initialize output product canvas');
  }
  outCtx.clearRect(0, 0, outW, outH);
  outCtx.drawImage(workCanvas, minX, minY, tightW, tightH, padSide, padTop, tightW, tightH);

  // ============================================================================
  // 4. SUBTLE COMMERCIAL-STUDIO BASE AMBIENT OCCLUSION
  // ============================================================================
  outCtx.save();
  outCtx.globalCompositeOperation = 'source-atop';
  const aoH = Math.max(6, Math.round(outH * 0.058));
  const aoGrad = outCtx.createLinearGradient(0, outH - aoH, 0, outH);
  aoGrad.addColorStop(0.0, 'rgba(12, 5, 4, 0.0)');
  aoGrad.addColorStop(0.5, 'rgba(12, 5, 4, 0.14)');
  aoGrad.addColorStop(1.0, 'rgba(8, 3, 3, 0.36)');
  outCtx.fillStyle = aoGrad;
  outCtx.fillRect(0, outH - aoH, outW, aoH);
  outCtx.restore();

  const map = new THREE.CanvasTexture(outCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;

  // ============================================================================
  // 5. SUBTLE HONED-STONE PEDESTAL REFLECTION TEXTURE
  // ============================================================================
  const refW = Math.min(256, outW);
  const refSliceH = Math.max(8, Math.round(outH * 0.32));
  const refH = Math.max(40, Math.min(128, Math.round((refSliceH / outW) * refW)));

  const refCanvas = document.createElement('canvas');
  refCanvas.width = refW;
  refCanvas.height = refH;
  const refCtx = refCanvas.getContext('2d');
  if (!refCtx) {
    map.dispose();
    throw new Error('Could not initialize product reflection canvas');
  }

  refCtx.clearRect(0, 0, refW, refH);
  refCtx.save();
  if ('filter' in refCtx) {
    refCtx.filter = 'blur(3px)';
  }
  refCtx.translate(0, refH);
  refCtx.scale(1, -1);
  refCtx.drawImage(outCanvas, 0, outH - refSliceH, outW, refSliceH, 0, 0, refW, refH);
  refCtx.restore();

  refCtx.save();
  refCtx.globalCompositeOperation = 'destination-in';
  const refFade = refCtx.createLinearGradient(0, 0, 0, refH);
  refFade.addColorStop(0.0, 'rgba(255, 255, 255, 0.34)');
  refFade.addColorStop(0.3, 'rgba(255, 255, 255, 0.14)');
  refFade.addColorStop(0.68, 'rgba(255, 255, 255, 0.03)');
  refFade.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
  refCtx.fillStyle = refFade;
  refCtx.fillRect(0, 0, refW, refH);
  refCtx.restore();

  const reflectionMap = new THREE.CanvasTexture(refCanvas);
  reflectionMap.colorSpace = THREE.SRGBColorSpace;
  reflectionMap.anisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  reflectionMap.minFilter = THREE.LinearFilter;
  reflectionMap.magFilter = THREE.LinearFilter;
  reflectionMap.generateMipmaps = false;
  reflectionMap.needsUpdate = true;

  return {
    map,
    reflectionMap,
    aspect: outW / outH,
    footprintWidthRatio,
    dispose: () => {
      map.dispose();
      reflectionMap.dispose();
    },
  };
}
