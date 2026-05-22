'use client';

import { useEffect, useRef, useCallback, useState } from 'react';

interface UseIdleTimerOptions {
  timeout: number;          // ms before countdown starts
  countdownDuration: number; // ms of visible countdown before reset
  onReset: () => void;
  paused?: boolean;          // suspend timer during exports/camera
}

interface UseIdleTimerReturn {
  secondsLeft: number | null; // null = not counting down yet
  cancel: () => void;         // user touched = cancel countdown
}

export function useIdleTimer({
  timeout,
  countdownDuration,
  onReset,
  paused = false,
}: UseIdleTimerOptions): UseIdleTimerReturn {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const idleRef      = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pausedRef    = useRef(paused);

  pausedRef.current = paused;

  const clearAll = useCallback(() => {
    if (idleRef.current)      clearTimeout(idleRef.current);
    if (countdownRef.current) clearInterval(countdownRef.current);
    idleRef.current      = null;
    countdownRef.current = null;
    setSecondsLeft(null);
  }, []);

  const startCountdown = useCallback(() => {
    if (pausedRef.current) return;
    const secs = Math.ceil(countdownDuration / 1000);
    setSecondsLeft(secs);
    let remaining = secs;
    countdownRef.current = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearAll();
        onReset();
      } else {
        setSecondsLeft(remaining);
      }
    }, 1000);
  }, [countdownDuration, clearAll, onReset]);

  const schedule = useCallback(() => {
    clearAll();
    if (pausedRef.current) return;
    idleRef.current = setTimeout(() => {
      startCountdown();
    }, timeout);
  }, [timeout, clearAll, startCountdown]);

  // Activity listeners
  useEffect(() => {
    if (paused) {
      clearAll();
      return;
    }

    schedule();

    const reset = () => {
      if (pausedRef.current) return;
      clearAll();
      schedule();
    };

    const events = ['pointerdown', 'pointermove', 'keydown', 'scroll', 'touchstart'];
    events.forEach(e => window.addEventListener(e, reset, { passive: true }));

    return () => {
      clearAll();
      events.forEach(e => window.removeEventListener(e, reset));
    };
  }, [paused, schedule, clearAll]);

  const cancel = useCallback(() => {
    clearAll();
    schedule();
  }, [clearAll, schedule]);

  return { secondsLeft, cancel };
}
