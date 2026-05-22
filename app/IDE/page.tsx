'use client';

import { useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import StaffSetup from '@/components/ide/StaffSetup';
import IdeHome from '@/components/ide/IdeHome';
import MessageReveal from '@/components/ide/MessageReveal';
import IdeCard from '@/components/ide/IdeCard';
import { MESSAGES, randomFrom } from '@/components/ide/ide-data';
import type { EmotionKey } from '@/components/ide/ide-data';
import '@/components/ide/ide.css';

type Screen = 'setup' | 'home' | 'reveal' | 'story';

interface Staff { name: string; city: string; team: string; event: string; }
interface Session { emotionKey: EmotionKey; message: string; bg: string; }

const ease = [0.22, 1, 0.36, 1] as const;

const variants: Variants = {
  enter:  { opacity: 0, scale: 1.04, filter: 'blur(8px)' },
  center: { opacity: 1, scale: 1,    filter: 'blur(0px)', transition: { duration: 0.6, ease } },
  exit:   { opacity: 0, scale: 0.96, filter: 'blur(6px)', transition: { duration: 0.4, ease } },
};

export default function IdePage() {
  const [screen, setScreen] = useState<Screen>('setup');
  const [staff, setStaff] = useState<Staff | null>(null);
  const [session, setSession] = useState<Session | null>(null);

  function handleStart(s: Staff) { setStaff(s); setScreen('home'); }

  function handleEmotion(key: EmotionKey, bg: string) {
    setSession({ emotionKey: key, message: randomFrom(MESSAGES[key]), bg });
    setScreen('reveal');
  }

  function handleViewCard() { setScreen('story'); }

  function handleReset() { setSession(null); setScreen('home'); }

  return (
    <div className="ide-root">
      <AnimatePresence mode="wait">
        {screen === 'setup' && (
          <motion.div key="setup" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <StaffSetup onStart={handleStart} />
          </motion.div>
        )}

        {screen === 'home' && staff && (
          <motion.div key="home" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <IdeHome staff={staff} onEmotion={handleEmotion} />
          </motion.div>
        )}

        {screen === 'reveal' && session && (
          <motion.div key="reveal" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <MessageReveal
              emotionKey={session.emotionKey}
              message={session.message}
              bg={session.bg}
              onViewCard={handleViewCard}
              onReset={handleReset}
            />
          </motion.div>
        )}

        {screen === 'story' && session && (
          <motion.div key="story" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <IdeCard
              emotionKey={session.emotionKey}
              message={session.message}
              bg={session.bg}
              onReset={handleReset}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
