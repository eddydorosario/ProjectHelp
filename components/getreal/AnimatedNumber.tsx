'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { formatNumber } from '@/lib/getreal/calculations';

// Large animated number — counts up when it enters the viewport.
// Respects prefers-reduced-motion (jumps straight to the final value).

interface AnimatedNumberProps {
  value: number | null | undefined;
  format?: 'number' | 'euro';
  decimals?: boolean;
  className?: string;
  duration?: number;
}

export default function AnimatedNumber({ value, format = 'number', decimals, className = '', duration = 1200 }: AnimatedNumberProps) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  const target = value ?? 0;
  const hasValue = value != null && isFinite(value);

  useEffect(() => {
    if (!hasValue) return;
    if (reduceMotion) {
      setDisplay(target);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(target * eased);
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      }
    }, { threshold: 0.3 });

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, hasValue, reduceMotion, duration]);

  const formatted = format === 'euro'
    ? new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR', maximumFractionDigits: decimals ? 2 : 0 }).format(display)
    : formatNumber(display, { decimals });

  return (
    <span ref={ref} className={className}>
      {hasValue ? formatted : '—'}
    </span>
  );
}

export function useCountUp(target: number, active: boolean, duration = 900): number {
  const reduceMotion = useReducedMotion();
  const [value, setValue] = useState(reduceMotion ? target : 0);
  useEffect(() => {
    if (!active) return;
    if (reduceMotion) { setValue(target); return; }
    const start = performance.now();
    let raf: number;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setValue(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, duration, reduceMotion]);
  return value;
}

// Re-export motion so section components can use the same reduced-motion helper
export { motion };
