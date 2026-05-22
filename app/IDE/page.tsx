'use client';

import { useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import StaffSetup from '@/components/ide/StaffSetup';
import ActivitySelect, { type ActivityType } from '@/components/ide/ActivitySelect';
import IdeHome from '@/components/ide/IdeHome';
import SpinWheel from '@/components/ide/SpinWheel';
import DiceRoll from '@/components/ide/DiceRoll';
import FlipCard from '@/components/ide/FlipCard';
import MessageReveal from '@/components/ide/MessageReveal';
import IdeCard from '@/components/ide/IdeCard';
import CameraCapture from '@/components/ide/CameraCapture';
import PhotoResult from '@/components/ide/PhotoResult';
import { MESSAGES, randomFrom } from '@/components/ide/ide-data';
import type { EmotionKey } from '@/components/ide/ide-data';
import '@/components/ide/ide.css';

type Screen =
  | 'setup'
  | 'activity-select'
  | 'wheel'
  | 'dice'
  | 'flip'
  | 'emotion'
  | 'reveal'
  | 'story'
  | 'camera'
  | 'photo';

interface Staff { name: string; city: string; team: string; event: string; }
interface Session { emotionKey: EmotionKey; message: string; bg: string; }
interface Photo { dataUrl: string; frameIndex: number; }

const ease = [0.22, 1, 0.36, 1] as const;

const variants: Variants = {
  enter:  { opacity: 0, scale: 1.04, filter: 'blur(8px)' },
  center: { opacity: 1, scale: 1,    filter: 'blur(0px)', transition: { duration: 0.6, ease } },
  exit:   { opacity: 0, scale: 0.96, filter: 'blur(6px)', transition: { duration: 0.4, ease } },
};

const FALLBACK_BG = '/ide/backgrounds/bg1.jpg';

export default function IdePage() {
  const [screen, setScreen]   = useState<Screen>('setup');
  const [staff,  setStaff]    = useState<Staff | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [photo,  setPhoto]    = useState<Photo | null>(null);

  function handleStart(s: Staff) {
    setStaff(s);
    setScreen('activity-select');
  }

  function handleActivitySelect(activity: ActivityType) {
    if      (activity === 'emotion') setScreen('emotion');
    else if (activity === 'wheel')   setScreen('wheel');
    else if (activity === 'dice')    setScreen('dice');
    else if (activity === 'flip')    setScreen('flip');
  }

  function handleActivityResult(emotionKey: EmotionKey, message: string, bg?: string) {
    setSession({ emotionKey, message, bg: bg ?? FALLBACK_BG });
    setScreen('reveal');
  }

  function handleEmotion(emotionKey: EmotionKey, bg: string) {
    setSession({ emotionKey, message: randomFrom(MESSAGES[emotionKey]), bg });
    setScreen('reveal');
  }

  function handleViewCard()      { setScreen('story'); }
  function handleOpenCamera()    { setScreen('camera'); }

  function handleCapture(dataUrl: string, frameIndex: number) {
    setPhoto({ dataUrl, frameIndex });
    setScreen('photo');
  }

  function handleRetake() {
    setPhoto(null);
    setScreen('camera');
  }

  function handleReset() {
    setSession(null);
    setPhoto(null);
    setScreen('activity-select');
  }

  function handleBackToSelect() { setScreen('activity-select'); }
  function handleBackToStory()  { setScreen('story'); }

  return (
    <div className="ide-root">
      <AnimatePresence mode="wait">

        {screen === 'setup' && (
          <motion.div key="setup" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <StaffSetup onStart={handleStart} />
          </motion.div>
        )}

        {screen === 'activity-select' && staff && (
          <motion.div key="activity-select" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <ActivitySelect staff={staff} onSelect={handleActivitySelect} />
          </motion.div>
        )}

        {screen === 'wheel' && (
          <motion.div key="wheel" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <SpinWheel onResult={(ek, msg) => handleActivityResult(ek, msg)} onBack={handleBackToSelect} />
          </motion.div>
        )}

        {screen === 'dice' && (
          <motion.div key="dice" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <DiceRoll onResult={(ek, msg) => handleActivityResult(ek, msg)} onBack={handleBackToSelect} />
          </motion.div>
        )}

        {screen === 'flip' && (
          <motion.div key="flip" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <FlipCard onResult={(ek, msg) => handleActivityResult(ek, msg)} onBack={handleBackToSelect} />
          </motion.div>
        )}

        {screen === 'emotion' && staff && (
          <motion.div key="emotion" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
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
              onOpenCamera={handleOpenCamera}
            />
          </motion.div>
        )}

        {screen === 'camera' && session && (
          <motion.div key="camera" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <CameraCapture
              emotionKey={session.emotionKey}
              message={session.message}
              onCapture={handleCapture}
              onCancel={handleBackToStory}
            />
          </motion.div>
        )}

        {screen === 'photo' && session && photo && (
          <motion.div key="photo" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <PhotoResult
              photoDataUrl={photo.dataUrl}
              frameIndex={photo.frameIndex}
              emotionKey={session.emotionKey}
              message={session.message}
              onRetake={handleRetake}
              onDone={handleReset}
            />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
