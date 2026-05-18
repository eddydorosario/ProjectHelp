'use client';

import { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import MoodCheck from '@/components/daily/MoodCheck';
import SupportCardDeck from '@/components/daily/SupportCardDeck';
import BreathingTool from '@/components/daily/BreathingTool';
import MotivationMoment from '@/components/daily/MotivationMoment';
import NightThoughts from '@/components/daily/NightThoughts';
import QuickSupportCTA from '@/components/daily/QuickSupportCTA';
import SupportTrigger from '@/components/support/SupportTrigger';
import { staggerContainer, fadeInUp } from '@/lib/animations';

export default function DagelijksPage() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const heroY       = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);

  const [breathingActive, setBreathingActive] = useState(false);
  const breathRef = useRef<HTMLElement | null>(null);

  const scrollToBreathing = () => {
    const el = document.getElementById('ademhaling');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setBreathingActive(true);
    }
  };

  return (
    <AppLayout>
      <PageWrapper>

        {/* ── Cinematic Hero ─────────────────────────────────────────────── */}
        <section
          ref={heroRef}
          className="relative min-h-[80vh] flex items-end overflow-hidden"
        >
          {/* Background */}
          <motion.div className="absolute inset-0" style={{ y: heroY }}>
            <div className="absolute inset-0 bg-gradient-to-b from-[#030408] via-[#060914] to-[#080a0e]" />

            {/* Calm breathing ambient glow */}
            <motion.div
              className="absolute inset-0"
              animate={{ opacity: [0.5, 0.85, 0.5] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              style={{ background: 'radial-gradient(ellipse at 40% 35%, rgba(59,130,246,0.06) 0%, transparent 60%)' }}
            />
            <motion.div
              className="absolute inset-0"
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
              style={{ background: 'radial-gradient(ellipse at 65% 65%, rgba(249,115,22,0.04) 0%, transparent 55%)' }}
            />

            {/* Very subtle film grain */}
            <div
              className="absolute inset-0 opacity-[0.02] pointer-events-none"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E")`,
                backgroundSize: '180px',
              }}
            />

            <div className="absolute top-0 left-0 right-0 h-20 bg-gradient-to-b from-[#030408] to-transparent" />
          </motion.div>

          {/* Hero content */}
          <motion.div
            style={{ opacity: heroOpacity }}
            className="relative z-10 max-w-5xl mx-auto w-full px-5 sm:px-8 lg:px-10 pt-40 pb-20 sm:pb-28"
          >
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="max-w-2xl"
            >
              {/* Overline */}
              <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-7">
                <div className="h-px w-8 bg-gradient-to-r from-ocean-500/50 to-transparent" />
                <span className="text-xs font-medium tracking-[0.25em] uppercase text-ocean-400/60 font-body">
                  Dagelijkse steun
                </span>
              </motion.div>

              {/* Headline */}
              <motion.h1
                variants={fadeInUp}
                className="font-heading font-bold text-white mb-5"
                style={{ fontSize: 'clamp(2.2rem, 7vw, 4.5rem)', lineHeight: 1.06, letterSpacing: '-0.03em' }}
              >
                Eén moment<br />
                <span style={{
                  background: 'linear-gradient(135deg, #60a5fa 0%, #93c5fd 50%, #f9a8d4 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}>
                  voor jezelf.
                </span>
              </motion.h1>

              {/* Subline */}
              <motion.p
                variants={fadeInUp}
                className="text-white/40 font-body leading-relaxed max-w-md"
                style={{ fontSize: 'clamp(0.95rem, 2vw, 1.05rem)' }}
              >
                Geen grote stappen. Geen to-do's. Alleen een stille ruimte
                waar jij even mag zijn wie je bent.
              </motion.p>

              {/* Entry points */}
              <motion.div
                variants={fadeInUp}
                className="flex flex-wrap gap-3 mt-10"
              >
                {[
                  { label: 'Hoe voel jij je?', href: '#stemming' },
                  { label: 'Ademhaling', href: '#ademhaling', onClick: scrollToBreathing },
                  { label: 'Steunkaarten', href: '#kaarten' },
                ].map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={item.onClick ? (e) => { e.preventDefault(); item.onClick!(); } : undefined}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-white/45 border border-white/8 hover:text-white/75 hover:border-white/18 transition-all duration-200 font-body"
                  >
                    {item.label}
                  </a>
                ))}
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Bottom dissolve */}
          <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#080a0e] to-transparent pointer-events-none z-10" />
        </section>

        {/* ── Mood check ────────────────────────────────────────────────── */}
        <div id="stemming">
          <MoodCheck onBreathingRequest={scrollToBreathing} />
        </div>

        {/* ── Section divider ───────────────────────────────────────────── */}
        <div className="h-px max-w-xs mx-auto bg-gradient-to-r from-transparent via-white/6 to-transparent" />

        {/* ── Support card deck ─────────────────────────────────────────── */}
        <div id="kaarten">
          <SupportCardDeck />
        </div>

        {/* ── Motivation moments ────────────────────────────────────────── */}
        <MotivationMoment />

        {/* ── Breathing tool ────────────────────────────────────────────── */}
        <div id="ademhaling">
          <BreathingTool autoStart={breathingActive} />
        </div>

        {/* ── Quick support CTA ─────────────────────────────────────────── */}
        <QuickSupportCTA />

        {/* ── Night thoughts — always last, feels like end of day ─────── */}
        <NightThoughts />

        {/* ── Floating support pill — visible while scrolling ─────────── */}
        <SupportTrigger
          variant="float-pill"
          label="Wil je even praten?"
          message="Je hoeft het niet groot te maken. Gewoon zeggen wat er is — wij luisteren, zonder oordeel."
        />

      </PageWrapper>
    </AppLayout>
  );
}
