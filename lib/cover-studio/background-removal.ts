// ─── Browser-side background removal (Phase 6) ───────────────────────────────
//
// This module provides:
//   - Device capability detection
//   - Image preparation (decode, resize, EXIF orientation)
//   - Edge refinement (Canvas-based)
//   - Model cache detection
//
// No image data ever leaves the browser.
// No paid APIs, no server-side processing.
//
// Model: MODNet portrait matting (ONNX, ~6.4 MB quantized)
// Source: https://huggingface.co/Xenova/modnet
// License: Apache 2.0 (commercially safe)
// Loaded via onnxruntime-web directly — no Transformers.js pipeline needed.

export type BgRemovalStage = 'idle' | 'preparing' | 'loading-model' | 'processing' | 'refining' | 'creating' | 'complete' | 'error';

export type BgRemovalError =
  | 'unsupported'
  | 'unsupported-device'
  | 'model-load'
  | 'model-download-failed'
  | 'model-session-failed'
  | 'worker'
  | 'worker-start-failed'
  | 'timeout'
  | 'image'
  | 'generic'
  | 'no-source-file'
  | 'unsupported-format'
  | 'decode-failed'
  | 'invalid-dimensions'
  | 'canvas-unavailable'
  | 'canvas-read-failed'
  | 'inference-failed'
  | 'output-invalid'
  | 'png-creation-failed'
  | 'memory-error'
  | null;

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
  deviceMemory: number;
  isMobile: boolean;
  maxDimension: number;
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

  const webGPU = typeof (navigator as any).gpu !== 'undefined';
  const deviceMemory = (navigator as any).deviceMemory || 4;

  let maxDimension: number;
  if (isMobile) {
    maxDimension = deviceMemory >= 4 ? 1280 : 1024;
  } else {
    maxDimension = deviceMemory >= 8 ? 2048 : 1600;
  }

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

const SUPPORTED_MIME = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/bmp', 'image/gif'];

/**
 * Decode an image source (File, Blob, or URL string) into an ImageBitmap or HTMLImageElement,
 * with fallbacks for browsers that don't support createImageBitmap or its options.
 */
async function decodeImage(source: File | Blob | string): Promise<{ bitmap: ImageBitmap | HTMLImageElement; width: number; height: number }> {
  // Path 1: createImageBitmap from File/Blob (preferred — handles EXIF orientation)
  if (typeof createImageBitmap !== 'undefined' && (source instanceof Blob)) {
    try {
      const bitmap = await createImageBitmap(source, { imageOrientation: 'from-image' });
      return { bitmap, width: bitmap.width, height: bitmap.height };
    } catch (err) {
      console.warn('[Cover Studio] createImageBitmap with imageOrientation failed, retrying without options:', err);
      try {
        const bitmap = await createImageBitmap(source);
        return { bitmap, width: bitmap.width, height: bitmap.height };
      } catch (err2) {
        console.warn('[Cover Studio] createImageBitmap without options also failed, falling back to HTMLImageElement:', err2);
      }
    }
  }

  // Path 2: HTMLImageElement + FileReader (fallback)
  const url = source instanceof Blob ? URL.createObjectURL(source) : source;
  try {
    const img = await loadImage(url);
    return { bitmap: img, width: img.naturalWidth, height: img.naturalHeight };
  } finally {
    if (source instanceof Blob) URL.revokeObjectURL(url);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('decode-failed: HTMLImageElement failed to load'));
    img.src = src;
  });
}

/**
 * Prepare an image for background removal.
 * Accepts a File, Blob, or URL string.
 * Decodes, resizes to maxDimension (preserving aspect ratio), and returns ImageData.
 */
export async function prepareImage(source: File | Blob | string, maxDimension: number): Promise<PreparedImage> {
  // Validate source
  if (!source || (typeof source === 'string' && !source)) {
    throw new Error('no-source-file');
  }

  // Check MIME type if it's a File/Blob
  if (source instanceof Blob) {
    const mime = source.type;
    if (mime && !SUPPORTED_MIME.includes(mime.toLowerCase())) {
      throw new Error(`unsupported-format: ${mime || 'unknown'}`);
    }
  }

  // Decode the image
  let decoded: { bitmap: ImageBitmap | HTMLImageElement; width: number; height: number };
  try {
    decoded = await decodeImage(source);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'unknown';
    if (msg.startsWith('decode-failed') || msg.includes('Failed to load')) {
      throw new Error('decode-failed: ' + msg);
    }
    throw new Error('decode-failed: ' + msg);
  }

  const originalWidth = decoded.width;
  const originalHeight = decoded.height;

  // Validate dimensions
  if (!originalWidth || !originalHeight || originalWidth < 1 || originalHeight < 1) {
    throw new Error(`invalid-dimensions: ${originalWidth}x${originalHeight}`);
  }

  // Calculate resize — preserve aspect ratio, don't upscale
  let targetWidth = originalWidth;
  let targetHeight = originalHeight;

  const longestSide = Math.max(originalWidth, originalHeight);
  if (longestSide > maxDimension) {
    const scale = maxDimension / longestSide;
    targetWidth = Math.max(1, Math.round(originalWidth * scale));
    targetHeight = Math.max(1, Math.round(originalHeight * scale));
  }

  // Create canvas and draw
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('canvas-unavailable');
  }

  try {
    ctx.drawImage(decoded.bitmap, 0, 0, targetWidth, targetHeight);
  } catch (err) {
    throw new Error('canvas-unavailable: drawImage failed - ' + (err instanceof Error ? err.message : 'unknown'));
  }

  let imageData: ImageData;
  try {
    imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
  } catch (err) {
    throw new Error('canvas-read-failed: ' + (err instanceof Error ? err.message : 'unknown'));
  }

  if (!imageData || !imageData.data || imageData.data.length === 0) {
    throw new Error('canvas-read-failed: empty ImageData');
  }

  // Clean up bitmap if it's an ImageBitmap
  if ('close' in decoded.bitmap && typeof (decoded.bitmap as ImageBitmap).close === 'function') {
    (decoded.bitmap as ImageBitmap).close();
  }

  return { imageData, width: targetWidth, height: targetHeight, originalWidth, originalHeight };
}

// ─── Edge refinement (Canvas-based) ──────────────────────────────────────────

export interface EdgeRefinementSettings {
  edgeSoftness: number;
  edgeFeather: number;
  edgeExpand: number;
  edgeCleanup: number;
}

// ─── Edge presets ────────────────────────────────────────────────────────────

export type EdgePreset = 'clean' | 'hair-soft' | 'dark-clothing' | 'custom';

export interface EdgePresetConfig {
  id: EdgePreset;
  edgeExpand: number;
  edgeSoftness: number;
  edgeFeather: number;
  edgeCleanup: number;
}

export const EDGE_PRESETS: Record<EdgePreset, EdgePresetConfig> = {
  'clean': {
    id: 'clean',
    edgeExpand: -2,
    edgeSoftness: 1,
    edgeFeather: 1,
    edgeCleanup: 3,
  },
  'hair-soft': {
    id: 'hair-soft',
    edgeExpand: -1,
    edgeSoftness: 3,
    edgeFeather: 2,
    edgeCleanup: 2,
  },
  'dark-clothing': {
    id: 'dark-clothing',
    edgeExpand: -3,
    edgeSoftness: 1,
    edgeFeather: 1,
    edgeCleanup: 4,
  },
  'custom': {
    id: 'custom',
    edgeExpand: 0,
    edgeSoftness: 2,
    edgeFeather: 1,
    edgeCleanup: 0,
  },
};

// Default portrait edge settings — slightly negative expand to cut halo,
// low softness, very low feather, medium cleanup
export const DEFAULT_EDGE_SETTINGS: EdgeRefinementSettings = {
  edgeSoftness: 1,
  edgeFeather: 1,
  edgeExpand: -2,
  edgeCleanup: 3,
};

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

  if (settings.edgeExpand !== 0) {
    applyMorphology(data, canvas.width, canvas.height, settings.edgeExpand);
  }
  if (settings.edgeSoftness > 0) {
    applySoftness(data, settings.edgeSoftness);
  }
  if (settings.edgeFeather > 0) {
    applyFeather(data, canvas.width, canvas.height, settings.edgeFeather);
  }
  if (settings.edgeCleanup > 0) {
    applyCleanup(data, canvas.width, canvas.height, settings.edgeCleanup);
  }

  ctx.putImageData(imageData, 0, 0);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(b => b ? resolve(b) : reject(new Error('toBlob failed')), 'image/png');
  });

  bitmap.close?.();
  return URL.createObjectURL(blob);
}

function applyMorphology(data: Uint8ClampedArray, width: number, height: number, amount: number): void {
  const radius = Math.abs(amount);
  if (radius === 0) return;
  const expand = amount > 0;

  const original = new Uint8ClampedArray(data.length);
  original.set(data);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4 + 3;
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
  const threshold = 128;
  const factor = softness / 10;

  for (let i = 3; i < data.length; i += 4) {
    const a = data[i];
    if (a > 0 && a < 255) {
      const diff = a - threshold;
      data[i] = Math.max(0, Math.min(255, Math.round(threshold + diff * (1 - factor * 0.3))));
    }
  }
}

function applyFeather(data: Uint8ClampedArray, width: number, height: number, radius: number): void {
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
  const threshold = strength * 30;
  const original = new Uint8ClampedArray(data.length);
  original.set(data);

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4 + 3;
      const a = original[idx];
      if (a > 0 && a < threshold) {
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
    const cache = await caches.open('onnx-model-cache');
    const keys = await cache.keys();
    return keys.some(key => key.url.includes('modnet'));
  } catch {
    return false;
  }
}
