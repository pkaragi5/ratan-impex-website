/**
 * Removes solid opaque white rectangular outer backgrounds from uploaded product
 * PNGs on an offscreen canvas using a border-seeded BFS flood fill.
 *
 * - Images that already have transparent backgrounds are returned untouched.
 * - Flood fill starts strictly from outer perimeter pixels so interior white
 *   packaging details (logos, typography, highlights) are never altered.
 * - Soft anti-aliased edge feathering eliminates white fringe halos.
 * - Excess empty perimeter margin is trimmed tightly while preserving exact
 *   original packaging proportions.
 * - Results are cached in memory per source URL so each asset processes once.
 */

const cutoutCache = new Map<string, string>();
const inFlightCache = new Map<string, Promise<string>>();

function isNearWhite(r: number, g: number, b: number, a: number): boolean {
  if (a < 24) return true;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const chroma = maxC - minC;
  return r >= 232 && g >= 232 && b >= 232 && chroma <= 24;
}

function whiteDistance(r: number, g: number, b: number): number {
  const dr = 255 - r;
  const dg = 255 - g;
  const db = 255 - b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function processImageToCleanCutout(src: string): Promise<string> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(src);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    img.onload = () => {
      try {
        const naturalW = img.naturalWidth;
        const naturalH = img.naturalHeight;
        if (!naturalW || !naturalH) {
          resolve(src);
          return;
        }

        // Cap canvas dimension at 760px for crisp Retina rendering & fast flood-fill
        const maxDim = 760;
        const scale = Math.min(1, maxDim / Math.max(naturalW, naturalH));
        const w = Math.max(1, Math.round(naturalW * scale));
        const h = Math.max(1, Math.round(naturalH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Inspect perimeter corners and edge midpoints to determine if already transparent
        const sampleCoords = [
          [0, 0],
          [w - 1, 0],
          [0, h - 1],
          [w - 1, h - 1],
          [Math.floor(w / 2), 0],
          [Math.floor(w / 2), h - 1],
          [0, Math.floor(h / 2)],
          [w - 1, Math.floor(h / 2)],
        ];

        let transparentSamples = 0;
        let opaqueWhiteSamples = 0;

        for (const [sx, sy] of sampleCoords) {
          const idx = (sy * w + sx) * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];
          if (a < 24) transparentSamples++;
          else if (isNearWhite(r, g, b, a)) opaqueWhiteSamples++;
        }

        // Already a transparent cutout: keep original asset directly
        if (transparentSamples >= 4 && opaqueWhiteSamples < 2) {
          cutoutCache.set(src, src);
          resolve(src);
          return;
        }

        // Not a white-boxed image either: leave untouched
        if (opaqueWhiteSamples < 3) {
          cutoutCache.set(src, src);
          resolve(src);
          return;
        }

        // Border-seeded BFS flood-fill removing ONLY contiguous exterior white pixels
        const visited = new Uint8Array(w * h);
        const removed = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const trySeed = (x: number, y: number) => {
          const pos = y * w + x;
          if (visited[pos]) return;
          const idx = pos * 4;
          if (isNearWhite(data[idx], data[idx + 1], data[idx + 2], data[idx + 3])) {
            visited[pos] = 1;
            queue[tail++] = pos;
          }
        };

        for (let x = 0; x < w; x++) {
          trySeed(x, 0);
          trySeed(x, h - 1);
        }
        for (let y = 1; y < h - 1; y++) {
          trySeed(0, y);
          trySeed(w - 1, y);
        }

        while (head < tail) {
          const pos = queue[head++];
          removed[pos] = 1;
          data[pos * 4 + 3] = 0;

          const x = pos % w;
          const y = (pos - x) / w;

          if (x > 0) trySeed(x - 1, y);
          if (x < w - 1) trySeed(x + 1, y);
          if (y > 0) trySeed(x, y - 1);
          if (y < h - 1) trySeed(x, y + 1);
        }

        // Soft 1px anti-aliased edge feathering on boundary pixels touching removed white
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const pos = y * w + x;
            if (removed[pos]) continue;

            const touchesRemoved =
              removed[pos - 1] ||
              removed[pos + 1] ||
              removed[pos - w] ||
              removed[pos + w];
            if (!touchesRemoved) continue;

            const idx = pos * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const dist = whiteDistance(r, g, b);

            if (dist < 48) {
              const factor = Math.max(0, Math.min(1, (dist - 12) / 36));
              data[idx + 3] = Math.round(data[idx + 3] * factor);
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);

        // Compute tight bounding box of visible packaging to trim empty margins
        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const a = data[(y * w + x) * 4 + 3];
            if (a > 20) {
              if (x < minX) minX = x;
              if (y < minY) minY = y;
              if (x > maxX) maxX = x;
              if (y > maxY) maxY = y;
            }
          }
        }

        let outputCanvas = canvas;
        if (maxX > minX && maxY > minY) {
          const pad = Math.max(4, Math.round(Math.max(maxX - minX, maxY - minY) * 0.025));
          const sx = Math.max(0, minX - pad);
          const sy = Math.max(0, minY - pad);
          const sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
          const sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);

          const trimmed = document.createElement('canvas');
          trimmed.width = sw;
          trimmed.height = sh;
          const tCtx = trimmed.getContext('2d');
          if (tCtx) {
            tCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
            outputCanvas = trimmed;
          }
        }

        const dataUrl = outputCanvas.toDataURL('image/png');
        cutoutCache.set(src, dataUrl);
        resolve(dataUrl);
      } catch {
        cutoutCache.set(src, src);
        resolve(src);
      }
    };

    img.onerror = () => {
      resolve(src);
    };

    img.src = src;
  });
}

export function getCleanProductCutout(src: string): Promise<string> {
  const cached = cutoutCache.get(src);
  if (cached) return Promise.resolve(cached);

  const pending = inFlightCache.get(src);
  if (pending) return pending;

  const promise = processImageToCleanCutout(src).finally(() => {
    inFlightCache.delete(src);
  });
  inFlightCache.set(src, promise);
  return promise;
}

const edgeRefinedCache = new Map<string, string>();
const edgeRefinedInFlight = new Map<string, Promise<string>>();

/**
 * Refines cutout edges on already-transparent product PNGs by:
 * 1. Trimming stray low-alpha fringe pixels (`a < 28`) that create fuzzy halos.
 * 2. Decontaminating bright white matte bleed on semi-transparent boundary pixels
 *    by borrowing true packaging color from the nearest opaque neighbor pixel
 *    (standard commercial retouching defringe — opaque interior artwork is never modified).
 */
function processCutoutEdgeRefinement(src: string): Promise<string> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.resolve(src);
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(src);
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }

        ctx.drawImage(img, 0, 0, w, h);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const original = new Uint8ClampedArray(data);

        let modifiedPixels = 0;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = (y * w + x) * 4;
            const a = original[idx + 3];

            // Leave fully transparent and fully opaque packaging pixels untouched
            if (a === 0 || a >= 242) continue;

            // Remove very faint stray alpha dust around cutout contour
            if (a < 32) {
              data[idx + 3] = 0;
              modifiedPixels++;
              continue;
            }

            // Tighten soft alpha ramp slightly for crisp commercial edge definition
            const t = (a - 32) / (242 - 32);
            const sharpenedAlpha = Math.round(Math.min(1, Math.pow(t, 0.84)) * 255);
            data[idx + 3] = sharpenedAlpha;

            // Decontaminate white matte halo on semi-transparent perimeter pixels
            const r = original[idx];
            const g = original[idx + 1];
            const b = original[idx + 2];
            const isBrightHalo =
              r > 195 && g > 195 && b > 195 && Math.max(r, g, b) - Math.min(r, g, b) < 34;

            if (isBrightHalo) {
              // Sample nearest solid packaging pixel within a tight 2px neighborhood
              let sumR = 0;
              let sumG = 0;
              let sumB = 0;
              let count = 0;

              for (let dy = -2; dy <= 2; dy++) {
                const ny = y + dy;
                if (ny < 0 || ny >= h) continue;
                for (let dx = -2; dx <= 2; dx++) {
                  const nx = x + dx;
                  if (nx < 0 || nx >= w) continue;
                  const nIdx = (ny * w + nx) * 4;
                  if (original[nIdx + 3] >= 242) {
                    sumR += original[nIdx];
                    sumG += original[nIdx + 1];
                    sumB += original[nIdx + 2];
                    count++;
                  }
                }
              }

              if (count > 0) {
                const avgR = sumR / count;
                const avgG = sumG / count;
                const avgB = sumB / count;
                // Only decontaminate if the adjacent true packaging edge is darker than the white fringe
                const neighborLuma = 0.299 * avgR + 0.587 * avgG + 0.114 * avgB;
                if (neighborLuma < 215) {
                  data[idx] = Math.round(avgR);
                  data[idx + 1] = Math.round(avgG);
                  data[idx + 2] = Math.round(avgB);
                  data[idx + 3] = Math.round(sharpenedAlpha * 0.88);
                  modifiedPixels++;
                }
              } else {
                // Isolated bright translucent halo pixel not touching solid packaging
                data[idx + 3] = 0;
                modifiedPixels++;
              }
            }
          }
        }

        if (modifiedPixels === 0) {
          edgeRefinedCache.set(src, src);
          resolve(src);
          return;
        }

        ctx.putImageData(imageData, 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        edgeRefinedCache.set(src, dataUrl);
        resolve(dataUrl);
      } catch {
        edgeRefinedCache.set(src, src);
        resolve(src);
      }
    };

    img.onerror = () => resolve(src);
    img.src = src;
  });
}

export function refineCutoutEdges(src: string): Promise<string> {
  const cached = edgeRefinedCache.get(src);
  if (cached) return Promise.resolve(cached);

  const pending = edgeRefinedInFlight.get(src);
  if (pending) return pending;

  const promise = processCutoutEdgeRefinement(src).finally(() => {
    edgeRefinedInFlight.delete(src);
  });
  edgeRefinedInFlight.set(src, promise);
  return promise;
}

