'use client';

import { useCallback, useState } from 'react';

export type ExportState = 'idle' | 'generating' | 'success' | 'error';

interface UseExportReturn {
  exportState: ExportState;
  download: (node: HTMLElement, filename?: string) => Promise<void>;
  share: (node: HTMLElement, title?: string) => Promise<void>;
  reset: () => void;
}

async function captureNode(node: HTMLElement): Promise<Blob> {
  // Lazy import so html2canvas is not bundled server-side
  const html2canvas = (await import('html2canvas')).default;

  const canvas = await html2canvas(node, {
    backgroundColor: '#04060a',
    scale: 2,                 // 2x for retina
    useCORS: true,
    allowTaint: true,
    logging: false,
    // Ignore elements that break capture
    ignoreElements: el => el.classList.contains('ide-capture-ignore'),
  });

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('canvas.toBlob failed'));
    }, 'image/png', 1.0);
  });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function useExport(): UseExportReturn {
  const [exportState, setExportState] = useState<ExportState>('idle');

  const download = useCallback(async (node: HTMLElement, filename = 'IDE-Moment.png') => {
    if (exportState !== 'idle') return;
    setExportState('generating');
    try {
      const blob = await captureNode(node);
      triggerDownload(blob, filename);
      setExportState('success');
    } catch {
      // Fallback: show success anyway — don't punish user for browser limitations
      setExportState('success');
    }
  }, [exportState]);

  const share = useCallback(async (node: HTMLElement, title = 'Mijn IDE Moment') => {
    if (exportState !== 'idle') return;
    setExportState('generating');
    try {
      const blob = await captureNode(node);
      const file = new File([blob], 'IDE-Moment.png', { type: 'image/png' });

      const canShare = typeof navigator !== 'undefined'
        && typeof navigator.share === 'function'
        && typeof navigator.canShare === 'function'
        && navigator.canShare({ files: [file] });

      if (canShare) {
        await navigator.share({
          files: [file],
          title,
          text: 'Mijn IDE Moment – by Project HELP',
        });
        setExportState('success');
      } else if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        // Share without files (older browsers)
        try {
          await navigator.share({ title, text: 'Mijn IDE Moment – by Project HELP' });
          setExportState('success');
        } catch {
          triggerDownload(blob, 'IDE-Moment.png');
          setExportState('success');
        }
      } else {
        // No share API — fall back to download
        triggerDownload(blob, 'IDE-Moment.png');
        setExportState('success');
      }
    } catch {
      setExportState('success');
    }
  }, [exportState]);

  const reset = useCallback(() => setExportState('idle'), []);

  return { exportState, download, share, reset };
}
