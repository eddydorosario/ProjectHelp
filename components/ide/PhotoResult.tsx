'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EMOTIONS } from './ide-data';
import type { EmotionKey } from './ide-data';
import { OVERLAY_FRAMES } from './CameraCapture';

interface PhotoResultProps {
  photoDataUrl: string;
  frameIndex: number;
  emotionKey: EmotionKey;
  message: string;
  onRetake: () => void;
  onDone: () => void;
}

type ExportState = 'idle' | 'generating' | 'success';

/* ─── Composite canvas for export ─────────────────────────── */
async function compositeToBlob(
  photoDataUrl: string,
  glow: string,
  glowRgb: string,
  emotion: { emoji: string; label: string },
  message: string,
  frameIndex: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const W = 1080;
    const H = 1920;

    const canvas = document.createElement('canvas');
    canvas.width  = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;

    const img = new Image();
    img.onload = () => {
      // Draw photo scaled to cover
      const scale = Math.max(W / img.width, H / img.height);
      const sw = img.width  * scale;
      const sh = img.height * scale;
      const sx = (W - sw) / 2;
      const sy = (H - sh) / 2;
      ctx.drawImage(img, sx, sy, sw, sh);

      // Apply overlay frame paints
      drawFrameOverlay(ctx, W, H, glow, glowRgb, frameIndex);

      // Top bar — branding
      ctx.font = 'bold 42px -apple-system, Inter, Helvetica, sans-serif';
      ctx.fillStyle = 'rgba(235,243,255,0.95)';
      ctx.fillText('IDE 💙', 60, 100);

      // Emotion pill (top right)
      const pillText = `${emotion.emoji} ${emotion.label}`;
      ctx.font = 'bold 32px -apple-system, Inter, Helvetica, sans-serif';
      const pillW = ctx.measureText(pillText).width + 48;
      const pillX = W - pillW - 60;
      ctx.beginPath();
      ctx.roundRect(pillX, 68, pillW, 52, 26);
      ctx.fillStyle = `rgba(${glowRgb},0.18)`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${glowRgb},0.6)`;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = glow;
      ctx.fillText(pillText, pillX + 24, 103);

      // Quote block (bottom)
      const boxX   = 60;
      const boxW   = W - 120;
      const boxY   = H - 380;
      const boxH   = 300;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 24);
      ctx.fillStyle = 'rgba(4,6,10,0.76)';
      ctx.fill();
      ctx.strokeStyle = `rgba(${glowRgb},0.3)`;
      ctx.lineWidth   = 1.5;
      ctx.stroke();

      // Glow line top of box
      const grad = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.5, glow);
      grad.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.moveTo(boxX + 40, boxY + 1);
      ctx.lineTo(boxX + boxW - 40, boxY + 1);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Quote text (wrapped)
      ctx.font = '500 34px -apple-system, Inter, Helvetica, sans-serif';
      ctx.fillStyle = 'rgba(235,243,255,0.97)';
      const maxW = boxW - 80;
      const words = `"${message}"`.split(' ');
      let line = '';
      let y = boxY + 72;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxW && line) {
          ctx.fillText(line, boxX + 40, y);
          line = word;
          y += 50;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, boxX + 40, y);

      // Brand footer in box
      ctx.font = '500 26px -apple-system, Inter, Helvetica, sans-serif';
      ctx.fillStyle = 'rgba(168,196,255,0.5)';
      ctx.fillText('by Project HELP · projecthelp.nl', boxX + 40, boxY + boxH - 36);

      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error('blob failed'));
      }, 'image/jpeg', 0.92);
    };
    img.onerror = reject;
    img.src = photoDataUrl;
  });
}

function drawFrameOverlay(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  glow: string,
  glowRgb: string,
  frameIndex: number,
) {
  const fi = frameIndex % 5;

  if (fi === 0) {
    // Soft glow
    const rg = ctx.createRadialGradient(W / 2, H, 0, W / 2, H, H * 0.7);
    rg.addColorStop(0, `rgba(${glowRgb},0.22)`);
    rg.addColorStop(1, 'transparent');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
  } else if (fi === 1) {
    // Urban neon — corner glow + lines
    ctx.fillStyle = `rgba(${glowRgb},0.14)`;
    const rg = ctx.createRadialGradient(W * 0.15, H * 0.15, 0, W * 0.15, H * 0.15, W * 0.55);
    rg.addColorStop(0, `rgba(${glowRgb},0.18)`);
    rg.addColorStop(1, 'transparent');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);
    // lines
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.6, 0);
    ctx.strokeStyle = `rgba(${glowRgb},0.9)`; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W, H); ctx.lineTo(W * 0.4, H);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, H * 0.4);
    ctx.stroke();
  } else if (fi === 2) {
    // Cinematic letterbox
    ctx.fillStyle = 'rgba(0,0,0,0.82)';
    ctx.fillRect(0, 0, W, H * 0.1);
    ctx.fillRect(0, H * 0.9, W, H * 0.1);
  } else if (fi === 3) {
    // Celebration — rainbow top stripe + burst
    const rainbow = ctx.createLinearGradient(0, 0, W, 0);
    rainbow.addColorStop(0,   '#FF6B6B');
    rainbow.addColorStop(0.33, '#FFD700');
    rainbow.addColorStop(0.66, '#62acff');
    rainbow.addColorStop(1,    glow);
    ctx.fillStyle = rainbow;
    ctx.fillRect(0, 0, W, 8);
    // burst
    const burst = ctx.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, W * 0.55);
    burst.addColorStop(0, `rgba(${glowRgb},0.15)`);
    burst.addColorStop(1, 'transparent');
    ctx.fillStyle = burst;
    ctx.fillRect(0, 0, W, H);
  } else {
    // Calm — heavy vignette
    const vg = ctx.createRadialGradient(W / 2, H / 2, W * 0.28, W / 2, H / 2, W * 0.72);
    vg.addColorStop(0, 'transparent');
    vg.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  // Universal top+bottom gradient
  const tg = ctx.createLinearGradient(0, 0, 0, H);
  tg.addColorStop(0,    'rgba(4,6,10,0.55)');
  tg.addColorStop(0.18, 'transparent');
  tg.addColorStop(0.72, 'transparent');
  tg.addColorStop(1,    'rgba(4,6,10,0.72)');
  ctx.fillStyle = tg;
  ctx.fillRect(0, 0, W, H);
}

function hexToRgb(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

/* ─── Component ─────────────────────────────────────────── */
export default function PhotoResult({
  photoDataUrl,
  frameIndex,
  emotionKey,
  message,
  onRetake,
  onDone,
}: PhotoResultProps) {
  const emotion     = EMOTIONS.find(e => e.key === emotionKey)!;
  const frame       = OVERLAY_FRAMES[frameIndex % OVERLAY_FRAMES.length];
  const [revealed, setRevealed] = useState(false);
  const [exportState, setExportState] = useState<ExportState>('idle');

  // Cinematic reveal
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 120);
    return () => clearTimeout(t);
  }, []);

  const glowRgb = hexToRgb(emotion.glow.startsWith('#') ? emotion.glow : '#62acff');

  async function getBlob() {
    return compositeToBlob(photoDataUrl, emotion.glow, glowRgb, emotion, message, frameIndex);
  }

  const handleSave = useCallback(async () => {
    if (exportState !== 'idle') return;
    setExportState('generating');
    try {
      const blob = await getBlob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `IDE-Moment-${emotion.label}.jpg`;
      a.click();
      URL.revokeObjectURL(url);
      setExportState('success');
    } catch {
      setExportState('success');
    }
    setTimeout(() => setExportState('idle'), 2800);
  }, [exportState]);

  const handleShare = useCallback(async () => {
    if (exportState !== 'idle') return;
    setExportState('generating');
    try {
      const blob = await getBlob();
      const file = new File([blob], `IDE-Moment-${emotion.label}.jpg`, { type: 'image/jpeg' });

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Mijn IDE Moment', text: 'IDE Moment – by Project HELP' });
      } else if (navigator.share) {
        await navigator.share({ title: 'Mijn IDE Moment', text: 'IDE Moment – by Project HELP' });
      } else {
        // Fallback: download
        const url = URL.createObjectURL(blob);
        const a   = document.createElement('a');
        a.href    = url;
        a.download = `IDE-Moment-${emotion.label}.jpg`;
        a.click();
        URL.revokeObjectURL(url);
      }
      setExportState('success');
    } catch {
      setExportState('success');
    }
    setTimeout(() => setExportState('idle'), 2800);
  }, [exportState]);

  return (
    <div className="ide-photo-result-root">
      {/* ── Full-bleed photo ── */}
      <motion.div
        className="ide-photo-result-photo"
        initial={{ scale: 1.06, filter: 'blur(18px) brightness(0.5)' }}
        animate={revealed ? { scale: 1, filter: 'blur(0px) brightness(1)' } : {}}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photoDataUrl} alt="IDE Moment" className="ide-photo-result-img" />
      </motion.div>

      {/* ── Frame overlay ── */}
      <AnimatePresence>
        {revealed && (
          <motion.div
            className="ide-photo-result-frame"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.55 }}
          >
            {frame.render(emotion.glow, emotion.emoji)}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Glow burst on reveal ── */}
      <AnimatePresence>
        {revealed && (
          <motion.div
            className="ide-photo-reveal-burst"
            style={{ background: `radial-gradient(ellipse 70% 50% at 50% 50%, ${emotion.glow}28 0%, transparent 70%)` }}
            initial={{ scale: 0.4, opacity: 1 }}
            animate={{ scale: 2.2, opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>

      {/* ── Message pill ── */}
      <AnimatePresence>
        {revealed && (
          <motion.div
            className="ide-photo-message-block"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="ide-photo-message-inner"
              style={{ borderColor: `${emotion.glow}44`, boxShadow: `0 0 32px rgba(0,0,0,0.55), 0 0 48px ${emotion.glow}14` }}
            >
              <div
                className="ide-photo-message-glow-line"
                style={{ background: `linear-gradient(90deg, transparent, ${emotion.glow}, transparent)` }}
              />
              <div className="ide-photo-message-top">
                <span className="ide-photo-brand">IDE 💙</span>
                <span className="ide-photo-emotion-tag" style={{ color: emotion.glow, borderColor: `${emotion.glow}55`, background: `${emotion.glow}14` }}>
                  {emotion.emoji} {emotion.label}
                </span>
              </div>
              <p className="ide-photo-quote">"{message}"</p>
              <p className="ide-photo-sub">by Project HELP · projecthelp.nl</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Top controls ── */}
      <AnimatePresence>
        {revealed && (
          <motion.div
            className="ide-photo-topbar"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <button className="ide-photo-topbar-btn" onClick={onRetake}>
              <span>⬅</span> Opnieuw
            </button>
            <div className="ide-photo-topbar-frame-name">{frame.label}</div>
            <button className="ide-photo-topbar-btn" onClick={onDone}>
              Klaar ✓
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Bottom actions ── */}
      <AnimatePresence>
        {revealed && (
          <motion.div
            className="ide-photo-actions"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.button
              className="ide-photo-action-btn ide-photo-share-btn"
              style={{ '--glow': emotion.glow, boxShadow: `0 0 24px ${emotion.glow}30` } as React.CSSProperties}
              whileTap={{ scale: 0.94 }}
              whileHover={{ scale: 1.03 }}
              onClick={handleShare}
              disabled={exportState === 'generating'}
            >
              {exportState === 'generating' ? (
                <motion.span style={{ display: 'inline-block' }} animate={{ rotate: 360 }} transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}>✦</motion.span>
              ) : exportState === 'success' ? '✓' : '📲'}
              <span>{exportState === 'success' ? 'Gedeeld!' : 'Deel'}</span>
            </motion.button>

            <motion.button
              className="ide-photo-action-btn ide-photo-save-btn"
              whileTap={{ scale: 0.94 }}
              whileHover={{ scale: 1.03 }}
              onClick={handleSave}
              disabled={exportState === 'generating'}
            >
              {exportState === 'generating' ? (
                <motion.span style={{ display: 'inline-block' }} animate={{ rotate: 360 }} transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}>✦</motion.span>
              ) : exportState === 'success' ? '✓' : '💾'}
              <span>{exportState === 'success' ? 'Opgeslagen!' : 'Opslaan'}</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Generating overlay ── */}
      <AnimatePresence>
        {exportState === 'generating' && (
          <motion.div
            className="ide-export-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="ide-export-overlay-card"
              initial={{ scale: 0.88, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.span
                className="ide-export-spinner"
                animate={{ rotate: 360 }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
              >✦</motion.span>
              <span className="ide-export-overlay-text">Jouw IDE Moment wordt gemaakt…</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
