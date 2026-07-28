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
  error: string;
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
    const { pipeline, env, RawImage } = await import('@xenova/transformers');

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

/**
 * Convert ImageData to a Transformers.js RawImage.
 * The background-removal pipeline expects RawImage, not raw ImageData.
 */
async function imageDataToRawImage(
  imageData: ImageData,
  RawImage: any,
): Promise<any> {
  const { width, height, data } = imageData;

  // RawImage.fromCanvas expects a canvas-like object with getContext
  // We create an OffscreenCanvas, draw the ImageData onto it, then pass it
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas-unavailable: OffscreenCanvas 2d context failed in worker');
  ctx.putImageData(imageData, 0, 0);

  // RawImage.fromCanvas reads pixels from the canvas
  return RawImage.fromCanvas(canvas);
}

async function processImage(imageData: ImageData, maxDimension: number): Promise<void> {
  let RawImageClass: any = null;

  try {
    // Stage: loading model
    self.postMessage({ type: 'progress', stage: 'loading-model', progress: 5 } satisfies OutMessage);

    // Import transformers — we need RawImage for input conversion
    const transformers = await import('@xenova/transformers');
    RawImageClass = transformers.RawImage;

    const seg = await getSegmenter();
    if (!seg) throw new Error('model-load: Model not loaded');

    // Stage: processing
    self.postMessage({ type: 'progress', stage: 'processing', progress: 50 } satisfies OutMessage);

    // Convert ImageData to RawImage — the pipeline expects this format
    let input: any;
    try {
      if (RawImageClass) {
        input = await imageDataToRawImage(imageData, RawImageClass);
      } else {
        // Fallback: try passing ImageData directly (some pipeline versions accept it)
        input = imageData;
      }
    } catch (convErr) {
      const msg = convErr instanceof Error ? convErr.message : 'unknown';
      throw new Error('image: failed to convert ImageData to RawImage - ' + msg);
    }

    // Run background removal — returns a transparent image
    let result: any;
    try {
      result = await seg(input);
    } catch (infErr) {
      const msg = infErr instanceof Error ? infErr.message : 'unknown';
      throw new Error('inference-failed: ' + msg);
    }

    // Stage: refining
    self.postMessage({ type: 'progress', stage: 'refining', progress: 75 } satisfies OutMessage);

    // The result from background-removal pipeline is typically a RawImage with RGBA data
    let transparentImageData: ImageData;

    if (result && result.data) {
      const data = result.data;
      const width = result.width || imageData.width;
      const height = result.height || imageData.height;

      // If it's already a canvas/HTMLCanvasElement
      if (data instanceof HTMLCanvasElement) {
        const ctx = data.getContext('2d');
        if (!ctx) throw new Error('canvas-unavailable: result canvas context failed');
        transparentImageData = ctx.getImageData(0, 0, width, height);
      } else if (result instanceof RawImageClass || (RawImageClass && data instanceof Uint8ClampedArray === false && typeof result.toCanvas === 'function')) {
        // It's a RawImage — convert to ImageData via canvas
        try {
          const canvas = result.toCanvas();
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('canvas-unavailable: RawImage canvas context failed');
          transparentImageData = ctx.getImageData(0, 0, width, height);
        } catch (rawErr) {
          // Fallback: extract RGBA data directly
          const rgba = new Uint8ClampedArray(width * height * 4);
          if (data.length === width * height * 4) {
            rgba.set(data);
          } else if (data.length === width * height) {
            // It's a mask — apply alpha to original RGB
            const original = imageData.data;
            for (let i = 0; i < width * height; i++) {
              rgba[i * 4] = original[i * 4];
              rgba[i * 4 + 1] = original[i * 4 + 1];
              rgba[i * 4 + 2] = original[i * 4 + 2];
              rgba[i * 4 + 3] = Math.round(data[i] * 255);
            }
          } else {
            rgba.set(data);
          }
          transparentImageData = new ImageData(rgba, width, height);
        }
      } else {
        // Build ImageData from raw RGBA values
        const rgba = new Uint8ClampedArray(width * height * 4);
        if (data instanceof Float32Array || data instanceof Uint8Array || data instanceof Uint8ClampedArray) {
          if (data.length === width * height * 4) {
            rgba.set(data);
          } else if (data.length === width * height) {
            // It's a mask — apply alpha to original RGB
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
    } else if (result && result.toCanvas) {
      // RawImage with toCanvas method
      try {
        const canvas = result.toCanvas();
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('canvas-unavailable: result canvas context failed');
        transparentImageData = ctx.getImageData(0, 0, result.width || imageData.width, result.height || imageData.height);
      } catch (canvasErr) {
        throw new Error('output-invalid: failed to extract canvas from result - ' + (canvasErr instanceof Error ? canvasErr.message : 'unknown'));
      }
    } else {
      throw new Error('output-invalid: No result from segmentation');
    }

    // Validate output
    if (!transparentImageData || !transparentImageData.data || transparentImageData.data.length === 0) {
      throw new Error('output-invalid: empty transparent image data');
    }

    // Stage: creating transparent layer
    self.postMessage({ type: 'progress', stage: 'creating', progress: 90 } satisfies OutMessage);

    // Convert to PNG blob
    const canvas = new OffscreenCanvas(transparentImageData.width, transparentImageData.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas-unavailable: output canvas context failed');
    ctx.putImageData(transparentImageData, 0, 0);

    const blob = await canvas.convertToBlob({ type: 'image/png' });

    if (!blob || blob.size === 0) {
      throw new Error('output-invalid: empty PNG blob');
    }

    self.postMessage({
      type: 'result',
      transparentBlob: blob,
      width: transparentImageData.width,
      height: transparentImageData.height,
    } satisfies OutMessage);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[Cover Studio Worker] Error:', message);

    // Map to structured error code
    let errorType = 'generic';
    if (message.startsWith('model-load') || message.includes('model') || message.includes('load')) errorType = 'model-load';
    else if (message.startsWith('inference-failed')) errorType = 'inference-failed';
    else if (message.startsWith('output-invalid')) errorType = 'output-invalid';
    else if (message.startsWith('canvas-unavailable')) errorType = 'canvas-unavailable';
    else if (message.startsWith('canvas-read-failed')) errorType = 'canvas-read-failed';
    else if (message.startsWith('decode-failed')) errorType = 'decode-failed';
    else if (message.startsWith('invalid-dimensions')) errorType = 'invalid-dimensions';
    else if (message.startsWith('unsupported-format')) errorType = 'unsupported-format';
    else if (message.startsWith('no-source-file')) errorType = 'no-source-file';
    else if (message.startsWith('image')) errorType = 'image';
    else if (message.includes('worker')) errorType = 'worker';
    else if (message.includes('memory') || message.includes('allocation')) errorType = 'memory-error';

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
