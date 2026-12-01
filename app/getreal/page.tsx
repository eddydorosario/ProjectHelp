'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Lock } from 'lucide-react';
import GetRealBar from '@/components/getreal/GetRealBar';
import { useGetRealContent } from '@/lib/getreal/use-content';
import { useLocale } from '@/lib/i18n/context';

export default function GetRealLanding() {
  const reduceMotion = useReducedMotion();
  const { GET_REAL_MODULES } = useGetRealContent();
  const { locale } = useLocale();
  const isEn = locale === 'en';

  const T = isEn
    ? {
        trust: ['Free', 'Anonymous', 'No account needed', 'Based on reliable information'],
        heroSub: 'How much control do you actually have?',
        heroText: 'Some habits seem innocent. Until you discover what they can really do to your body, your head and your future.',
        heroMotto: 'No judgement. No sermon. Just the facts.',
        startCta: 'Start your Reality Check',
        factsCta: 'Discover the facts',
        modulesLabel: 'Prevention modules',
        available: 'Available',
        start: 'Start the module →',
        soon: 'Soon',
        footerNote:
          'GET REAL is an educational prevention platform by Project HELP for young people aged 14 to 27. No medical advice, no diagnosis — but honest information with reliable sources.',
        footerBadges: 'Free · Anonymous · No account needed',
      }
    : {
        trust: ['Gratis', 'Anoniem', 'Geen account nodig', 'Gebaseerd op betrouwbare informatie'],
        heroSub: 'Hoeveel controle heb jij eigenlijk?',
        heroText: 'Sommige gewoontes lijken onschuldig. Totdat je ontdekt wat ze werkelijk met je lichaam, je hoofd en je toekomst kunnen doen.',
        heroMotto: 'Geen oordeel. Geen preek. Gewoon de feiten.',
        startCta: 'Start jouw Reality Check',
        factsCta: 'Ontdek de feiten',
        modulesLabel: 'Preventie-modules',
        available: 'Beschikbaar',
        start: 'Start de module →',
        soon: 'Binnenkort',
        footerNote:
          'GET REAL is een educatief preventieplatform van Project HELP voor jongeren van 14 tot 27. Geen medisch advies, geen diagnose — wel eerlijke informatie met betrouwbare bronnen.',
        footerBadges: 'Gratis · Anoniem · Geen account nodig',
      };

  const available = GET_REAL_MODULES.filter(m => m.status === 'available');
  const soon = GET_REAL_MODULES.filter(m => m.status === 'soon');

  return (
    <>
      <GetRealBar />

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden px-4 sm:px-6 pt-20 sm:pt-28 pb-16">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.10) 0%, transparent 60%)' }}
          aria-hidden
        />
        <div className="relative max-w-4xl mx-auto text-center">
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-[11px] font-semibold tracking-[0.3em] uppercase text-white/40 font-body mb-5"
          >
            Project HELP presents
          </motion.p>

          <motion.h1
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="font-heading font-bold text-display-2xl gradient-text-ember tracking-tight"
          >
            GET REAL.
          </motion.h1>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-4 font-heading font-semibold text-xl sm:text-2xl md:text-3xl text-white"
          >
            {T.heroSub}
          </motion.p>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-5 max-w-xl mx-auto text-white/55 leading-relaxed"
          >
            {T.heroText}
          </motion.p>
          <motion.p
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-2 max-w-xl mx-auto text-white/40 text-sm leading-relaxed"
          >
            {T.heroMotto}
          </motion.p>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link
              href="/getreal/nicotine"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-ember-500 text-charcoal-950 font-heading font-semibold text-base hover:bg-ember-400 transition-colors shadow-lg shadow-ember-900/30"
            >
              {T.startCta}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/getreal/nicotine#feiten"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-white/15 text-white/80 hover:text-white hover:border-white/30 transition-colors text-sm font-medium"
            >
              {T.factsCta}
            </Link>
          </motion.div>

          <motion.ul
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.65 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          >
            {T.trust.map(item => (
              <li key={item} className="text-xs text-white/40 font-medium flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-ember-500/70" aria-hidden />
                {item}
              </li>
            ))}
          </motion.ul>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="mt-10 text-white/30 text-sm font-heading tracking-wide"
          >
            Get real with yourself.
          </motion.p>
        </div>
      </section>

      {/* ── Modules ──────────────────────────────────────────────────── */}
      <section className="px-4 sm:px-6 pb-24">
        <div className="max-w-4xl mx-auto">
          <p className="text-[11px] font-semibold tracking-[0.25em] uppercase text-white/30 font-body mb-5">
            {T.modulesLabel}
          </p>

          <div className="space-y-3">
            {available.map(module => (
              <Link key={module.id} href={module.href ?? '#'} className="block group">
                <motion.article
                  whileHover={reduceMotion ? undefined : { y: -3 }}
                  className="glass rounded-2xl border border-ember-500/20 p-5 sm:p-7 transition-colors hover:border-ember-500/40"
                >
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="font-heading font-bold text-2xl text-ember-500/60">{module.index}</span>
                    <h2 className="font-heading font-bold text-xl sm:text-2xl text-white group-hover:text-ember-400 transition-colors">
                      {module.title}
                    </h2>
                    <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-ember-500/10 border border-ember-500/25 text-ember-400">
                      {T.available}
                    </span>
                  </div>
                  <p className="mt-2 text-white/50 text-sm sm:text-base leading-relaxed max-w-xl">
                    {module.description}
                  </p>
                  <p className="mt-4 text-xs font-medium text-ember-400/90 group-hover:text-ember-300 transition-colors">
                    {T.start}
                  </p>
                </motion.article>
              </Link>
            ))}

            {soon.map(module => (
              <article
                key={module.id}
                aria-disabled
                className="glass rounded-2xl border border-white/6 p-5 sm:p-6 opacity-60 select-none"
              >
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="font-heading font-bold text-xl text-white/25">{module.index}</span>
                  <h2 className="font-heading font-semibold text-lg text-white/45">{module.title}</h2>
                  <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-white/35 inline-flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" />
                    {T.soon}
                  </span>
                </div>
                <p className="mt-1.5 text-white/30 text-sm">{module.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer note ──────────────────────────────────────────────── */}
      <footer className="px-4 sm:px-6 pb-12">
        <div className="max-w-4xl mx-auto glass rounded-2xl border border-white/6 p-5 sm:p-6 text-center">
          <p className="text-white/45 text-sm leading-relaxed">
            {T.footerNote}
          </p>
          <p className="mt-3 text-xs text-white/30">
            {T.footerBadges}
          </p>
        </div>
      </footer>
    </>
  );
}
