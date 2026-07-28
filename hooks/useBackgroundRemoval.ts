'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  detectCapabilities, prepareImage, isModelCached, applyEdgeRefinement,
  type BgRemovalStage, type BgRemovalError, type EdgeRefinementSettings,
  type DeviceCapabilities,
} from '@/lib/cover-studio/background-removal';

// ─── State ────────────────────────────────────────────────────────────────────

export interface BgRemovalState {
  stage: BgRemovalStage;
  progress: number;
  error: BgRemovalError;
  modelCached: boolean;
  canCancel: boolean;
  caps: DeviceCapabilities | null;
}

export const INITIAL_STATE: BgRemovalState = {
  stage: 'idle',
  progress: 0,
  error: null,
  modelCached: false,
  canCancel: false,
  caps: null,
};

// Stage-based progress milestones
const STAGE_PROGRESS: Record<BgRemovalStage, number> = {
  idle: 0,
  preparing: 10,
  'loading-model': 30,
  processing: 65,
  refining: 80,
  creating: 92,
  complete: 100,
  error: 0,
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export type BgRemovalSource = File | Blob | string;

export interface UseBgRemovalReturn {
  state: BgRemovalState;
  removedUrl: string | null;
  startRemoval: (source: BgRemovalSource) => Promise<void>;
  cancelRemoval: () => void;
  reprocess: (source: BgRemovalSource) => Promise<void>;
  applyEdges: (url: string, settings: EdgeRefinementSettings) => Promise<string | null>;
  reset: () => void;
}

export function useBackgroundRemoval(): UseBgRemovalReturn {
  const [state, setState] = useState<BgRemovalState>(INITIAL_STATE);
  const [removedUrl, setRemovedUrl] = useState<string | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const cancelledRef = useRef(false);
  const processingRef = useRef(false);

  // Detect capabilities on mount
  useEffect(() => {
    const caps = detectCapabilities();
    isModelCached().then(cached => {
      setState(prev => ({ ...prev, caps, modelCached: cached }));
    });
    return () => {
      terminateWorker();
    };
  }, []);

  const terminateWorker = () => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  };

  const setStage = (stage: BgRemovalStage, progress?: number) => {
    setState(prev => ({
      ...prev,
      stage,
      progress: progress ?? STAGE_PROGRESS[stage],
      error: null,
      canCancel: stage !== 'idle' && stage !== 'complete' && stage !== 'error',
    }));
  };

  const setError = (error: BgRemovalError) => {
    setState(prev => ({
      ...prev,
      stage: 'error',
      progress: 0,
      error,
      canCancel: false,
    }));
  };

  const revokeOldResult = useCallback(() => {
    setRemovedUrl(prev => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

  /**
   * Map a raw error message to a structured BgRemovalError code.
   */
  function mapError(msg: string): BgRemovalError {
    if (msg === 'timeout' || msg.startsWith('timeout')) return 'timeout';
    if (msg === 'unsupported' || msg.startsWith('unsupported-device')) return 'unsupported-device';
    if (msg.startsWith('model-download-failed')) return 'model-download-failed';
    if (msg.startsWith('model-session-failed')) return 'model-session-failed';
    if (msg.startsWith('model-load') || msg.includes('model') || msg.includes('load')) return 'model-load';
    if (msg.startsWith('inference-failed')) return 'inference-failed';
    if (msg.startsWith('output-invalid')) return 'output-invalid';
    if (msg.startsWith('png-creation-failed')) return 'png-creation-failed';
    if (msg.startsWith('canvas-unavailable')) return 'canvas-unavailable';
    if (msg.startsWith('canvas-read-failed')) return 'canvas-read-failed';
    if (msg.startsWith('decode-failed')) return 'decode-failed';
    if (msg.startsWith('invalid-dimensions')) return 'invalid-dimensions';
    if (msg.startsWith('unsupported-format')) return 'unsupported-format';
    if (msg.startsWith('no-source-file')) return 'no-source-file';
    if (msg.startsWith('memory-error') || msg.includes('memory')) return 'memory-error';
    if (msg.startsWith('worker-start-failed')) return 'worker-start-failed';
    if (msg.startsWith('worker') || msg.includes('worker')) return 'worker';
    if (msg.startsWith('image')) return 'image';
    return 'generic';
  }

  const startRemoval = useCallback(async (source: BgRemovalSource) => {
    if (processingRef.current) return;

    // Check capabilities
    const caps = detectCapabilities();
    if (!caps.supported) {
      setState(prev => ({ ...prev, caps, stage: 'error', error: 'unsupported', progress: 0, canCancel: false }));
      return;
    }

    processingRef.current = true;
    cancelledRef.current = false;
    revokeOldResult();

    try {
      // Stage 1: Prepare image
      setStage('preparing');
      await yieldToUI();
      if (cancelledRef.current) return;

      const prepared = await prepareImage(source, caps.maxDimension);
      if (cancelledRef.current) return;

      // Stage 2: Load worker + run model
      setStage('loading-model');
      await yieldToUI();
      if (cancelledRef.current) return;

      // Terminate any existing worker
      terminateWorker();

      await new Promise<void>((resolve, reject) => {
        if (cancelledRef.current) { resolve(); return; }

        // Create the worker — dynamic URL for Next.js/webpack worker splitting
        let worker: Worker;
        try {
          worker = new Worker(new URL('../lib/cover-studio/background-removal-worker.ts', import.meta.url));
        } catch (wErr) {
          console.error('[Cover Studio] Worker creation failed:', wErr);
          reject(new Error('worker-start-failed: ' + (wErr instanceof Error ? wErr.message : 'unknown')));
          return;
        }
        workerRef.current = worker;

        const TIMEOUT_MS = 120_000; // 2 min timeout
        const timeoutId = setTimeout(() => {
          worker.terminate();
          workerRef.current = null;
          reject(new Error('timeout'));
        }, TIMEOUT_MS);

        worker.onmessage = (e: MessageEvent) => {
          const msg = e.data;
          if (cancelledRef.current) {
            worker.terminate();
            workerRef.current = null;
            clearTimeout(timeoutId);
            resolve();
            return;
          }

          if (msg.type === 'progress') {
            const stage = msg.stage as BgRemovalStage;
            setState(prev => ({
              ...prev,
              stage,
              progress: msg.progress ?? STAGE_PROGRESS[stage],
              canCancel: true,
            }));
          } else if (msg.type === 'result') {
            clearTimeout(timeoutId);
            const blob: Blob = msg.transparentBlob;
            if (!blob || blob.size === 0) {
              console.error('[Cover Studio] Invalid result blob from worker');
              worker.terminate();
              workerRef.current = null;
              reject(new Error('output-invalid: empty blob from worker'));
              return;
            }
            const objectUrl = URL.createObjectURL(blob);
            setRemovedUrl(objectUrl);
            setState(prev => ({ ...prev, stage: 'complete', progress: 100, error: null, canCancel: false, modelCached: true }));
            worker.terminate();
            workerRef.current = null;
            resolve();
          } else if (msg.type === 'error') {
            clearTimeout(timeoutId);
            worker.terminate();
            workerRef.current = null;
            reject(new Error(msg.error + ': ' + (msg.message || 'no detail')));
          }
        };

        worker.onerror = (e) => {
          clearTimeout(timeoutId);
          worker.terminate();
          workerRef.current = null;
          console.error('[Cover Studio] Worker error:', e.message, e.filename, e.lineno);
          reject(new Error('worker: ' + e.message));
        };

        // Send prepared image to worker — transfer the ArrayBuffer for efficiency
        worker.postMessage(
          { type: 'process', imageData: prepared.imageData, maxDimension: caps.maxDimension },
          [prepared.imageData.data.buffer],
        );
      });

    } catch (err) {
      if (cancelledRef.current) {
        setState(prev => ({ ...prev, stage: 'idle', progress: 0, error: null, canCancel: false }));
        return;
      }
      const msg = err instanceof Error ? err.message : 'generic';
      console.error('[Cover Studio] Background removal failed:', msg);
      setError(mapError(msg));
    } finally {
      processingRef.current = false;
    }
  }, [revokeOldResult]);

  const cancelRemoval = useCallback(() => {
    cancelledRef.current = true;
    processingRef.current = false;
    terminateWorker();
    setState(prev => ({ ...prev, stage: 'idle', progress: 0, error: null, canCancel: false }));
  }, []);

  const reprocess = useCallback(async (source: BgRemovalSource) => {
    revokeOldResult();
    cancelledRef.current = false;
    await startRemoval(source);
  }, [startRemoval, revokeOldResult]);

  const applyEdges = useCallback(async (url: string, settings: EdgeRefinementSettings): Promise<string | null> => {
    try {
      return await applyEdgeRefinement(url, settings);
    } catch {
      return null;
    }
  }, []);

  const reset = useCallback(() => {
    cancelledRef.current = true;
    processingRef.current = false;
    terminateWorker();
    revokeOldResult();
    setState(prev => ({ ...prev, stage: 'idle', progress: 0, error: null, canCancel: false }));
  }, [revokeOldResult]);

  return { state, removedUrl, startRemoval, cancelRemoval, reprocess, applyEdges, reset };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function yieldToUI(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 10));
}
