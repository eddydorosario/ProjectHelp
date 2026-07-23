'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, Loader as Loader2 } from 'lucide-react';
import { usePublicLocale } from '@/hooks/usePublicLocale';

interface CinematicVideoPlayerProps {
  videoUrl: string;
  title: string;
  posterImage?: string | null;
}

function formatTime(s: number): string {
  if (!isFinite(s) || isNaN(s)) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export default function CinematicVideoPlayer({ videoUrl, title, posterImage }: CinematicVideoPlayerProps) {
  const { t } = usePublicLocale();
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [started, setStarted] = useState(false);

  // Show/hide controls
  const showControlsTemporarily = useCallback(() => {
    setShowControls(true);
    if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
    if (playing) {
      controlsTimerRef.current = setTimeout(() => setShowControls(false), 3000);
    }
  }, [playing]);

  useEffect(() => {
    return () => { if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current); };
  }, []);

  useEffect(() => {
    if (!playing) { setShowControls(true); if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current); }
    else { controlsTimerRef.current = setTimeout(() => setShowControls(false), 3000); }
  }, [playing]);

  // Fullscreen change listener
  useEffect(() => {
    const handler = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play(); setStarted(true); } else { v.pause(); }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      try { await containerRef.current.requestFullscreen(); } catch { /* noop */ }
    } else {
      try { await document.exitFullscreen(); } catch { /* noop */ }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const t = parseFloat(e.target.value);
    v.currentTime = t;
    setCurrentTime(t);
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    setCurrentTime(v.currentTime);
    if (v.buffered.length > 0) setBuffered(v.buffered.end(v.buffered.length - 1));
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;
  const bufferedPct = duration ? (buffered / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      className="relative w-full rounded-2xl overflow-hidden bg-black select-none"
      style={{ aspectRatio: '16/9' }}
      onMouseMove={showControlsTemporarily}
      onMouseEnter={() => { setHovered(true); showControlsTemporarily(); }}
      onMouseLeave={() => { setHovered(false); if (playing) setShowControls(false); }}
      onTouchStart={showControlsTemporarily}
    >
      {/* Ambient glow behind player */}
      <motion.div
        className="absolute -inset-2 pointer-events-none z-0 rounded-3xl"
        animate={{ opacity: hovered ? 1 : 0.4 }}
        transition={{ duration: 0.5 }}
        style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(249,115,22,0.12) 0%, transparent 70%)', filter: 'blur(20px)' }}
      />

      {/* Video element */}
      <video
        ref={videoRef}
        src={videoUrl}
        poster={posterImage || undefined}
        preload="metadata"
        playsInline
        muted={muted}
        className="absolute inset-0 w-full h-full object-cover z-10"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => { setPlaying(false); setShowControls(true); }}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={() => { if (videoRef.current) setDuration(videoRef.current.duration); }}
        onWaiting={() => setLoading(true)}
        onCanPlay={() => setLoading(false)}
        onClick={togglePlay}
        style={{ cursor: showControls ? 'pointer' : 'none' }}
      />

      {/* Film grain overlay */}
      <div
        className="absolute inset-0 z-10 opacity-[0.025] pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`,
          backgroundSize: '160px',
        }}
      />

      {/* Cinematic letterbox bars */}
      <div className="absolute top-0 left-0 right-0 z-20 pointer-events-none" style={{ height: '4%', background: 'rgba(0,0,0,0.75)' }} />
      <div className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none" style={{ height: '4%', background: 'rgba(0,0,0,0.75)' }} />

      {/* Loading spinner */}
      <AnimatePresence>
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
            <Loader2 className="w-10 h-10 text-white/50 animate-spin" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Big centre play overlay — only before first play */}
      <AnimatePresence>
        {!started && !playing && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            className="absolute inset-0 z-30 flex items-center justify-center cursor-pointer"
            onClick={togglePlay}
          >
            <motion.div className="relative flex items-center justify-center" whileHover={{ scale: 1.08 }}>
              <motion.div
                className="absolute rounded-full"
                animate={{ scale: [1, 1.35, 1], opacity: [0.35, 0, 0.35] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                style={{ width: 96, height: 96, border: '1.5px solid rgba(255,255,255,0.18)' }}
              />
              <div className="absolute rounded-full" style={{ width: 74, height: 74, border: '1px solid rgba(255,255,255,0.10)' }} />
              <div
                className="relative w-16 h-16 rounded-full flex items-center justify-center"
                style={{
                  background: 'radial-gradient(circle at 40% 38%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.07) 100%)',
                  border: '1px solid rgba(255,255,255,0.22)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  boxShadow: '0 8px 40px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.14)',
                }}
              >
                <Play className="w-6 h-6 text-white fill-white translate-x-0.5" strokeWidth={0} />
              </div>
            </motion.div>
            <div className="absolute bottom-[12%] text-white/30 font-body text-xs tracking-[0.22em] uppercase pointer-events-none select-none">
              {t('cinematicVideo.tapToWatch')}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls overlay */}
      <AnimatePresence>
        {(showControls && started) && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 z-40 flex flex-col justify-end pointer-events-none"
            style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.25) 35%, transparent 65%)' }}
          >
            {/* Title bar */}
            <div className="px-4 pb-1 pt-2 pointer-events-none">
              <p className="text-white/40 font-body text-xs tracking-[0.16em] uppercase truncate">{title}</p>
            </div>

            {/* Progress bar */}
            <div className="px-4 pb-2 pointer-events-auto">
              <div className="relative h-1 rounded-full bg-white/15 overflow-visible cursor-pointer group/seek" style={{ touchAction: 'none' }}>
                {/* Buffered */}
                <div className="absolute inset-y-0 left-0 rounded-full bg-white/20" style={{ width: `${bufferedPct}%` }} />
                {/* Played */}
                <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-ember-500 to-ember-400" style={{ width: `${progress}%` }} />
                {/* Thumb */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-md opacity-0 group-hover/seek:opacity-100 transition-opacity"
                  style={{ left: `calc(${progress}% - 6px)` }}
                />
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  step={0.1}
                  value={currentTime}
                  onChange={handleSeek}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
                />
              </div>
            </div>

            {/* Buttons row */}
            <div className="flex items-center gap-2 px-4 pb-4 pointer-events-auto">
              {/* Play/pause */}
              <button onClick={togglePlay} className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors flex-shrink-0">
                {playing ? <Pause className="w-4 h-4 fill-white" strokeWidth={0} /> : <Play className="w-4 h-4 fill-white translate-x-0.5" strokeWidth={0} />}
              </button>

              {/* Time */}
              <span className="text-white/50 font-body text-xs tabular-nums ml-1 flex-shrink-0">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>

              <div className="flex-1" />

              {/* Mute */}
              <button onClick={toggleMute} className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors flex-shrink-0">
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              {/* Fullscreen */}
              <button onClick={toggleFullscreen} className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors flex-shrink-0">
                {fullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
