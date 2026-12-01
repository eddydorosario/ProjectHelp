'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Presentation as PresentationIcon } from 'lucide-react';
import GetRealBar from '@/components/getreal/GetRealBar';
import { SectionLabel } from '@/components/getreal/shared';
import { useGetRealContent } from '@/lib/getreal/use-content';
import { useLocale } from '@/lib/i18n/context';

// GET REAL Workshop Mode — for coaches, schools and youth organisations.
// Fullscreen presentation with keyboard navigation and facilitator notes.

interface WorkshopFormat {
  id: string;
  minutes: number;
  labelNl: string;
  labelEn: string;
  sequenceNl: string[];
  sequenceEn: string[];
}

const FORMATS: WorkshopFormat[] = [
  {
    id: '15', minutes: 15, labelNl: '15 minuten', labelEn: '15 minutes',
    sequenceNl: ['Welkom + doel (2 min)', 'Myth Buster groepsquiz (5 min)', 'Nicotine Loop demonstratie (5 min)', 'Afsluiting + waar hulp vinden (3 min)'],
    sequenceEn: ['Welcome + goal (2 min)', 'Myth Buster group quiz (5 min)', 'Nicotine Loop demonstration (5 min)', 'Closing + where to find help (3 min)'],
  },
  {
    id: '30', minutes: 30, labelNl: '30 minuten', labelEn: '30 minutes',
    sequenceNl: ['Welkom + doel (3 min)', 'Myth Buster groepsquiz (8 min)', 'Nicotine Loop demonstratie (6 min)', 'Discussievraag in tweetallen (7 min)', 'Casus bespreken (4 min)', 'Afsluiting (2 min)'],
    sequenceEn: ['Welcome + goal (3 min)', 'Myth Buster group quiz (8 min)', 'Nicotine Loop demonstration (6 min)', 'Discussion question in pairs (7 min)', 'Discuss case (4 min)', 'Closing (2 min)'],
  },
  {
    id: '45', minutes: 45, labelNl: '45 minuten', labelEn: '45 minutes',
    sequenceNl: ['Welkom + doel (5 min)', 'Myth Buster groepsquiz (10 min)', 'Nicotine Loop + hersenen (10 min)', 'Casus in groepjes (8 min)', 'Discussievraag plenair (7 min)', 'Reflectie + afsluiting (5 min)'],
    sequenceEn: ['Welcome + goal (5 min)', 'Myth Buster group quiz (10 min)', 'Nicotine Loop + brain (10 min)', 'Case in small groups (8 min)', 'Discussion question plenary (7 min)', 'Reflection + closing (5 min)'],
  },
  {
    id: '60', minutes: 60, labelNl: '60 minuten', labelEn: '60 minutes',
    sequenceNl: ['Welkom + doel (5 min)', 'Myth Buster groepsquiz (10 min)', 'Nicotine Loop + hersenen (12 min)', 'Casus in groepjes (10 min)', 'Discussievragen plenair (10 min)', 'Groepsoefening: nee zeggen (8 min)', 'Reflectie + afsluiting (5 min)'],
    sequenceEn: ['Welcome + goal (5 min)', 'Myth Buster group quiz (10 min)', 'Nicotine Loop + brain (12 min)', 'Case in small groups (10 min)', 'Discussion questions plenary (10 min)', 'Group exercise: saying no (8 min)', 'Reflection + closing (5 min)'],
  },
];

const DISCUSSIONS = [
  {
    qNl: 'Waarom beginnen jongeren met vapen?',
    qEn: 'Why do young people start vaping?',
    noteNl: 'Laat 3-4 antwoorden komen voordat je zelf iets zegt. Groepsdruk en nieuwsgierigheid komen meestal vanzelf.',
    noteEn: 'Let 3-4 answers come before you say something yourself. Peer pressure and curiosity usually come up naturally.',
  },
  {
    qNl: 'Is iets nog een vrije keuze wanneer je het moeilijk kunt laten?',
    qEn: 'Is something still a free choice when you find it hard to let go?',
    noteNl: 'Spannende discussie. Geen goed/fout — het gaat om het nadenken zelf.',
    noteEn: 'Exciting discussion. No right/wrong — it is about the thinking itself.',
  },
  {
    qNl: 'Waarom voelt nicotine soms als een oplossing voor stress?',
    qEn: 'Why does nicotine sometimes feel like a solution to stress?',
    noteNl: 'Koppel terug naar de Nicotine Loop: tijdelijke rust vs. echte oplossing.',
    noteEn: 'Link back to the Nicotine Loop: temporary calm vs. real solution.',
  },
  {
    qNl: 'Wat zou je tegen een vriend zeggen die wil stoppen?',
    qEn: 'What would you say to a friend who wants to quit?',
    noteNl: 'Laat concrete zinnen bedenken. Geen preek, wel steun.',
    noteEn: 'Have them come up with concrete sentences. No sermon, but support.',
  },
  {
    qNl: 'Hoe kun je omgaan met groepsdruk?',
    qEn: 'How can you deal with peer pressure?',
    noteNl: 'Oefen concrete zinnen hardop. Rollenspel werkt hier goed.',
    noteEn: 'Practise concrete sentences out loud. Role-playing works well here.',
  },
];

const CASES = [
  {
    titleNl: 'Casus: Mila, 15',
    titleEn: 'Case: Mila, 15',
    textNl: 'Mila vapet sinds een half jaar, vooral op schooltijd en in de avond. Ze zegt: "Het maakt me rustig voor een toets." De laatste tijd heeft ze het vaker nodig — ook op momenten dat ze eigenlijk niet van plan was.',
    textEn: 'Mila has been vaping for six months, mostly during school hours and in the evening. She says: "It calms me before a test." Lately she needs it more often — also at moments when she had not planned to.',
    questionsNl: ['Wat valt op in Mila\'s verhaal?', 'Welke stap uit de Nicotine Loop herken je?', 'Wat zou Mila kunnen proberen?'],
    questionsEn: ['What stands out in Mila\'s story?', 'Which step from the Nicotine Loop do you recognise?', 'What could Mila try?'],
    noteNl: 'Casus is fictief. Gebruik hem om de cirkel in concreto te bespreken zonder dat iemand over zichzelf hoeft te praten.',
    noteEn: 'The case is fictional. Use it to discuss the circle concretely without anyone having to talk about themselves.',
  },
  {
    titleNl: 'Casus: Jayden, 17',
    titleEn: 'Case: Jayden, 17',
    textNl: 'Jayden rookt af en toe, vooral in het weekend met vrienden. "Ik ben niet verslaafd, ik doe het alleen gezellig." Zijn twee beste vrienden zijn al gestopt.',
    textEn: 'Jayden smokes now and then, mostly in the weekend with friends. "I\'m not addicted, I only do it to be social." His two best friends have already quit.',
    questionsNl: ['Is dagelijks gebruik nodig om afhankelijk te worden?', 'Wat speelt "gezelligheid" hier voor rol?', 'Wat zou Jayden helpen?'],
    questionsEn: ['Is daily use needed to become dependent?', 'What role does "being social" play here?', 'What would help Jayden?'],
    noteNl: 'Koppel terug naar de mythe: "Je kunt afhankelijk worden zonder iedere dag te gebruiken" — waar.',
    noteEn: 'Link back to the myth: "You can become dependent without using every day" — true.',
  },
];

export default function WorkshopMode() {
  const [format, setFormat] = useState<WorkshopFormat | null>(null);
  const [presenting, setPresenting] = useState(false);
  const [slide, setSlide] = useState(0);
  const { LOOP_STAGES, LOOP_TIMELINE } = useGetRealContent();
  const { locale } = useLocale();
  const isEn = locale === 'en';

  const T = isEn
    ? {
        subLabel: 'For coaches, schools and youth organisations',
        intro: 'A ready-made lesson programme about smoking and vaping. Choose a format, open the presentation mode on a big screen, and guide the session with the facilitator notes. Participants never have to share anything about their own use.',
        pick: 'Choose your format',
        minutes: 'minutes',
        sequence: 'Suggested sequence — ',
        openPresentation: 'Open presentation mode',
        discussions: 'Discussion questions',
        facilitator: 'Facilitator:',
        cases: 'Fictional cases',
        warning: 'Important: never let participants share their own use in the group. This session is about facts and insight — not personal confessions.',
        close: 'Close (Esc)',
        prev: 'Previous',
        next: 'Next',
        done: 'Done',
        facilitatorNote: 'Facilitator note',
      }
    : {
        subLabel: 'Voor coaches, scholen en jongerenorganisaties',
        intro: 'Een kant-en-klaar lesprogramma over roken en vapen. Kies een formaat, open de presentatiemodus op een groot scherm, en begeleid de sessie met de facilitatornotities. Deelnemers hoeven nooit iets over eigen gebruik te delen.',
        pick: 'Kies je formaat',
        minutes: 'minuten',
        sequence: 'Voorgestelde opbouw — ',
        openPresentation: 'Open presentatiemodus',
        discussions: 'Discussievragen',
        facilitator: 'Facilitator:',
        cases: 'Fictieve casussen',
        warning: 'Belangrijk: laat deelnemers nooit hun eigen gebruik in de groep delen. Deze sessie gaat om feiten en inzicht — niet om persoonlijke onthullingen.',
        close: 'Sluiten (Esc)',
        prev: 'Vorige',
        next: 'Volgende',
        done: 'Klaar',
        facilitatorNote: 'Facilitator-notitie',
      };

  const strings = isEn
    ? {
        discussions: DISCUSSIONS.map(d => ({ q: d.qEn, note: d.noteEn })),
        cases: CASES.map(c => ({ title: c.titleEn, text: c.textEn, questions: c.questionsEn, note: c.noteEn })),
      }
    : {
        discussions: DISCUSSIONS.map(d => ({ q: d.qNl, note: d.noteNl })),
        cases: CASES.map(c => ({ title: c.titleNl, text: c.textNl, questions: c.questionsNl, note: c.noteNl })),
      };

  if (presenting && format) {
    return <Presentation format={format} slide={slide} setSlide={setSlide} exit={() => { setPresenting(false); setSlide(0); }} strings={T} isEn={isEn} loopStages={LOOP_STAGES} loopTimeline={LOOP_TIMELINE} discussions={strings.discussions} cases={strings.cases} />;
  }

  return (
    <>
      <GetRealBar moduleTitle="Workshop Mode" />
      <section className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-3xl mx-auto space-y-8">
          <div>
            <SectionLabel>{T.subLabel}</SectionLabel>
            <h1 className="font-heading font-bold text-display-lg text-white mb-3">GET REAL Workshop Mode</h1>
            <p className="text-white/55 leading-relaxed">
              {T.intro}
            </p>
          </div>

          {/* Format picker */}
          <div>
            <p className="font-heading font-semibold text-lg text-white mb-3">{T.pick}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {FORMATS.map(f => (
                <button
                  key={f.id}
                  onClick={() => setFormat(f)}
                  className={`px-4 py-4 rounded-xl border text-center transition-all ${
                    format?.id === f.id
                      ? 'bg-ember-500/15 border-ember-500/50 text-white'
                      : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white hover:border-white/25'
                  }`}
                >
                  <span className="block font-heading font-bold text-xl">{f.minutes}</span>
                  <span className="block text-[11px] uppercase tracking-wide mt-0.5">{T.minutes}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Format sequence */}
          <AnimatePresence>
            {format && (
              <motion.div
                key={format.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="glass rounded-2xl border border-white/10 p-5 sm:p-6"
              >
                <p className="font-heading font-semibold text-lg text-white mb-4">{T.sequence}{isEn ? format.labelEn : format.labelNl}</p>
                <ol className="space-y-2.5">
                  {(isEn ? format.sequenceEn : format.sequenceNl).map((step, i) => (
                    <li key={i} className="flex gap-3 text-sm text-white/70">
                      <span className="w-6 h-6 rounded-lg bg-ember-500/15 border border-ember-500/30 text-ember-400 font-heading font-bold text-xs flex items-center justify-center shrink-0">{i + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
                <button
                  onClick={() => setPresenting(true)}
                  className="mt-5 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-ember-500 text-charcoal-950 font-heading font-semibold text-sm hover:bg-ember-400 transition-colors"
                >
                  <PresentationIcon className="w-4 h-4" />
                  {T.openPresentation}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Discussion questions */}
          <div>
            <p className="font-heading font-semibold text-lg text-white mb-3">{T.discussions}</p>
            <div className="space-y-3">
              {strings.discussions.map(d => (
                <div key={d.q} className="glass rounded-2xl border border-white/8 p-5">
                  <p className="font-heading font-semibold text-white text-base mb-2">{d.q}</p>
                  <p className="text-xs text-white/45 leading-relaxed"><span className="text-ember-400/90 font-semibold">{T.facilitator}</span> {d.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Cases */}
          <div>
            <p className="font-heading font-semibold text-lg text-white mb-3">{T.cases}</p>
            <div className="space-y-3">
              {strings.cases.map(c => (
                <div key={c.title} className="glass rounded-2xl border border-white/8 p-5">
                  <p className="font-heading font-semibold text-white mb-2">{c.title}</p>
                  <p className="text-sm text-white/60 leading-relaxed mb-3">{c.text}</p>
                  <ul className="space-y-1 mb-3">
                    {c.questions.map(q => <li key={q} className="text-sm text-white/75 flex gap-2"><span className="text-ember-500/70">?</span>{q}</li>)}
                  </ul>
                  <p className="text-xs text-white/40"><span className="text-ember-400/90 font-semibold">{T.facilitator}</span> {c.note}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-white/30 leading-relaxed">
            {T.warning}
          </p>
        </div>
      </section>
    </>
  );
}

// ── Presentation mode ───────────────────────────────────────────────────────

interface WorkshopStrings {
  subLabel: string;
  intro: string;
  pick: string;
  minutes: string;
  sequence: string;
  openPresentation: string;
  discussions: string;
  facilitator: string;
  cases: string;
  warning: string;
  close: string;
  prev: string;
  next: string;
  done: string;
  facilitatorNote: string;
}

function Presentation({
  format, slide, setSlide, exit, strings, isEn, loopStages, loopTimeline, discussions, cases,
}: {
  format: WorkshopFormat;
  slide: number;
  setSlide: (n: number) => void;
  exit: () => void;
  strings: WorkshopStrings;
  isEn: boolean;
  loopStages: { label: string }[];
  loopTimeline: { label: string; text: string }[];
  discussions: { q: string; note: string }[];
  cases: { title: string; text: string; questions: string[]; note: string }[];
}) {
  const slides = buildSlides(format, isEn, loopStages, loopTimeline, discussions, cases);
  const current = slides[Math.min(slide, slides.length - 1)];
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 bg-charcoal-950 flex flex-col"
      onKeyDown={e => {
        if (e.key === 'ArrowRight' || e.key === ' ') setSlide(Math.min(slide + 1, slides.length - 1));
        if (e.key === 'ArrowLeft') setSlide(Math.max(slide - 1, 0));
        if (e.key === 'Escape') exit();
      }}
      tabIndex={0}
      ref={el => el?.focus()}
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/8">
        <p className="text-sm text-white/50">GET REAL Workshop · {isEn ? format.labelEn : format.labelNl}</p>
        <button onClick={exit} className="text-sm text-white/60 hover:text-white transition-colors">{strings.close}</button>
      </div>

      <div className="flex-1 flex items-center justify-center px-8 sm:px-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide}
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="max-w-4xl w-full"
          >
            {current.label && <p className="text-ember-400 font-heading font-semibold text-xl sm:text-2xl mb-4">{current.label}</p>}
            {current.title && <h2 className="font-heading font-bold text-4xl sm:text-6xl text-white leading-tight mb-6">{current.title}</h2>}
            {current.body && <p className="text-lg sm:text-2xl text-white/65 leading-relaxed max-w-3xl">{current.body}</p>}
            {current.list && (
              <ul className="space-y-4 mt-4">
                {current.list.map((item, i) => (
                  <li key={i} className="text-lg sm:text-2xl text-white/75 flex gap-4"><span className="text-ember-500 shrink-0">→</span>{item}</li>
                ))}
              </ul>
            )}
            {current.note && (
              <div className="mt-8 px-5 py-4 rounded-xl bg-white/[0.04] border border-white/10">
                <p className="text-xs uppercase tracking-wider text-ember-400/80 font-semibold mb-1">{strings.facilitatorNote}</p>
                <p className="text-sm sm:text-base text-white/55">{current.note}</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between px-6 py-4 border-t border-white/8">
        <button onClick={() => setSlide(Math.max(slide - 1, 0))} disabled={slide === 0} className="inline-flex items-center gap-2 text-white/50 hover:text-white disabled:opacity-25 transition-colors">
          <ChevronLeft className="w-5 h-5" /> {strings.prev}
        </button>
        <div className="flex gap-1.5">
          {slides.map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all ${i === slide ? 'w-6 bg-ember-500' : 'w-1.5 bg-white/15'}`} />
          ))}
        </div>
        <button onClick={() => (slide < slides.length - 1 ? setSlide(slide + 1) : exit())} className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors">
          {slide < slides.length - 1 ? <>{strings.next} <ChevronRight className="w-5 h-5" /></> : strings.done}
        </button>
      </div>
    </motion.div>
  );
}

interface Slide {
  label?: string;
  title?: string;
  body?: string;
  list?: string[];
  note?: string;
}

function buildSlides(
  format: WorkshopFormat,
  isEn: boolean,
  loopStages: { label: string }[],
  loopTimeline: { label: string; text: string }[],
  discussions: { q: string; note: string }[],
  cases: { title: string; text: string; questions: string[]; note: string }[],
): Slide[] {
  const base: Slide[] = [
    {
      title: 'GET REAL',
      body: isEn
        ? 'A workshop session about smoking and vaping — for your group.'
        : 'Een workshopsessie over roken en vapen — voor bij jullie in de groep.',
      note: isEn
        ? 'Welcome briefly. Say that nobody has to share anything about themselves; it is about facts and insight.'
        : 'Welkom kort. Zeg dat niemand iets over zichzelf hoeft te delen; het gaat om feiten en inzicht.',
    },
    {
      label: 'Myth Buster',
      title: isEn ? 'True or false?' : 'Waar of niet waar?',
      body: isEn
        ? 'We do a group quiz. Have the group point left (true) or right (false) — or have them raise hands.'
        : 'We doen een groepsquiz. Wijs met de groep naar links (waar) of rechts (niet waar) — of laat ze handen opsteken.',
      note: isEn
        ? 'Use the Myth Buster on a screen or phone. Read each statement out loud. Discuss briefly after each reveal.'
        : 'Gebruik de Myth Buster op een scherm of telefoon. Lees elke stelling hardop voor. Bespreek kort na elke onthulling.',
    },
    {
      label: isEn ? 'The Nicotine Loop' : 'De Nicotine Loop',
      title: isEn
        ? 'Do you really get calmer, or does the restlessness disappear temporarily?'
        : 'Word je echt rustig, of verdwijnt tijdelijk de onrust?',
      list: loopStages.map((s, i) => `${i + 1}. ${s.label}`),
      note: isEn
        ? 'Walk the circle once. Then ask: "where in the circle would you recognise your friend?"'
        : 'Loop de cirkel een keer rond. Vraag daarna: "waar in de cirkel zou jij je vriend(in) herkennen?"',
    },
    {
      label: isEn ? 'Timeline' : 'Tijdlijn',
      title: isEn ? 'What happens after use?' : 'Wat gebeurt er na gebruik?',
      list: loopTimeline.map(t => `${t.label}: ${t.text}`),
      note: isEn
        ? 'Mention that this is illustrative — not a measurement. Timing differs per person.'
        : 'Benoem dat dit illustratief is — geen meting. Timing verschilt per persoon.',
    },
    {
      label: isEn ? 'In your head' : 'In je hoofd',
      title: isEn ? 'Your brain is still developing.' : 'Je hersenen zijn nog in ontwikkeling.',
      body: isEn
        ? 'Your brain keeps developing until you are 25 — and precisely because of that, young people are more sensitive to the addictive effect of nicotine.'
        : 'Tot je 25e blijft je brein zich ontwikkelen — juist daardoor zijn jongeren gevoeliger voor de verslavende werking van nicotine.',
      note: isEn
        ? 'Link to Inside Your Brain in the module for those who want to read more.'
        : 'Koppel naar Inside Your Brain in de module voor wie meer wil lezen.',
    },
    {
      label: isEn ? 'Discussion' : 'Discussie',
      title: discussions[0].q,
      body: isEn ? 'Discuss with the group. There are no wrong answers.' : 'Bespreek met de groep. Er zijn geen foute antwoorden.',
      note: discussions[0].note,
    },
    {
      label: isEn ? 'Discussion' : 'Discussie',
      title: discussions[1].q,
      note: discussions[1].note,
    },
    {
      label: isEn ? 'Case' : 'Casus',
      title: cases[0].title,
      body: cases[0].text,
      list: cases[0].questions,
      note: cases[0].note,
    },
    {
      label: isEn ? 'Case' : 'Casus',
      title: cases[1].title,
      body: cases[1].text,
      list: cases[1].questions,
      note: cases[1].note,
    },
    {
      label: isEn ? 'Group exercise' : 'Groepsoefening',
      title: isEn ? 'Say no — out loud' : 'Zeg nee — hardop',
      body: isEn
        ? 'Practise in pairs: someone offers you a vape, you refuse in one short sentence.'
        : 'Oefen in tweetallen: iemand biedt je een vape aan, jij weigert in één korte zin.',
      list: isEn
        ? ['"No man, I\'m not doing that."', '"Not today."', '"I\'m good as I am."']
        : ['"Nee man, ik doe niet mee."', '"Niet vandaag."', "'Ik ben goed zoals het is.'"],
      note: isEn
        ? 'Have 2-3 pairs read out a sentence. Normalise that saying no can feel hard.'
        : 'Laat 2-3 tweetallen een zin voorlezen. Normaliseer dat nee zeggen lastig kan voelen.',
    },
    {
      label: isEn ? 'Closing' : 'Afsluiting',
      title: isEn ? 'No judgement. No sermon. Just the facts.' : 'Geen oordeel. Geen preek. Gewoon de feiten.',
      list: isEn
        ? [
            'Free and anonymous: getreal at projecthelp.nl',
            'Help with quitting: ikstopnu.nl',
            'Questions or talking: Project HELP',
          ]
        : [
            'Gratis en anoniem: getreal op projecthelp.nl',
            'Hulp bij stoppen: ikstopnu.nl',
            'Vragen of praten: Project HELP',
          ],
      note: isEn
        ? 'Close with: knowledge is the first step. The second step may have everyone\'s own pace.'
        : 'Sluit af met: kennis is de eerste stap. De tweede stap mag iedereens eigen tempo hebben.',
    },
  ];
  return base;
}
