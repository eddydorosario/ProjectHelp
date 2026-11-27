'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Presentation as PresentationIcon } from 'lucide-react';
import GetRealBar from '@/components/getreal/GetRealBar';
import { SectionLabel } from '@/components/getreal/shared';
import { LOOP_STAGES, LOOP_TIMELINE } from '@/lib/getreal/content';

// GET REAL Workshop Mode — for coaches, schools and youth organisations.
// Fullscreen presentation with keyboard navigation and facilitator notes.

interface WorkshopFormat {
  id: string;
  minutes: number;
  label: string;
  sequence: string[];
}

const FORMATS: WorkshopFormat[] = [
  {
    id: '15', minutes: 15, label: '15 minuten',
    sequence: ['Welkom + doel (2 min)', 'Myth Buster groepsquiz (5 min)', 'Nicotine Loop demonstratie (5 min)', 'Afsluiting + waar hulp vinden (3 min)'],
  },
  {
    id: '30', minutes: 30, label: '30 minuten',
    sequence: ['Welkom + doel (3 min)', 'Myth Buster groepsquiz (8 min)', 'Nicotine Loop demonstratie (6 min)', 'Discussievraag in tweetallen (7 min)', 'Casus bespreken (4 min)', 'Afsluiting (2 min)'],
  },
  {
    id: '45', minutes: 45, label: '45 minuten',
    sequence: ['Welkom + doel (5 min)', 'Myth Buster groepsquiz (10 min)', 'Nicotine Loop + hersenen (10 min)', 'Casus in groepjes (8 min)', 'Discussievraag plenair (7 min)', 'Reflectie + afsluiting (5 min)'],
  },
  {
    id: '60', minutes: 60, label: '60 minuten',
    sequence: ['Welkom + doel (5 min)', 'Myth Buster groepsquiz (10 min)', 'Nicotine Loop + hersenen (12 min)', 'Casus in groepjes (10 min)', 'Discussievragen plenair (10 min)', 'Groepsoefening: nee zeggen (8 min)', 'Reflectie + afsluiting (5 min)'],
  },
];

const DISCUSSIONS = [
  { q: 'Waarom beginnen jongeren met vapen?', note: 'Laat 3-4 antwoorden komen voordat je zelf iets zegt. Groepsdruk en nieuwsgierigheid komen meestal vanzelf.' },
  { q: 'Is iets nog een vrije keuze wanneer je het moeilijk kunt laten?', note: 'Spannende discussie. Geen goed/fout — het gaat om het nadenken zelf.' },
  { q: 'Waarom voelt nicotine soms als een oplossing voor stress?', note: 'Koppel terug naar de Nicotine Loop: tijdelijke rust vs. echte oplossing.' },
  { q: 'Wat zou je tegen een vriend zeggen die wil stoppen?', note: 'Laat concrete zinnen bedenken. Geen preek, wel steun.' },
  { q: 'Hoe kun je omgaan met groepsdruk?', note: 'Oefen concrete zinnen hardop. Rollenspel werkt hier goed.' },
];

const CASES = [
  {
    title: 'Casus: Mila, 15',
    text: 'Mila vapet sinds een half jaar, vooral op schooltijd en in de avond. Ze zegt: "Het maakt me rustig voor een toets." De laatste tijd heeft ze het vaker nodig — ook op momenten dat ze eigenlijk niet van plan was.',
    questions: ['Wat valt op in Mila\'s verhaal?', 'Welke stap uit de Nicotine Loop herken je?', 'Wat zou Mila kunnen proberen?'],
    note: 'Casus is fictief. Gebruik hem om de cirkel in concreto te bespreken zonder dat iemand over zichzelf hoeft te praten.',
  },
  {
    title: 'Casus: Jayden, 17',
    text: 'Jayden rookt af en toe, vooral in het weekend met vrienden. "Ik ben niet verslaafd, ik doe het alleen gezellig." Zijn twee beste vrienden zijn al gestopt.',
    questions: ['Is dagelijks gebruik nodig om afhankelijk te worden?', 'Wat speelt "gezelligheid" hier voor rol?', 'Wat zou Jayden helpen?'],
    note: 'Koppel terug naar de mythe: "Je kunt afhankelijk worden zonder iedere dag te gebruiken" — waar.',
  },
];

export default function WorkshopMode() {
  const [format, setFormat] = useState<WorkshopFormat | null>(null);
  const [presenting, setPresenting] = useState(false);
  const [slide, setSlide] = useState(0);

  if (presenting && format) {
    return <Presentation format={format} slide={slide} setSlide={setSlide} exit={() => { setPresenting(false); setSlide(0); }} />;
  }

  return (
    <>
      <GetRealBar moduleTitle="Workshop Mode" />
      <section className="px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-3xl mx-auto space-y-8">
          <div>
            <SectionLabel>Voor coaches, scholen en jongerenorganisaties</SectionLabel>
            <h1 className="font-heading font-bold text-display-lg text-white mb-3">GET REAL Workshop Mode</h1>
            <p className="text-white/55 leading-relaxed">
              Een kant-en-klaar lesprogramma over roken en vapen. Kies een formaat, open de
              presentatiemodus op een groot scherm, en begeleid de sessie met de facilitatornotities.
              Deelnemers hoeven nooit iets over eigen gebruik te delen.
            </p>
          </div>

          {/* Format picker */}
          <div>
            <p className="font-heading font-semibold text-lg text-white mb-3">Kies je formaat</p>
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
                  <span className="block text-[11px] uppercase tracking-wide mt-0.5">minuten</span>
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
                <p className="font-heading font-semibold text-lg text-white mb-4">Suggested sequence — {format.label}</p>
                <ol className="space-y-2.5">
                  {format.sequence.map((step, i) => (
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
                  Open presentatiemodus
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Discussion questions */}
          <div>
            <p className="font-heading font-semibold text-lg text-white mb-3">Discussievragen</p>
            <div className="space-y-3">
              {DISCUSSIONS.map(d => (
                <div key={d.q} className="glass rounded-2xl border border-white/8 p-5">
                  <p className="font-heading font-semibold text-white text-base mb-2">{d.q}</p>
                  <p className="text-xs text-white/45 leading-relaxed"><span className="text-ember-400/90 font-semibold">Facilitator:</span> {d.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Cases */}
          <div>
            <p className="font-heading font-semibold text-lg text-white mb-3">Fictieve casussen</p>
            <div className="space-y-3">
              {CASES.map(c => (
                <div key={c.title} className="glass rounded-2xl border border-white/8 p-5">
                  <p className="font-heading font-semibold text-white mb-2">{c.title}</p>
                  <p className="text-sm text-white/60 leading-relaxed mb-3">{c.text}</p>
                  <ul className="space-y-1 mb-3">
                    {c.questions.map(q => <li key={q} className="text-sm text-white/75 flex gap-2"><span className="text-ember-500/70">?</span>{q}</li>)}
                  </ul>
                  <p className="text-xs text-white/40"><span className="text-ember-400/90 font-semibold">Facilitator:</span> {c.note}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-white/30 leading-relaxed">
            Belangrijk: laat deelnemers nooit hun eigen gebruik in de groep delen. Deze sessie gaat om
            feiten en inzicht — niet om persoonlijke onthullingen.
          </p>
        </div>
      </section>
    </>
  );
}

// ── Presentation mode ───────────────────────────────────────────────────────

function Presentation({ format, slide, setSlide, exit }: { format: WorkshopFormat; slide: number; setSlide: (n: number) => void; exit: () => void }) {
  const slides = buildSlides(format);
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
        <p className="text-sm text-white/50">GET REAL Workshop · {format.label}</p>
        <button onClick={exit} className="text-sm text-white/60 hover:text-white transition-colors">Sluiten (Esc)</button>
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
                <p className="text-xs uppercase tracking-wider text-ember-400/80 font-semibold mb-1">Facilitator-notitie</p>
                <p className="text-sm sm:text-base text-white/55">{current.note}</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between px-6 py-4 border-t border-white/8">
        <button onClick={() => setSlide(Math.max(slide - 1, 0))} disabled={slide === 0} className="inline-flex items-center gap-2 text-white/50 hover:text-white disabled:opacity-25 transition-colors">
          <ChevronLeft className="w-5 h-5" /> Vorige
        </button>
        <div className="flex gap-1.5">
          {slides.map((_, i) => (
            <span key={i} className={`h-1.5 rounded-full transition-all ${i === slide ? 'w-6 bg-ember-500' : 'w-1.5 bg-white/15'}`} />
          ))}
        </div>
        <button onClick={() => (slide < slides.length - 1 ? setSlide(slide + 1) : exit())} className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors">
          {slide < slides.length - 1 ? <>Volgende <ChevronRight className="w-5 h-5" /></> : 'Klaar'}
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

function buildSlides(format: WorkshopFormat): Slide[] {
  const base: Slide[] = [
    {
      title: 'GET REAL',
      body: 'Een workshopsessie over roken en vapen — voor bij jullie in de groep.',
      note: 'Welkom kort. Zeg dat niemand iets over zichzelf hoeft te delen; het gaat om feiten en inzicht.',
    },
    {
      label: 'Myth Buster',
      title: 'Waar of niet waar?',
      body: 'We doen een groepsquiz. Wijs met de groep naar links (waar) of rechts (niet waar) — of laat ze handen opsteken.',
      note: 'Gebruik de Myth Buster op een scherm of telefoon. Lees elke stelling hardop voor. Bespreek kort na elke onthulling.',
    },
    {
      label: 'De Nicotine Loop',
      title: 'Word je echt rustig, of verdwijnt tijdelijk de onrust?',
      list: LOOP_STAGES.map((s, i) => `${i + 1}. ${s.label}`),
      note: 'Loop de cirkel een keer rond. Vraag daarna: "waar in de cirkel zou jij je vriend(in) herkennen?"',
    },
    {
      label: 'Tijdlijn',
      title: 'Wat gebeurt er na gebruik?',
      list: LOOP_TIMELINE.map(t => `${t.label}: ${t.text}`),
      note: 'Benoem dat dit illustratief is — geen meting. Timing verschilt per persoon.',
    },
    {
      label: 'In je hoofd',
      title: 'Je hersenen zijn nog in ontwikkeling.',
      body: 'Tot je 25e blijft je brein zich ontwikkelen — juist daardoor zijn jongeren gevoeliger voor de verslavende werking van nicotine.',
      note: 'Koppel naar Inside Your Brain in de module voor wie meer wil lezen.',
    },
    {
      label: 'Discussie',
      title: DISCUSSIONS[0].q,
      body: 'Bespreek met de groep. Er zijn geen foute antwoorden.',
      note: DISCUSSIONS[0].note,
    },
    {
      label: 'Discussie',
      title: DISCUSSIONS[1].q,
      note: DISCUSSIONS[1].note,
    },
    {
      label: 'Casus',
      title: CASES[0].title,
      body: CASES[0].text,
      list: CASES[0].questions,
      note: CASES[0].note,
    },
    {
      label: 'Casus',
      title: CASES[1].title,
      body: CASES[1].text,
      list: CASES[1].questions,
      note: CASES[1].note,
    },
    {
      label: 'Groepsoefening',
      title: 'Zeg nee — hardop',
      body: 'Oefen in tweetallen: iemand biedt je een vape aan, jij weigert in één korte zin.',
      list: ['"Nee man, ik doe niet mee."', '"Niet vandaag."', "'Ik ben goed zoals het is.'"],
      note: 'Laat 2-3 tweetallen een zin voorlezen. Normaliseer dat nee zeggen lastig kan voelen.',
    },
    {
      label: 'Afsluiting',
      title: 'Geen oordeel. Geen preek. Gewoon de feiten.',
      list: [
        'Gratis en anoniem: getreal op projecthelp.nl',
        'Hulp bij stoppen: ikstopnu.nl',
        'Vragen of praten: Project HELP',
      ],
      note: 'Sluit af met: kennis is de eerste stap. De tweede stap mag iedereens eigen tempo hebben.',
    },
  ];
  return base;
}
