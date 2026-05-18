'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import { supabase } from '@/lib/supabase';

const MOODS = [
  {
    slug: 'overwhelmed',
    label: 'Overweldigd',
    emoji: '🌊',
    color: 'from-blue-900/40 to-blue-950/60',
    border: 'border-blue-500/20',
    active: 'border-blue-400/50 shadow-[0_0_30px_rgba(59,130,246,0.15)]',
    response: 'Het is oké om even te stoppen. Je hoeft dit niet alleen te dragen.',
    suggestion: 'breath',
  },
  {
    slug: 'tired',
    label: 'Moe',
    emoji: '🌙',
    color: 'from-slate-800/40 to-slate-900/60',
    border: 'border-slate-500/20',
    active: 'border-slate-400/50 shadow-[0_0_30px_rgba(148,163,184,0.12)]',
    response: 'Je lichaam vraagt om rust. Luister ernaar — dat is kracht, geen zwakte.',
    suggestion: 'rest',
  },
  {
    slug: 'alone',
    label: 'Alleen',
    emoji: '🕯️',
    color: 'from-amber-900/30 to-amber-950/50',
    border: 'border-amber-500/15',
    active: 'border-amber-400/45 shadow-[0_0_30px_rgba(245,158,11,0.12)]',
    response: 'Eenzaamheid is geen bewijs dat niemand om je geeft. Jij wordt gezien.',
    suggestion: 'none',
  },
  {
    slug: 'lost',
    label: 'Verloren',
    emoji: '🌫️',
    color: 'from-zinc-800/40 to-zinc-900/60',
    border: 'border-zinc-600/20',
    active: 'border-zinc-400/40 shadow-[0_0_30px_rgba(161,161,170,0.1)]',
    response: 'Niet weten waar je naartoe gaat is ook een begin. Eén stap tegelijk.',
    suggestion: 'reflect',
  },
  {
    slug: 'stressed',
    label: 'Gestrest',
    emoji: '⚡',
    color: 'from-orange-900/35 to-orange-950/55',
    border: 'border-orange-500/20',
    active: 'border-orange-400/50 shadow-[0_0_30px_rgba(249,115,22,0.15)]',
    response: 'Stress zegt dat iets belangrijk voor je is. Adem even in. Dan verder.',
    suggestion: 'breath',
  },
  {
    slug: 'hopeful',
    label: 'Hoopvol',
    emoji: '🌅',
    color: 'from-sky-900/30 to-sky-950/50',
    border: 'border-sky-500/20',
    active: 'border-sky-400/50 shadow-[0_0_30px_rgba(14,165,233,0.15)]',
    response: 'Hoop is moedig. Koester het — het is een van je sterkste kanten.',
    suggestion: 'none',
  },
  {
    slug: 'motivated',
    label: 'Gemotiveerd',
    emoji: '🔥',
    color: 'from-ember-900/35 to-ember-950/55',
    border: 'border-ember-500/20',
    active: 'border-ember-400/50 shadow-[0_0_30px_rgba(249,115,22,0.2)]',
    response: 'Gebruik dit moment. Niet perfect, wel vooruit.',
    suggestion: 'none',
  },
  {
    slug: 'calm',
    label: 'Rustig',
    emoji: '🍃',
    color: 'from-emerald-900/30 to-emerald-950/50',
    border: 'border-emerald-500/20',
    active: 'border-emerald-400/45 shadow-[0_0_30px_rgba(16,185,129,0.12)]',
    response: 'Rust is een geschenk. Wees er even helemaal in.',
    suggestion: 'none',
  },
] as const;

type MoodSlug = typeof MOODS[number]['slug'];

interface MoodCheckProps {
  onBreathingRequest?: () => void;
}

export default function MoodCheck({ onBreathingRequest }: MoodCheckProps) {
  const [selected, setSelected] = useState<MoodSlug | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const selectedMood = MOODS.find((m) => m.slug === selected);

  const handleSelect = async (slug: MoodSlug) => {
    setSelected(slug);
    setSubmitted(true);
    // Fire-and-forget anonymous log
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase as any).from('mood_check_results').insert({ mood: slug });
    } catch {
      // silent — user experience is not blocked by analytics
    }
  };

  const handleReset = () => {
    setSelected(null);
    setSubmitted(false);
  };

  return (
    <section className="relative py-20 sm:py-28 overflow-hidden">
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute inset-0"
          animate={{ opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          style={{ background: 'radial-gradient(ellipse at 50% 40%, rgba(59,130,246,0.05) 0%, transparent 65%)' }}
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8">
        {/* Header */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="text-center mb-12"
        >
          <motion.div variants={fadeInUp} className="flex items-center justify-center gap-3 mb-5">
            <div className="h-px w-8 bg-ocean-500/40" />
            <span className="text-xs font-medium tracking-[0.22em] uppercase text-ocean-400/60 font-body">
              Hoe gaat het?
            </span>
            <div className="h-px w-8 bg-ocean-500/40" />
          </motion.div>
          <motion.h2
            variants={fadeInUp}
            className="font-heading font-bold text-white mb-3"
            style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', letterSpacing: '-0.02em' }}
          >
            Hoe voel jij je nu?
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-white/40 font-body text-sm leading-relaxed">
            Geen goed of fout antwoord. Kies gewoon wat het dichtst bij voelt.
          </motion.p>
        </motion.div>

        {/* Mood grid */}
        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4"
            >
              {MOODS.map((mood, i) => (
                <motion.button
                  key={mood.slug}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
                  onClick={() => handleSelect(mood.slug)}
                  className={`
                    relative group rounded-2xl border p-5 text-left transition-all duration-300
                    bg-gradient-to-b ${mood.color} ${mood.border}
                    hover:${mood.active}
                    hover:scale-[1.03] active:scale-[0.98]
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20
                  `}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <div className="text-2xl mb-3 leading-none">{mood.emoji}</div>
                  <div className="font-heading font-semibold text-white text-sm leading-snug">
                    {mood.label}
                  </div>
                </motion.button>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="response"
              initial={{ opacity: 0, y: 32, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
              className="text-center max-w-lg mx-auto"
            >
              {/* Selected mood display */}
              <div className="mb-8">
                <motion.div
                  className="text-5xl mb-4 leading-none"
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                >
                  {selectedMood?.emoji}
                </motion.div>
                <div className="text-white/40 font-body text-xs tracking-[0.2em] uppercase mb-5">
                  {selectedMood?.label}
                </div>
              </div>

              {/* Supportive response */}
              <div className="relative rounded-2xl overflow-hidden mb-8">
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.03) 0%, transparent 70%)' }}
                />
                <div className="relative glass border border-white/8 rounded-2xl px-8 py-8">
                  <p
                    className="font-heading font-semibold text-white leading-snug mb-0"
                    style={{ fontSize: 'clamp(1.1rem, 3vw, 1.4rem)' }}
                  >
                    {selectedMood?.response}
                  </p>
                </div>
              </div>

              {/* Contextual suggestion */}
              {selectedMood?.suggestion === 'breath' && onBreathingRequest && (
                <motion.button
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  onClick={onBreathingRequest}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white/70 border border-white/10 hover:border-white/20 hover:text-white transition-all duration-200 mb-4"
                >
                  <span className="text-base">🫁</span>
                  Doe een ademhalingsmoment
                </motion.button>
              )}

              {/* Reset */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <button
                  onClick={handleReset}
                  className="text-xs text-white/25 font-body hover:text-white/50 transition-colors duration-200 mt-2"
                >
                  Andere stemming kiezen
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
