'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { EMOTIONS } from './ide-data';
import type { EmotionKey } from './ide-data';

interface CameraCaptureProps {
  emotionKey: EmotionKey;
  message: string;
  onCapture: (dataUrl: string, frameIndex: number) => void;
  onCancel: () => void;
}

/* ──────────────────────────────────────────────────────────
   OVERLAY FRAME DEFINITIONS
   Each frame is a purely CSS/SVG overlay composited on top of
   the live camera preview — no heavy filters.
   ────────────────────────────────────────────────────────── */
export interface OverlayFrame {
  id: number;
  name: string;
  label: string;
  render: (glow: string, emotion: string) => React.ReactNode;
}

export const OVERLAY_FRAMES: OverlayFrame[] = [
  {
    id: 0,
    name: 'soft-glow',
    label: 'Warm Glow',
    render: (glow) => (
      <>
        {/* Radial glow from bottom */}
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 100% 60% at 50% 100%, ${glow}30 0%, transparent 65%)`, pointerEvents: 'none' }} />
        {/* Top dark vignette */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(4,6,10,0.55) 0%, transparent 30%, transparent 68%, rgba(4,6,10,0.72) 100%)', pointerEvents: 'none' }} />
        {/* Soft edge vignette */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 80% at 50% 50%, transparent 45%, rgba(0,0,0,0.5) 100%)', pointerEvents: 'none' }} />
      </>
    ),
  },
  {
    id: 1,
    name: 'urban-neon',
    label: 'Urban Neon',
    render: (glow) => (
      <>
        {/* Top-left neon streak */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: '60%', height: '3px', background: `linear-gradient(90deg, ${glow}, transparent)`, opacity: 0.9, pointerEvents: 'none' }} />
        {/* Bottom-right neon streak */}
        <div style={{ position: 'absolute', bottom: 0, right: 0, width: '60%', height: '3px', background: `linear-gradient(270deg, ${glow}, transparent)`, opacity: 0.9, pointerEvents: 'none' }} />
        {/* Side left strip */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: '3px', height: '40%', background: `linear-gradient(180deg, ${glow}, transparent)`, opacity: 0.8, pointerEvents: 'none' }} />
        {/* Corner glow */}
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 60% 40% at 15% 15%, ${glow}20 0%, transparent 60%)`, pointerEvents: 'none' }} />
        {/* Dark overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(4,6,10,0.5) 0%, transparent 25%, transparent 70%, rgba(4,6,10,0.68) 100%)', pointerEvents: 'none' }} />
      </>
    ),
  },
  {
    id: 2,
    name: 'cinematic',
    label: 'Cinematic',
    render: (_glow) => (
      <>
        {/* Letterbox bars */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '10%', background: 'rgba(0,0,0,0.82)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '10%', background: 'rgba(0,0,0,0.82)', pointerEvents: 'none' }} />
        {/* Subtle film grain gradient */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 90% 70% at 50% 45%, transparent 40%, rgba(0,0,0,0.38) 100%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 10%, rgba(10,5,5,0.12) 50%, transparent 90%)', pointerEvents: 'none' }} />
      </>
    ),
  },
  {
    id: 3,
    name: 'celebration',
    label: 'Celebration',
    render: (glow) => (
      <>
        {/* Burst from center */}
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 70% 60% at 50% 42%, ${glow}18 0%, transparent 65%)`, pointerEvents: 'none' }} />
        {/* Rainbow top edge */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: `linear-gradient(90deg, #FF6B6B, #FFD700, #62acff, ${glow}, #FF6B6B)`, opacity: 0.85, pointerEvents: 'none' }} />
        {/* Dark vignette */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(4,6,10,0.45) 0%, transparent 22%, transparent 72%, rgba(4,6,10,0.65) 100%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 75% 75% at 50% 50%, transparent 42%, rgba(0,0,0,0.42) 100%)', pointerEvents: 'none' }} />
      </>
    ),
  },
  {
    id: 4,
    name: 'calm',
    label: 'Calm Mood',
    render: (glow) => (
      <>
        {/* Very soft desaturating wash */}
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(160deg, ${glow}14 0%, transparent 50%, ${glow}0a 100%)`, pointerEvents: 'none' }} />
        {/* Heavy top+bottom fade */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(4,6,10,0.68) 0%, transparent 35%, transparent 62%, rgba(4,6,10,0.78) 100%)', pointerEvents: 'none' }} />
        {/* Strong edge vignette */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 65% 65% at 50% 50%, transparent 30%, rgba(0,0,0,0.58) 100%)', pointerEvents: 'none' }} />
      </>
    ),
  },
];

/* ──────────────────────────────────────────────────────────
   COMPONENT
   ────────────────────────────────────────────────────────── */
export default function CameraCapture({ emotionKey, message, onCapture, onCancel }: CameraCaptureProps) {
  const emotion   = EMOTIONS.find(e => e.key === emotionKey)!;
  const videoRef  = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [frameIdx, setFrameIdx]     = useState(0);
  const [ready, setReady]           = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [flashActive, setFlashActive] = useState(false);
  const [showMessage, setShowMessage] = useState(true);

  const frame = OVERLAY_FRAMES[frameIdx % OVERLAY_FRAMES.length];

  /* Start / restart camera */
  const startCamera = useCallback(async (facing: 'user' | 'environment') => {
    setReady(false);
    setError(null);

    // Stop any existing stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setReady(true);
      }
    } catch {
      setError('Camera niet toegankelijk. Geef toestemming en probeer opnieuw.');
    }
  }, []);

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, [facingMode, startCamera]);

  function switchCamera() {
    setFacingMode(m => m === 'user' ? 'environment' : 'user');
  }

  function capture() {
    const video  = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !ready) return;

    // Flash effect
    setFlashActive(true);
    setTimeout(() => setFlashActive(false), 350);

    // Draw frame to canvas
    const W = video.videoWidth  || 1080;
    const H = video.videoHeight || 1920;
    canvas.width  = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;

    if (facingMode === 'user') {
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, W, H);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    onCapture(dataUrl, frameIdx);
  }

  function nextFrame() {
    setFrameIdx(i => (i + 1) % OVERLAY_FRAMES.length);
  }

  return (
    <div className="ide-camera-root">
      {/* VIDEO FEED */}
      <video
        ref={videoRef}
        className="ide-camera-video"
        autoPlay
        playsInline
        muted
        style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
      />

      {/* OVERLAY FRAME */}
      <div className="ide-camera-overlay">
        <AnimatePresence mode="wait">
          <motion.div
            key={frame.id}
            className="ide-camera-frame"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            {frame.render(emotion.glow, emotion.emoji)}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* FLASH */}
      <AnimatePresence>
        {flashActive && (
          <motion.div
            className="ide-camera-flash"
            initial={{ opacity: 0.9 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          />
        )}
      </AnimatePresence>

      {/* TOP BAR */}
      <div className="ide-camera-topbar">
        <button className="ide-camera-btn-ghost" onClick={onCancel}>✕</button>
        <div className="ide-camera-frame-label">
          <span>{frame.label}</span>
          <button className="ide-camera-frame-next" onClick={nextFrame}>→</button>
        </div>
        <button className="ide-camera-btn-ghost" onClick={() => setShowMessage(v => !v)}>
          {showMessage ? '💬' : '🔇'}
        </button>
      </div>

      {/* MESSAGE OVERLAY — toggleable */}
      <AnimatePresence>
        {showMessage && (
          <motion.div
            className="ide-camera-message"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.35 }}
          >
            <div className="ide-camera-message-pill" style={{ borderColor: `${emotion.glow}66`, background: `rgba(4,6,10,0.72)` }}>
              <span className="ide-camera-message-emoji">{emotion.emoji}</span>
              <span className="ide-camera-message-text">"{message}"</span>
            </div>
            <div className="ide-camera-message-brand">
              <Image src="/Logo_ide copy copy.png" alt="IDE" width={64} height={36} className="ide-camera-brand-img" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BOTTOM CONTROLS */}
      <div className="ide-camera-controls">
        {/* Frame picker dots */}
        <div className="ide-camera-frame-dots">
          {OVERLAY_FRAMES.map((f, i) => (
            <button
              key={f.id}
              className="ide-camera-frame-dot"
              onClick={() => setFrameIdx(i)}
              style={{
                background: i === frameIdx ? emotion.glow : 'rgba(255,255,255,0.28)',
                transform: i === frameIdx ? 'scale(1.3)' : 'scale(1)',
              }}
              aria-label={f.label}
            />
          ))}
        </div>

        {/* Capture row */}
        <div className="ide-camera-capture-row">
          {/* Switch camera */}
          <motion.button
            className="ide-camera-side-btn"
            whileTap={{ scale: 0.88 }}
            onClick={switchCamera}
            aria-label="Camera wisselen"
          >
            <span style={{ fontSize: '1.3rem' }}>🔄</span>
          </motion.button>

          {/* Main capture button */}
          <motion.button
            className="ide-camera-shutter"
            style={{
              boxShadow: ready ? `0 0 0 4px ${emotion.glow}44, 0 0 32px ${emotion.glow}30` : undefined,
            }}
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            onClick={capture}
            disabled={!ready}
            aria-label="Foto maken"
          >
            <div
              className="ide-camera-shutter-inner"
              style={{ background: ready ? emotion.glow : 'rgba(255,255,255,0.3)' }}
            />
          </motion.button>

          {/* Placeholder to balance layout */}
          <div className="ide-camera-side-btn" style={{ opacity: 0, pointerEvents: 'none' }} />
        </div>
      </div>

      {/* ERROR STATE */}
      {error && (
        <div className="ide-camera-error">
          <p>{error}</p>
          <button className="ide-btn-primary" onClick={() => startCamera(facingMode)}>Opnieuw proberen</button>
          <button className="ide-btn-ghost" onClick={onCancel}>Terug</button>
        </div>
      )}

      {/* Loading state */}
      {!ready && !error && (
        <div className="ide-camera-loading">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
            style={{ fontSize: '2rem', display: 'inline-block' }}
          >✦</motion.div>
          <p>Camera openen…</p>
        </div>
      )}

      {/* Hidden canvas for capture */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
}
