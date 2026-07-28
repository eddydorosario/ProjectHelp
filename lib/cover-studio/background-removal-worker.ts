/// <reference lib="webworker" />
// @ts-nocheck

/**
 * Background Removal Web Worker — Direct ONNX Inference
 *
 * Uses onnxruntime-web to run MODNet portrait matting directly.
 * No image data ever leaves the browser.
 *
 * Model: MODNet (portrait matting)
 * Source: https://huggingface.co/Xenova/modnet
 * License: Apache 2.0 (commercially safe)
 * File: /public/models/background-removal/modnet.onnx (~6.4 MB quantized)
 *
 * Input:  tensor "input",  shape [1, 3, 256, 256], float32, normalized to [-1, 1]
 * Output: tensor "output", shape [1, 1, 256, 256], float32, alpha matte [0, 1]
 */

// ─── Types ────────────────────────────────────────────────────────────────────

interface WorkerRequest {
  type: 'process';
  imageData: ImageData;
  width: number;
  height: number;
}

interface ProgressMsg {
  type: 'progress';
  stage: 'loading-model' | 'processing' | 'refining' | 'creating';
  progress: number;
}

interface ResultMsg {
  type: 'result';
  transparentBlob: Blob;
  width: number;
  height: number;
}

interface ErrorMsg {
  type: 'error';
  error: string;
  message: string;
}

type OutMessage = ProgressMsg | ResultMsg | ErrorMsg;

// ─── State ───────────────────────────────────────────────────────────────────

let session: any = null;
let sessionPromise: Promise<any> | null = null;

const MODEL_URL = '/models/background-removal/modnet.onnx';
const MODEL_INPUT_SIZE = 256;

// ─── Model loading ────────────────────────────────────────────────────────────

async function getSession(): Promise<any> {
  if (session) return session;
  if (sessionPromise) return sessionPromise;

  sessionPromise = (async () => {
    const ort = await import('onnxruntime-web');

    // Configure WASM files — they must resolve from the CDN or local public dir
    // onnxruntime-web 1.14 needs the .wasm files accessible
    if (ort.env) {
      ort.env.wasm = ort.env.wasm || {};
      // Use CDN for WASM binaries matching the installed version
      ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.14.0/dist/';
    }

    // Try WebGPU first, fall back to WASM
    let useWebGPU = false;
    if (typeof navigator !== 'undefined' && (navigator as any).gpu) {
      try {
        const adapter = await (navigator as any).gpu.requestAdapter();
        useWebGPU = !!adapter;
      } catch {
        useWebGPU = false;
      }
    }

    console.log('[Cover Studio] Execution provider:', useWebGPU ? 'webgpu' : 'wasm');

    const options: any = {
      executionProviders: useWebGPU
        ? [{ name: 'webgpu' }, { name: 'wasm' }]
        : [{ name: 'wasm' }],
      graphOptimizationLevel: 'all',
    };

    try {
      session = await ort.InferenceSession.create(MODEL_URL, options);
    } catch (gpuErr) {
      console.warn('[Cover Studio] WebGPU session failed, retrying with WASM only:', gpuErr);
      session = await ort.InferenceSession.create(MODEL_URL, {
        executionProviders: [{ name: 'wasm' }],
        graphOptimizationLevel: 'all',
      });
    }

    console.log('[Cover Studio] Model loaded. Input:', session.inputNames, 'Output:', session.outputNames);

    return session;
  })();

  return sessionPromise;
}

// ─── Preprocessing ───────────────────────────────────────────────────────────

/**
 * Convert ImageData to the model's required input tensor.
 * - Resize to 256×256 (bilinear via canvas)
 * - Convert RGBA → RGB
 * - Normalize: (pixel / 255 - 0.5) / 0.5 → [-1, 1]
 * - Layout: NCHW [1, 3, 256, 256]
 * - dtype: float32
 */
async function preprocess(imageData: ImageData): Promise<any> {
  const ort = await import('onnxruntime-web');

  // Resize to 256×256 using OffscreenCanvas
  const resizeCanvas = new OffscreenCanvas(MODEL_INPUT_SIZE, MODEL_INPUT_SIZE);
  const resizeCtx = resizeCanvas.getContext('2d');
  if (!resizeCtx) throw new Error('canvas-unavailable: resize canvas context failed');

  // Draw original image onto a temp canvas first
  const sourceCanvas = new OffscreenCanvas(imageData.width, imageData.height);
  const sourceCtx = sourceCanvas.getContext('2d');
  if (!sourceCtx) throw new Error('canvas-unavailable: source canvas context failed');
  sourceCtx.putImageData(imageData, 0, 0);

  // Draw scaled — browser handles bilinear interpolation
  resizeCtx.drawImage(sourceCanvas, 0, 0, MODEL_INPUT_SIZE, MODEL_INPUT_SIZE);
  const resizedData = resizeCtx.getImageData(0, 0, MODEL_INPUT_SIZE, MODEL_INPUT_SIZE);

  // Convert to NCHW float32, normalized to [-1, 1]
  const pixelCount = MODEL_INPUT_SIZE * MODEL_INPUT_SIZE;
  const float32Data = new Float32Array(3 * pixelCount);

  for (let i = 0; i < pixelCount; i++) {
    // RGB channels, skip alpha
    const r = resizedData.data[i * 4];
    const g = resizedData.data[i * 4 + 1];
    const b = resizedData.data[i * 4 + 2];

    // Normalize: (pixel / 255 - 0.5) / 0.5 → [-1, 1]
    float32Data[i] = (r / 255 - 0.5) / 0.5;                    // R channel
    float32Data[pixelCount + i] = (g / 255 - 0.5) / 0.5;       // G channel
    float32Data[pixelCount * 2 + i] = (b / 255 - 0.5) / 0.5;   // B channel
  }

  // Create tensor: [1, 3, 256, 256] NCHW float32
  return new ort.Tensor('float32', float32Data, [1, 3, MODEL_INPUT_SIZE, MODEL_INPUT_SIZE]);
}

// ─── Postprocessing ──────────────────────────────────────────────────────────

/**
 * Convert model output (alpha matte) to a transparent PNG blob.
 * - Resize mask from 256×256 back to original image dimensions
 * - Combine original RGB with generated alpha
 * - Export as PNG with real transparency
 */
async function postprocess(
  outputTensor: any,
  originalImageData: ImageData,
): Promise<Blob> {
  const maskData = outputTensor.data as Float32Array;
  const maskWidth = outputTensor.dims[3] || MODEL_INPUT_SIZE;
  const maskHeight = outputTensor.dims[2] || MODEL_INPUT_SIZE;

  // Draw mask onto a canvas at model resolution
  const maskCanvas = new OffscreenCanvas(maskWidth, maskHeight);
  const maskCtx = maskCanvas.getContext('2d');
  if (!maskCtx) throw new Error('canvas-unavailable: mask canvas context failed');

  const maskImageData = maskCtx.createImageData(maskWidth, maskHeight);
  for (let i = 0; i < maskWidth * maskHeight; i++) {
    const alpha = Math.max(0, Math.min(255, Math.round(maskData[i] * 255)));
    maskImageData.data[i * 4] = alpha;
    maskImageData.data[i * 4 + 1] = alpha;
    maskImageData.data[i * 4 + 2] = alpha;
    maskImageData.data[i * 4 + 3] = 255;
  }
  maskCtx.putImageData(maskImageData, 0, 0);

  // Resize mask to original image dimensions
  const fullMaskCanvas = new OffscreenCanvas(originalImageData.width, originalImageData.height);
  const fullMaskCtx = fullMaskCanvas.getContext('2d');
  if (!fullMaskCtx) throw new Error('canvas-unavailable: full mask canvas context failed');
  fullMaskCtx.drawImage(maskCanvas, 0, 0, originalImageData.width, originalImageData.height);

  const fullMaskData = fullMaskCtx.getImageData(0, 0, originalImageData.width, originalImageData.height);

  // Combine original RGB with mask alpha
  const resultCanvas = new OffscreenCanvas(originalImageData.width, originalImageData.height);
  const resultCtx = resultCanvas.getContext('2d');
  if (!resultCtx) throw new Error('canvas-unavailable: result canvas context failed');

  const resultImageData = resultCtx.createImageData(originalImageData.width, originalImageData.height);
  const src = originalImageData.data;
  const mask = fullMaskData.data;
  const dst = resultImageData.data;

  for (let i = 0; i < src.length; i += 4) {
    dst[i] = src[i];         // R from original
    dst[i + 1] = src[i + 1]; // G from original
    dst[i + 2] = src[i + 2]; // B from original
    dst[i + 3] = mask[i];    // Alpha from mask (red channel of grayscale mask)
  }

  resultCtx.putImageData(resultImageData, 0, 0);

  const blob = await resultCanvas.convertToBlob({ type: 'image/png' });
  if (!blob || blob.size === 0) throw new Error('png-creation-failed: empty blob');

  return blob;
}

// ─── Main processing ──────────────────────────────────────────────────────────

async function processImage(imageData: ImageData, width: number, height: number): Promise<void> {
  try {
    // Stage: loading model
    self.postMessage({ type: 'progress', stage: 'loading-model', progress: 10 } satisfies OutMessage);

    let sess: any;
    try {
      sess = await getSession();
    } catch (modelErr) {
      const msg = modelErr instanceof Error ? modelErr.message : 'unknown';
      console.error('[Cover Studio] Model load failed:', msg);
      if (msg.includes('404') || msg.includes('fetch') || msg.includes('network')) {
        throw new Error('model-download-failed: ' + msg);
      }
      throw new Error('model-session-failed: ' + msg);
    }

    self.postMessage({ type: 'progress', stage: 'loading-model', progress: 40 } satisfies OutMessage);

    // Stage: preprocessing
    self.postMessage({ type: 'progress', stage: 'processing', progress: 50 } satisfies OutMessage);

    const inputTensor = await preprocess(imageData);

    // Stage: inference
    self.postMessage({ type: 'progress', stage: 'processing', progress: 60 } satisfies OutMessage);

    let results: any;
    try {
      const inputName = sess.inputNames[0]; // 'input'
      results = await sess.run({ [inputName]: inputTensor });
    } catch (infErr) {
      const msg = infErr instanceof Error ? infErr.message : 'unknown';
      console.error('[Cover Studio] Inference failed:', msg);
      throw new Error('inference-failed: ' + msg);
    }

    // Stage: refining (postprocessing)
    self.postMessage({ type: 'progress', stage: 'refining', progress: 75 } satisfies OutMessage);

    const outputName = sess.outputNames[0]; // 'output'
    const outputTensor = results[outputName];

    if (!outputTensor || !outputTensor.data) {
      throw new Error('output-invalid: no output tensor from model');
    }

    // Stage: creating transparent PNG
    self.postMessage({ type: 'progress', stage: 'creating', progress: 88 } satisfies OutMessage);

    let blob: Blob;
    try {
      blob = await postprocess(outputTensor, imageData);
    } catch (pngErr) {
      const msg = pngErr instanceof Error ? pngErr.message : 'unknown';
      if (msg.startsWith('png-creation-failed')) throw pngErr;
      throw new Error('png-creation-failed: ' + msg);
    }

    if (!blob || blob.size === 0) {
      throw new Error('png-creation-failed: empty blob');
    }

    self.postMessage({
      type: 'result',
      transparentBlob: blob,
      width: imageData.width,
      height: imageData.height,
    } satisfies OutMessage);

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[Cover Studio Worker] Error:', message);

    // Map to structured error code
    let errorType = 'generic';
    if (message.startsWith('model-download-failed')) errorType = 'model-download-failed';
    else if (message.startsWith('model-session-failed')) errorType = 'model-session-failed';
    else if (message.startsWith('inference-failed')) errorType = 'inference-failed';
    else if (message.startsWith('output-invalid')) errorType = 'output-invalid';
    else if (message.startsWith('png-creation-failed')) errorType = 'png-creation-failed';
    else if (message.startsWith('canvas-unavailable')) errorType = 'canvas-unavailable';
    else if (message.startsWith('canvas-read-failed')) errorType = 'canvas-read-failed';
    else if (message.startsWith('decode-failed')) errorType = 'decode-failed';
    else if (message.startsWith('invalid-dimensions')) errorType = 'invalid-dimensions';
    else if (message.startsWith('unsupported-format')) errorType = 'unsupported-format';
    else if (message.startsWith('no-source-file')) errorType = 'no-source-file';
    else if (message.startsWith('memory-error') || message.includes('memory') || message.includes('allocation')) errorType = 'memory-error';
    else if (message.includes('worker')) errorType = 'worker-start-failed';
    else if (message.includes('timeout')) errorType = 'timeout';

    self.postMessage({
      type: 'error',
      error: errorType,
      message: 'Background removal failed: ' + message,
    } satisfies OutMessage);
  }
}

// ─── Message handler ─────────────────────────────────────────────────────────

self.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const { type, imageData, width, height } = e.data;
  if (type === 'process') {
    processImage(imageData, width, height);
  }
};
