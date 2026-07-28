// ─── Background removal architecture (preparation only) ──────────────────────
//
// This module prepares the structure for future browser-side background removal
// using Transformers.js or ONNX Runtime Web in a Web Worker.
//
// It does NOT load any model or heavy dependency on initial page load.
// It does NOT call any external API or paid service.
//
// Future workflow:
//   ordinary photo → remove background locally in browser
//   → transparent subject layer → composite with Hidden Battle background
//
// The SubjectMode type and subject layer state in CoverData already support
// transparent PNG uploads. When a transparent PNG is uploaded, the preview
// shows the background layers behind the person correctly.
//
// To implement background removal in a future phase:
//   1. Create a Web Worker: workers/background-removal.worker.ts
//   2. Load a segmentation model (e.g. RMBG-1.4 via Transformers.js) inside the worker
//   3. Send the image bitmap to the worker via postMessage
//   4. Worker returns a transparent PNG (image/png with alpha)
//   5. Set subjectMode to 'transparent' and update the photo URL
//
// Example worker structure (NOT implemented yet):
//
//   /// <reference lib="webworker" />
//   import { pipeline } from '@xenova/transformers';
//
//   let segmenter: any = null;
//
//   async function getSegmenter() {
//     if (!segmenter) {
//       segmenter = await pipeline('background-removal', 'Xenova/modnet');
//     }
//     return segmenter;
//   }
//
//   self.onmessage = async (e: MessageEvent) => {
//     const { imageBitmap } = e.data;
//     const result = await (await getSegmenter())(imageBitmap);
//     self.postMessage({ png: result.blob });
//   };
//
// This file is intentionally lightweight and adds zero KB to the initial bundle.

export type BackgroundRemovalStatus = 'idle' | 'processing' | 'done' | 'error';

export interface BackgroundRemovalResult {
  status: BackgroundRemovalStatus;
  transparentUrl?: string;
  error?: string;
}

// Placeholder function — does nothing yet, returns idle status.
// When implemented, this will spawn a Web Worker and process the image.
export async function removeBackgroundLocal(_photoUrl: string): Promise<BackgroundRemovalResult> {
  return { status: 'idle' };
}
