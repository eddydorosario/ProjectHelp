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

export interface UseBgRemovalReturn {
  state: BgRemovalState;
  removedUrl: string | null;
  startRemoval: (photoUrl: string) => Promise<void>;
  cancelRemoval: () => void;
  reprocess: (photoUrl: string) => Promise<void>;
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

  const startRemoval = useCallback(async (photoUrl: string) => {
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
      // Stage 1: Prepare
      setStage('preparing');
      await yieldToUI();
      if (cancelledRef.current) return;

      const prepared = await prepareImage(photoUrl, caps.maxDimension);
      if (cancelledRef.current) return;

      // Stage 2: Load worker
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
          reject(new Error('worker-init'));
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
              reject(new Error('image: invalid result blob'))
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
            reject(new Error(msg.error));
          }
        };

        worker.onerror = (e) => {
          clearTimeout(timeoutId);
          worker.terminate();
          workerRef.current = null;
          console.error('[Cover Studio] Worker error:', e.message, e.filename, e.lineno);
          reject(new Error('worker: ' + e.message));
        };

        // Send prepared image to worker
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
      if (msg === 'timeout') setError('timeout');
      else if (msg === 'unsupported') setError('unsupported');
      else if (msg.includes('model') || msg.includes('load')) setError('model-load');
      else if (msg.includes('worker')) setError('worker');
      else if (msg.includes('image')) setError('image');
      else setError('generic');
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

  const reprocess = useCallback(async (photoUrl: string) => {
    revokeOldResult();
    cancelledRef.current = false;
    await startRemoval(photoUrl);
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
