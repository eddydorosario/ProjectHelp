// English content variants for GET REAL. Mirrors content.ts structure 1:1.
// Selected at render time via the active locale (usePublicLocale).

import type { MythQuestion, BrainArea, BodyArea, LoopStage, TimelinePoint, CopingStrategy, ComebackPhase, SourceRef } from './types';

export const SOURCES_EN = {
  trimbos: { name: 'Trimbos Institute', url: 'https://www.trimbos.nl/kennis/roken-tabak/' },
  ikstopnu: { name: 'IkStopNu', url: 'https://www.ikstopnu.nl/' },
  rivm: { name: 'RIVM', url: 'https://www.rivm.nl/en' },
  who: { name: 'World Health Organization (WHO)', url: 'https://www.who.int/' },
  pharos: { name: 'Pharos', url: 'https://www.pharos.nl/en/' },
} satisfies Record<string, SourceRef>;

export const SUPPORT_LINKS_EN = [
  { name: 'IkStopNu — help with quitting smoking (Dutch)', url: 'https://www.ikstopnu.nl/' },
  { name: 'Project HELP — talk to someone', url: '/praat' },
  { name: 'GGD — youth helpline (Dutch)', url: 'https://www.ggd.nl/' },
];

// ── Nicotine Loop ───────────────────────────────────────────────────────────

export const LOOP_STAGES_EN: LoopStage[] = [
  { id: 'trigger', label: 'Stress, habit or urge', short: 'A trigger shows up: stress, boredom, or just autopilot.' },
  { id: 'use', label: 'Using nicotine', short: 'You pick up the cigarette or vape.' },
  { id: 'relief', label: 'Temporary calm or reward', short: 'For a moment it feels calm or pleasant.' },
  { id: 'fade', label: 'Effect wears off', short: 'The effect gradually fades.' },
  { id: 'return', label: 'Restlessness or urge may return', short: 'The restlessness can come back — sometimes stronger than the trigger you started with.' },
  { id: 'again', label: 'Using nicotine again', short: 'Using again feels like the solution — and the circle is complete.' },
];

export const LOOP_TIMELINE_EN: TimelinePoint[] = [
  { label: 'Right after use', text: 'Short-term, a relaxed or pleasant feeling is possible.' },
  { label: 'After 20 minutes', text: 'The immediate effect gradually wears off.' },
  { label: 'After 1 hour', text: 'Restlessness or urges can slowly build up.' },
  { label: 'After 2 hours', text: 'For many people the urge is clearly noticeable at this point.' },
  { label: 'A few hours later', text: 'The circle can repeat. How this feels for you differs from person to person.' },
];

export const LOOP_EXPLANATION_EN = {
  title: 'Why does this happen?',
  paragraphs: [
    'Nicotine affects the reward system in your brain. This can give you a temporary pleasant or calm feeling.',
    'When your body gets used to nicotine, you can feel restless as the effect wears off. Using nicotine again can temporarily ease that restlessness.',
    'As a result, a circle can form in which you keep feeling you need nicotine again and again.',
    'Important: not all stress comes from nicotine withdrawal. Normal life pressures exist too. And in the long run nicotine is not a reliable solution for stress — it does not solve the cause, it temporarily dulls the feeling.',
  ],
  sources: [SOURCES_EN.trimbos, SOURCES_EN.ikstopnu],
};

// ── Inside Your Brain ───────────────────────────────────────────────────────

export const BRAIN_AREAS_EN: BrainArea[] = [
  {
    id: 'reward', label: 'Reward', x: 30, y: 30,
    title: 'Reward',
    text: 'Nicotine activates the reward system. That is the part of your brain that responds to things that feel good — food, music, social contact. Nicotine can trigger that system too. Over time, your brain can start linking use itself to "reward".',
    sources: [SOURCES_EN.trimbos],
  },
  {
    id: 'focus', label: 'Focus', x: 60, y: 22,
    title: 'Focus',
    text: 'Some people experience short periods of better focus after nicotine. That effect is temporary. Between uses, restlessness or trouble concentrating can appear — which creates the feeling that you need it to concentrate.',
    sources: [SOURCES_EN.trimbos, SOURCES_EN.rivm],
  },
  {
    id: 'habit', label: 'Habits', x: 74, y: 42,
    title: 'Habits',
    text: 'Your brain is good at habits: the same situation, the same action, over and over. Over time, smoking or vaping can become automatically linked to certain moments — waiting for the bus, a break, a party.',
    sources: [SOURCES_EN.trimbos],
  },
  {
    id: 'impulse', label: 'Impulse control', x: 68, y: 66,
    title: 'Impulse control',
    text: 'Impulse control is the ability to hold an impulse for a moment before acting. With dependence, the urge for nicotine can make that harder: the feeling of "I need this now" sometimes beats "I do not actually need this".',
    sources: [SOURCES_EN.trimbos],
  },
  {
    id: 'stress', label: 'Stress', x: 40, y: 70,
    title: 'Stress',
    text: 'Many people use nicotine to reduce stress. Short-term it can feel calming. But the restlessness you feel between uses can also partly come from nicotine leaving your system — not just your real stress. That makes the difference hard to see.',
    sources: [SOURCES_EN.trimbos, SOURCES_EN.pharos],
  },
  {
    id: 'dependence', label: 'Dependence', x: 22, y: 52,
    title: 'Nicotine dependence',
    text: 'Dependence does not mean being weak. It means your brain and body have gotten used to nicotine, and quitting therefore feels harder than starting was. Dependence is well understood — and can be broken with the right support.',
    sources: [SOURCES_EN.trimbos, SOURCES_EN.ikstopnu],
  },
];

export const BRAIN_DEVELOPMENT_EN = {
  title: 'Your brain is still developing.',
  paragraphs: [
    'Until about age 25, your brain keeps developing. The parts involved in impulse control, planning and weighing choices are very much still under construction.',
    'Because of this, adolescents and young adults can be more sensitive to the addictive effect of nicotine than older adults. Habits you build young can also become more deeply rooted.',
  ],
  relations: [
    { label: 'Short-term focus', text: 'Short-term, nicotine can make focus feel sharper — the effect is temporary and can flip into restlessness.' },
    { label: 'Restlessness', text: 'Between uses, restlessness can increase. This may be related to nicotine withdrawal.' },
    { label: 'Sleep problems', text: 'Nicotine can make falling asleep and staying asleep harder.' },
    { label: 'Mood', text: 'Studies have shown a link between nicotine use and mood swings. That is a link, not proof that it works that way for everyone.' },
    { label: 'Stress', text: 'Calming short-term, but in the long run not a reliable solution for stress.' },
    { label: 'Dependence', text: 'The younger you start, the greater the chance your habit takes hold.' },
  ],
  sources: [SOURCES_EN.trimbos, SOURCES_EN.pharos],
};

// ── Inside Your Body ────────────────────────────────────────────────────────

export const BODY_AREAS_EN: BodyArea[] = [
  {
    id: 'brain', label: 'Brain', title: 'Brain',
    text: 'Nicotine reaches your brain and affects the reward system. It plays a role in dependence, reward and concentration.',
    byProduct: {
      cigarettes: 'With smoking, besides nicotine, many harmful substances are released that reach your blood through your lungs.',
      vape: 'With vaping, nicotine (if present) also reaches your brain quickly. What exactly is in the vapour depends on the liquid and the device.',
      nicotinefree: 'Even without nicotine, vapour contains substances your lungs and airways react to. "Nicotine-free" does not mean "risk-free".',
      both: 'With both products, nicotine reaches your brain quickly. The other substances differ per product.',
    },
    sources: [SOURCES_EN.trimbos, SOURCES_EN.rivm],
  },
  {
    id: 'lungs', label: 'Lungs', title: 'Lungs',
    text: 'Your airways can be irritated by smoke or vapour. Coughing and shortness of breath are signs of irritation.',
    byProduct: {
      cigarettes: 'Smoking brings many harmful substances into your lungs. The risk of lung cancer, COPD and cardiovascular disease increases.',
      vape: 'Vapour irritates the airways and contains substances whose long-term effects are still being studied. Vaping is not the same as smoking — it is not as harmful, but not harmless either.',
      nicotinefree: 'Even without nicotine, vapour contains substances that can irritate your airways.',
      both: 'Using both means double the strain on your airways.',
    },
    sources: [SOURCES_EN.rivm, SOURCES_EN.who],
  },
  {
    id: 'heart', label: 'Heart', title: 'Heart',
    text: 'Nicotine puts your body in action mode: your heart rate can go up and your blood pressure can rise. That is a direct, measurable effect of nicotine.',
    byProduct: {
      cigarettes: 'Smoking is a major risk factor for cardiovascular disease.',
      vape: 'Nicotine has this effect with vaping too. Exactly what the long-term risks of vaping are is still being studied.',
      nicotinefree: 'Without nicotine this specific nicotine effect disappears, but that does not mean vapour is harmless.',
      both: 'With dual use, the effects stack up.',
    },
    sources: [SOURCES_EN.rivm, SOURCES_EN.who],
  },
  {
    id: 'mouth', label: 'Mouth & throat', title: 'Mouth & throat',
    text: 'Smoke or vapour can dry out and irritate your mouth and throat. A dry mouth or irritated throat is a common sign.',
    byProduct: {
      cigarettes: 'Smoking also increases the risk of mouth cancer and gum problems.',
      vape: 'Vapour can also cause dryness and irritation.',
      nicotinefree: 'Nicotine-free vapour can also dry out your mouth and throat.',
      both: 'With dual use, the effects stack up.',
    },
    sources: [SOURCES_EN.trimbos],
  },
  {
    id: 'sleep', label: 'Sleep', title: 'Sleep',
    text: 'Nicotine can disrupt your sleep: falling asleep can get harder and your sleep can be more restless.',
    byProduct: {
      cigarettes: 'Smoking can also disrupt your sleep, partly because of nicotine.',
      vape: 'Vaping with nicotine can also affect your sleep.',
      nicotinefree: 'There is less clarity about the effects of nicotine-free vapour on sleep.',
      both: 'Sleep problems can occur in both cases.',
    },
    sources: [SOURCES_EN.trimbos, SOURCES_EN.pharos],
  },
  {
    id: 'mental', label: 'Mental health', title: 'Mental health',
    text: 'A link has been observed between nicotine use, withdrawal symptoms, stress and mood. This does not mean nicotine automatically causes problems — it means they are connected.',
    byProduct: {
      cigarettes: 'Quitting smoking can in time contribute to a better mood and less stress — that sounds counterintuitive, but it has been seen repeatedly in studies.',
      vape: 'Less research has been done on vaping than on smoking.',
      nicotinefree: 'Here too, research is still limited.',
      both: 'With dual use it is hard to tell which product causes which effect.',
    },
    sources: [SOURCES_EN.trimbos, SOURCES_EN.pharos, SOURCES_EN.who],
  },
];

// ── Myth Buster ─────────────────────────────────────────────────────────────

export const MYTHS_EN: MythQuestion[] = [
  {
    id: 'myth-waterdamp',
    statement: 'A vape only contains water vapour.',
    answer: false,
    explanation: 'No. Vape vapour is not water vapour but an aerosol: a mixture of substances such as propylene glycol, glycerine, flavourings and (usually) nicotine. What exactly is in it depends on the product.',
    sources: [SOURCES_EN.rivm, SOURCES_EN.trimbos],
  },
  {
    id: 'myth-stress',
    statement: 'Nicotine helps me solve stress for good.',
    answer: false,
    explanation: 'No. Nicotine can give a short-term calm feeling, but it does not solve the cause of your stress. Between uses, restlessness can actually increase as nicotine leaves your system — which can look like stress that disappears when you use.',
    sources: [SOURCES_EN.trimbos, SOURCES_EN.ikstopnu],
  },
  {
    id: 'myth-nicotinefree',
    statement: 'A nicotine-free vape is completely harmless.',
    answer: false,
    explanation: 'No. Even without nicotine, vapour contains substances that can irritate your airways. "Nicotine-free" does not mean "risk-free". The long-term effects are still being studied.',
    sources: [SOURCES_EN.rivm],
  },
  {
    id: 'myth-daily',
    statement: 'You can become dependent on nicotine without using every day.',
    answer: true,
    explanation: 'Correct. Dependence builds through repetition, not necessarily through daily use. Weekend use or occasional use can also lead to dependence over time.',
    sources: [SOURCES_EN.trimbos],
  },
  {
    id: 'myth-stop-stress',
    statement: 'Quitting means you will experience more stress forever.',
    answer: false,
    explanation: 'No. In the first period after quitting, restlessness can temporarily increase — that is a withdrawal symptom and usually temporary. In the longer term, many people actually experience less stress and a better mood.',
    sources: [SOURCES_EN.ikstopnu, SOURCES_EN.trimbos],
  },
  {
    id: 'myth-same-risks',
    statement: 'Vaping and smoking have exactly the same health risks.',
    answer: false,
    explanation: 'No. Smoking is generally more harmful than vaping, because burning tobacco releases many toxic substances. But vaping is not harmless — it is a different product with different risks.',
    sources: [SOURCES_EN.rivm, SOURCES_EN.who],
  },
];

// ── Take Back Control (coping) ──────────────────────────────────────────────

export const COPING_EN: CopingStrategy[] = [
  {
    trigger: 'stress',
    title: 'If you use it to relax',
    items: [
      'A short breathing exercise — 60 seconds of breathing in and out.',
      'Two minutes of movement: roll your arms, lift and lower your shoulders.',
      'A short walk, even just around the block.',
      'Write down what is on your mind — paper remembers better than your head.',
    ],
  },
  {
    trigger: 'bored',
    title: 'If you use it out of boredom',
    items: [
      'A short physical challenge: 20 squats, or sprint to the corner and back.',
      'Listen to music — one song, all the way through.',
      'Deliberately pick one activity and do it for 10 minutes.',
      'Send someone a message. Just because.',
    ],
  },
  {
    trigger: 'friends',
    title: 'If you use it because your friends do',
    items: [
      'Think of one short line that fits you: "No man, I\'m out."',
      'Practise that line out loud — sounds silly, but it works.',
      'Know your own boundary: what exactly is the moment you want to say "no"?',
      'You do not have to explain why not. "No" is a complete answer.',
    ],
  },
  {
    trigger: 'lonely',
    title: 'If you use it because you feel lonely',
    items: [
      'Reach out to someone you trust — even a short message counts.',
      'Join an activity, even if it feels a bit scary.',
      'Start a conversation: about something small, or something bigger, whatever.',
    ],
  },
  {
    trigger: 'habit',
    title: 'If it has become a habit',
    items: [
      'Recognise it: when do you automatically reach for it? Which moments?',
      'Prepare an alternative: something for your hands, something for your mouth.',
      'Change your surroundings: another route, another chair, phone away.',
    ],
  },
  {
    trigger: 'insecure',
    title: 'If you use it because you feel insecure',
    items: [
      'Notice when the feeling comes up — is it around certain people or situations?',
      'Think of one thing you are good at. Seriously, one is enough.',
      'Talk about it with someone you trust.',
    ],
  },
  {
    trigger: 'hard-to-quit',
    title: 'If you find it hard to quit',
    items: [
      'That is normal — and not weak. Dependence is a brain thing, not a character thing.',
      'Help exists and it works. Check IkStopNu (Dutch) or talk to your GP.',
      'Start small: one moment a day without it, and build from there.',
    ],
  },
];

// ── My Comeback ─────────────────────────────────────────────────────────────

export const COMEBACK_PHASES_EN: ComebackPhase[] = [
  { label: 'First 24 hours', text: 'The first day can be intense: restlessness, irritability or a strong urge. That is your body adjusting — and it is temporary.' },
  { label: 'Days 2–4', text: 'For many people these are the hardest days. The urge comes in waves: strong, then weaker. Waves always pass.' },
  { label: 'First week', text: 'For many people the physical withdrawal eases. The habit moments remain — those are mental, and you change them step by step.' },
  { label: 'After 2 weeks', text: 'Many people notice they sleep better, have more energy and feel calmer. This differs per person.' },
  { label: 'After 3–4 weeks', text: 'The urge comes less often and less strongly. The moments you think about it become the exception instead of the rule.' },
  { label: 'Longer term', text: 'For smokers: your risk of cardiovascular disease and lung cancer gradually decreases over years. For those who vaped: the long-term benefits are still being studied, but your body gets more calm right away.' },
];

export const COMEBACK_MESSAGES_EN = [
  'Progress does not have to be perfect.',
  'A hard day does not mean everything is lost.',
  'Understanding what triggers you is an important step.',
  'Every conscious choice counts.',
];

export const COMEBACK_PATHS_EN = [
  { id: 'less' as const, title: 'Use less', text: 'You cut down step by step. Small steps, no pressure. You discover what changes when you use less.' },
  { id: 'stop' as const, title: 'Quit', text: 'You quit — today or on a date you choose. We explain what you can expect in the first weeks, without drama.' },
  { id: 'understand' as const, title: 'First understand my habits', text: 'You first look at when and why you use. Awareness is an important step, even if nothing changes yet.' },
];

// Locale-neutral aliases so `useGetRealContent()` can spread both bundles
// with the same key names as the Dutch source file.
export const SOURCES = SOURCES_EN;
export const SUPPORT_LINKS = SUPPORT_LINKS_EN;
export const LOOP_STAGES = LOOP_STAGES_EN;
export const LOOP_TIMELINE = LOOP_TIMELINE_EN;
export const LOOP_EXPLANATION = LOOP_EXPLANATION_EN;
export const BRAIN_AREAS = BRAIN_AREAS_EN;
export const BRAIN_DEVELOPMENT = BRAIN_DEVELOPMENT_EN;
export const BODY_AREAS = BODY_AREAS_EN;
export const MYTHS = MYTHS_EN;
export const COPING = COPING_EN;
export const COMEBACK_PHASES = COMEBACK_PHASES_EN;
export const COMEBACK_MESSAGES = COMEBACK_MESSAGES_EN;
export const COMEBACK_PATHS = COMEBACK_PATHS_EN;
