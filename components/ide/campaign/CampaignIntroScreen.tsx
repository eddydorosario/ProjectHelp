'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { IdeCampaign } from './ide-campaign-store';
import { MOOD_META } from './ide-campaign-store';
import IdeLogo from '@/components/ide/IdeLogo';

interface CampaignIntroScreenProps {
  campaign: IdeCampaign;
  onDismiss: () => void;
}

const MOOD_PALETTES = {
  energetic: {
    bg: 'radial-gradient(ellipse 90% 70% at 50% 30%, #1a1200 0%, #04060a 65%)',
    orb1: '#FFD70022',
    orb2: '#f9731622',
  },
  calm: {
    bg: 'radial-gradient(ellipse 90% 70% at 50% 30%, #0a1525 0%, #04060a 65%)',
    orb1: '#6B9FD422',
    orb2: '#22D3EE14',
  },
  warm: {
    bg: 'radial-gradient(ellipse 90% 70% at 50% 30%, #1a0814 0%, #04060a 65%)',
    orb1: '#EC489922',
    orb2: '#f9731622',
  },
  bold: {
    bg: 'radial-gradient(ellipse 90% 70% at 50% 30%, #1a0606 0%, #04060a 65%)',
    orb1: '#EF444422',
    orb2: '#FFD70018',
  },
  default: {
    bg: 'radial-gradient(ellipse 90% 70% at 50% 30%, #0a1525 0%, #04060a 65%)',
    orb1: '#62acff22',
    orb2: '#3d8ef018',
  },
};

export default function CampaignIntroScreen({ campaign, onDismiss }: CampaignIntroScreenProps) {
  const palette = MOOD_PALETTES[campaign.mood] ?? MOOD_PALETTES.default;
  const autoRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auto-dismiss after 5s if no interaction
  useEffect(() => {
    autoRef.current = setTimeout(onDismiss, 5000);
    return () => { if (autoRef.current) clearTimeout(autoRef.current); };
  }, [onDismiss]);

  function handleTouch() {
    if (autoRef.current) clearTimeout(autoRef.current);
    onDismiss();
  }

  return (
    <div
      className="ide-ci-root"
      style={{ background: palette.bg }}
      onClick={handleTouch}
    >
      {/* Ambient orbs */}
      <motion.div
        className="ide-ci-orb ide-ci-orb-1"
        style={{ background: `radial-gradient(circle, ${palette.orb1}, transparent)` }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="ide-ci-orb ide-ci-orb-2"
        style={{ background: `radial-gradient(circle, ${palette.orb2}, transparent)` }}
        animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.85, 0.4] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
      />

      {/* Floating particles */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="ide-ci-particle"
          style={{
            left: `${15 + i * 14}%`,
            width: `${4 + (i % 3) * 3}px`,
            height: `${4 + (i % 3) * 3}px`,
            background: campaign.glowColor,
            opacity: 0.35,
          }}
          animate={{
            y: [0, -(60 + i * 20), 0],
            opacity: [0, 0.5, 0],
          }}
          transition={{
            duration: 3 + i * 0.5,
            repeat: Infinity,
            delay: i * 0.6,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Glow ring */}
      <motion.div
        className="ide-ci-glow-ring"
        style={{ borderColor: `${campaign.glowColor}30` }}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      />

      <div className="ide-ci-content">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="ide-ci-logo-wrap"
        >
          <IdeLogo />
        </motion.div>

        {/* Event type badge */}
        <motion.div
          className="ide-ci-badge"
          style={{
            borderColor: `${campaign.glowColor}44`,
            color: campaign.glowColor,
          }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <span className="ide-ci-badge-dot" style={{ background: campaign.glowColor }} />
          {campaign.city ? `${campaign.city} · ` : ''}{MOOD_META[campaign.mood].label}
        </motion.div>

        {/* Title */}
        <motion.h1
          className="ide-ci-title"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          {campaign.introTitle}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          className="ide-ci-subtitle"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.75 }}
        >
          {campaign.introSubtitle}
        </motion.p>

        {/* Glow divider */}
        <motion.div
          className="ide-ci-divider"
          style={{ background: `linear-gradient(90deg, transparent, ${campaign.glowColor}88, transparent)` }}
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.8, delay: 0.9 }}
        />

        {/* CTA */}
        <motion.button
          className="ide-ci-cta"
          style={{
            background: `linear-gradient(135deg, ${campaign.glowColor}dd, ${campaign.glowColor})`,
            color: '#04060a',
          }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 1.1 }}
          whileTap={{ scale: 0.95 }}
          whileHover={{ scale: 1.03 }}
          onClick={e => { e.stopPropagation(); handleTouch(); }}
        >
          Begin jouw moment ›
        </motion.button>

        <motion.p
          className="ide-ci-hint"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
        >
          Tik ergens om door te gaan
        </motion.p>
      </div>

      {/* Progress bar (5s auto-dismiss) */}
      <motion.div
        className="ide-ci-progress"
        style={{ background: campaign.glowColor }}
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: 5, ease: 'linear' }}
      />
    </div>
  );
}
