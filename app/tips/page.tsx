'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import { supabase } from '@/lib/supabase';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { staggerContainer, fadeInUp, viewportOnce } from '@/lib/animations';
import type { TipTopic, TipContent } from '@/lib/types';
import { TIP_TOPIC_ICONS, tipAccent } from '@/lib/tips';
import TipCard from '@/components/tips/TipCard';

export default function TipsOverviewPage() {
  const { t } = usePublicLocale();
  const [topics, setTopics] = useState<TipTopic[]>([]);
  const [items, setItems] = useState<TipContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [{ data: topicsData }, { data: itemsData }] = await Promise.all([
        supabase.from('tip_topics').select('*').order('sort_order'),
        supabase.from('tip_content')
          .select('*, topic:tip_topics(*)')
          .order('sort_order'),
      ]);
      setTopics((topicsData as TipTopic[]) ?? []);
      setItems((itemsData as TipContent[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const publishedTopics = useMemo(() => topics.filter(tp => tp.status === 'published'), [topics]);
  const featured = useMemo(() => items.find(i => i.featured && i.status === 'published') ?? null, [items]);
  const latest = useMemo(
    () => items.filter(i => i.status === 'published' && !i.featured).slice(0, 4),
    [items]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(i => {
      if (i.status !== 'published') return false;
      if (activeTopic && i.topic_id !== activeTopic) return false;
      if (activeType && i.content_type !== activeType) return false;
      if (!q) return true;
      const topicTitle = i.topic?.title?.toLowerCase() ?? '';
      return (
        i.title.toLowerCase().includes(q) ||
        (i.short_description ?? '').toLowerCase().includes(q) ||
        (i.full_content ?? '').toLowerCase().includes(q) ||
        topicTitle.includes(q)
      );
    });
  }, [items, query, activeTopic, activeType]);

  const typeLabels: Record<string, string> = {
    tip: t('tips.typeTip'),
    exercise: t('tips.typeExercise'),
    challenge: t('tips.typeChallenge'),
    video: t('tips.typeVideo'),
    insight: t('tips.typeInsight'),
  };

  const searching = query.trim() !== '' || activeTopic !== null || activeType !== null;

  return (
    <AppLayout>
      <PageWrapper>
        {/* ── Hero ────────────────────────────────────────────────────────── */}
        <section className="relative pt-32 pb-12 px-5 sm:px-8 overflow-hidden">
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{ opacity: [0.4, 0.7, 0.4] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(255,209,0,0.05) 0%, transparent 55%)' }}
          />
          <div className="relative max-w-6xl mx-auto text-center">
            <motion.p
              variants={fadeInUp}
              initial="initial"
              animate="animate"
              className="text-[11px] font-medium tracking-[0.25em] uppercase text-help-500/80 font-body mb-4"
            >
              Project HELP
            </motion.p>
            <motion.h1
              variants={fadeInUp}
              initial="initial"
              animate="animate"
              transition={{ delay: 0.08 }}
              className="font-heading font-bold text-4xl sm:text-5xl md:text-6xl text-white tracking-tight"
            >
              {t('tips.brandTitle')}
            </motion.h1>
            <motion.p
              variants={fadeInUp}
              initial="initial"
              animate="animate"
              transition={{ delay: 0.16 }}
              className="mt-3 text-lg sm:text-xl text-ember-400/90 font-body font-medium"
            >
              {t('tips.brandSubtitle')}
            </motion.p>
            <motion.p
              variants={fadeInUp}
              initial="initial"
              animate="animate"
              transition={{ delay: 0.24 }}
              className="mt-5 max-w-xl mx-auto text-white/50 font-body text-sm sm:text-base leading-relaxed"
            >
              {t('tips.intro')}
            </motion.p>

            {/* Search */}
            <motion.div
              variants={fadeInUp}
              initial="initial"
              animate="animate"
              transition={{ delay: 0.32 }}
              className="mt-8 max-w-md mx-auto relative"
            >
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={t('tips.searchPlaceholder')}
                className="w-full glass rounded-2xl pl-11 pr-10 py-3.5 text-white font-body text-sm placeholder:text-white/25 outline-none border border-white/8 focus:border-help-500/30 transition-all"
                aria-label={t('tips.searchPlaceholder')}
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-lg text-white/30 hover:text-white/70 transition-colors"
                  aria-label={t('tips.searchPlaceholder')}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </motion.div>
          </div>
        </section>

        {/* ── Content ─────────────────────────────────────────────────────── */}
        <section className="px-5 sm:px-8 pb-24">
          <div className="max-w-6xl mx-auto space-y-14">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-6 h-6 rounded-full border-2 border-white/15 border-t-help-500 animate-spin" />
              </div>
            ) : (
              <>
                {!searching && (
                  <>
                    {/* Featured tip */}
                    {featured && featured.topic && (
                      <motion.div variants={staggerContainer} initial="initial" whileInView="animate" viewport={viewportOnce}>
                        <motion.p variants={fadeInUp} className="text-[11px] font-medium tracking-[0.25em] uppercase text-white/30 font-body mb-4">
                          {t('tips.featured')}
                        </motion.p>
                        <Link href={`/tips/${featured.topic.slug}/${featured.slug}`} className="block group">
                          <motion.article
                            variants={fadeInUp}
                            whileHover={{ y: -3 }}
                            className="glass rounded-3xl border border-help-500/15 p-6 sm:p-8 shadow-[0_0_60px_rgba(255,209,0,0.05)] transition-colors hover:border-help-500/30"
                          >
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                              <span className="text-[10px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-help-500/10 border border-help-500/20 text-help-500 font-body">
                                {typeLabels[featured.content_type] ?? featured.content_type}
                              </span>
                              {featured.topic && (
                                <span className="text-[10px] font-medium tracking-wider uppercase px-2.5 py-1 rounded-full bg-white/5 border border-white/8 text-white/40 font-body">
                                  {featured.topic.title}
                                </span>
                              )}
                            </div>
                            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-white group-hover:text-help-500 transition-colors">
                              {featured.title}
                            </h2>
                            {featured.short_description && (
                              <p className="mt-3 text-white/50 font-body text-sm sm:text-base leading-relaxed max-w-2xl">
                                {featured.short_description}
                              </p>
                            )}
                            {featured.topic && (
                              <p className="mt-5 text-xs font-body text-white/30 group-hover:text-white/50 transition-colors">
                                {t('tips.backToTips')} →
                              </p>
                            )}
                          </motion.article>
                        </Link>
                      </motion.div>
                    )}

                    {/* Topic cards */}
                    {publishedTopics.length > 0 && (
                      <motion.div variants={staggerContainer} initial="initial" whileInView="animate" viewport={viewportOnce}>
                        <motion.p variants={fadeInUp} className="text-[11px] font-medium tracking-[0.25em] uppercase text-white/30 font-body mb-4">
                          {t('tips.topicsTitle')}
                        </motion.p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                          {publishedTopics.map(topic => {
                            const Icon = TIP_TOPIC_ICONS[topic.icon];
                            const accent = tipAccent(topic.accent_color);
                            return (
                              <motion.div key={topic.id} variants={fadeInUp}>
                                <Link href={`/tips/${topic.slug}`} className="block group h-full">
                                  <div className={`glass rounded-2xl border ${accent.border} p-5 h-full transition-all duration-300 hover:-translate-y-1 ${accent.glow}`}>
                                    {Icon && (
                                      <div className={`w-10 h-10 rounded-xl ${accent.bg} ${accent.border} border flex items-center justify-center mb-3`}>
                                        <Icon className={`w-5 h-5 ${accent.text}`} />
                                      </div>
                                    )}
                                    <h3 className={`font-heading font-semibold text-white text-sm sm:text-base group-hover:${accent.text} transition-colors`}>
                                      {topic.title}
                                    </h3>
                                    {topic.short_description && (
                                      <p className="mt-1.5 text-white/35 font-body text-xs leading-relaxed line-clamp-2">
                                        {topic.short_description}
                                      </p>
                                    )}
                                  </div>
                                </Link>
                              </motion.div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}

                    {/* Latest tips */}
                    {latest.length > 0 && (
                      <motion.div variants={staggerContainer} initial="initial" whileInView="animate" viewport={viewportOnce}>
                        <motion.p variants={fadeInUp} className="text-[11px] font-medium tracking-[0.25em] uppercase text-white/30 font-body mb-4">
                          {t('tips.latest')}
                        </motion.p>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                          {latest.map(item => <TipCard key={item.id} item={item} />)}
                        </div>
                      </motion.div>
                    )}
                  </>
                )}

                {searching && (
                  <motion.div variants={staggerContainer} initial="initial" animate="animate">
                    {/* Filters */}
                    <motion.div variants={fadeInUp} className="flex flex-wrap items-center gap-2 mb-5">
                      <button
                        onClick={() => setActiveTopic(null)}
                        className={`text-xs font-body px-3 py-1.5 rounded-full border transition-all ${activeTopic === null ? 'bg-white/10 border-white/15 text-white' : 'border-white/8 text-white/40 hover:text-white/70'}`}
                      >
                        {t('tips.filterTopic')}: {t('tips.filterAll')}
                      </button>
                      {publishedTopics.map(topic => (
                        <button
                          key={topic.id}
                          onClick={() => setActiveTopic(activeTopic === topic.id ? null : topic.id)}
                          className={`text-xs font-body px-3 py-1.5 rounded-full border transition-all ${activeTopic === topic.id ? 'bg-white/10 border-white/15 text-white' : 'border-white/8 text-white/40 hover:text-white/70'}`}
                        >
                          {topic.title}
                        </button>
                      ))}
                    </motion.div>
                    <motion.div variants={fadeInUp} className="flex flex-wrap items-center gap-2 mb-8">
                      <button
                        onClick={() => setActiveType(null)}
                        className={`text-xs font-body px-3 py-1.5 rounded-full border transition-all ${activeType === null ? 'bg-help-500/10 border-help-500/25 text-help-500' : 'border-white/8 text-white/40 hover:text-white/70'}`}
                      >
                        {t('tips.filterType')}: {t('tips.filterAll')}
                      </button>
                      {Object.entries(typeLabels).map(([key, label]) => (
                        <button
                          key={key}
                          onClick={() => setActiveType(activeType === key ? null : key)}
                          className={`text-xs font-body px-3 py-1.5 rounded-full border transition-all ${activeType === key ? 'bg-help-500/10 border-help-500/25 text-help-500' : 'border-white/8 text-white/40 hover:text-white/70'}`}
                        >
                          {label}
                        </button>
                      ))}
                    </motion.div>

                    {/* Results */}
                    {filtered.length === 0 ? (
                      <div className="text-center py-16">
                        <p className="font-heading font-semibold text-white text-lg">{t('tips.emptyTitle')}</p>
                        <p className="text-white/40 font-body text-sm mt-2">{t('tips.emptyText')}</p>
                      </div>
                    ) : (
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filtered.map(item => <TipCard key={item.id} item={item} />)}
                      </div>
                    )}
                  </motion.div>
                )}
              </>
            )}
          </div>
        </section>
      </PageWrapper>
    </AppLayout>
  );
}
