'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import { supabase } from '@/lib/supabase';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/animations';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { localePath } from '@/lib/i18n/config';
import {
  Calendar, MapPin, ArrowRight, GalleryHorizontal, Star,
  Heart, BookOpen, User, Zap, ChevronRight, Building2,
} from 'lucide-react';

interface WorkshopRow {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  workshop_date: string | null;
  location: string | null;
  cover_image: string | null;
  gallery_images: string[];
  category: string | null;
  target_audience: string | null;
  featured: boolean;
  published: boolean;
}

type TFn = (key: string) => string;

function formatDate(d: string | null, lang = 'nl-NL') {
  if (!d) return null;
  try {
    return new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d));
  } catch { return d; }
}

function GalleryStrip({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const visible = images.slice(0, 5);
  const extra = images.length - 5;
  return (
    <>
      <div className="flex gap-2 mt-4 flex-wrap">
        {visible.map((src, i) => (
          <button key={i} onClick={() => setOpen(i)} className="relative rounded-xl overflow-hidden flex-shrink-0 border border-white/8 hover:border-teal-500/30 transition-colors" style={{ width: 72, height: 54 }}>
            <img src={src} alt="" className="w-full h-full object-cover opacity-60 hover:opacity-80 transition-opacity" />
            {i === 4 && extra > 0 && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <span className="text-white text-xs font-semibold font-body">+{extra}</span>
              </div>
            )}
          </button>
        ))}
      </div>
      <AnimatePresence>
        {open !== null && (
          <>
            <motion.div className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)} />
            <motion.div className="fixed inset-0 z-[101] flex items-center justify-center p-4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
              <div className="relative max-w-3xl w-full">
                <img src={images[open]} alt={title} className="w-full max-h-[70vh] object-contain rounded-2xl" />
                <div className="flex gap-2 mt-3 justify-center flex-wrap">
                  {images.map((src, i) => (
                    <button key={i} onClick={e => { e.stopPropagation(); setOpen(i); }} className={`w-12 h-9 rounded-lg overflow-hidden border-2 transition-colors ${i === open ? 'border-teal-400' : 'border-white/10 hover:border-white/30'}`}>
                      <img src={src} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
                <button onClick={() => setOpen(null)} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 border border-white/15 text-white/70 hover:text-white text-xs flex items-center justify-center">X</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

function WorkshopRequestForm({ t }: { t: TFn }) {
  const [form, setForm] = useState({
    school: '', contactpersoon: '', stad: '', email: '',
    telefoon: '', onderwerp: '', leeftijdsgroep: '', preferred_date: '', bericht: '',
  });
  const [honeypot, setHoneypot] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    if (!form.email.trim() || !form.school.trim() || !form.contactpersoon.trim()) {
      setError(t('workshops.form.error'));
      return;
    }
    setSending(true); setError('');
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/send-workshop-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` },
        body: JSON.stringify({ ...form, _hp: honeypot }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? t('contact.form.errorUnknown'));
      setSent(true);
      showToast('success', t('workshops.form.successHeading'));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('contact.form.toastError');
      setError(msg);
      showToast('error', msg);
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-16">
        <div className="w-14 h-14 rounded-2xl bg-teal-500/15 border border-teal-500/25 flex items-center justify-center mx-auto mb-5">
          <Heart className="w-6 h-6 text-teal-400" />
        </div>
        <h3 className="font-heading font-bold text-white text-xl mb-3">{t('workshops.form.successHeading')}</h3>
        <p className="text-white/45 font-body text-sm leading-relaxed max-w-xs mx-auto">
          {t('workshops.form.successBody')}
        </p>
      </motion.div>
    );
  }

  const ic = "w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-white font-body text-sm placeholder:text-white/25 outline-none focus:border-teal-500/45 focus:bg-white/[0.06] transition-all";
  const lc = "block text-xs font-medium text-white/45 font-body mb-1.5 tracking-wide";

  return (
    <>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-2xl border shadow-2xl font-body text-sm font-medium ${
              toast.type === 'success'
                ? 'bg-teal-950/95 border-teal-500/25 text-teal-300'
                : 'bg-rose-950/95 border-rose-500/25 text-rose-300'
            } backdrop-blur-xl`}
          >
            <span>{toast.type === 'success' ? '✓' : '✕'}</span>
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <input
          type="text"
          name="_hp"
          value={honeypot}
          onChange={e => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', height: 0, width: 0 }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={lc}>{t('workshops.form.schoolLabel')}</label>
            <input className={ic} value={form.school} onChange={set('school')} placeholder={t('workshops.form.schoolPlaceholder')} required />
          </div>
          <div>
            <label className={lc}>{t('workshops.form.contactLabel')}</label>
            <input className={ic} value={form.contactpersoon} onChange={set('contactpersoon')} placeholder={t('workshops.form.contactPlaceholder')} required />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={lc}>{t('workshops.form.cityLabel')}</label>
            <input className={ic} value={form.stad} onChange={set('stad')} placeholder={t('workshops.form.cityPlaceholder')} />
          </div>
          <div>
            <label className={lc}>{t('workshops.form.emailLabel')}</label>
            <input className={ic} type="email" value={form.email} onChange={set('email')} placeholder={t('workshops.form.emailPlaceholder')} required />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={lc}>{t('workshops.form.phoneLabel')}</label>
            <input className={ic} type="tel" value={form.telefoon} onChange={set('telefoon')} placeholder={t('workshops.form.phonePlaceholder')} />
          </div>
          <div>
            <label className={lc}>{t('workshops.form.dateLabel')}</label>
            <input className={ic} type="date" value={form.preferred_date} onChange={set('preferred_date')} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={lc}>{t('workshops.form.topicLabel')}</label>
            <select className={ic} value={form.onderwerp} onChange={set('onderwerp')}>
              <option value="">{t('workshops.form.topicPlaceholder')}</option>
              <option value="mentale_gezondheid">{t('workshops.form.topic1')}</option>
              <option value="identiteit">{t('workshops.form.topic2')}</option>
              <option value="sociale_druk">{t('workshops.form.topic3')}</option>
              <option value="relaties">{t('workshops.form.topic4')}</option>
              <option value="toekomst">{t('workshops.form.topic5')}</option>
              <option value="anders">{t('workshops.form.topic6')}</option>
            </select>
          </div>
          <div>
            <label className={lc}>{t('workshops.form.ageLabel')}</label>
            <select className={ic} value={form.leeftijdsgroep} onChange={set('leeftijdsgroep')}>
              <option value="">{t('workshops.form.agePlaceholder')}</option>
              <option value="10_12">{t('workshops.form.age1')}</option>
              <option value="12_15">{t('workshops.form.age2')}</option>
              <option value="15_18">{t('workshops.form.age3')}</option>
              <option value="18_25">{t('workshops.form.age4')}</option>
              <option value="gemengd">{t('workshops.form.age5')}</option>
            </select>
          </div>
        </div>
        <div>
          <label className={lc}>{t('workshops.form.msgLabel')}</label>
          <textarea className={ic} rows={4} value={form.bericht} onChange={set('bericht')} placeholder={t('workshops.form.msgPlaceholder')} />
        </div>
        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-rose-400 text-sm font-body flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 flex-shrink-0" />
            {error}
          </motion.p>
        )}
        <motion.button
          type="submit"
          disabled={sending}
          whileHover={{ scale: sending ? 1 : 1.02 }}
          whileTap={{ scale: sending ? 1 : 0.98 }}
          className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 shadow-lg shadow-teal-900/30 transition-all disabled:opacity-60 disabled:cursor-wait flex items-center gap-2"
        >
          {sending && (
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
          )}
          {sending ? t('workshops.form.submitting') : t('workshops.form.submit')}
        </motion.button>
      </form>
    </>
  );
}

function WorkshopCard({ title, description, category, image, date, location, featured, href, featuredLabel }: { title: string; description?: string; category?: string; image?: string; date?: string; location?: string; featured?: boolean; href?: string; featuredLabel?: string }) {
  const inner = (
    <div className="rounded-2xl overflow-hidden border border-teal-500/10 hover:border-teal-500/22 transition-all duration-500 group" style={{ background: 'linear-gradient(160deg, rgba(10,16,14,0.98) 0%, rgba(8,12,10,1) 100%)' }}>
      <div className="relative h-48 overflow-hidden">
        {image ? (
          <><img src={image} alt={title} className="w-full h-full object-cover opacity-50 group-hover:opacity-65 group-hover:scale-[1.03] transition-all duration-500" /><div className="absolute inset-0 bg-gradient-to-t from-[#080c0a] via-transparent to-transparent" /></>
        ) : (
          <div className="w-full h-full bg-teal-900/15 flex items-center justify-center"><GalleryHorizontal className="w-8 h-8 text-teal-500/20" /></div>
        )}
        <div className="absolute top-3 left-3 flex gap-1.5">
          {featured && <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-teal-500/20 border border-teal-500/30 text-teal-300 font-body"><Star className="w-2.5 h-2.5 fill-teal-300" strokeWidth={0} />{featuredLabel}</span>}
          {category && <span className="text-[10px] font-medium px-2 py-0.5 rounded-lg border text-teal-400 border-teal-500/25 bg-teal-500/8 font-body">{category}</span>}
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-heading font-bold text-white leading-snug mb-2 group-hover:text-teal-100 transition-colors" style={{ fontSize: 'clamp(0.95rem, 2vw, 1.05rem)' }}>{title}</h3>
        {description && <p className="text-white/38 text-sm font-body leading-relaxed mb-4 line-clamp-2">{description}</p>}
        {(date || location) && (
          <div className="flex flex-wrap gap-3 text-xs text-white/25 font-body mb-3">
            {date && <span className="flex items-center gap-1.5"><Calendar className="w-3 h-3" />{date}</span>}
            {location && <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3" />{location}</span>}
          </div>
        )}
        {href && <span className="inline-flex items-center gap-1 text-xs text-teal-400/60 group-hover:text-teal-300 font-body transition-colors"><ArrowRight className="w-3 h-3" /></span>}
      </div>
    </div>
  );
  if (href) return <Link href={href} className="block">{inner}</Link>;
  return inner;
}

export default function WorkshopsPage() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const [workshops, setWorkshops] = useState<WorkshopRow[]>([]);
  const [loading, setLoading] = useState(true);
  const { t, organizationId, locale } = usePublicLocale();

  const CATEGORIES = [
    { icon: Heart,     label: t('workshops.categories.cat1Label'), desc: t('workshops.categories.cat1Desc') },
    { icon: User,      label: t('workshops.categories.cat2Label'), desc: t('workshops.categories.cat2Desc') },
    { icon: BookOpen,  label: t('workshops.categories.cat3Label'), desc: t('workshops.categories.cat3Desc') },
    { icon: Zap,       label: t('workshops.categories.cat4Label'), desc: t('workshops.categories.cat4Desc') },
  ];

  const PARTNERS = [
    { name: 'GGD Haaglanden',        type: t('workshops.partners.label'), desc: t('workshops.partners.body') },
    { name: 'Bibliotheek Almere',    type: t('workshops.partners.label'), desc: t('workshops.partners.body') },
    { name: 'ROC Mondriaan',         type: t('workshops.partners.label'), desc: t('workshops.partners.body') },
    { name: 'Basisscholen Den Haag', type: t('workshops.partners.label'), desc: t('workshops.partners.body') },
  ];

  const STATS = [
    { num: t('workshops.impact.stat1Number'), label: t('workshops.impact.stat1Label') },
    { num: t('workshops.impact.stat2Number'), label: t('workshops.impact.stat2Label') },
    { num: t('workshops.impact.stat3Number'), label: t('workshops.impact.stat3Label') },
    { num: t('workshops.impact.stat4Number'), label: t('workshops.impact.stat4Label') },
  ];

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase.from('workshops') as any).select('*').eq('published', true).eq('organization_id', organizationId).order('featured', { ascending: false }).order('workshop_date', { ascending: true });
      setWorkshops(data ?? []);
      setLoading(false);
    })();
  }, [organizationId]);

  return (
    <AppLayout>
      <PageWrapper>
        {/* Hero */}
        <section ref={heroRef} className="relative flex flex-col overflow-hidden" style={{ height: 'clamp(520px, 80svh, 100dvh)' }}>
          <motion.div className="absolute inset-0" style={{ y: heroY }}>
            <div className="absolute inset-0 bg-gradient-to-b from-[#030810] via-[#060b14]/60 to-[#080a0e]" />
            <motion.div className="absolute inset-0" animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} style={{ background: 'radial-gradient(ellipse at 60% 30%, rgba(20,184,166,0.12) 0%, transparent 60%)' }} />
            <motion.div className="absolute inset-0" animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 5 }} style={{ background: 'radial-gradient(ellipse at 20% 70%, rgba(249,115,22,0.06) 0%, transparent 50%)' }} />
            <div className="absolute inset-0 opacity-[0.022] pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: '160px' }} />
            <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-[#030810] to-transparent" />
          </motion.div>
          <motion.div style={{ opacity: heroOpacity }} className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-10 pt-40 sm:pt-48 pb-16 sm:pb-24">
            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="max-w-3xl">
              <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-6">
                <div className="h-px w-10 bg-gradient-to-r from-teal-500/60 to-transparent" />
                <span className="text-xs font-medium tracking-[0.25em] uppercase text-teal-400/65 font-body">{t('workshops.hero.label')}</span>
              </motion.div>
              <motion.h1 variants={fadeInUp} className="font-heading font-bold text-white mb-6" style={{ fontSize: 'clamp(2.4rem, 8vw, 5rem)', lineHeight: 1.04, letterSpacing: '-0.03em' }}>
                {t('workshops.hero.headline1')}<br />
                <span style={{ background: 'linear-gradient(135deg, #2dd4bf 0%, #14b8a6 45%, #0d9488 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{t('workshops.hero.headline2')}</span>
              </motion.h1>
              <motion.p variants={fadeInUp} className="text-white/45 font-body leading-relaxed max-w-lg" style={{ fontSize: 'clamp(0.95rem, 2vw, 1.1rem)' }}>
                {t('workshops.hero.body')}
              </motion.p>
              <motion.div variants={fadeInUp} className="flex flex-wrap gap-4 mt-8">
                <a href="#aanvragen" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 shadow-lg shadow-teal-900/30 transition-all">{t('workshops.hero.ctaPrimary')}<ArrowRight className="w-4 h-4" /></a>
                <a href="#workshops" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white/60 border border-white/12 hover:text-white hover:border-white/25 transition-all">{t('workshops.hero.ctaSecondary')}<ChevronRight className="w-4 h-4" /></a>
              </motion.div>
            </motion.div>
          </motion.div>
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#080a0e] to-transparent pointer-events-none z-10" />
        </section>

        {/* What we do */}
        <section className="py-20 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div>
              <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-5"><div className="h-px w-8 bg-teal-500/40" /><span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/55 font-body">{t('workshops.whatWeDo.label')}</span></motion.div>
              <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white mb-6" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', lineHeight: 1.15, letterSpacing: '-0.02em' }}>{t('workshops.whatWeDo.heading')}</motion.h2>
              <motion.p variants={fadeInUp} className="text-white/45 font-body leading-relaxed mb-6" style={{ fontSize: '1.0rem' }}>{t('workshops.whatWeDo.body1')}</motion.p>
              <motion.p variants={fadeInUp} className="text-white/35 font-body leading-relaxed text-sm">{t('workshops.whatWeDo.body2')}</motion.p>
            </div>
            <motion.div variants={fadeInUp} className="grid grid-cols-2 gap-4">
              {CATEGORIES.map(cat => (
                <div key={cat.label} className="rounded-2xl p-5 border border-teal-500/12 hover:border-teal-500/22 transition-colors" style={{ background: 'linear-gradient(160deg, rgba(10,16,14,0.95) 0%, rgba(8,12,10,1) 100%)' }}>
                  <cat.icon className="w-5 h-5 text-teal-400/70 mb-3" />
                  <p className="font-heading font-semibold text-white text-sm mb-1.5">{cat.label}</p>
                  <p className="text-white/35 font-body text-xs leading-relaxed">{cat.desc}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </section>

        {/* Impact */}
        <section className="py-12 border-y border-white/5">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
            <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-10">
              {STATS.map(s => (
                <motion.div key={s.label} variants={fadeInUp} className="text-center">
                  <div className="font-heading font-bold text-teal-400 mb-1" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)' }}>{s.num}</div>
                  <div className="text-xs text-white/30 font-body">{s.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Workshop grid */}
        <section id="workshops" className="py-20 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="mb-10">
            <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4"><div className="h-px w-8 bg-teal-500/40" /><span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/55 font-body">{t('workshops.list.label')}</span></motion.div>
            <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', letterSpacing: '-0.02em' }}>{t('workshops.list.heading')}</motion.h2>
          </motion.div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">{[...Array(3)].map((_, i) => <div key={i} className="rounded-2xl overflow-hidden animate-pulse border border-white/6"><div className="h-48 bg-white/[0.04]" /><div className="p-5 space-y-3"><div className="h-4 bg-white/[0.05] rounded w-3/4" /><div className="h-3 bg-white/[0.03] rounded w-full" /></div></div>)}</div>
          ) : workshops.length === 0 ? (
            <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { title: t('groeiFallback.workshop1'), desc: t('workshops.categories.cat2Desc'), category: t('workshops.categories.cat2Label'), image: 'https://images.pexels.com/photos/3184398/pexels-photo-3184398.jpeg?auto=compress&cs=tinysrgb&w=800' },
                { title: t('groeiFallback.workshop2'),  desc: t('workshops.categories.cat1Desc'), category: t('workshops.categories.cat1Label'), image: 'https://images.pexels.com/photos/3757942/pexels-photo-3757942.jpeg?auto=compress&cs=tinysrgb&w=800' },
                { title: t('groeiFallback.workshop3'),   desc: t('workshops.categories.cat3Desc'), category: t('workshops.categories.cat3Label'), image: 'https://images.pexels.com/photos/3184325/pexels-photo-3184325.jpeg?auto=compress&cs=tinysrgb&w=800' },
              ].map((w, i) => (
                <motion.div key={i} variants={fadeInUp}><WorkshopCard title={w.title} description={w.desc} category={w.category} image={w.image} featuredLabel={t('workshopPreview.featuredFallback')} /></motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {workshops.map(w => (
                <motion.div key={w.id} variants={fadeInUp}><WorkshopCard title={w.title} description={w.short_description ?? w.description ?? undefined} category={w.category ?? undefined} image={w.cover_image ?? undefined} date={formatDate(w.workshop_date) ?? undefined} location={w.location ?? undefined} featured={w.featured} href={localePath(`/workshops/${w.slug}`, locale)} featuredLabel={t('workshopPreview.featuredFallback')} /></motion.div>
              ))}
            </motion.div>
          )}
        </section>

        {/* Partners */}
        <section className="py-16 sm:py-20 border-t border-white/5">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
            <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="mb-10">
              <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4"><div className="h-px w-8 bg-teal-500/40" /><span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/55 font-body">{t('workshops.partners.label')}</span></motion.div>
              <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white mb-3" style={{ fontSize: 'clamp(1.4rem, 3.5vw, 2rem)', letterSpacing: '-0.02em' }}>{t('workshops.partners.heading')}</motion.h2>
              <motion.p variants={fadeInUp} className="text-white/35 font-body text-sm max-w-lg">{t('workshops.partners.body')}</motion.p>
            </motion.div>
            <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {PARTNERS.map(p => (
                <motion.div key={p.name} variants={fadeInUp} className="rounded-2xl p-5 border border-white/6 hover:border-teal-500/18 transition-colors" style={{ background: 'linear-gradient(160deg, rgba(10,14,12,0.9) 0%, rgba(8,10,9,1) 100%)' }}>
                  <Building2 className="w-5 h-5 text-teal-400/50 mb-3" />
                  <p className="font-heading font-semibold text-white text-sm mb-1">{p.name}</p>
                  <p className="text-[10px] text-teal-400/50 font-body mb-2 tracking-wide uppercase">{p.type}</p>
                  <p className="text-white/30 font-body text-xs leading-relaxed">{p.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Workshop aanvragen */}
        <section id="aanvragen" className="py-20 sm:py-28">
          <div className="max-w-3xl mx-auto px-5 sm:px-8">
            <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="mb-10">
              <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4"><div className="h-px w-8 bg-teal-500/40" /><span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/55 font-body">{t('workshops.request.label')}</span></motion.div>
              <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white mb-3" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', letterSpacing: '-0.02em' }}>{t('workshops.request.heading')}</motion.h2>
              <motion.p variants={fadeInUp} className="text-white/40 font-body text-sm leading-relaxed">{t('workshops.request.body')}</motion.p>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={viewportOnce} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] as [number,number,number,number] }} className="rounded-2xl border border-white/8 p-6 sm:p-8" style={{ background: 'linear-gradient(160deg, rgba(10,16,14,0.96) 0%, rgba(8,12,10,1) 100%)' }}>
              <WorkshopRequestForm t={t} />
            </motion.div>
          </div>
        </section>

      </PageWrapper>
    </AppLayout>
  );
}
