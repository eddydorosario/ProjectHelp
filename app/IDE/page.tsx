'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import StaffSetup from '@/components/ide/StaffSetup';
import IdeHome from '@/components/ide/IdeHome';
import MessageReveal from '@/components/ide/MessageReveal';
import ShareCard from '@/components/ide/ShareCard';
import { MESSAGES, randomFrom } from '@/components/ide/ide-data';
import type { EmotionKey } from '@/components/ide/ide-data';
import '@/components/ide/ide.css';

type Screen = 'setup' | 'home' | 'reveal' | 'card';

interface Staff {
  name: string;
  city: string;
  team: string;
  event: string;
}

interface Session {
  emotionKey: EmotionKey;
  message: string;
  bg: string;
}

const pageVariants = {
  enter:  { opacity: 0, scale: 1.03 },
  center: { opacity: 1, scale: 1,    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as [number,number,number,number] } },
  exit:   { opacity: 0, scale: 0.97, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as [number,number,number,number] } },
};

export default function IdePage() {
  const [screen, setScreen] = useState<Screen>('setup');
  const [staff, setStaff] = useState<Staff | null>(null);
  const [session, setSession] = useState<Session | null>(null);

  function handleStart(s: Staff) {
    setStaff(s);
    setScreen('home');
  }

  function handleEmotion(key: EmotionKey, bg: string) {
    const msgs = MESSAGES[key];
    setSession({ emotionKey: key, message: randomFrom(msgs), bg });
    setScreen('reveal');
  }

  function handleViewCard() {
    setScreen('card');
  }

  function handleReset() {
    setSession(null);
    setScreen('home');
  }

  function handleBack() {
    setScreen('reveal');
  }

  return (
    <div className="ide-root">
      <AnimatePresence mode="wait">
        {screen === 'setup' && (
          <motion.div key="setup" variants={pageVariants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <StaffSetup onStart={handleStart} />
          </motion.div>
        )}

        {screen === 'home' && staff && (
          <motion.div key="home" variants={pageVariants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <IdeHome staff={staff} onEmotion={handleEmotion} />
          </motion.div>
        )}

        {screen === 'reveal' && session && (
          <motion.div key="reveal" variants={pageVariants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <MessageReveal
              emotionKey={session.emotionKey}
              message={session.message}
              bg={session.bg}
              onViewCard={handleViewCard}
              onReset={handleReset}
            />
          </motion.div>
        )}

        {screen === 'card' && session && (
          <motion.div key="card" variants={pageVariants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <ShareCard
              emotionKey={session.emotionKey}
              message={session.message}
              bg={session.bg}
              onBack={handleBack}
              onReset={handleReset}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
