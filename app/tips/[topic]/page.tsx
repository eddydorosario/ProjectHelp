'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronLeft, Clock, Check, Link2, MessageCircle } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import BreathingTool from '@/components/daily/BreathingTool';
import SupportTrigger from '@/components/support/SupportTrigger';
import { supabase } from '@/lib/supabase';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/animations';
import { useReducedMotionPreference } from '@/components/helpwall/useReducedMotionPreference';
import type { TipTopic, TipContent } from '@/lib/types';
import { TIP_TOPIC_ICONS, tipAccent, tipTypeMeta, tipDurationLabel } from '@/lib/tips';

export default function TopicPage() {
  const params = useParams<{ topic: string }>();
  const topicSlug = params?.topic;
  const router = useRouter();
  const { t, locale } = usePublicLocale();
  const reducedMotion = useReducedMotionPreference();

  const [topic, setTopic] = useState<TipTopic | null | 'loading'>('loading');
  const [items, setItems] = useState<TipContent[]>([]);
  const [openItem, setOpenItem] = useState<string | null>(null);
  const [tried, setTried] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const detailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      if (!topicSlug) { setTopic(null); return; }
      const { data: topicData } = await supabase
        .from('tip_topics')
        .select('*')
        .eq('slug', topicSlug)
        .maybeSingle();

      const found = (topicData as TipTopic | null);
      if (!found || found.status !== 'published') {
        // Drafts are admin-only — for the public page a draft behaves as missing.
        setTopic(found && found.status === 'draft' ? found : null);
        setItems([]);
        return;
      }
      setTopic(found);
      const { data: itemsData } = await supabase
        .from('tip_content')
        .select('*')
        .eq('topic_id', found.id)
        .order('sort_order');
      setItems(((itemsData as TipContent[]) ?? []).filter(i => i.status === 'published'));
    })();
  }, [topicSlug]);

  const related = useMemo(() => items.slice(0, 4), [items]);

  if (topic === 'loading') {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="w-6 h-6 rounded-full border-2 border-white/15 border-t-help-500 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!topic) {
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

  const Icon = TIP_TOPIC_ICONS[topic.icon];
  const accent = tipAccent(topic.accent_color);
  const typeLabels: Record<string, string> = {
    tip: t('tips.typeTip'),
    exercise: t('tips.typeExercise'),
    challenge: t('tips.typeChallenge'),
    video: t('tips.typeVideo'),
    insight: t('tips.typeInsight'),
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `${topic.title} — ${t('tips.brandTitle')} · Project HELP`;

  const openDetail = (id: string) => {
    setOpenItem(id);
    requestAnimationFrame(() => {
      detailRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  };

  return (
    <AppLayout>
      <PageWrapper>
        {/* ── Hero ────────────────────────────────────────────────────────── */}
        <section className="relative pt-32 pb-10 px-5 sm:px-8 overflow-hidden">
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={reducedMotion ? undefined : { opacity: [0.35, 0.6, 0.35] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,209,0,0.045) 0%, transparent 55%)' }}
          />
          <div className="relative max-w-3xl mx-auto">
            <Link href="/tips" className="inline-flex items-center gap-1.5 text-xs font-body text-white/35 hover:text-white/70 transition-colors mb-6">
              <ChevronLeft className="w-3.5 h-3.5" />
              {t('tips.backToTips')}
            </Link>
            <div className="flex items-center gap-4 mb-4">
              {Icon && (
                <div className={`w-12 h-12 rounded-2xl ${accent.bg} ${accent.border} border flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-6 h-6 ${accent.text}`} />
                </div>
              )}
              <div>
                <h1 className="font-heading font-bold text-3xl sm:text-4xl text-white tracking-tight">{topic.title}</h1>
              </div>
            </div>
            {topic.short_description && (
              <p className="text-white/50 font-body text-sm sm:text-base leading-relaxed">{topic.short_description}</p>
            )}
            {topic.intro_text && (
              <p className="mt-3 text-white/35 font-body text-sm leading-relaxed">{topic.intro_text}</p>
            )}
          </div>
        </section>

        {/* ── Draft notice (admin preview only) ───────────────────────────── */}
        {topic.status === 'draft' && (
          <div className="px-5 sm:px-8 max-w-3xl mx-auto mb-6">
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.05] px-4 py-3 text-amber-400/80 font-body text-xs">
              Concept — dit onderwerp is nog niet gepubliceerd en alleen zichtbaar voor beheerders.
            </div>
          </div>
        )}

        {/* ── Items ───────────────────────────────────────────────────────── */}
        <section className="px-5 sm:px-8 pb-20">
          <div className="max-w-3xl mx-auto space-y-3">
            {items.length === 0 ? (
              <div className="text-center py-14">
                <p className="font-heading font-semibold text-white text-lg">{t('tips.noResultsInTopic')}</p>
              </div>
            ) : (
              items.map((item, idx) => {
                const meta = tipTypeMeta(item.content_type);
                const TypeIcon = meta.icon;
                const isOpen = openItem === item.id;
                const duration = tipDurationLabel(item.duration_minutes);
                return (
                  <motion.div
                    key={item.id}
                    variants={fadeInUp}
                    initial="initial"
                    whileInView="animate"
                    viewport={viewportOnce}
                    transition={{ delay: Math.min(idx * 0.04, 0.3) }}
                  >
                    <div className={`glass rounded-2xl border overflow-hidden transition-colors ${isOpen ? 'border-white/15' : 'border-white/6 hover:border-white/12'}`}>
                      <button
                        onClick={() => (isOpen ? setOpenItem(null) : openDetail(item.id))}
                        className="w-full flex items-center gap-3 p-5 text-left"
                        aria-expanded={isOpen}
                      >
                        <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full border ${meta.color} font-body flex-shrink-0`}>
                          {TypeIcon && <TypeIcon className="w-3 h-3" />}
                          {typeLabels[item.content_type] ?? item.content_type}
                        </span>
                        <span className="font-heading font-semibold text-white text-sm sm:text-base flex-1 leading-snug">
                          {item.title}
                        </span>
                        {duration && (
                          <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-body text-white/25 flex-shrink-0">
                            <Clock className="w-3 h-3" />
                            {duration}
                          </span>
                        )}
                        <ChevronDown className={`w-4 h-4 text-white/30 flex-shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div ref={detailRef} className="px-5 pb-6 pt-1 border-t border-white/5 space-y-5">
                              {item.short_description && (
                                <p className="text-white/55 font-body text-sm leading-relaxed pt-4">{item.short_description}</p>
                              )}

                              {item.full_content && (
                                <div className="text-white/50 font-body text-sm leading-[1.7] whitespace-pre-line">
                                  {item.full_content}
                                </div>
                              )}

                              {/* Interactive breathing exercise */}
                              {item.content_type === 'exercise' && item.exercise_kind === 'breathing' && (
                                <div className="rounded-2xl border border-ocean-500/15 bg-ocean-500/[0.03] p-4">
                                  <BreathingTool autoStart={false} />
                                </div>
                              )}

                              {/* Video (privacy-friendly embed) */}
                              {item.video_url && (
                                <div className="rounded-2xl overflow-hidden border border-white/8 aspect-video">
                                  <iframe
                                    src={item.video_url}
                                    title={item.title}
                                    className="w-full h-full"
                                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    referrerPolicy="strict-origin-when-cross-origin"
                                  />
                                </div>
                              )}

                              {/* Practical steps */}
                              {item.practical_steps?.length > 0 && (
                                <div>
                                  <h4 className="text-[11px] font-medium tracking-[0.2em] uppercase text-white/35 font-body mb-2">
                                    {t('tips.practicalSteps')}
                                  </h4>
                                  <ol className="space-y-2">
                                    {item.practical_steps?.map((step: string, si: number) => (
                                      <li key={si} className="flex gap-3 text-sm font-body text-white/55 leading-relaxed">
                                        <span className="w-5 h-5 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] text-white/50 flex-shrink-0 mt-0.5">
                                          {si + 1}
                                        </span>
                                        {step}
                                      </li>
                                    ))}
                                  </ol>
                                </div>
                              )}

                              {/* Why it helps */}
                              {item.why_it_helps && (
                                <div className={`rounded-xl ${accent.bg} ${accent.border} border p-4`}>
                                  <h4 className={`text-[11px] font-medium tracking-[0.2em] uppercase ${accent.text} font-body mb-1.5`}>
                                    {t('tips.whyItHelps')}
                                  </h4>
                                  <p className="text-white/60 font-body text-sm leading-relaxed">{item.why_it_helps}</p>
                                </div>
                              )}

                              {/* Reflection question */}
                              {item.reflection_question && (
                                <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
                                  <h4 className="text-[11px] font-medium tracking-[0.2em] uppercase text-white/35 font-body mb-1.5">
                                    {t('tips.reflectionLabel')}
                                  </h4>
                                  <p className="text-white/60 font-body text-sm italic leading-relaxed">{item.reflection_question}</p>
                                  <p className="text-white/25 font-body text-[11px] mt-2">
                                    {locale === 'en' ? 'Your answer stays with you — we store nothing.' : 'Je antwoord blijft bij jou — we slaan niets op.'}
                                  </p>
                                </div>
                              )}

                              {/* Source */}
                              {item.source_name && (
                                <p className="text-white/25 font-body text-[11px]">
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
                                </p>
                              )}

                              {/* Actions */}
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <motion.button
                                  whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                                  onClick={() => setTried(prev => ({ ...prev, [item.id]: true }))}
                                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-body font-semibold transition-all ${
                                    tried[item.id]
                                      ? 'bg-help-500/15 border border-help-500/30 text-help-500'
                                      : 'bg-help-500 text-[#050709] hover:bg-help-400'
                                  }`}
                                >
                                  {tried[item.id] && <Check className="w-4 h-4" />}
                                  {tried[item.id] ? t('tips.tried') : t('tips.tryIt')}
                                </motion.button>
                                <a
                                  href={`https://wa.me/?text=${encodeURIComponent(`${item.title} — ${shareUrl}`)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-sm font-body text-white/60 hover:text-white hover:border-white/20 transition-all"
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
                                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/10 text-sm font-body text-white/60 hover:text-white hover:border-white/20 transition-all"
                                >
                                  <Link2 className="w-4 h-4" />
                                  {copied ? t('tips.linkCopied') : t('tips.copyLink')}
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                );
              })
            )}

            {/* Related */}
            {related.length > 1 && (
              <motion.div variants={staggerContainer} initial="initial" whileInView="animate" viewport={viewportOnce} className="pt-10">
                <motion.p variants={fadeInUp} className="text-[11px] font-medium tracking-[0.25em] uppercase text-white/30 font-body mb-4">
                  {t('tips.relatedTopic')}
                </motion.p>
                <motion.ul variants={fadeInUp} className="space-y-2">
                  {related.filter(r => r.id !== openItem).slice(0, 3).map(r => {
                    const meta = tipTypeMeta(r.content_type);
                    const TypeIcon = meta.icon;
                    return (
                      <li key={r.id}>
                        <button
                          onClick={() => openDetail(r.id)}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-white/6 hover:border-white/12 bg-white/[0.015] text-left transition-colors"
                        >
                          {TypeIcon && <TypeIcon className="w-4 h-4 text-white/30 flex-shrink-0" />}
                          <span className="text-sm font-body text-white/60 hover:text-white transition-colors">{r.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </motion.ul>
              </motion.div>
            )}

            {/* Disclaimer + help route */}
            <motion.div variants={fadeInUp} initial="initial" whileInView="animate" viewport={viewportOnce} className="pt-10 space-y-4">
              <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-5">
                <h4 className="font-heading font-semibold text-white text-sm mb-2">{t('tips.disclaimerTitle')}</h4>
                <p className="text-white/40 font-body text-xs leading-relaxed">{t('tips.disclaimer')}</p>
              </div>
              <div className={`rounded-2xl border ${accent.border} ${accent.bg} p-5`}>
                <h4 className={`font-heading font-semibold ${accent.text} text-sm mb-1`}>{t('tips.helpRoute')}</h4>
                <p className="text-white/50 font-body text-xs mb-3">{t('tips.helpRouteText')}</p>
                <button
                  onClick={() => router.push('/praat')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-help-500 text-[#050709] text-sm font-body font-semibold hover:bg-help-400 transition-colors"
                >
                  {t('tips.helpRouteBtn')}
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        <SupportTrigger />
      </PageWrapper>
    </AppLayout>
  );
}
