'use client';

import { useState, useCallback } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import StaffSetup from '@/components/ide/StaffSetup';
import ActivitySelect, { type ActivityType } from '@/components/ide/ActivitySelect';
import IdeHome from '@/components/ide/IdeHome';
import SpinWheel from '@/components/ide/SpinWheel';
import DiceRoll from '@/components/ide/DiceRoll';
import FlipCard from '@/components/ide/FlipCard';
import ThisOrThat from '@/components/ide/ThisOrThat';
import MysteryDoors from '@/components/ide/MysteryDoors';
import MoodMeter from '@/components/ide/MoodMeter';
import MessageReveal from '@/components/ide/MessageReveal';
import IdeCard from '@/components/ide/IdeCard';
import CameraCapture from '@/components/ide/CameraCapture';
import PhotoResult from '@/components/ide/PhotoResult';
import AttractMode from '@/components/ide/AttractMode';
import OutreachHUD, { EVENT_THEMES } from '@/components/ide/OutreachHUD';
import type { EventTheme } from '@/components/ide/OutreachHUD';
import IdleCountdown from '@/components/ide/IdleCountdown';
import { useIdleTimer } from '@/components/ide/useIdleTimer';
import { MESSAGES, randomFrom } from '@/components/ide/ide-data';
import type { EmotionKey } from '@/components/ide/ide-data';
import CampaignIntroScreen from '@/components/ide/campaign/CampaignIntroScreen';
import { useIdeCampaign } from '@/components/ide/campaign/useIdeCampaign';
import { incrementCampaignInteraction } from '@/components/ide/campaign/ide-campaign-store';
import '@/components/ide/ide.css';

type Screen =
  | 'setup'
  | 'activity-select'
  | 'wheel'
  | 'dice'
  | 'flip'
  | 'thisorthat'
  | 'doors'
  | 'mood'
  | 'emotion'
  | 'reveal'
  | 'story'
  | 'camera'
  | 'photo';

const PAUSE_IDLE_ON: Screen[] = ['camera', 'photo', 'setup'];
const ATTRACT_ON:    Screen[] = ['activity-select'];

interface Staff { name: string; city: string; team: string; event: string; }
interface Session { emotionKey: EmotionKey; message: string; bg: string; }
interface Photo { dataUrl: string; frameIndex: number; }

const ease = [0.22, 1, 0.36, 1] as const;

const variants: Variants = {
  enter:  { opacity: 0, scale: 1.04, filter: 'blur(8px)' },
  center: { opacity: 1, scale: 1,    filter: 'blur(0px)', transition: { duration: 0.6, ease } },
  exit:   { opacity: 0, scale: 0.96, filter: 'blur(6px)', transition: { duration: 0.4, ease } },
};

const FALLBACK_BG    = '/ide/backgrounds/bg1.jpg';
const IDLE_TIMEOUT   = 45_000;
const IDLE_COUNTDOWN = 20_000;
const ATTRACT_TIMEOUT = 60_000;

export default function IdePage() {
  const [screen,  setScreen]  = useState<Screen>('setup');
  const [staff,   setStaff]   = useState<Staff | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [photo,   setPhoto]   = useState<Photo | null>(null);
  const [theme,   setTheme]   = useState<EventTheme>(EVENT_THEMES[0]);
  const [attract, setAttract] = useState(false);
  const [hasHadSession, setHasHadSession] = useState(false);

  const { campaign, glowColor, activityOrder, showIntro, dismissIntro } = useIdeCampaign();

  const isPaused = PAUSE_IDLE_ON.includes(screen);

  const handleAutoReset = useCallback(() => {
    setSession(null);
    setPhoto(null);
    if (staff) setScreen('activity-select');
  }, [staff]);

  const handleAttractReset = useCallback(() => {
    if (ATTRACT_ON.includes(screen)) setAttract(true);
  }, [screen]);

  const { secondsLeft, cancel: cancelIdle } = useIdleTimer({
    timeout:           IDLE_TIMEOUT,
    countdownDuration: IDLE_COUNTDOWN,
    onReset:           handleAutoReset,
    paused: isPaused || screen === 'setup' || screen === 'activity-select' || attract,
  });

  useIdleTimer({
    timeout:           ATTRACT_TIMEOUT,
    countdownDuration: 1000,
    onReset:           handleAttractReset,
    paused: isPaused || screen !== 'activity-select' || !hasHadSession,
  });

  function trackInteract() {
    if (campaign) incrementCampaignInteraction(campaign.slug);
  }

  function handleStart(s: Staff) {
    setStaff(s);
    setScreen('activity-select');
  }

  function handleActivitySelect(activity: ActivityType) {
    setAttract(false);
    trackInteract();
    if      (activity === 'emotion')    setScreen('emotion');
    else if (activity === 'wheel')      setScreen('wheel');
    else if (activity === 'dice')       setScreen('dice');
    else if (activity === 'flip')       setScreen('flip');
    else if (activity === 'thisorthat') setScreen('thisorthat');
    else if (activity === 'doors')      setScreen('doors');
    else if (activity === 'mood')       setScreen('mood');
  }

  function handleActivityResult(emotionKey: EmotionKey, message: string, bg?: string) {
    setSession({ emotionKey, message, bg: bg ?? FALLBACK_BG });
    setScreen('reveal');
  }

  function handleEmotion(emotionKey: EmotionKey, bg: string) {
    setSession({ emotionKey, message: randomFrom(MESSAGES[emotionKey]), bg });
    setScreen('reveal');
  }

  function handleViewCard()   { setScreen('story'); }
  function handleOpenCamera() { setScreen('camera'); }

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
    setHasHadSession(true);
    setScreen('activity-select');
  }

  function handleBackToSelect() { setScreen('activity-select'); }
  function handleBackToStory()  { setScreen('story'); }

  function handleAttractInteract() { setAttract(false); }

  const themeGlow = campaign ? glowColor : theme.glow;

  return (
    <div
      className="ide-root"
      style={{ '--theme-glow': themeGlow } as React.CSSProperties}
    >
      {/* ── Campaign intro screen ── */}
      <AnimatePresence>
        {showIntro && campaign && (
          <motion.div
            key="campaign-intro"
            className="ide-page-layer"
            style={{ zIndex: 60 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.5 } }}
          >
            <CampaignIntroScreen campaign={campaign} onDismiss={dismissIntro} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Attract mode ── */}
      <AnimatePresence>
        {attract && (
          <motion.div key="attract" className="ide-page-layer" style={{ zIndex: 50 }}>
            <AttractMode onInteract={handleAttractInteract} staff={staff} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main screens ── */}
      <AnimatePresence mode="wait">

        {screen === 'setup' && !attract && !showIntro && (
          <motion.div key="setup" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <StaffSetup onStart={handleStart} />
          </motion.div>
        )}

        {screen === 'activity-select' && staff && !attract && (
          <motion.div key="activity-select" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <ActivitySelect
              staff={staff}
              onSelect={handleActivitySelect}
              activityOrder={activityOrder}
              campaignGlow={campaign ? glowColor : undefined}
              campaignBadge={campaign ? campaign.name : undefined}
            />
          </motion.div>
        )}

        {screen === 'wheel' && !attract && (
          <motion.div key="wheel" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <SpinWheel onResult={(ek, msg) => handleActivityResult(ek, msg)} onBack={handleBackToSelect} />
          </motion.div>
        )}

        {screen === 'dice' && !attract && (
          <motion.div key="dice" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <DiceRoll onResult={(ek, msg) => handleActivityResult(ek, msg)} onBack={handleBackToSelect} />
          </motion.div>
        )}

        {screen === 'flip' && !attract && (
          <motion.div key="flip" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <FlipCard onResult={(ek, msg) => handleActivityResult(ek, msg)} onBack={handleBackToSelect} />
          </motion.div>
        )}

        {screen === 'thisorthat' && !attract && (
          <motion.div key="thisorthat" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <ThisOrThat onResult={(ek, msg) => handleActivityResult(ek, msg)} onBack={handleBackToSelect} />
          </motion.div>
        )}

        {screen === 'doors' && !attract && (
          <motion.div key="doors" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <MysteryDoors onResult={(ek, msg) => handleActivityResult(ek, msg)} onBack={handleBackToSelect} />
          </motion.div>
        )}

        {screen === 'mood' && !attract && (
          <motion.div key="mood" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <MoodMeter onResult={(ek, msg) => handleActivityResult(ek, msg)} onBack={handleBackToSelect} />
          </motion.div>
        )}

        {screen === 'emotion' && staff && !attract && (
          <motion.div key="emotion" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <IdeHome staff={staff} onEmotion={handleEmotion} />
          </motion.div>
        )}

        {screen === 'reveal' && session && !attract && (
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

        {screen === 'story' && session && !attract && (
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

        {screen === 'camera' && session && !attract && (
          <motion.div key="camera" variants={variants} initial="enter" animate="center" exit="exit" className="ide-page-layer">
            <CameraCapture
              emotionKey={session.emotionKey}
              message={session.message}
              onCapture={handleCapture}
              onCancel={handleBackToStory}
            />
          </motion.div>
        )}

        {screen === 'photo' && session && photo && !attract && (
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

      {/* ── Outreach HUD — visible on all post-setup screens ── */}
      {staff && !attract && screen !== 'camera' && screen !== 'photo' && (
        <OutreachHUD
          staff={staff}
          theme={campaign ? { ...theme, glow: glowColor } : theme}
          onThemeChange={setTheme}
        />
      )}

      {/* ── Idle countdown ── */}
      <AnimatePresence>
        {secondsLeft !== null && !attract && (
          <IdleCountdown
            key="countdown"
            secondsLeft={secondsLeft}
            onCancel={cancelIdle}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
