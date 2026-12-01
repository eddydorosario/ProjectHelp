'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useLocale } from '@/lib/i18n/context';

// Section shell + scroll-reveal used across GET REAL pages.

export function GetRealSection({
  children,
  id,
  className = '',
}: {
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} className={`px-4 sm:px-6 py-14 sm:py-20 ${className}`}>
      <div className="max-w-3xl mx-auto">{children}</div>
    </section>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-semibold tracking-[0.25em] uppercase text-ember-400/90 font-body mb-3">
      {children}
    </p>
  );
}

export function useIsEn() {
  const { locale } = useLocale();
  return locale === 'en';
}

export function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return <>{children}</>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

// Card base — glass like the rest of Project HELP.
export function GetRealCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`glass rounded-2xl border border-white/8 p-5 sm:p-6 ${className}`}>
      {children}
    </div>
  );
}

// Discreet support banner (bottom of module pages).
export function SupportStrip() {
  const { locale } = useLocale();
  const isEn = locale === 'en';
  return (
    <div className="glass rounded-2xl border border-white/8 p-5 sm:p-6 text-sm">
      <p className="font-heading font-semibold text-white/90 mb-1.5">
        {isEn ? 'Need help or curious to learn more?' : 'Hulp nodig of nieuwsgierig naar meer?'}
      </p>
      <p className="text-white/50 leading-relaxed mb-3">
        {isEn
          ? 'GET REAL is an educational prevention tool — not a medical diagnosis. Feel free to talk to someone.'
          : 'GET REAL is een educatieve preventietool — geen medische diagnose. Praat gerust met iemand.'}
      </p>
      <div className="flex flex-wrap gap-2">
        <a href="https://www.ikstopnu.nl/" target="_blank" rel="noopener noreferrer" className="text-ember-400 hover:text-ember-300 underline underline-offset-4 decoration-ember-500/40">
          IkStopNu
        </a>
        <span className="text-white/20">·</span>
        <a href="/praat" className="text-ember-400 hover:text-ember-300 underline underline-offset-4 decoration-ember-500/40">
          {isEn ? 'Talk to Project HELP' : 'Praat met Project HELP'}
        </a>
      </div>
    </div>
  );
}

// Progress dots for module sections.
export function SectionDots({ total, current }: { total: number; current: number }) {
  const { locale } = useLocale();
  return (
    <div className="flex items-center gap-1.5" aria-label={locale === 'en' ? `Section ${current + 1} of ${total}` : `Sectie ${current + 1} van ${total}`}>
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={`h-1.5 rounded-full transition-all duration-500 ${i === current ? 'w-6 bg-ember-500' : i < current ? 'w-1.5 bg-ember-500/50' : 'w-1.5 bg-white/15'}`}
        />
      ))}
    </div>
  );
}
