/// <reference lib="webworker" />
// @ts-nocheck

/**
 * Background Removal Web Worker
 *
 * Runs Transformers.js image segmentation entirely in the browser.
 * No image data ever leaves the user's device.
 *
 * Model: Xenova/modnet — portrait segmentation model
 * License: Apache 2.0 (commercially safe)
 * Size: ~44 MB (cached in browser Cache API after first download)
 */

// We use a dynamic import inside the worker so the heavy library
// only loads when background removal is actually requested.
// The worker file itself is loaded via new Worker(new URL(...))
// which Next.js/webpack bundles as a separate chunk.

interface WorkerMessage {
  type: 'process';
  imageData: ImageData;
  maxDimension: number;
}

interface ProgressMessage {
  type: 'progress';
  stage: 'loading-model' | 'processing' | 'refining' | 'creating';
  progress: number;
}

interface ResultMessage {
  type: 'result';
  transparentBlob: Blob;
  width: number;
  height: number;
}

interface ErrorMessage {
  type: 'error';
  error: 'model-load' | 'worker' | 'image' | 'generic';
  message: string;
}

type OutMessage = ProgressMessage | ResultMessage | ErrorMessage;

let segmenter: any = null;
let modelLoading: Promise<any> | null = null;

async function getSegmenter(): Promise<any> {
  if (segmenter) return segmenter;
  if (modelLoading) return modelLoading;

  modelLoading = (async () => {
    // Dynamic import — only loaded when worker processes first image
    const { pipeline, env } = await import('@xenova/transformers');

    // Configure for browser usage — cache models in browser
    env.allowLocalModels = false;
    env.useBrowserCache = true;

    // Use WASM backend (broadest browser support)
    // WebGPU is auto-detected by transformers.js when available
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    segmenter = await (pipeline as any)('background-removal', 'Xenova/modnet', {
      progress_callback: (data: any) => {
        // Model download progress — report as loading-model stage
        if (data.status === 'progress') {
          const pct = Math.round((data.loaded / data.total) * 100);
          self.postMessage({
            type: 'progress',
            stage: 'loading-model',
            progress: Math.min(pct, 95),
          } satisfies OutMessage);
        }
      },
    });

    return segmenter;
  })();

  return modelLoading;
}

async function processImage(imageData: ImageData, maxDimension: number): Promise<void> {
  try {
    // Stage: loading model
    self.postMessage({ type: 'progress', stage: 'loading-model', progress: 5 } satisfies OutMessage);

    const seg = await getSegmenter();
    if (!seg) throw new Error('Model not loaded');

    // Stage: processing
    self.postMessage({ type: 'progress', stage: 'processing', progress: 50 } satisfies OutMessage);

    // Run background removal — returns a transparent image
    const result = await seg(imageData);

    // Stage: refining
    self.postMessage({ type: 'progress', stage: 'refining', progress: 75 } satisfies OutMessage);

    // The result contains the transparent image data
    let transparentImageData: ImageData;
    if (result && result.data) {
      // Transformers.js returns { data: Float32Array, ... } or similar
      // We need to convert to a proper ImageData with RGBA
      const data = result.data;
      const width = result.width || imageData.width;
      const height = result.height || imageData.height;

      // If it's already a canvas/HTMLCanvasElement
      if (data instanceof HTMLCanvasElement) {
        const ctx = data.getContext('2d');
        if (!ctx) throw new Error('Canvas context failed');
        transparentImageData = ctx.getImageData(0, 0, width, height);
      } else {
        // Build ImageData from raw RGBA values
        const rgba = new Uint8ClampedArray(width * height * 4);
        if (data instanceof Float32Array || data instanceof Uint8Array) {
          // Assume the mask or RGBA data
          if (data.length === width * height * 4) {
            rgba.set(data);
          } else if (data.length === width * height) {
            // It's a mask — apply alpha
            const original = imageData.data;
            for (let i = 0; i < width * height; i++) {
              rgba[i * 4] = original[i * 4];
              rgba[i * 4 + 1] = original[i * 4 + 1];
              rgba[i * 4 + 2] = original[i * 4 + 2];
              rgba[i * 4 + 3] = Math.round(data[i] * 255);
            }
          } else {
            // Unknown format — try to use as-is
            rgba.set(data as unknown as Uint8ClampedArray);
          }
        }
        transparentImageData = new ImageData(rgba, width, height);
      }
    } else {
      throw new Error('No result from segmentation');
    }

    // Stage: creating transparent layer
    self.postMessage({ type: 'progress', stage: 'creating', progress: 90 } satisfies OutMessage);

    // Convert to PNG blob
    const canvas = new OffscreenCanvas(transparentImageData.width, transparentImageData.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('OffscreenCanvas context failed');
    ctx.putImageData(transparentImageData, 0, 0);

    const blob = await canvas.convertToBlob({ type: 'image/png' });

    self.postMessage({
      type: 'result',
      transparentBlob: blob,
      width: transparentImageData.width,
      height: transparentImageData.height,
    } satisfies OutMessage);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    let errorType: 'model-load' | 'worker' | 'image' | 'generic' = 'generic';
    if (message.includes('model') || message.includes('load')) errorType = 'model-load';
    else if (message.includes('image') || message.includes('format')) errorType = 'image';
    else if (message.includes('worker')) errorType = 'worker';

    self.postMessage({
      type: 'error',
      error: errorType,
      message: 'Background removal failed: ' + message,
    } satisfies OutMessage);
  }
}

self.onmessage = (e: MessageEvent<WorkerMessage>) => {
  const { type, imageData, maxDimension } = e.data;
  if (type === 'process') {
    processImage(imageData, maxDimension);
  }
};
