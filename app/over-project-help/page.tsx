'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import Link from 'next/link';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import SectionContainer from '@/components/layout/SectionContainer';
import GlassCard from '@/components/ui/GlassCard';
import GlowButton from '@/components/ui/GlowButton';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import { useWebsiteContent, cms, type ContentMap } from '@/lib/use-website-content';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath, type Locale } from '@/lib/i18n/config';
import { ArrowRight, Users, BookOpen, Dumbbell, UserCheck, Palette, Calendar, Heart, Sparkles, Target, Shield, MessageCircle, TrendingUp, Chrome as Home, Smile, Zap } from 'lucide-react';

const CMS_KEYS = [
  'over_ons_hero',
  'over_ons_wat_is',
  'over_ons_aanpak',
  'over_ons_jvo',
  'over_ons_waarom',
  'over_ons_samenwerkingen',
  'workshop_cta',
];

// ─────────────────────────────────────────────────────────────
// Data helpers — take t() so labels are translated
// ─────────────────────────────────────────────────────────────

type TFn = (key: string) => string;

// The page supplies translated copy and localized URLs when an English CMS field is empty.
function aboutCms(...args: Parameters<typeof cms>): string {
  return cms(...args) || (args[3] ?? '');
}


function getForWhoCards(t: TFn) {
  return [
    { text: t('about.forWho.card1'), icon: Heart },
    { text: t('about.forWho.card2'), icon: Home },
    { text: t('about.forWho.card3'), icon: Target },
    { text: t('about.forWho.card4'), icon: Users },
    { text: t('about.forWho.card5'), icon: TrendingUp },
  ];
}

function getWhatWeDoCards(t: TFn) {
  return [
    { icon: BookOpen,  label: t('about.whatWeDo.label1'), description: t('about.whatWeDo.desc1') },
    { icon: UserCheck, label: t('about.whatWeDo.label2'), description: t('about.whatWeDo.desc2') },
    { icon: Dumbbell,  label: t('about.whatWeDo.label3'), description: t('about.whatWeDo.desc3') },
    { icon: Smile,     label: t('about.whatWeDo.label4'), description: t('about.whatWeDo.desc4') },
    { icon: Palette,   label: t('about.whatWeDo.label5'), description: t('about.whatWeDo.desc5') },
    { icon: Calendar,  label: t('about.whatWeDo.label6'), description: t('about.whatWeDo.desc6') },
  ];
}

function getApproachSteps(t: TFn) {
  return [
    { number: t('about.approach.step1Num'), title: t('about.approach.step1'), body: t('about.approach.step1Body') },
    { number: t('about.approach.step2Num'), title: t('about.approach.step2'), body: t('about.approach.step2Body') },
    { number: t('about.approach.step3Num'), title: t('about.approach.step3'), body: t('about.approach.step3Body') },
  ];
}

function getWhyWeDoThis(t: TFn) {
  return {
    challenges: [
      { icon: Zap,           label: t('about.why.challenge1') },
      { icon: Target,        label: t('about.why.challenge2') },
      { icon: Users,         label: t('about.why.challenge3') },
      { icon: MessageCircle, label: t('about.why.challenge4') },
      { icon: Heart,         label: t('about.why.challenge5') },
    ],
    goals: [
      t('about.why.goal1'),
      t('about.why.goal2'),
      t('about.why.goal3'),
      t('about.why.goal4'),
    ],
  };
}

function getPartners(t: TFn) {
  return [
    t('about.partners.partner1'),
    t('about.partners.partner2'),
    t('about.partners.partner3'),
    t('about.partners.partner4'),
    t('about.partners.partner5'),
    t('about.partners.partner6'),
  ];
}

// ─────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────

export default function OverProjectHelpPage() {
  const { t, locale, organizationId } = usePublicLocale();
  const { data: cmsData } = useWebsiteContent(CMS_KEYS, organizationId);

  return (
    <AppLayout>
      <PageWrapper>
        <HeroSection cms={cmsData} t={t} locale={locale} />
        <WatIsSection cms={cmsData} t={t} locale={locale} />
        <VoorWieSection t={t} />
        <WatDoenSection t={t} />
        <AanpakSection cms={cmsData} t={t} locale={locale} />
        <JvOSection cms={cmsData} t={t} locale={locale} />
        <WaaromSection cms={cmsData} t={t} locale={locale} />
        <SamenwerkingenSection cms={cmsData} t={t} locale={locale} />
        <WorkshopCTA cms={cmsData} t={t} locale={locale} />
      </PageWrapper>
    </AppLayout>
  );
}

// ─────────────────────────────────────────────────────────────
// 1. Hero
// ─────────────────────────────────────────────────────────────

function HeroSection({ cms: cmsData, t, locale }: { cms: ContentMap; t: TFn; locale: Locale }) {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end start'] });
  const yParallax   = useTransform(scrollYProgress, [0, 1], ['0%', '28%']);
  const opacityFade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section ref={containerRef} className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Background */}
      <motion.div className="absolute inset-0" style={{ y: yParallax }}>
        <div className="absolute inset-0 bg-gradient-to-b from-[#04060a] via-[#080d16] to-[#0a1020]" />
        <div
          className="absolute inset-0 opacity-[0.022]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          }}
        />
        {/* Glow spots */}
        <motion.div
          className="absolute top-0 right-0 w-[75vw] h-[75vh] max-w-[650px]"
          style={{ background: 'radial-gradient(ellipse at top right, rgba(255,209,0,0.06) 0%, transparent 65%)' }}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-0 left-0 w-[65vw] h-[65vh] max-w-[550px]"
          style={{ background: 'radial-gradient(ellipse at bottom left, rgba(59,130,246,0.05) 0%, transparent 65%)' }}
          animate={{ opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
        />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-help-500/12 to-transparent" />
      </motion.div>

      {/* Content */}
      <motion.div
        className="relative z-10 text-center px-5 sm:px-6 max-w-5xl mx-auto w-full"
        style={{ opacity: opacityFade }}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
          className="inline-flex items-center gap-2 mb-8"
        >
          <div className="h-px w-8 bg-help-500/55" />
          <span className="text-xs font-body font-medium tracking-[0.25em] uppercase text-help-500/75">
            {aboutCms(cmsData, 'over_ons_hero', 'subtitle', t('about.hero.subtitle'), locale)}
          </span>
          <div className="h-px w-8 bg-help-500/55" />
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-2 mb-6"
        >
          <motion.h1
            variants={fadeInUp}
            className="font-heading font-bold leading-[1.08] tracking-[-0.025em]"
            style={{ fontSize: 'clamp(2rem, 6.5vw, 5rem)' }}
          >
            <span
              style={{
                background: 'linear-gradient(135deg, #FFD100 0%, #ffe040 50%, #fff176 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textShadow: 'none',
                filter: 'drop-shadow(0 0 32px rgba(255,209,0,0.35))',
              }}
            >
              {aboutCms(cmsData, 'over_ons_hero', 'title', t('about.hero.title'), locale)}
            </span>
          </motion.h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.9 }}
          className="text-white/50 text-base sm:text-lg font-body mb-12 max-w-2xl mx-auto leading-relaxed"
        >
          {aboutCms(cmsData, 'over_ons_hero', 'content', t('about.hero.body'), locale)}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 1.1 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <GlowButton href={aboutCms(cmsData, 'over_ons_hero', 'button_link', localePath('/verborgen-gevechten', locale), locale)} variant="help" size="lg">
            {aboutCms(cmsData, 'over_ons_hero', 'button_text', t('about.hero.ctaPrimary'), locale)}
            <ArrowRight className="w-4 h-4" />
          </GlowButton>
          <GlowButton href={aboutCms(cmsData, 'over_ons_hero', 'button_2_link', localePath('/groei', locale), locale)} variant="ghost" size="lg">
            {aboutCms(cmsData, 'over_ons_hero', 'button_2_text', t('about.hero.ctaSecondary'), locale)}
          </GlowButton>
        </motion.div>
      </motion.div>

      {/* Scroll cue */}
      <motion.div
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        style={{ opacity: opacityFade }}
      >
        <span className="text-[10px] font-body tracking-[0.3em] uppercase text-white/18">{t('aboutPage.scroll')}</span>
        <motion.div
          className="w-px h-8 bg-gradient-to-b from-white/18 to-transparent"
          animate={{ scaleY: [0.4, 1, 0.4], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>

      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#080a0e] to-transparent pointer-events-none" />
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 2. Wat is Project HELP
// ─────────────────────────────────────────────────────────────

function WatIsSection({ cms: cmsData, t, locale }: { cms: ContentMap; t: TFn; locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);

  return (
    <SectionContainer id="wat-is">
      <div ref={ref} className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
        {/* Text */}
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-6">
            <div className="h-px w-8 bg-help-500/50" />
            <span className="text-xs font-medium tracking-[0.2em] uppercase text-help-500/65 font-body">
              {aboutCms(cmsData, 'over_ons_wat_is', 'subtitle', t('about.whatIs.label'), locale)}
            </span>
          </motion.div>
          <motion.h2
            variants={fadeInUp}
            className="font-heading font-bold text-white mb-6"
            style={{ fontSize: 'clamp(1.8rem, 4.5vw, 3rem)', lineHeight: 1.12, letterSpacing: '-0.022em' }}
          >
            {t('about.whatIs.heading1')}<br />
            <span
              style={{
                background: 'linear-gradient(135deg, #FFD100 0%, #ffe040 60%, #fff176 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {t('about.whatIs.heading2')}
            </span>
          </motion.h2>
          <motion.div variants={fadeInUp} className="space-y-4 text-white/55 font-body leading-[1.85]" style={{ fontSize: 'clamp(0.9rem, 2vw, 1.02rem)' }}>
            {aboutCms(cmsData, 'over_ons_wat_is', 'content', locale === 'en' ? t('about.whatIs.body') : '', locale).split('\n\n').filter(Boolean).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </motion.div>
        </motion.div>

        {/* Visual accent */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={isInView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          className="relative hidden lg:flex items-center justify-center"
        >
          <div className="relative w-72 h-72">
            {/* Outer ring */}
            <motion.div
              className="absolute inset-0 rounded-full border border-help-500/12"
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
            />
            {/* Middle ring */}
            <motion.div
              className="absolute inset-6 rounded-full border border-white/5"
              animate={{ rotate: -360 }}
              transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            />
            {/* Center */}
            <div className="absolute inset-12 rounded-full bg-gradient-to-br from-help-500/12 to-transparent border border-help-500/15 flex items-center justify-center">
              <div className="text-center">
                <div className="font-heading font-bold text-help-400 text-3xl leading-tight">{t('aboutPage.jvoLabel')}</div>
                <div className="text-white/30 font-body text-[10px] tracking-[0.2em] uppercase mt-1">{t('aboutPage.projectHelp')}</div>
              </div>
            </div>
            {/* Floating dots */}
            {[0, 72, 144, 216, 288].map((deg, i) => (
              <motion.div
                key={i}
                className="absolute w-1.5 h-1.5 rounded-full bg-help-500/50"
                style={{
                  top: `calc(50% + ${Math.sin((deg * Math.PI) / 180) * 120}px - 3px)`,
                  left: `calc(50% + ${Math.cos((deg * Math.PI) / 180) * 120}px - 3px)`,
                }}
                animate={{ opacity: [0.3, 0.8, 0.3], scale: [0.8, 1.3, 0.8] }}
                transition={{ duration: 3, repeat: Infinity, delay: i * 0.5, ease: 'easeInOut' }}
              />
            ))}
          </div>
          {/* Background glow */}
          <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,209,0,0.06) 0%, transparent 70%)' }} />
        </motion.div>
      </div>
    </SectionContainer>
  );
}

// ─────────────────────────────────────────────────────────────
// 3. Voor wie is Project HELP
// ─────────────────────────────────────────────────────────────

function VoorWieSection({ t }: { t: TFn }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);
  const forWhoCards = getForWhoCards(t);

  return (
    <SectionContainer id="voor-wie" className="relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,209,0,0.03) 0%, transparent 60%)' }} />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />

      <div ref={ref}>
        <motion.div variants={staggerContainer} initial="hidden" animate={isInView ? 'visible' : 'hidden'} className="mb-12">
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
            <div className="h-px w-8 bg-help-500/50" />
            <span className="text-xs font-medium tracking-[0.2em] uppercase text-help-500/65 font-body">{t('about.forWho.label')}</span>
          </motion.div>
          <motion.h2
            variants={fadeInUp}
            className="font-heading font-bold text-white"
            style={{ fontSize: 'clamp(1.8rem, 4.5vw, 3rem)', lineHeight: 1.12, letterSpacing: '-0.022em' }}
          >
            {t('about.forWho.heading1')}<br />
            <span
              style={{
                background: 'linear-gradient(135deg, #FFD100 0%, #ffe040 60%, #fff176 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {t('about.forWho.heading2')}
            </span>
          </motion.h2>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {forWhoCards.map((card, i) => (
            <motion.div key={i} variants={fadeInUp}>
              <div
                className="group relative rounded-2xl border border-white/6 p-6 transition-all duration-400 hover:border-help-500/18"
                style={{ background: 'linear-gradient(160deg, rgba(12,14,18,0.95) 0%, rgba(8,10,14,1) 100%)' }}
              >
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none"
                  style={{ background: 'radial-gradient(ellipse at 30% 30%, rgba(255,209,0,0.04) 0%, transparent 65%)' }}
                />
                <div className="relative z-10 flex items-start gap-4">
                  <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-help-500/8 border border-help-500/14 flex items-center justify-center mt-0.5">
                    <card.icon className="w-4 h-4 text-help-500/70" />
                  </div>
                  <p className="font-body text-white/65 leading-relaxed" style={{ fontSize: 'clamp(0.85rem, 1.8vw, 0.95rem)' }}>
                    {card.text}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </SectionContainer>
  );
}

// ─────────────────────────────────────────────────────────────
// 4. Wat doen wij
// ─────────────────────────────────────────────────────────────

function WatDoenSection({ t }: { t: TFn }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);
  const whatWeDoCards = getWhatWeDoCards(t);

  return (
    <SectionContainer id="wat-doen-wij">
      <div ref={ref}>
        <motion.div variants={staggerContainer} initial="hidden" animate={isInView ? 'visible' : 'hidden'} className="mb-12">
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
            <div className="h-px w-8 bg-ocean-500/50" />
            <span className="text-xs font-medium tracking-[0.2em] uppercase text-ocean-400/65 font-body">{t('about.whatWeDo.label')}</span>
          </motion.div>
          <motion.h2
            variants={fadeInUp}
            className="font-heading font-bold text-white"
            style={{ fontSize: 'clamp(1.8rem, 4.5vw, 3rem)', lineHeight: 1.12, letterSpacing: '-0.022em' }}
          >
            {t('about.whatWeDo.heading1')}<br />
            <span
              style={{
                background: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 50%, #93c5fd 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {t('about.whatWeDo.heading2')}
            </span>
          </motion.h2>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {whatWeDoCards.map((card, i) => (
            <motion.div key={i} variants={fadeInUp}>
              <div
                className="group relative rounded-2xl border border-white/6 p-6 h-full transition-all duration-400 hover:border-ocean-500/18"
                style={{ background: 'linear-gradient(160deg, rgba(10,14,20,0.97) 0%, rgba(8,10,14,1) 100%)' }}
              >
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-400 pointer-events-none"
                  style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(59,130,246,0.06) 0%, transparent 65%)' }}
                />
                <div className="relative z-10">
                  <div className="w-10 h-10 rounded-xl bg-ocean-500/8 border border-ocean-500/14 flex items-center justify-center mb-4">
                    <card.icon className="w-5 h-5 text-ocean-400/70" />
                  </div>
                  <h3 className="font-heading font-semibold text-white mb-2" style={{ fontSize: 'clamp(0.95rem, 2vw, 1.05rem)' }}>
                    {card.label}
                  </h3>
                  <p className="font-body text-white/45 text-sm leading-relaxed">{card.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </SectionContainer>
  );
}

// ─────────────────────────────────────────────────────────────
// 5. Onze aanpak
// ─────────────────────────────────────────────────────────────

function AanpakSection({ cms: cmsData, t, locale }: { cms: ContentMap; t: TFn; locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);
  const approachSteps = getApproachSteps(t);

  return (
    <SectionContainer id="aanpak" className="relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(59,130,246,0.03) 0%, transparent 60%)' }} />

      <div ref={ref}>
        <motion.div variants={staggerContainer} initial="hidden" animate={isInView ? 'visible' : 'hidden'} className="max-w-3xl mx-auto text-center mb-16">
          <motion.div variants={fadeInUp} className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-8 bg-help-500/50" />
            <span className="text-xs font-medium tracking-[0.2em] uppercase text-help-500/65 font-body">{aboutCms(cmsData, 'over_ons_aanpak', 'subtitle', t('about.approach.label'), locale)}</span>
            <div className="h-px w-8 bg-help-500/50" />
          </motion.div>
          <motion.h2
            variants={fadeInUp}
            className="font-heading font-bold text-white mb-5"
            style={{ fontSize: 'clamp(1.8rem, 4.5vw, 3rem)', lineHeight: 1.12, letterSpacing: '-0.022em' }}
          >
            {aboutCms(cmsData, 'over_ons_aanpak', 'title', t('about.approach.heading'), locale)}
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-white/50 font-body leading-relaxed" style={{ fontSize: 'clamp(0.9rem, 2vw, 1.05rem)' }}>
            {aboutCms(cmsData, 'over_ons_aanpak', 'content', t('about.approach.body'), locale)}
          </motion.p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="grid grid-cols-1 sm:grid-cols-3 gap-0 max-w-4xl mx-auto"
        >
          {approachSteps.map((step, i) => (
            <motion.div key={i} variants={fadeInUp} className="relative flex flex-col items-center text-center px-6 py-8">
              {i < approachSteps.length - 1 && (
                <div className="hidden sm:block absolute top-[3.75rem] right-0 w-1/2 h-px bg-gradient-to-r from-white/8 to-transparent translate-x-1/2" />
              )}
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 border border-help-500/18 relative"
                style={{ background: 'linear-gradient(135deg, rgba(255,209,0,0.08) 0%, rgba(255,209,0,0.02) 100%)' }}
              >
                <span className="font-heading font-bold text-help-400/80 text-lg">{step.number}</span>
              </div>
              <h3 className="font-heading font-semibold text-white mb-2" style={{ fontSize: '1.05rem' }}>{step.title}</h3>
              <p className="font-body text-white/45 text-sm leading-relaxed">{step.body}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </SectionContainer>
  );
}

// ─────────────────────────────────────────────────────────────
// 6. JvO identity section
// ─────────────────────────────────────────────────────────────

function JvOSection({ cms: cmsData, t, locale }: { cms: ContentMap; t: TFn; locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);

  return (
    <section className="relative py-20 sm:py-28 overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#080a0e] via-[#090c12] to-[#080a0e]" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(255,209,0,0.04) 0%, transparent 65%)' }}
          animate={{ scale: [1, 1.06, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full opacity-[0.03]" style={{ background: 'radial-gradient(circle, rgba(255,209,0,1) 0%, transparent 70%)', filter: 'blur(40px)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full opacity-[0.03]" style={{ background: 'radial-gradient(circle, rgba(255,255,255,1) 0%, transparent 70%)', filter: 'blur(40px)' }} />
      </div>

      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-help-500/16 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />

      <div className="relative z-10 max-w-3xl mx-auto px-5 sm:px-8 text-center" ref={ref}>
        <motion.div variants={staggerContainer} initial="hidden" animate={isInView ? 'visible' : 'hidden'}>
          <motion.div variants={fadeInUp} className="flex justify-center mb-8">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center border border-help-500/20"
              style={{ background: 'linear-gradient(135deg, rgba(255,209,0,0.10) 0%, rgba(255,209,0,0.02) 100%)' }}
            >
              <Sparkles className="w-5 h-5 text-help-400/75" />
            </div>
          </motion.div>

          <motion.div variants={fadeInUp} className="flex items-center justify-center gap-3 mb-6">
            <div className="h-px w-10 bg-gradient-to-r from-transparent to-help-500/35" />
            <span className="text-xs font-medium tracking-[0.22em] uppercase text-help-500/55 font-body">
              {aboutCms(cmsData, 'over_ons_jvo', 'subtitle', t('about.jvo.label'), locale)}
            </span>
            <div className="h-px w-10 bg-gradient-to-l from-transparent to-help-500/35" />
          </motion.div>

          {aboutCms(cmsData, 'over_ons_jvo', 'content', locale === 'en' ? t('about.jvo.body') : '', locale).split('\n\n').filter(Boolean).map((para, i) => (
            <motion.p
              key={i}
              variants={fadeInUp}
              className={`font-body leading-[1.95] ${i === 0 ? 'text-white/60 mb-6' : 'text-white/50'}`}
              style={{ fontSize: i === 0 ? 'clamp(0.95rem, 2.2vw, 1.1rem)' : 'clamp(0.9rem, 2vw, 1.02rem)' }}
            >
              {para}
            </motion.p>
          ))}

          <motion.div variants={fadeInUp} className="flex flex-wrap items-center justify-center gap-3 mt-10">
            {[t('about.jvo.value1'), t('about.jvo.value2'), t('about.jvo.value3'), t('about.jvo.value4')].map((value) => (
              <span
                key={value}
                className="text-xs font-medium px-3 py-1.5 rounded-full font-body text-help-500/70 border border-help-500/16 bg-help-500/5"
              >
                {value}
              </span>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────
// 7. Waarom doen wij dit
// ─────────────────────────────────────────────────────────────

function WaaromSection({ cms: cmsData, t, locale }: { cms: ContentMap; t: TFn; locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);
  const whyWeDoThis = getWhyWeDoThis(t);

  return (
    <SectionContainer id="waarom">
      <div ref={ref}>
        <motion.div variants={staggerContainer} initial="hidden" animate={isInView ? 'visible' : 'hidden'} className="mb-14">
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
            <div className="h-px w-8 bg-help-500/50" />
            <span className="text-xs font-medium tracking-[0.2em] uppercase text-help-500/65 font-body">
              {aboutCms(cmsData, 'over_ons_waarom', 'subtitle', t('about.why.label'), locale)}
            </span>
          </motion.div>
          <motion.h2
            variants={fadeInUp}
            className="font-heading font-bold text-white"
            style={{ fontSize: 'clamp(1.8rem, 4.5vw, 3rem)', lineHeight: 1.12, letterSpacing: '-0.022em' }}
          >
            {t('about.why.heading1')}<br />
            <span
              style={{
                background: 'linear-gradient(135deg, #FFD100 0%, #ffe040 60%, #fff176 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              {t('about.why.heading2')}
            </span>
          </motion.h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="rounded-2xl border border-white/6 p-7 h-full"
              style={{ background: 'linear-gradient(160deg, rgba(10,12,18,0.97) 0%, rgba(8,10,14,1) 100%)' }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-xl bg-ocean-500/8 border border-ocean-500/14 flex items-center justify-center">
                  <Shield className="w-4 h-4 text-ocean-400/65" />
                </div>
                <h3 className="font-heading font-semibold text-white/80 text-sm tracking-wide uppercase">{t('about.why.challengesHeading')}</h3>
              </div>
              <div className="space-y-3">
                {whyWeDoThis.challenges.map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-white/4 border border-white/6 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-3.5 h-3.5 text-white/35" />
                    </div>
                    <span className="font-body text-white/55 text-sm">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
          >
            <div
              className="rounded-2xl border border-help-500/10 p-7 h-full"
              style={{ background: 'linear-gradient(160deg, rgba(12,11,8,0.97) 0%, rgba(10,9,6,1) 100%)' }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-xl bg-help-500/10 border border-help-500/16 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-help-500/65" />
                </div>
                <h3 className="font-heading font-semibold text-white/80 text-sm tracking-wide uppercase">{t('about.why.goalsHeading')}</h3>
              </div>
              <div className="space-y-3">
                {whyWeDoThis.goals.map((goal) => (
                  <div key={goal} className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-help-500/60 flex-shrink-0" />
                    <span className="font-body text-white/65 text-sm">{goal}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </SectionContainer>
  );
}

// ─────────────────────────────────────────────────────────────
// 8. Samenwerkingen
// ─────────────────────────────────────────────────────────────

function SamenwerkingenSection({ cms: cmsData, t, locale }: { cms: ContentMap; t: TFn; locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);
  const partners = getPartners(t);

  return (
    <SectionContainer id="samenwerkingen" className="relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/6 to-transparent" />
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(255,209,0,0.025) 0%, transparent 65%)' }} />

      <div ref={ref}>
        <motion.div variants={staggerContainer} initial="hidden" animate={isInView ? 'visible' : 'hidden'} className="text-center mb-12">
          <motion.div variants={fadeInUp} className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-8 bg-help-500/50" />
            <span className="text-xs font-medium tracking-[0.2em] uppercase text-help-500/65 font-body">
              {aboutCms(cmsData, 'over_ons_samenwerkingen', 'subtitle', t('about.partners.label'), locale)}
            </span>
            <div className="h-px w-8 bg-help-500/50" />
          </motion.div>
          <motion.h2
            variants={fadeInUp}
            className="font-heading font-bold text-white mb-4"
            style={{ fontSize: 'clamp(1.8rem, 4.5vw, 3rem)', lineHeight: 1.12, letterSpacing: '-0.022em' }}
          >
            {aboutCms(cmsData, 'over_ons_samenwerkingen', 'title', t('about.partners.heading'), locale)}
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-white/45 font-body max-w-xl mx-auto leading-relaxed" style={{ fontSize: 'clamp(0.88rem, 1.8vw, 0.98rem)' }}>
            {aboutCms(cmsData, 'over_ons_samenwerkingen', 'content', t('about.partners.body'), locale)}
          </motion.p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto"
        >
          {partners.map((partner, i) => (
            <motion.div
              key={i}
              variants={fadeInUp}
              className="group relative rounded-2xl border border-white/6 px-6 py-4 transition-all duration-300 hover:border-help-500/18 cursor-default"
              style={{ background: 'linear-gradient(160deg, rgba(12,14,18,0.95) 0%, rgba(8,10,14,1) 100%)' }}
            >
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(255,209,0,0.04) 0%, transparent 70%)' }}
              />
              <span className="relative font-body text-white/55 text-sm group-hover:text-white/75 transition-colors duration-300">{partner}</span>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </SectionContainer>
  );
}

// ─────────────────────────────────────────────────────────────
// 9. Workshop CTA
// ─────────────────────────────────────────────────────────────

function WorkshopCTA({ cms: cmsData, t, locale }: { cms: ContentMap; t: TFn; locale: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, viewportOnce);

  return (
    <section className="relative py-24 sm:py-36 overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#080a0e] via-[#0a1015] to-[#080a0e]" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(255,209,0,0.05) 0%, transparent 65%)' }}
          animate={{ scale: [1, 1.05, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-help-500/18 to-transparent" />

      <div className="relative z-10 max-w-3xl mx-auto px-5 sm:px-8 text-center" ref={ref}>
        <motion.div variants={staggerContainer} initial="hidden" animate={isInView ? 'visible' : 'hidden'}>
          <motion.div variants={fadeInUp} className="flex justify-center mb-8">
            <motion.div
              className="w-14 h-14 rounded-2xl flex items-center justify-center border border-help-500/20"
              style={{ background: 'linear-gradient(135deg, rgba(255,209,0,0.12) 0%, rgba(255,209,0,0.03) 100%)' }}
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Calendar className="w-6 h-6 text-help-400/80" />
            </motion.div>
          </motion.div>

          <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white mb-4" style={{ fontSize: 'clamp(1.8rem, 4.5vw, 3rem)', lineHeight: 1.12, letterSpacing: '-0.022em' }}>
            {aboutCms(cmsData, 'workshop_cta', 'title', t('about.workshopCta.heading'), locale)}
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-white/50 font-body leading-relaxed mb-10 max-w-md mx-auto" style={{ fontSize: 'clamp(0.9rem, 2vw, 1.02rem)' }}>
            {aboutCms(cmsData, 'workshop_cta', 'content', t('about.workshopCta.body'), locale)}
          </motion.p>

          <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <GlowButton href={aboutCms(cmsData, 'workshop_cta', 'button_link', localePath('/contact', locale), locale)} variant="help" size="lg">
              <MessageCircle className="w-5 h-5" />
              {aboutCms(cmsData, 'workshop_cta', 'button_text', t('about.workshopCta.ctaPrimary'), locale)}
            </GlowButton>
            <GlowButton href={aboutCms(cmsData, 'workshop_cta', 'button_2_link', localePath('/groei', locale), locale)} variant="ghost" size="lg">
              {aboutCms(cmsData, 'workshop_cta', 'button_2_text', t('about.workshopCta.ctaSecondary'), locale)}
              <ArrowRight className="w-4 h-4" />
            </GlowButton>
          </motion.div>

          <motion.p variants={fadeInUp} className="mt-10 text-xs text-white/22 font-body">
            {t('about.workshopCta.footer')}
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
