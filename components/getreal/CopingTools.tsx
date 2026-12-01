'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useGetRealSession } from '@/lib/getreal/session';
import { useGetRealContent } from '@/lib/getreal/use-content';
import { useLocale } from '@/lib/i18n/context';
import { SectionLabel, GetRealCard } from './shared';

// Take Back Control — personalised suggestions + optional interactive tools.
// Everything optional, nothing presented as medical treatment.

const TRIGGER_LABELS: Record<string, { nl: string; en: string }> = {
  stress: { nl: 'Stress / rust', en: 'Stress / calm' },
  bored: { nl: 'Verveling', en: 'Boredom' },
  friends: { nl: 'Groepsdruk', en: 'Peer pressure' },
  lonely: { nl: 'Eenzaamheid', en: 'Loneliness' },
  insecure: { nl: 'Onzekerheid', en: 'Insecurity' },
  habit: { nl: 'Gewoonte', en: 'Habit' },
  taste: { nl: 'Smaak', en: 'Taste' },
  'hard-to-quit': { nl: 'Moeite met stoppen', en: 'Difficulty quitting' },
  other: { nl: 'Iets anders', en: 'Something else' },
};

export default function CopingTools() {
  const { answers } = useGetRealSession();
  const [tool, setTool] = useState<'breathing' | 'craving' | 'triggers' | 'planner' | 'commit' | null>(null);
  const reduceMotion = useReducedMotion();
  const { COPING } = useGetRealContent();
  const { locale } = useLocale();
  const isEn = locale === 'en';

  const T = isEn
    ? {
        head: 'What can you do in the moment itself?',
        disclaimer: 'These are practical suggestions, not medical treatment. What works differs per person.',
        toolsTitle: 'Tools you can use right away',
        tools: { breathing: '60 sec breathing', craving: '2 min craving timer', triggers: 'My triggers', planner: 'Action planner', commit: 'My commitment' },
      }
    : {
        head: 'Wat kun je doen op het moment zelf?',
        disclaimer: 'Dit zijn praktische suggesties, geen medische behandeling. Wat werkt verschilt per persoon.',
        toolsTitle: 'Direct toepasbare tools',
        tools: { breathing: '60 sec ademhaling', craving: '2 min craving-timer', triggers: 'Mijn triggers', planner: 'Actieplanner', commit: 'Mijn commitment' },
      };

  const triggers = (answers.reasons ?? [])
    .map(r => COPING.find(c => c.trigger === r))
    .filter((c): c is (typeof COPING)[number] => Boolean(c));
  const matchedTriggers = triggers.length > 0 ? triggers : [COPING.find(c => c.trigger === 'stress')!];
  const triggerLabel = (key: string) => {
    const found = TRIGGER_LABELS[key];
    return found ? (isEn ? found.en : found.nl) : key;
  };

  return (
    <div className="space-y-6">
      <GetRealCard>
        <SectionLabel>Take Back Control</SectionLabel>
        <h3 className="font-heading font-bold text-2xl sm:text-3xl text-white leading-tight mb-6">
          {T.head}
        </h3>

        <div className="space-y-4">
          {matchedTriggers.map(strategy => (
            <div key={strategy.trigger} className="px-4 py-4 rounded-xl bg-white/[0.03] border border-white/8">
              <p className="text-[10px] uppercase tracking-wider text-ember-400/80 font-semibold mb-2">
                {triggerLabel(strategy.trigger)}
              </p>
              <p className="text-sm font-semibold text-white/90 mb-2.5">{strategy.title}</p>
              <ul className="space-y-1.5">
                {strategy.items.map((item, i) => (
                  <li key={i} className="flex gap-2.5 text-sm text-white/60 leading-relaxed">
                    <span className="text-ember-500/70 mt-0.5 shrink-0">→</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs text-white/35">
          {T.disclaimer}
        </p>
      </GetRealCard>

      {/* Interactive tools */}
      <GetRealCard>
        <p className="font-heading font-semibold text-lg text-white mb-4">{T.toolsTitle}</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-5">
          {[
            { id: 'breathing', label: T.tools.breathing },
            { id: 'craving', label: T.tools.craving },
            { id: 'triggers', label: T.tools.triggers },
            { id: 'planner', label: T.tools.planner },
            { id: 'commit', label: T.tools.commit },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setTool(tool === t.id ? null : (t.id as typeof tool))}
              className={`px-3 py-3.5 rounded-xl border text-xs sm:text-sm font-medium transition-all ${
                tool === t.id
                  ? 'bg-ember-500/15 border-ember-500/50 text-white'
                  : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white hover:border-white/25'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {tool === 'breathing' && <motion.div key="b" {...panelMotion(reduceMotion)}><BreathingTool /></motion.div>}
          {tool === 'craving' && <motion.div key="c" {...panelMotion(reduceMotion)}><CravingTimer /></motion.div>}
          {tool === 'triggers' && <motion.div key="t" {...panelMotion(reduceMotion)}><TriggerMap /></motion.div>}
          {tool === 'planner' && <motion.div key="p" {...panelMotion(reduceMotion)}><ActionPlanner /></motion.div>}
          {tool === 'commit' && <motion.div key="m" {...panelMotion(reduceMotion)}><CommitmentCard /></motion.div>}
        </AnimatePresence>
      </GetRealCard>
    </div>
  );
}

function panelMotion(reduce: boolean | null) {
  return reduce
    ? {}
    : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 }, transition: { duration: 0.3 } };
}

// ── 60-second breathing tool ────────────────────────────────────────────────

function BreathingTool() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const [phase, setPhase] = useState<'in' | 'out'>('in');
  const { locale } = useLocale();
  const isEn = locale === 'en';

  // Simple metronome: 4s in, 4s out — no medical claim, just a rhythm.
  if (running && seconds > 0) {
    setTimeout(() => {
      setSeconds(s => s - 1);
      setPhase(p => (seconds % 8 < 4 ? 'out' : 'in'));
    }, 1000);
  }

  return (
    <div className="px-4 py-6 rounded-xl bg-ember-500/6 border border-ember-500/25 text-center">
      <motion.div
        animate={{ scale: running ? (phase === 'in' ? 1.15 : 0.9) : 1 }}
        transition={{ duration: 4, ease: 'easeInOut' }}
        className="w-20 h-20 mx-auto rounded-full bg-ember-500/20 border-2 border-ember-500/50 flex items-center justify-center"
      >
        <span className="font-heading font-bold text-ember-400 text-lg tabular-nums">{seconds}</span>
      </motion.div>
      <p className="mt-4 text-sm text-white/60">
        {!running && seconds === 60 && (isEn ? 'Breathe in for 4 counts, out for 4 counts. Six times. Press start.' : 'Adem 4 tellen in, 4 tellen uit. Zes keer. Druk op start.')}
        {running && phase === 'in' && (isEn ? 'Breathe in…' : 'Adem in…')}
        {running && phase === 'out' && (isEn ? 'Breathe out…' : 'Adem uit…')}
        {!running && seconds === 0 && (isEn ? 'Done. Take a moment to notice how you feel now.' : 'Klaar. Merk even op hoe je je nu voelt.')}
      </p>
      <button
        onClick={() => {
          if (seconds === 0 || !running) { setRunning(true); setSeconds(60); }
          else { setRunning(false); }
        }}
        className="mt-4 px-5 py-2.5 rounded-xl bg-ember-500 text-charcoal-950 font-heading font-semibold text-sm hover:bg-ember-400 transition-colors"
      >
        {running ? (isEn ? 'Pause' : 'Pauzeer') : seconds === 0 ? (isEn ? 'Again' : 'Opnieuw') : (isEn ? 'Start' : 'Start')}
      </button>
    </div>
  );
}

// ── 2-minute craving timer ──────────────────────────────────────────────────

function CravingTimer() {
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(120);
  const { locale } = useLocale();
  const isEn = locale === 'en';

  if (running && left > 0) {
    setTimeout(() => setLeft(l => l - 1), 1000);
  }

  const pct = ((120 - left) / 120) * 100;

  return (
    <div className="px-4 py-6 rounded-xl bg-white/[0.03] border border-white/10 text-center">
      <p className="text-xs text-white/40 mb-3 uppercase tracking-wider font-semibold">{isEn ? 'A craving comes in waves' : 'Een craving komt in golven'}</p>
      <div className="w-full max-w-xs mx-auto">
        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
          <motion.div className="h-full bg-ember-500" animate={{ width: `${pct}%` }} transition={{ duration: 0.5 }} />
        </div>
        <p className="font-heading font-bold text-3xl text-white mt-4 tabular-nums">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </p>
        <p className="mt-2 text-sm text-white/55 leading-relaxed">
          {left === 120 && (isEn ? 'An average craving wave usually passes within a few minutes. Hang in there and watch it happen.' : 'Een gemiddelde craving-golf gaat meestal binnen enkele minuten weer over. Hou vol en kijk ernaartoe.')}
          {left > 0 && left < 120 && (isEn ? 'The wave is fading. Breathe, move your hands, do something — 2 minutes.' : 'De golf wordt minder. Adem, beweeg je handen, doe iets — 2 minuten.')}
          {left === 0 && (isEn ? 'Over. The wave has passed. You did it — this is proof that cravings are temporary.' : 'Voorbij. De golf is over. Je hebt het gedaan — dit is bewijs dat cravings tijdelijk zijn.')}
        </p>
        <button
          onClick={() => { setRunning(!running); if (left === 0) setLeft(120); }}
          className="mt-4 px-5 py-2.5 rounded-xl bg-ember-500 text-charcoal-950 font-heading font-semibold text-sm hover:bg-ember-400 transition-colors"
        >
          {running ? (isEn ? 'Stop' : 'Stop') : left === 0 ? (isEn ? 'One more time' : 'Nog een keer') : (isEn ? 'Start 2 minutes' : 'Start 2 minuten')}
        </button>
      </div>
    </div>
  );
}

// ── Trigger map ─────────────────────────────────────────────────────────────

function TriggerMap() {
  const { answers } = useGetRealSession();
  const { locale } = useLocale();
  const isEn = locale === 'en';
  const reasons = answers.reasons ?? [];
  const triggerLabel = (key: string) => {
    const found = TRIGGER_LABELS[key];
    return found ? (isEn ? found.en : found.nl) : key;
  };
  return (
    <div className="px-4 py-5 rounded-xl bg-white/[0.03] border border-white/10">
      <p className="text-sm text-white/60 leading-relaxed mb-3">
        {isEn ? 'You indicated that you use because of: ' : 'Jij gaf aan dat je gebruikt omdat: '}
        {reasons.length > 0
          ? reasons.map(r => triggerLabel(r)).join(' · ')
          : (isEn
            ? 'you have not filled that in yet — go back to the Reality Check to discover it.'
            : 'dat heb je nog niet ingevuld — ga terug naar de Reality Check om het te ontdekken.')}
      </p>
      <p className="text-xs text-white/40 leading-relaxed">
        {isEn
          ? 'At the moments these triggers come up, the chance of automatic use is highest. Recognise them in time — that is already half the work.'
          : 'Op de momenten dat deze triggers opkomen, is de kans op automatische gebruik het grootst. Herken ze op tijd — dat is al de helft.'}
      </p>
    </div>
  );
}

// ── Action planner ──────────────────────────────────────────────────────────

function ActionPlanner() {
  const [text, setText] = useState('');
  const { locale } = useLocale();
  const isEn = locale === 'en';
  return (
    <div className="px-4 py-5 rounded-xl bg-white/[0.03] border border-white/10">
      <p className="text-sm font-semibold text-white/85 mb-2">{isEn ? 'My next step' : 'Mijn volgende stap'}</p>
      <p className="text-xs text-white/40 mb-3">{isEn ? 'What will you do at the moment the urge comes? Write it down — on your phone, on paper, below.' : 'Wat ga je doen op het moment dat de behoefte komt? Schrijf het op — in je telefoon, op papier, hieronder.'}</p>
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder={isEn ? 'E.g. if I feel like it, I first take a walk around the block.' : 'Bijv: als ik zin heb, loop ik eerst een rondje om het blok.'}
        rows={3}
        className="w-full glass rounded-xl px-4 py-3 text-white font-body text-sm outline-none border border-white/10 focus:border-ember-500/40 transition-colors resize-none"
      />
      {text.trim() && <p className="mt-2 text-xs text-ember-400">{isEn ? 'Remember: small steps beat big plans.' : 'Onthouden: kleine stappen winnen van grote plannen.'}</p>}
    </div>
  );
}

// ── Commitment card ─────────────────────────────────────────────────────────

function CommitmentCard() {
  const [pledge, setPledge] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const { locale } = useLocale();
  const isEn = locale === 'en';
  return (
    <div className="px-4 py-5 rounded-xl bg-ember-500/6 border border-ember-500/25">
      <p className="text-sm font-semibold text-white/90 mb-2">{isEn ? 'My commitment' : 'Mijn commitment'}</p>
      <p className="text-xs text-white/45 mb-3">{isEn ? 'Write down what you want to do this coming week. It stays on your device — nobody else sees it.' : 'Vul in wat jij de komende week wilt doen. Dit blijft op jouw apparaat — niemand anders ziet het.'}</p>
      <input
        value={pledge}
        onChange={e => setPledge(e.target.value)}
        placeholder={isEn ? 'This week I will…' : 'Deze week ga ik…'}
        className="w-full glass rounded-xl px-4 py-3 text-white font-body text-sm outline-none border border-white/10 focus:border-ember-500/40 transition-colors"
      />
      {pledge.trim() && (
        <button
          onClick={() => setConfirmed(true)}
          className="mt-3 px-5 py-2.5 rounded-xl bg-ember-500 text-charcoal-950 font-heading font-semibold text-sm hover:bg-ember-400 transition-colors"
        >
          {isEn ? 'This is my plan' : 'Dit is mijn plan'}
        </button>
      )}
      {confirmed && (
        <p className="mt-3 text-sm text-ember-400 font-medium">{isEn ? 'Remember: progress does not have to be perfect.' : 'Onthouden: vooruitgang hoeft niet perfect te zijn.'}</p>
      )}
    </div>
  );
}
