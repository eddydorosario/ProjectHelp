'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import SectionContainer from '@/components/layout/SectionContainer';
import GlassCard from '@/components/ui/GlassCard';
import GlowButton from '@/components/ui/GlowButton';
import { staggerContainer, fadeInUp } from '@/lib/animations';
import { Shield, Heart, MessageCircle, CircleCheck as CheckCircle } from 'lucide-react';
import { usePublicLocale } from '@/hooks/usePublicLocale';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

export default function ContactPage() {
  const [naam, setNaam] = useState('');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const { t } = usePublicLocale();

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    if (!message.trim()) return;
    setIsLoading(true); setError('');
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/send-contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` },
        body: JSON.stringify({ naam: naam.trim() || undefined, bericht: message.trim(), contact: contact.trim() || undefined, _hp: honeypot }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error ?? t('contact.form.errorUnknown'));
      setSubmitted(true);
      showToast('success', t('contact.form.toastSuccess'));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('contact.form.toastError');
      setError(msg);
      showToast('error', msg);
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    { icon: Shield, label: t('contact.hero.feat1Label'), desc: t('contact.hero.feat1Desc') },
    { icon: Heart, label: t('contact.hero.feat2Label'), desc: t('contact.hero.feat2Desc') },
    { icon: MessageCircle, label: t('contact.hero.feat3Label'), desc: t('contact.hero.feat3Desc') },
  ];

  return (
    <AppLayout>
      <PageWrapper>
        <div className="pt-28">
          <SectionContainer padding="lg" maxWidth="lg">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
              {/* Left side */}
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
              >
                <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-6">
                  <div className="h-px w-8 bg-ember-500/50" />
                  <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/70 font-body">
                    {t('contact.hero.label')}
                  </span>
                </motion.div>

                <motion.h1 variants={fadeInUp} className="font-heading font-bold text-display-xl text-white mb-5">
                  {t('contact.hero.heading1')}<br />
                  <span className="gradient-text-ember">{t('contact.hero.heading2')}</span>
                </motion.h1>

                <motion.p variants={fadeInUp} className="text-white/50 font-body text-base leading-relaxed mb-10">
                  {t('contact.hero.body')}
                </motion.p>

                <motion.div variants={staggerContainer} className="space-y-4">
                  {features.map(({ icon: Icon, label, desc }) => (
                    <motion.div key={label} variants={fadeInUp} className="flex items-start gap-4">
                      <div className="w-9 h-9 rounded-xl bg-ember-500/10 border border-ember-500/20 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-4 h-4 text-ember-400" />
                      </div>
                      <div>
                        <div className="font-heading font-semibold text-white text-sm">{label}</div>
                        <div className="text-white/40 font-body text-xs mt-0.5">{desc}</div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>

              {/* Right: Form */}
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <GlassCard hover={false} className="p-6 sm:p-8">
                  {/* Toast */}
                  <AnimatePresence>
                    {toast && (
                      <motion.div
                        initial={{ opacity: 0, y: -8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.3 }}
                        className={`fixed top-6 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-2xl border shadow-2xl font-body text-sm font-medium backdrop-blur-xl ${
                          toast.type === 'success'
                            ? 'bg-emerald-950/95 border-emerald-500/25 text-emerald-300'
                            : 'bg-rose-950/95 border-rose-500/25 text-rose-300'
                        }`}
                      >
                        <span>{toast.type === 'success' ? '✓' : '✕'}</span>
                        {toast.msg}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {submitted ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-8"
                    >
                      <div className="w-16 h-16 rounded-full bg-ember-500/10 border border-ember-500/20 flex items-center justify-center mx-auto mb-5">
                        <CheckCircle className="w-8 h-8 text-ember-400" />
                      </div>
                      <h3 className="font-heading font-bold text-white text-xl mb-3">
                        {t('contact.form.successHeading')}
                      </h3>
                      <p className="text-white/50 font-body text-sm leading-relaxed">
                        {t('contact.form.successBody')}
                      </p>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                      {/* Honeypot */}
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

                      <div>
                        <label className="block text-xs font-medium text-white/50 font-body mb-2 tracking-wide">
                          {t('contact.form.nameLabel')}
                        </label>
                        <input
                          type="text"
                          value={naam}
                          onChange={e => setNaam(e.target.value)}
                          placeholder={t('contact.form.namePlaceholder')}
                          className="w-full px-4 py-3 rounded-xl text-sm font-body text-white placeholder-white/25 bg-white/5 border border-white/10 focus:border-ember-500/50 focus:outline-none transition-colors duration-200"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-white/50 font-body mb-2 tracking-wide">
                          {t('contact.form.msgLabel')}
                        </label>
                        <textarea
                          required
                          rows={5}
                          value={message}
                          onChange={e => setMessage(e.target.value)}
                          placeholder={t('contact.form.msgPlaceholder')}
                          className="w-full px-4 py-3 rounded-xl text-sm font-body text-white placeholder-white/25 bg-white/5 border border-white/10 focus:border-ember-500/50 focus:outline-none transition-colors duration-200 resize-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-white/50 font-body mb-2 tracking-wide">
                          {t('contact.form.contactLabel')}
                        </label>
                        <input
                          type="text"
                          value={contact}
                          onChange={e => setContact(e.target.value)}
                          placeholder={t('contact.form.contactPlaceholder')}
                          className="w-full px-4 py-3 rounded-xl text-sm font-body text-white placeholder-white/25 bg-white/5 border border-white/10 focus:border-ember-500/50 focus:outline-none transition-colors duration-200"
                        />
                      </div>

                      {error && (
                        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-rose-400 text-sm font-body">
                          {error}
                        </motion.p>
                      )}

                      <GlowButton
                        type="submit"
                        variant="ember"
                        size="md"
                        fullWidth
                        disabled={isLoading || !message.trim()}
                      >
                        {isLoading ? t('contact.form.submitting') : t('contact.form.submit')}
                      </GlowButton>

                      <p className="text-center text-xs text-white/25 font-body">
                        {t('contact.form.privacy')}
                      </p>
                    </form>
                  )}
                </GlassCard>
              </motion.div>
            </div>
          </SectionContainer>
        </div>
      </PageWrapper>
    </AppLayout>
  );
}
