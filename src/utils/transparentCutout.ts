/**
 * Removes solid opaque white rectangular outer backgrounds from product cutouts
 * on an offscreen canvas using a border-seeded BFS flood fill, and gently refines
 * semi-transparent perimeter edges on already-transparent assets.
 *
 * Performance safeguards:
 * - Caps processing dimensions at 560px (crisp 2.5x+ Retina for 120-220px cards).
 * - Reuses the already-decoded image buffer (never reloads the asset twice).
 * - Encodes via async `canvas.toBlob('image/webp', 0.92)` + `URL.createObjectURL`
 *   to eliminate synchronous main-thread PNG base64 stalls.
 * - Schedules pixel loops via `requestIdleCallback` so first paint & clicks stay instant.
 */

const cutoutCache = new Map<string, string>();
const inFlightCache = new Map<string, Promise<string>>();

const MAX_PROCESS_DIM = 560;

function scheduleIdle(task: () => void, timeoutMs = 220): void {
  if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
    (window as Window & {
      requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
    }).requestIdleCallback(task, { timeout: timeoutMs });
  } else {
    globalThis.setTimeout(task, 0);
  }
}

function canvasToObjectUrl(canvas: HTMLCanvasElement, fallbackSrc: string): Promise<string> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(URL.createObjectURL(blob));
            return;
          }
          try {
            resolve(canvas.toDataURL('image/webp', 0.92));
          } catch {
            resolve(fallbackSrc);
          }
        },
        'image/webp',
        0.92,
      );
      return;
    }

    try {
      resolve(canvas.toDataURL('image/png'));
    } catch {
      resolve(fallbackSrc);
    }
  });
}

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

/**
 * In-place edge defringing on an already-drawn transparent cutout canvas.
 * Returns true if any edge pixels were modified.
 */
function refineTransparentCanvasInPlace(
  ctx: CanvasRenderingContext2D,
  imageData: ImageData,
  w: number,
  h: number,
): boolean {
  const data = imageData.data;
  const original = new Uint8ClampedArray(data);
  let modifiedPixels = 0;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const a = original[idx + 3];

      if (a === 0 || a >= 245) continue;

      if (a < 40) {
        data[idx + 3] = 0;
        modifiedPixels++;
        continue;
      }

      const t = (a - 40) / (245 - 40);
      const smoothT = t * t * (3 - 2 * t);
      const sharpenedAlpha = Math.round(Math.min(1, Math.max(0, smoothT)) * 255);
      data[idx + 3] = sharpenedAlpha;
      modifiedPixels++;

      const r = original[idx];
      const g = original[idx + 1];
      const b = original[idx + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      const isMatteHalo = luma > 168 && chroma < 46;

      if (isMatteHalo) {
        let sumR = 0;
        let sumG = 0;
        let sumB = 0;
        let weightSum = 0;

        for (let dy = -2; dy <= 2; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= h) continue;
          for (let dx = -2; dx <= 2; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= w) continue;
            const nIdx = (ny * w + nx) * 4;
            if (original[nIdx + 3] >= 245) {
              const distSq = dx * dx + dy * dy;
              const weight = 1 / Math.max(1, distSq);
              sumR += original[nIdx] * weight;
              sumG += original[nIdx + 1] * weight;
              sumB += original[nIdx + 2] * weight;
              weightSum += weight;
            }
          }
        }

        if (weightSum > 0) {
          const avgR = sumR / weightSum;
          const avgG = sumG / weightSum;
          const avgB = sumB / weightSum;
          const neighborLuma = 0.299 * avgR + 0.587 * avgG + 0.114 * avgB;

          if (neighborLuma < luma - 14) {
            data[idx] = Math.round(avgR);
            data[idx + 1] = Math.round(avgG);
            data[idx + 2] = Math.round(avgB);
            data[idx + 3] = Math.round(sharpenedAlpha * 0.86);
          }
        } else if (a < 110) {
          data[idx + 3] = 0;
        } else {
          const alphaNorm = a / 255;
          data[idx] = Math.max(0, Math.min(255, Math.round((r - (1 - alphaNorm) * 255) / alphaNorm)));
          data[idx + 1] = Math.max(
            0,
            Math.min(255, Math.round((g - (1 - alphaNorm) * 255) / alphaNorm)),
          );
          data[idx + 2] = Math.max(
            0,
            Math.min(255, Math.round((b - (1 - alphaNorm) * 255) / alphaNorm)),
          );
        }
      }
    }
  }

  if (modifiedPixels === 0) return false;
  ctx.putImageData(imageData, 0, 0);
  return true;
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
      scheduleIdle(() => {
        try {
          const naturalW = img.naturalWidth;
          const naturalH = img.naturalHeight;
          if (!naturalW || !naturalH) {
            resolve(src);
            return;
          }

          const scale = Math.min(1, MAX_PROCESS_DIM / Math.max(naturalW, naturalH));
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

          // Already transparent: refine perimeter directly on the existing canvas buffer
          if (transparentSamples >= 4 && opaqueWhiteSamples < 2) {
            const changed = refineTransparentCanvasInPlace(ctx, imageData, w, h);
            if (!changed) {
              cutoutCache.set(src, src);
              resolve(src);
              return;
            }
            canvasToObjectUrl(canvas, src).then((url) => {
              cutoutCache.set(src, url);
              resolve(url);
            });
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

          const preFeather = new Uint8ClampedArray(data);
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
              const r = preFeather[idx];
              const g = preFeather[idx + 1];
              const b = preFeather[idx + 2];
              const dist = whiteDistance(r, g, b);

              if (dist < 62) {
                const factor = Math.max(0, Math.min(1, (dist - 16) / 46));
                data[idx + 3] = Math.round(preFeather[idx + 3] * factor);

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
                    const nPos = ny * w + nx;
                    if (removed[nPos]) continue;
                    const nIdx = nPos * 4;
                    const nr = preFeather[nIdx];
                    const ng = preFeather[nIdx + 1];
                    const nb = preFeather[nIdx + 2];
                    if (preFeather[nIdx + 3] >= 245 && whiteDistance(nr, ng, nb) >= 58) {
                      sumR += nr;
                      sumG += ng;
                      sumB += nb;
                      count++;
                    }
                  }
                }
                if (count > 0 && data[idx + 3] > 0) {
                  data[idx] = Math.round(sumR / count);
                  data[idx + 1] = Math.round(sumG / count);
                  data[idx + 2] = Math.round(sumB / count);
                }
              }
            }
          }

          ctx.putImageData(imageData, 0, 0);

          let minX = w;
          let minY = h;
          let maxX = 0;
          let maxY = 0;

          for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
              const a = data[(y * w + x) * 4 + 3];
              if (a > 24) {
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

          canvasToObjectUrl(outputCanvas, src).then((url) => {
            cutoutCache.set(src, url);
            resolve(url);
          });
        } catch {
          cutoutCache.set(src, src);
          resolve(src);
        }
      });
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
