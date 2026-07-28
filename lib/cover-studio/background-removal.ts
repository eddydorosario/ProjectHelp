// ─── Browser-side background removal (Phase 6) ───────────────────────────────
//
// This module provides:
//   - Device capability detection
//   - Image preparation (resize, EXIF orientation)
//   - Web Worker management
//   - Progress callbacks
//
// No image data ever leaves the browser.
// No paid APIs, no server-side processing.
//
// Model: Xenova/modnet (Apache 2.0 license, ~44 MB, cached in browser)

export type BgRemovalStage = 'idle' | 'preparing' | 'loading-model' | 'processing' | 'refining' | 'creating' | 'complete' | 'error';
export type BgRemovalError = 'unsupported' | 'model-load' | 'worker' | 'timeout' | 'image' | 'generic' | null;

export interface BgRemovalResult {
  status: BgRemovalStage;
  transparentUrl?: string;
  error?: BgRemovalError;
  errorMessage?: string;
}

// ─── Device capability detection ──────────────────────────────────────────────

export interface DeviceCapabilities {
  webWorker: boolean;
  webAssembly: boolean;
  webGPU: boolean;
  offscreenCanvas: boolean;
  deviceMemory: number; // GB, or 4 if unknown
  isMobile: boolean;
  maxDimension: number; // safe working resolution
  supported: boolean;
}

export function detectCapabilities(): DeviceCapabilities {
  if (typeof window === 'undefined') {
    return { webWorker: false, webAssembly: false, webGPU: false, offscreenCanvas: false, deviceMemory: 4, isMobile: false, maxDimension: 1024, supported: false };
  }

  const webWorker = typeof Worker !== 'undefined';
  const webAssembly = typeof WebAssembly !== 'undefined';
  const offscreenCanvas = typeof OffscreenCanvas !== 'undefined';
  const isMobile = /iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent);

  // WebGPU detection — async in spec but we can check the existence
  const webGPU = typeof (navigator as any).gpu !== 'undefined';

  // Device memory — not all browsers expose this
  const deviceMemory = (navigator as any).deviceMemory || 4;

  // Determine safe max working dimension
  let maxDimension: number;
  if (isMobile) {
    maxDimension = deviceMemory >= 4 ? 1280 : 1024;
  } else {
    maxDimension = deviceMemory >= 8 ? 2048 : 1600;
  }

  // Supported if we have Worker + WASM at minimum
  const supported = webWorker && webAssembly;

  return { webWorker, webAssembly, webGPU, offscreenCanvas, deviceMemory, isMobile, maxDimension, supported };
}

// ─── Image preparation ───────────────────────────────────────────────────────

export interface PreparedImage {
  imageData: ImageData;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
}

export async function prepareImage(imageUrl: string, maxDimension: number): Promise<PreparedImage> {
  // Load the image
  const img = await loadImage(imageUrl);

  // Respect EXIF orientation — browsers handle this via createImageBitmap
  const bitmap = await createImageBitmap(img, { imageOrientation: 'from-image' });

  const originalWidth = bitmap.width;
  const originalHeight = bitmap.height;

  // Calculate resize dimensions — preserve aspect ratio, don't upscale
  let targetWidth = originalWidth;
  let targetHeight = originalHeight;

  const longestSide = Math.max(originalWidth, originalHeight);
  if (longestSide > maxDimension) {
    const scale = maxDimension / longestSide;
    targetWidth = Math.round(originalWidth * scale);
    targetHeight = Math.round(originalHeight * scale);
  }

  // Draw to canvas to get ImageData
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context failed');

  ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
  const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);

  // Clean up
  bitmap.close?.();

  return { imageData, width: targetWidth, height: targetHeight, originalWidth, originalHeight };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}

// ─── Edge refinement (Canvas-based) ──────────────────────────────────────────

export interface EdgeRefinementSettings {
  edgeSoftness: number;
  edgeFeather: number;
  edgeExpand: number;
  edgeCleanup: number;
}

export async function applyEdgeRefinement(
  transparentUrl: string,
  settings: EdgeRefinementSettings,
): Promise<string> {
  const img = await loadImage(transparentUrl);
  const bitmap = await createImageBitmap(img);

  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context failed');

  ctx.drawImage(bitmap, 0, 0);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // 1. Mask expand/shrink (morphological dilate/erode)
  if (settings.edgeExpand !== 0) {
    applyMorphology(data, canvas.width, canvas.height, settings.edgeExpand);
  }

  // 2. Edge softness — threshold the alpha to make edges harder/softer
  if (settings.edgeSoftness > 0) {
    applySoftness(data, settings.edgeSoftness);
  }

  // 3. Feather — blur the alpha channel
  if (settings.edgeFeather > 0) {
    applyFeather(data, canvas.width, canvas.height, settings.edgeFeather);
  }

  // 4. Edge cleanup — remove small isolated pixels
  if (settings.edgeCleanup > 0) {
    applyCleanup(data, canvas.width, canvas.height, settings.edgeCleanup);
  }

  ctx.putImageData(imageData, 0, 0);

  // Convert back to blob URL
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(b => b ? resolve(b) : reject(new Error('toBlob failed')), 'image/png');
  });

  bitmap.close?.();
  return URL.createObjectURL(blob);
}

function applyMorphology(data: Uint8ClampedArray, width: number, height: number, amount: number): void {
  // Simple expand (positive) or shrink (negative) of the alpha channel
  const radius = Math.abs(amount);
  if (radius === 0) return;
  const expand = amount > 0;

  const original = new Uint8ClampedArray(data.length);
  original.set(data);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4 + 3; // alpha channel
      let extreme = expand ? 0 : 255;

      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
          const nidx = (ny * width + nx) * 4 + 3;
          const a = original[nidx];
          if (expand) extreme = Math.max(extreme, a);
          else extreme = Math.min(extreme, a);
        }
      }
      data[idx] = extreme;
    }
  }
}

function applySoftness(data: Uint8ClampedArray, softness: number): void {
  // Adjust alpha contrast — higher softness = softer edges (more semi-transparent)
  const threshold = 128;
  const factor = softness / 10;

  for (let i = 3; i < data.length; i += 4) {
    const a = data[i];
    if (a > 0 && a < 255) {
      // Push mid-values toward more transparency for softer edges
      const diff = a - threshold;
      data[i] = Math.max(0, Math.min(255, Math.round(threshold + diff * (1 - factor * 0.3))));
    }
  }
}

function applyFeather(data: Uint8ClampedArray, width: number, height: number, radius: number): void {
  // Simple box blur on alpha channel only
  const original = new Uint8ClampedArray(data.length);
  original.set(data);
  const r = Math.min(radius, 5);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4 + 3;
      let sum = 0;
      let count = 0;

      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
          sum += original[(ny * width + nx) * 4 + 3];
          count++;
        }
      }
      data[idx] = Math.round(sum / count);
    }
  }
}

function applyCleanup(data: Uint8ClampedArray, width: number, height: number, strength: number): void {
  // Remove small isolated opaque pixels (noise)
  const threshold = strength * 30;
  const original = new Uint8ClampedArray(data.length);
  original.set(data);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4 + 3;
      const a = original[idx];
      if (a > 0 && a < threshold) {
        // Check neighbors
        let opaqueNeighbors = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nidx = ((y + dy) * width + (x + dx)) * 4 + 3;
            if (original[nidx] > 128) opaqueNeighbors++;
          }
        }
        if (opaqueNeighbors < 3) {
          data[idx] = 0;
        }
      }
    }
  }
}

// ─── Model cache detection ────────────────────────────────────────────────────

export async function isModelCached(): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    // Transformers.js caches models in the browser Cache API
    // Check for any cached transformer model files
    const cache = await caches.open('transformers-cache');
    const keys = await cache.keys();
    return keys.some(key => key.url.includes('modnet') || key.url.includes('xenova'));
  } catch {
    return false;
  }
}
