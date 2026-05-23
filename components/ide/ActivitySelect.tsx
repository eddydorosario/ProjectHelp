'use client';

import { motion } from 'framer-motion';
import { BACKGROUNDS, randomFrom } from './ide-data';
import { useRef } from 'react';
import IdeLogo from './IdeLogo';

export type ActivityType = 'wheel' | 'dice' | 'flip' | 'emotion' | 'thisorthat' | 'doors' | 'mood';

interface Activity {
  id: ActivityType;
  icon: string;
  title: string;
  sub: string;
  glow: string;
  badge?: string;
}

const ACTIVITIES: Activity[] = [
  { id: 'wheel',      icon: '🎡', title: 'Draai het rad',         sub: 'Laat het lot beslissen',        glow: '#F97316' },
  { id: 'flip',       icon: '🎵', title: 'Kies een kaart',        sub: 'Ontdek jouw boodschap',         glow: '#EC4899' },
  { id: 'dice',       icon: '🎲', title: 'Challenge dobbelaar',   sub: 'Ontvang een sociale opdracht',  glow: '#22D3EE' },
  { id: 'thisorthat', icon: '🔥', title: 'This or That',          sub: 'Wat kies jij?',                 glow: '#EF4444', badge: 'Nieuw' },
  { id: 'doors',      icon: '🚪', title: 'Mystery Deuren',        sub: 'Kies jouw deur',                glow: '#FFD700', badge: 'Nieuw' },
  { id: 'mood',       icon: '❤️', title: 'Mood Meter',            sub: 'Waar zit jij vandaag?',         glow: '#A78BFA', badge: 'Nieuw' },
  { id: 'emotion',    icon: '😊', title: 'Kies een emotie',       sub: 'Direct kiezen',                 glow: '#6B9FD4' },
];

interface ActivitySelectProps {
  staff: { name: string; city: string; team: string; event: string };
  onSelect: (activity: ActivityType) => void;
  activityOrder?: ActivityType[];
  campaignGlow?: string;
  campaignBadge?: string;
}

export default function ActivitySelect({ staff, onSelect, activityOrder, campaignGlow, campaignBadge }: ActivitySelectProps) {
  const orderedActivities = activityOrder && activityOrder.length
    ? activityOrder.map(id => ACTIVITIES.find(a => a.id === id)).filter(Boolean) as Activity[]
    : ACTIVITIES;
  const bgRef = useRef(randomFrom(BACKGROUNDS));

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07 } },
  };

  const card = {
    hidden: { opacity: 0, y: 28, scale: 0.93 },
    show: {
      opacity: 1, y: 0, scale: 1,
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number,number,number,number] },
    },
  };

  return (
    <div className="ide-screen">
      <motion.div
        className="ide-bg-image"
        style={{ backgroundImage: `url(${bgRef.current})` }}
        initial={{ scale: 1.08 }}
        animate={{ scale: 1.0 }}
        transition={{ duration: 14, ease: 'easeOut' }}
      />
      <div className="ide-bg-overlay" />

      <motion.div className="ide-orb ide-orb-home-1"
        animate={{ x: [0, 25, 0], y: [0, -18, 0] }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div className="ide-orb ide-orb-home-2"
        animate={{ x: [0, -18, 0], y: [0, 22, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
      />

      <div className="ide-act-inner">
        <motion.div
          className="ide-act-header"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <IdeLogo />
          <h1 className="ide-act-title">✨ Kies jouw moment</h1>
          <p className="ide-act-sub">Welke wil je proberen?</p>
          <p className="ide-home-staff">{staff.name} · {staff.city}</p>
        </motion.div>

        {campaignBadge && (
          <motion.div
            className="ide-act-campaign-badge"
            style={{ borderColor: `${campaignGlow ?? '#62acff'}55`, color: campaignGlow ?? '#62acff' }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <span className="ide-act-campaign-dot" style={{ background: campaignGlow ?? '#62acff' }} />
            {campaignBadge}
          </motion.div>
        )}

        <motion.div
          className="ide-act-grid"
          variants={container}
          initial="hidden"
          animate="show"
        >
          {orderedActivities.map(act => (
            <motion.button
              key={act.id}
              variants={card}
              whileTap={{ scale: 0.93, transition: { duration: 0.1 } }}
              whileHover={{
                scale: 1.03,
                borderColor: `${act.glow}55`,
                boxShadow: `0 0 0 1px ${act.glow}28, 0 12px 40px ${act.glow}33`,
                transition: { duration: 0.2 },
              }}
              onClick={() => onSelect(act.id)}
              className="ide-act-card"
              style={{ '--act-glow': act.glow } as React.CSSProperties}
            >
              <motion.div
                className="ide-act-card-glow"
                style={{ background: `radial-gradient(ellipse at 50% 0%, ${act.glow}18 0%, transparent 70%)` }}
                animate={{ opacity: [0.4, 0.9, 0.4] }}
                transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, ease: 'easeInOut' }}
              />

              <motion.span
                className="ide-act-icon"
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 2.5 + Math.random(), repeat: Infinity, ease: 'easeInOut' }}
              >{act.icon}</motion.span>

              <div className="ide-act-text">
                <span className="ide-act-name">
                  {act.title}
                  {act.badge && (
                    <span className="ide-act-badge">{act.badge}</span>
                  )}
                </span>
                <span className="ide-act-desc">{act.sub}</span>
              </div>

              <motion.span
                className="ide-act-arrow"
                animate={{ x: [0, 3, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >›</motion.span>
            </motion.button>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
