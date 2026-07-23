'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Heart } from 'lucide-react';
import SupportModal from './SupportModal';
import { useTawk } from '@/lib/tawk-context';
import { usePublicLocale } from '@/hooks/usePublicLocale';
// SupportTrigger opens SupportModal which navigates to /praat — no direct Tawk API calls needed

type TriggerVariant =
  | 'inline-bar'     // full-width soft bar — use after story sections
  | 'float-pill'     // floating pill anchored bottom-right
  | 'card'           // standalone card block
  | 'minimal';       // plain text link

interface SupportTriggerProps {
  variant?: TriggerVariant;
  label?: string;
  message?: string;  // forwarded to modal
  className?: string;
}

export default function SupportTrigger({
  variant = 'inline-bar',
  label,
  message,
  className = '',
}: SupportTriggerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const { isOnline } = useTawk();
  const { t } = usePublicLocale();

  const openModal = () => setModalOpen(true);

  if (variant === 'minimal') {
    return (
      <>
        <motion.button
          onClick={openModal}
          className={`inline-flex items-center gap-1.5 text-sm font-medium text-ember-400/80 hover:text-ember-300 transition-colors duration-200 ${className}`}
          whileHover={{ x: 2 }}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          {label ?? t('supportTrigger.minimalLabel')}
        </motion.button>
        <SupportModal open={modalOpen} onClose={() => setModalOpen(false)} message={message} />
      </>
    );
  }

  if (variant === 'float-pill') {
    return (
      <>
        <motion.button
          onClick={openModal}
          className={`fixed bottom-6 right-5 z-[80] flex items-center gap-2.5 pl-4 pr-5 py-3 rounded-full shadow-2xl text-sm font-semibold text-white ${className}`}
          style={{
            background: 'linear-gradient(135deg, rgba(20,14,10,0.97) 0%, rgba(14,10,7,0.98) 100%)',
            border: '1px solid rgba(249,115,22,0.22)',
            boxShadow: '0 8px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(249,115,22,0.08)',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{
            scale: 1.04,
            boxShadow: '0 12px 50px rgba(0,0,0,0.65), 0 0 0 1px rgba(249,115,22,0.30)',
          }}
          whileTap={{ scale: 0.97 }}
        >
          {/* Pulsing dot */}
          <motion.span
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ background: isOnline ? '#34d399' : 'rgba(249,115,22,0.7)' }}
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          />
          {label ?? t('supportTrigger.floatPillLabel')}
        </motion.button>
        <SupportModal open={modalOpen} onClose={() => setModalOpen(false)} message={message} />
      </>
    );
  }

  if (variant === 'card') {
    return (
      <>
        <motion.div
          className={`relative rounded-2xl overflow-hidden cursor-pointer group ${className}`}
          onClick={openModal}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.99 }}
          style={{
            background: 'linear-gradient(160deg, rgba(16,10,6,0.97) 0%, rgba(10,8,6,1) 100%)',
            border: '1px solid rgba(249,115,22,0.12)',
            boxShadow: '0 4px 30px rgba(0,0,0,0.4)',
          }}
        >
          {/* Breathing glow */}
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ boxShadow: '0 0 0 1px rgba(249,115,22,0.08) inset' }}
          />
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at 70% 50%, rgba(249,115,22,0.10) 0%, transparent 65%)' }}
          />

          <div className="relative z-10 flex items-center gap-5 px-6 py-5 sm:px-8 sm:py-6">
            <motion.div
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(249,115,22,0.10)', border: '1px solid rgba(249,115,22,0.18)' }}
              animate={{ y: [0, -3, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Heart className="w-5 h-5 text-ember-400 fill-ember-400/30" />
            </motion.div>

            <div className="flex-1 min-w-0">
              {isOnline && (
                <div className="flex items-center gap-1.5 mb-1">
                  <motion.span
                    className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0"
                    animate={{ opacity: [1, 0.4, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <span className="text-emerald-400/75 text-[10px] font-body font-medium tracking-wide">
                    {t('supportTrigger.onlineNow')}
                  </span>
                </div>
              )}
              <p className="font-heading font-semibold text-white text-sm leading-snug group-hover:text-ember-100 transition-colors duration-300">
                {label ?? t('supportTrigger.cardLabel')}
              </p>
              <p className="text-white/35 font-body text-xs mt-0.5">
                {t('supportTrigger.cardSub')}
              </p>
            </div>

            <div className="flex-shrink-0">
              <div
                className="px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all duration-200 group-hover:shadow-lg"
                style={{
                  background: 'linear-gradient(135deg, #ea580c, #f97316)',
                  boxShadow: '0 4px 16px rgba(249,115,22,0.25)',
                }}
              >
                {t('supportTrigger.cardButton')}
              </div>
            </div>
          </div>
        </motion.div>
        <SupportModal open={modalOpen} onClose={() => setModalOpen(false)} message={message} />
      </>
    );
  }

  // Default: inline-bar
  return (
    <>
      <motion.div
        className={`relative overflow-hidden cursor-pointer group ${className}`}
        onClick={openModal}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: '-30px' }}
        transition={{ duration: 0.6 }}
        style={{
          background: 'linear-gradient(90deg, rgba(249,115,22,0.05) 0%, rgba(249,115,22,0.03) 50%, rgba(249,115,22,0.06) 100%)',
          borderTop: '1px solid rgba(249,115,22,0.10)',
          borderBottom: '1px solid rgba(249,115,22,0.10)',
        }}
      >
        {/* Hover fill */}
        <motion.div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{ background: 'linear-gradient(90deg, rgba(249,115,22,0.07) 0%, rgba(249,115,22,0.04) 100%)' }}
        />

        <div className="relative z-10 max-w-2xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {isOnline && (
              <motion.span
                className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0"
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}
            <p className="text-white/55 font-body text-sm group-hover:text-white/75 transition-colors duration-200">
              {label ?? t('supportTrigger.inlineLabel')}
            </p>
          </div>

          <motion.span
            className="flex-shrink-0 text-xs font-semibold text-ember-400/80 group-hover:text-ember-300 flex items-center gap-1.5 transition-colors duration-200"
            animate={{ x: 0 }}
            whileHover={{ x: 3 }}
          >
            <MessageCircle className="w-3.5 h-3.5" />
            {t('supportTrigger.inlineCta')}
          </motion.span>
        </div>
      </motion.div>
      <SupportModal open={modalOpen} onClose={() => setModalOpen(false)} message={message} />
    </>
  );
}
