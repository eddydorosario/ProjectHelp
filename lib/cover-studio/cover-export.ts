'use client';

/**
 * Cover Studio export utilities — Phase 6.1
 *
 * Renders the live preview DOM node to a 1920x1080 canvas using html2canvas,
 * then provides download (PNG/JPG) and upload-to-Media-Library flows.
 *
 * The Media Library upload reuses the exact same architecture as the existing
 * admin media page: uploads to the `images` Supabase Storage bucket and inserts
 * a row into the `media_library` table. No new buckets, no new tables, no
 * duplicate upload logic.
 */

import { supabase } from '@/lib/supabase';

export type ExportStage = 'idle' | 'preparing' | 'rendering' | 'uploading' | 'completed' | 'error';
export type ExportFormat = 'png' | 'jpg';

export interface MediaUploadResult {
  url: string;
  mediaId: string;
}

// ─── Render ──────────────────────────────────────────────────────────────────

/**
 * Render a DOM node to a 1920x1080 canvas.
 * The node must be the CoverPreview root — it uses container queries (cqw)
 * so we render at the exact 1920px width to get correct cqw math.
 *
 * Safe guides, editor helpers, drag handles, and selection outlines are
 * excluded by passing showSafeGuides=false before capture.
 */
export async function renderCover(node: HTMLElement): Promise<HTMLCanvasElement> {
  const html2canvas = (await import('html2canvas')).default;

  // Temporarily set the node to exact 1920x1080 for pixel-perfect capture
  const originalWidth = node.style.width;
  const originalMaxWidth = node.style.maxWidth;
  const originalAspect = node.style.aspectRatio;

  node.style.width = '1920px';
  node.style.maxWidth = '1920px';
  node.style.aspectRatio = '16 / 9';

  // Wait a frame for layout to settle
  await new Promise(r => requestAnimationFrame(r));
  await new Promise(r => requestAnimationFrame(r));

  try {
    const canvas = await html2canvas(node, {
      backgroundColor: '#04060a',
      scale: 1,                  // node is already 1920px — no upscaling needed
      useCORS: true,
      allowTaint: true,
      logging: false,
      width: 1920,
      height: 1080,
      windowWidth: 1920,
      windowHeight: 1080,
    });

    return canvas;
  } finally {
    // Restore original styles
    node.style.width = originalWidth;
    node.style.maxWidth = originalMaxWidth;
    node.style.aspectRatio = originalAspect;
  }
}

/**
 * Convert a canvas to a Blob in the specified format.
 */
export function canvasToBlob(canvas: HTMLCanvasElement, format: ExportFormat): Promise<Blob> {
  const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
  const quality = format === 'jpg' ? 0.92 : 1.0;

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      blob => blob ? resolve(blob) : reject(new Error('canvas.toBlob failed')),
      mimeType,
      quality,
    );
  });
}

// ─── Download ─────────────────────────────────────────────────────────────────

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadCover(node: HTMLElement, format: ExportFormat, filename?: string): Promise<void> {
  const canvas = await renderCover(node);
  const blob = await canvasToBlob(canvas, format);
  const ext = format === 'png' ? 'png' : 'jpg';
  const name = filename ?? `cover-${Date.now()}.${ext}`;
  downloadBlob(blob, name);
}

// ─── Upload to Media Library ──────────────────────────────────────────────────

/**
 * Upload a rendered cover to the existing Media Library.
 *
 * This mirrors the exact flow from app/admin/media/page.tsx:
 *   1. Upload the file to the `images` Supabase Storage bucket
 *   2. Get the public URL
 *   3. Insert a row into the `media_library` table with type, title, file_url, etc.
 *
 * No new buckets, no new tables, no duplicate architecture.
 */
export async function uploadToMediaLibrary(
  blob: Blob,
  title: string,
): Promise<MediaUploadResult> {
  const ext = blob.type === 'image/png' ? 'png' : 'jpg';
  const filename = `cover-studio/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  // Step 1: Upload to the existing `images` bucket
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: uploadData, error: uploadError } = await (supabase as any).storage
    .from('images')
    .upload(filename, blob, {
      cacheControl: '3600',
      upsert: false,
      contentType: blob.type,
    });

  if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

  // Step 2: Get the public URL
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: urlData } = (supabase as any).storage
    .from('images')
    .getPublicUrl(uploadData.path);

  const fileUrl = urlData.publicUrl;

  // Step 3: Insert a row into the existing `media_library` table
  // This matches the exact payload shape from app/admin/media/page.tsx
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: mediaRow, error: dbError } = await (supabase as any)
    .from('media_library')
    .insert({
      type: 'image',
      title: title || 'Cover Studio export',
      file_url: fileUrl,
      thumbnail_url: fileUrl,
      size_bytes: blob.size,
      url: fileUrl,
      filename: filename,
    })
    .select('id')
    .single();

  if (dbError) throw new Error(`Database insert failed: ${dbError.message}`);

  return {
    url: fileUrl,
    mediaId: mediaRow.id,
  };
}

// ─── Story integration ───────────────────────────────────────────────────────

/**
 * Attach a media URL as the cover image of an existing story.
 *
 * Stories store cover_image as a plain URL string (no FK to media_library),
 * so we just update the stories table directly.
 */
export async function attachCoverToStory(storyId: string, coverUrl: string): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('stories')
    .update({ cover_image: coverUrl, updated_at: new Date().toISOString() })
    .eq('id', storyId);

  if (error) throw new Error(`Story update failed: ${error.message}`);
}
