'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ChevronLeft, Clock, Check, Link2, MessageCircle, ChevronRight } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import BreathingTool from '@/components/daily/BreathingTool';
import SupportTrigger from '@/components/support/SupportTrigger';
import { supabase } from '@/lib/supabase';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { fadeInUp, viewportOnce } from '@/lib/animations';
import { useReducedMotionPreference } from '@/components/helpwall/useReducedMotionPreference';
import type { TipTopic, TipContent } from '@/lib/types';
import { TIP_TOPIC_ICONS, tipAccent, tipTypeMeta, tipDurationLabel } from '@/lib/tips';

export default function TipDetailPage() {
  const params = useParams<{ topic: string; item: string }>();
  const { topic: topicSlug, item: itemSlug } = params ?? {};
  const { t, locale } = usePublicLocale();
  const reducedMotion = useReducedMotionPreference();

  const [state, setState] = useState<'loading' | 'missing' | { topic: TipTopic; item: TipContent; siblings: TipContent[] }>('loading');
  const [tried, setTried] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    (async () => {
      if (!topicSlug || !itemSlug) { setState('missing'); return; }
      const { data: topicData } = await supabase
        .from('tip_topics')
        .select('*')
        .eq('slug', topicSlug)
        .maybeSingle();
      const topic = topicData as TipTopic | null;
      if (!topic) { setState('missing'); return; }

      const { data: itemData } = await supabase
        .from('tip_content')
        .select('*')
        .eq('topic_id', topic.id)
        .eq('slug', itemSlug)
        .maybeSingle();
      const item = itemData as TipContent | null;
      if (!item || item.status !== 'published') { setState('missing'); return; }

      const { data: siblingsData } = await supabase
        .from('tip_content')
        .select('*')
        .eq('topic_id', topic.id)
        .order('sort_order');
      const siblings = ((siblingsData as TipContent[]) ?? []).filter(i => i.status === 'published' && i.id !== item.id);

      setState({ topic, item, siblings });
    })();
  }, [topicSlug, itemSlug]);

  if (state === 'loading') {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-6 h-6 rounded-full border-2 border-white/15 border-t-help-500 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (state === 'missing') {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center min-h-[70vh] px-5 text-center">
          <h1 className="font-heading font-bold text-2xl text-white">{t('tips.emptyTitle')}</h1>
          <p className="text-white/40 font-body text-sm mt-2">{t('tips.emptyText')}</p>
          <Link href="/tips" className="mt-6 text-sm font-body text-help-500 hover:text-help-400 transition-colors">
            ← {t('tips.backToTips')}
          </Link>
        </div>
      </AppLayout>
    );
  }

  const { topic, item, siblings } = state;
  const meta = tipTypeMeta(item.content_type);
  const TypeIcon = meta.icon;
  const accent = tipAccent(topic.accent_color);
  const duration = tipDurationLabel(item.duration_minutes);
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const typeLabel = t(meta.labelKey) !== meta.labelKey ? t(meta.labelKey) : meta.fallback;

  return (
    <AppLayout>
      <PageWrapper>
        <section className="relative pt-32 pb-10 px-5 sm:px-8 overflow-hidden">
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={reducedMotion ? undefined : { opacity: [0.35, 0.6, 0.35] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,209,0,0.045) 0%, transparent 55%)' }}
          />
          <div className="relative max-w-3xl mx-auto">
            <div className="flex items-center gap-4 text-xs font-body text-white/35 mb-6">
              <Link href="/tips" className="inline-flex items-center gap-1.5 hover:text-white/70 transition-colors">
                <ChevronLeft className="w-3.5 h-3.5" />
                {t('tips.backToTips')}
              </Link>
              <ChevronRight className="w-3 h-3 text-white/15" />
              <Link href={`/tips/${topic.slug}`} className={`hover:${accent.text} transition-colors`}>
                {topic.title}
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full border ${meta.color} font-body`}>
                {TypeIcon && <TypeIcon className="w-3 h-3" />}
                {typeLabel}
              </span>
              {duration && (
                <span className="inline-flex items-center gap-1 text-[10px] font-body text-white/30">
                  <Clock className="w-3 h-3" />
                  {duration}
                </span>
              )}
            </div>

            <motion.h1
              variants={fadeInUp}
              initial="initial"
              animate="animate"
              className="font-heading font-bold text-3xl sm:text-4xl text-white tracking-tight leading-tight"
            >
              {item.title}
            </motion.h1>
            {item.short_description && (
              <motion.p
                variants={fadeInUp}
                initial="initial"
                animate="animate"
                transition={{ delay: 0.1 }}
                className="mt-4 text-white/55 font-body text-sm sm:text-base leading-relaxed"
              >
                {item.short_description}
              </motion.p>
            )}
          </div>
        </section>

        <section className="px-5 sm:px-8 pb-20">
          <div className="max-w-3xl mx-auto space-y-6">
            {item.image_url && (
              <motion.div variants={fadeInUp} initial="initial" whileInView="animate" viewport={viewportOnce}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-full rounded-2xl border border-white/8 object-cover max-h-96"
                />
              </motion.div>
            )}

            {item.full_content && (
              <motion.div
                variants={fadeInUp}
                initial="initial"
                whileInView="animate"
                viewport={viewportOnce}
                className="text-white/55 font-body text-sm sm:text-[15px] leading-[1.8] whitespace-pre-line"
              >
                {item.full_content}
              </motion.div>
            )}

            {item.content_type === 'exercise' && item.exercise_kind === 'breathing' && (
              <motion.div
                variants={fadeInUp}
                initial="initial"
                whileInView="animate"
                viewport={viewportOnce}
                className="rounded-2xl border border-ocean-500/15 bg-ocean-500/[0.03] p-4"
              >
                <BreathingTool autoStart={false} />
              </motion.div>
            )}

            {item.video_url && (
              <motion.div
                variants={fadeInUp}
                initial="initial"
                whileInView="animate"
                viewport={viewportOnce}
                className="rounded-2xl overflow-hidden border border-white/8 aspect-video"
              >
                <iframe
                  src={item.video_url}
                  title={item.title}
                  className="w-full h-full"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </motion.div>
            )}

            {item.practical_steps?.length > 0 && (
              <motion.div variants={fadeInUp} initial="initial" whileInView="animate" viewport={viewportOnce}>
                <h4 className="text-[11px] font-medium tracking-[0.2em] uppercase text-white/35 font-body mb-3">
                  {t('tips.practicalSteps')}
                </h4>
                <ol className="space-y-2.5">
                  {item.practical_steps.map((step: string, si: number) => (
                    <li key={si} className="flex gap-3 text-sm font-body text-white/55 leading-relaxed">
                      <span className="w-5 h-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] text-white/50 flex-shrink-0 mt-0.5">
                        {si + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </motion.div>
            )}

            {item.why_it_helps && (
              <motion.div
                variants={fadeInUp}
                initial="initial"
                whileInView="animate"
                viewport={viewportOnce}
                className={`rounded-2xl ${accent.bg} ${accent.border} border p-5`}
              >
                <h4 className={`text-[11px] font-medium tracking-[0.2em] uppercase ${accent.text} font-body mb-2`}>
                  {t('tips.whyItHelps')}
                </h4>
                <p className="text-white/60 font-body text-sm leading-relaxed">{item.why_it_helps}</p>
              </motion.div>
            )}

            {item.reflection_question && (
              <motion.div
                variants={fadeInUp}
                initial="initial"
                whileInView="animate"
                viewport={viewportOnce}
                className="rounded-2xl border border-white/8 bg-white/[0.02] p-5"
              >
                <h4 className="text-[11px] font-medium tracking-[0.2em] uppercase text-white/35 font-body mb-2">
                  {t('tips.reflectionLabel')}
                </h4>
                <p className="text-white/60 font-body text-sm italic leading-relaxed">{item.reflection_question}</p>
                <p className="text-white/25 font-body text-[11px] mt-2">
                  {locale === 'en' ? 'Your answer stays with you — we store nothing.' : 'Je antwoord blijft bij jou — we slaan niets op.'}
                </p>
              </motion.div>
            )}

            {/* Actions */}
            <motion.div
              variants={fadeInUp}
              initial="initial"
              whileInView="animate"
              viewport={viewportOnce}
              className="flex flex-wrap items-center gap-2"
            >
              <motion.button
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                onClick={() => setTried(true)}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-body font-semibold transition-all ${
                  tried
                    ? 'bg-help-500/15 border border-help-500/30 text-help-500'
                    : 'bg-help-500 text-[#050709] hover:bg-help-400'
                }`}
              >
                {tried && <Check className="w-4 h-4" />}
                {tried ? t('tips.tried') : t('tips.tryIt')}
              </motion.button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${item.title} — ${shareUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/10 text-sm font-body text-white/60 hover:text-white hover:border-white/20 transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                {t('tips.share')}
              </a>
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  } catch { /* clipboard unavailable */ }
                }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/10 text-sm font-body text-white/60 hover:text-white hover:border-white/20 transition-all"
              >
                <Link2 className="w-4 h-4" />
                {copied ? t('tips.linkCopied') : t('tips.copyLink')}
              </button>
            </motion.div>

            {/* Source + review */}
            {item.source_name && (
              <motion.p
                variants={fadeInUp}
                initial="initial"
                whileInView="animate"
                viewport={viewportOnce}
                className="text-white/25 font-body text-[11px]"
              >
                {t('tips.adminSource')}: {item.source_name}
                {item.source_url && (
                  <>
                    {' · '}
                    <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="underline hover:text-white/50 transition-colors">
                      {item.source_url}
                    </a>
                  </>
                )}
                {item.reviewed_at && ` · ${t('tips.adminReviewed')} ${item.reviewed_at}`}
              </motion.p>
            )}

            {/* Related items */}
            {siblings.length > 0 && (
              <motion.div variants={fadeInUp} initial="initial" whileInView="animate" viewport={viewportOnce} className="pt-4">
                <h4 className="text-[11px] font-medium tracking-[0.25em] uppercase text-white/30 font-body mb-3">
                  {t('tips.related')}
                </h4>
                <ul className="space-y-2">
                  {siblings.slice(0, 3).map(r => {
                    const rMeta = tipTypeMeta(r.content_type);
                    const RIcon = rMeta.icon;
                    return (
                      <li key={r.id}>
                        <Link
                          href={`/tips/${topic.slug}/${r.slug}`}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl border border-white/6 hover:border-white/12 bg-white/[0.015] transition-colors group"
                        >
                          {RIcon && <RIcon className="w-4 h-4 text-white/30 flex-shrink-0" />}
                          <span className="text-sm font-body text-white/60 group-hover:text-white transition-colors">{r.title}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-white/20 ml-auto" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            )}

            {/* Disclaimer + help route */}
            <motion.div variants={fadeInUp} initial="initial" whileInView="animate" viewport={viewportOnce} className="pt-4 space-y-4">
              <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
                <h4 className="font-heading font-semibold text-white text-sm mb-2">{t('tips.disclaimerTitle')}</h4>
                <p className="text-white/40 font-body text-xs leading-relaxed">{t('tips.disclaimer')}</p>
              </div>
              <div className={`rounded-2xl border ${accent.border} ${accent.bg} p-5`}>
                <h4 className={`font-heading font-semibold ${accent.text} text-sm mb-1`}>{t('tips.helpRoute')}</h4>
                <p className="text-white/50 font-body text-xs mb-3">{t('tips.helpRouteText')}</p>
                <Link
                  href="/praat"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-help-500 text-[#050709] text-sm font-body font-semibold hover:bg-help-400 transition-colors"
                >
                  {t('tips.helpRouteBtn')}
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        <SupportTrigger />
      </PageWrapper>
    </AppLayout>
  );
}
