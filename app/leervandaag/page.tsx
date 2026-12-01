'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import { supabase } from '@/lib/supabase';
import { fadeInUp, staggerContainer, viewportOnce } from '@/lib/animations';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { useLocale } from '@/lib/i18n/context';
import {
  ArrowRight, ChevronRight, Laptop, Monitor, Projector, Printer,
  Keyboard, Mouse, Headphones, Table, Armchair, Archive,
  Presentation, BookOpen, FileText, Pen, FolderOpen, Languages,
  GraduationCap, Heart, Users, Wifi, CheckCircle2, Package,
  HandHeart, Megaphone, Mail, Phone, MapPin, Upload, Sparkles,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Material {
  id: string;
  name: string;
  category: string;
  description: string | null;
  quantity_needed: number;
  quantity_received: number;
  image_url: string | null;
  active: boolean;
}

type OfferType = 'material' | 'workshop' | 'collaboration' | 'other';

interface OfferForm {
  type: OfferType;
  name: string;
  email: string;
  phone: string;
  organization: string;
  material_id: string;
  quantity: string;
  description: string;
  city: string;
  delivery_possible: boolean;
  pickup_needed: boolean;
  message: string;
}

/* ------------------------------------------------------------------ */
/*  Static data                                                        */
/* ------------------------------------------------------------------ */

const HERO_IMAGE =
  'https://images.pexels.com/photos/5940844/pexels-photo-5940844.jpeg?auto=compress&cs=tinysrgb&w=1200';

const CATEGORY_META: Record<string, { labelNl: string; labelEn: string; icon: typeof Laptop }> = {
  techniek: { labelNl: 'Techniek', labelEn: 'Technology', icon: Laptop },
  meubilair: { labelNl: 'Meubilair', labelEn: 'Furniture', icon: Table },
  lesmateriaal: { labelNl: 'Lesmateriaal', labelEn: 'Learning materials', icon: BookOpen },
};

const MATERIAL_ICONS: Record<string, typeof Laptop> = {
  laptops: Laptop,
  computers: Monitor,
  beeldschermen: Monitor,
  digibord: Presentation,
  beamer: Projector,
  printer: Printer,
  toetsenborden: Keyboard,
  muizen: Mouse,
  koptelefoons: Headphones,
  tafels: Table,
  bureaus: Table,
  stoelen: Armchair,
  'stoelen met schrijftafeltje': Armchair,
  kasten: Archive,
  whiteboard: Presentation,
  schriften: BookOpen,
  papier: FileText,
  pennen: Pen,
  mappen: FolderOpen,
  'nederlands oefenmateriaal': Languages,
  'engels oefenmateriaal': Languages,
  'educatief materiaal': GraduationCap,
};

function iconFor(name: string): typeof Laptop {
  const key = name.toLowerCase();
  return MATERIAL_ICONS[key] ?? Package;
}

function statusOf(m: Material): 'needed' | 'almost_complete' | 'complete' {
  if (m.quantity_received >= m.quantity_needed) return 'complete';
  if (m.quantity_needed > 0 && m.quantity_received / m.quantity_needed >= 0.75) return 'almost_complete';
  return 'needed';
}

/* ------------------------------------------------------------------ */
/*  Offerings cards                                                    */
/* ------------------------------------------------------------------ */

const OFFERINGS = [
  { icon: BookOpen,      title: 'Huiswerkklas',                titleEn: 'Homework class',      desc: 'Een rustige plek voor huiswerk, vragen en ondersteuning.', descEn: 'A quiet place for homework, questions and support.' },
  { icon: Languages,     title: 'Taalcafé',                    titleEn: 'Language café',       desc: 'Basis Nederlands en Engels oefenen in een ontspannen omgeving.', descEn: 'Practise basic Dutch and English in a relaxed environment.' },
  { icon: Heart,         title: 'Workshops & mentaal welzijn', titleEn: 'Workshops & mental wellbeing', desc: 'Praktische workshops rond stress, zelfvertrouwen, communicatie en persoonlijke groei.', descEn: 'Practical workshops about stress, self-confidence, communication and personal growth.' },
  { icon: Wifi,          title: 'Digitale vaardigheden',       titleEn: 'Digital skills',      desc: 'Leren omgaan met computers, internet en praktische digitale zaken.', descEn: 'Learn to work with computers, the internet and practical digital matters.' },
];

/* ------------------------------------------------------------------ */
/*  Material card                                                      */
/* ------------------------------------------------------------------ */

function MaterialCard({ m }: { m: Material }) {
  const { locale } = useLocale();
  const isEn = locale === 'en';
  const Icon = iconFor(m.name);
  const remaining = Math.max(0, m.quantity_needed - m.quantity_received);
  const pct = m.quantity_needed > 0 ? Math.min(100, Math.round((m.quantity_received / m.quantity_needed) * 100)) : 0;
  const st = statusOf(m);
  const isComplete = st === 'complete';

  return (
    <div
      className={`rounded-2xl p-5 border transition-all duration-300 ${
        isComplete
          ? 'border-teal-500/15 opacity-55 hover:opacity-75'
          : 'border-teal-500/12 hover:border-teal-500/25'
      }`}
      style={{ background: 'linear-gradient(160deg, rgba(10,16,14,0.96) 0%, rgba(8,12,10,1) 100%)' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isComplete ? 'bg-teal-500/10 border border-teal-500/20' : 'bg-teal-500/8 border border-teal-500/15'}`}>
            <Icon className={`w-5 h-5 ${isComplete ? 'text-teal-400/60' : 'text-teal-400/80'}`} />
          </div>
          <div>
            <h3 className="font-heading font-semibold text-white text-sm leading-tight">{m.name}</h3>
            <p className="text-[10px] text-teal-400/50 font-body mt-0.5 tracking-wide uppercase">{CATEGORY_META[m.category] ? (isEn ? CATEGORY_META[m.category].labelEn : CATEGORY_META[m.category].labelNl) : m.category}</p>
          </div>
        </div>
        {isComplete && (
          <span className="flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-lg bg-teal-500/15 border border-teal-500/25 text-teal-300 font-body whitespace-nowrap">
            <CheckCircle2 className="w-3 h-3" />
            {isEn ? 'Complete' : 'Compleet'}
          </span>
        )}
      </div>

      {/* Progress */}
      <div className="mb-2">
        <div className="flex items-center justify-between text-xs font-body mb-1.5">
          <span className="text-white/45">
            {m.quantity_received} {isEn ? 'of' : 'van'} {m.quantity_needed} {isEn ? 'received' : 'ontvangen'}
          </span>
          {!isComplete && remaining > 0 && (
            <span className="text-ember-400/70 font-medium">{isEn ? `${remaining} still needed` : `Nog ${remaining} nodig`}</span>
          )}
        </div>
        <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${isComplete ? 'bg-gradient-to-r from-teal-600 to-teal-400' : pct > 0 ? 'bg-gradient-to-r from-ember-600 to-ember-400' : ''}`}
            initial={{ width: 0 }}
            whileInView={{ width: `${pct}%` }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      {m.description && (
        <p className="text-white/30 text-xs font-body leading-relaxed mt-3">{m.description}</p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Offer form                                                         */
/* ------------------------------------------------------------------ */

function OfferForm({ materials, t: _t }: { materials: Material[]; t: (k: string) => string }) {
  const { locale } = useLocale();
  const isEn = locale === 'en';
  const T = isEn
    ? {
        errNameEmail: 'Fill in your name and email address.',
        errPickMaterial: 'Choose a material from the list.',
        errGeneric: 'Something went wrong. Please try again.',
        toastSuccess: 'Thank you! We have received your offer.',
        sentTitle: 'Thank you for your offer!',
        sentText: 'We have received your message and will contact you as soon as possible.',
        typeOptions: [
          { value: 'material' as OfferType, label: 'Donate materials', icon: Package },
          { value: 'workshop' as OfferType, label: 'Give a workshop', icon: Megaphone },
          { value: 'collaboration' as OfferType, label: 'Collaborate', icon: Users },
          { value: 'other' as OfferType, label: 'Other', icon: Mail },
        ],
        whatToDo: 'What would you like to do?',
        whichMaterial: 'Which material would you like to donate?',
        pickMaterial: 'Choose a material…',
        stillNeeded: (n: number) => `${n} still needed`,
        enoughReceived: 'Sufficient received at the moment',
        nameLabel: 'Name *', namePlaceholder: 'Your name',
        emailLabel: 'Email address *',
        phoneLabel: 'Phone (optional)',
        cityLabel: 'City', cityPlaceholder: 'Where are you based?',
        orgLabel: 'Organisation (optional)', orgPlaceholder: 'Name of your organisation',
        quantityLabel: 'Quantity',
        descLabel: 'Description',
        descMaterialPlaceholder: 'E.g. type, condition, age…',
        descOtherPlaceholder: 'What is it about?',
        messageLabel: 'Message', messagePlaceholder: 'Tell us more…',
        sending: 'Sending…', send: 'Send',
        noMoney: 'We do not ask for money and are not currently asking for volunteers.',
      }
    : {
        errNameEmail: 'Vul je naam en e-mailadres in.',
        errPickMaterial: 'Kies een materiaal uit de lijst.',
        errGeneric: 'Er ging iets mis. Probeer het opnieuw.',
        toastSuccess: 'Bedankt! We hebben je aanbod ontvangen.',
        sentTitle: 'Bedankt voor je aanbod!',
        sentText: 'We hebben je bericht ontvangen en nemen zo snel mogelijk contact met je op.',
        typeOptions: [
          { value: 'material' as OfferType, label: 'Materiaal aanbieden', icon: Package },
          { value: 'workshop' as OfferType, label: 'Workshop geven', icon: Megaphone },
          { value: 'collaboration' as OfferType, label: 'Samenwerken', icon: Users },
          { value: 'other' as OfferType, label: 'Anders', icon: Mail },
        ],
        whatToDo: 'Wat wil je doen?',
        whichMaterial: 'Welk materiaal wil je aanbieden?',
        pickMaterial: 'Kies een materiaal…',
        stillNeeded: (n: number) => `nog ${n} nodig`,
        enoughReceived: 'Momenteel voldoende ontvangen',
        nameLabel: 'Naam *', namePlaceholder: 'Jouw naam',
        emailLabel: 'E-mailadres *',
        phoneLabel: 'Telefoon (optioneel)',
        cityLabel: 'Plaats', cityPlaceholder: 'Waar ben je gevestigd?',
        orgLabel: 'Organisatie (optioneel)', orgPlaceholder: 'Naam van je organisatie',
        quantityLabel: 'Aantal',
        descLabel: 'Omschrijving',
        descMaterialPlaceholder: 'Bijv. type, staat, leeftijd…',
        descOtherPlaceholder: 'Waar gaat het over?',
        messageLabel: 'Bericht', messagePlaceholder: 'Vertel ons meer…',
        sending: 'Versturen…', send: 'Versturen',
        noMoney: 'We vragen geen geld en vragen op dit moment geen vrijwilligers.',
      };

  const [form, setForm] = useState<OfferForm>({
    type: 'material',
    name: '', email: '', phone: '', organization: '', material_id: '',
    quantity: '', description: '', city: '',
    delivery_possible: false, pickup_needed: false, message: '',
  });
  const [honeypot, setHoneypot] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const set = (k: keyof OfferForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const val = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    setForm(prev => ({ ...prev, [k]: val as never }));
  };

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  const activeMaterials = materials.filter(m => m.active && statusOf(m) !== 'complete');
  const selectedMaterial = materials.find(m => m.id === form.material_id);
  const selectedRemaining = selectedMaterial ? Math.max(0, selectedMaterial.quantity_needed - selectedMaterial.quantity_received) : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    if (!form.name.trim() || !form.email.trim()) {
      setError(T.errNameEmail);
      return;
    }
    if (form.type === 'material' && !form.material_id) {
      setError(T.errPickMaterial);
      return;
    }
    setSending(true);
    setError('');
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: insertError } = await (supabase.from('leer_vandaag_offers') as any)
        .insert({
          type: form.type,
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          organization: form.organization.trim() || null,
          material_id: form.type === 'material' ? form.material_id : null,
          quantity: form.quantity ? parseInt(form.quantity, 10) : null,
          description: form.description.trim() || null,
          city: form.city.trim() || null,
          delivery_possible: false,
          pickup_needed: false,
          message: form.message.trim() || null,
          status: 'new',
        });
      if (insertError) throw new Error(insertError.message);
      setSent(true);
      showToast('success', T.toastSuccess);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : T.errGeneric;
      setError(msg);
      showToast('error', msg);
    } finally {
      setSending(false);
    }
  };

  const ic = 'w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-white font-body text-sm placeholder:text-white/25 outline-none focus:border-teal-500/45 focus:bg-white/[0.06] transition-all';
  const lc = 'block text-xs font-medium text-white/45 font-body mb-1.5 tracking-wide';

  if (sent) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-16">
        <div className="w-14 h-14 rounded-2xl bg-teal-500/15 border border-teal-500/25 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-7 h-7 text-teal-400" />
        </div>
        <h3 className="font-heading font-bold text-white text-xl mb-3">{T.sentTitle}</h3>
        <p className="text-white/45 font-body text-sm leading-relaxed max-w-xs mx-auto">
          {T.sentText}
        </p>
      </motion.div>
    );
  }

  const typeOptions = T.typeOptions;

  return (
    <>
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-3 px-5 py-3.5 rounded-2xl border shadow-2xl font-body text-sm font-medium backdrop-blur-xl ${
              toast.type === 'success'
                ? 'bg-teal-950/95 border-teal-500/25 text-teal-300'
                : 'bg-rose-950/95 border-rose-500/25 text-rose-300'
            }`}
          >
            <span>{toast.type === 'success' ? '✓' : '✕'}</span>
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <input
          type="text"
          name="_hp"
          value={honeypot}
          onChange={e => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', height: 0, width: 0 }}
        />

        {/* Type selector */}
        <div>
          <label className={lc}>{T.whatToDo}</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {typeOptions.map(opt => {
              const active = form.type === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, type: opt.value }))}
                  className={`flex flex-col items-center gap-2 py-3 px-2 rounded-xl border text-xs font-body transition-all ${
                    active
                      ? 'border-teal-500/40 bg-teal-500/10 text-teal-300'
                      : 'border-white/10 bg-white/[0.03] text-white/45 hover:border-white/20 hover:text-white/70'
                  }`}
                >
                  <opt.icon className="w-4 h-4" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Material selector — only for type === 'material' */}
        {form.type === 'material' && (
          <div>
            <label className={lc}>{T.whichMaterial}</label>
            <select className={ic} value={form.material_id} onChange={set('material_id')}>
              <option value="">{T.pickMaterial}</option>
              {activeMaterials.map(m => {
                const remaining = Math.max(0, m.quantity_needed - m.quantity_received);
                return (
                  <option key={m.id} value={m.id}>
                    {m.name} — {T.stillNeeded(remaining)}
                  </option>
                );
              })}
            </select>
            {selectedMaterial && selectedRemaining > 0 && (
              <p className="text-xs text-teal-400/60 font-body mt-1.5">
                {selectedMaterial.name} — {T.stillNeeded(selectedRemaining)}
              </p>
            )}
            {selectedMaterial && selectedRemaining === 0 && (
              <p className="text-xs text-teal-400/60 font-body mt-1.5">
                {T.enoughReceived}
              </p>
            )}
          </div>
        )}

        {/* Name + email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={lc}>{T.nameLabel}</label>
            <input className={ic} value={form.name} onChange={set('name')} placeholder={T.namePlaceholder} required />
          </div>
          <div>
            <label className={lc}>{T.emailLabel}</label>
            <input className={ic} type="email" value={form.email} onChange={set('email')} placeholder="jouw@email.nl" required />
          </div>
        </div>

        {/* Phone + city */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={lc}>{T.phoneLabel}</label>
            <input className={ic} type="tel" value={form.phone} onChange={set('phone')} placeholder="+31 6 …" />
          </div>
          <div>
            <label className={lc}>{T.cityLabel}</label>
            <input className={ic} value={form.city} onChange={set('city')} placeholder={T.cityPlaceholder} />
          </div>
        </div>

        {/* Organization — only for workshop/collaboration */}
        {form.type !== 'material' && form.type !== 'other' && (
          <div>
            <label className={lc}>{T.orgLabel}</label>
            <input className={ic} value={form.organization} onChange={set('organization')} placeholder={T.orgPlaceholder} />
          </div>
        )}

        {/* Quantity + description — only for material */}
        {form.type === 'material' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className={lc}>{T.quantityLabel}</label>
              <input className={ic} type="number" min="1" value={form.quantity} onChange={set('quantity')} placeholder="1" />
            </div>
            <div>
              <label className={lc}>{T.descLabel}</label>
              <input className={ic} value={form.description} onChange={set('description')} placeholder={T.descMaterialPlaceholder} />
            </div>
          </div>
        )}

        {/* Description for non-material types */}
        {form.type !== 'material' && (
          <div>
            <label className={lc}>{T.descLabel}</label>
            <input className={ic} value={form.description} onChange={set('description')} placeholder={T.descOtherPlaceholder} />
          </div>
        )}

        {/* Message */}
        <div>
          <label className={lc}>{T.messageLabel}</label>
          <textarea className={ic} rows={4} value={form.message} onChange={set('message')} placeholder={T.messagePlaceholder} />
        </div>

        {error && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-rose-400 text-sm font-body flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 flex-shrink-0" />
            {error}
          </motion.p>
        )}

        <motion.button
          type="submit"
          disabled={sending}
          whileHover={{ scale: sending ? 1 : 1.02 }}
          whileTap={{ scale: sending ? 1 : 0.98 }}
          className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 shadow-lg shadow-teal-900/30 transition-all disabled:opacity-60 disabled:cursor-wait flex items-center gap-2"
        >
          {sending && (
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
          )}
          {sending ? T.sending : T.send}
        </motion.button>

        <p className="text-center text-xs text-white/25 font-body">
          {T.noMoney}
        </p>
      </form>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Main page                                                          */
/* ------------------------------------------------------------------ */

export default function LeerVandaagPage() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = usePublicLocale();
  const { locale } = useLocale();
  const isEn = locale === 'en';

  const T = isEn
    ? {
        initiative: 'An initiative of Project HELP',
        heroSub: 'A place for homework, language, workshops and digital skills.',
        heroSub2: 'A place where you may ask questions, can learn and move forward step by step.',
        ctaOffer: 'I want to donate materials',
        ctaNeeded: 'See what we need',
        heroTags: ['Learn', 'Grow', 'Connect'],
        whatWeOffer: 'What do we offer?',
        offerHead: 'Four ways to learn and grow',
        whatWeNeed: 'What do we need?',
        materialsHead: 'Materials we are looking for',
        materialsSub: 'See what we still need and donate what you can spare. Every item helps.',
        madePossible: 'What has already been made possible?',
        madePossibleHead: 'Step by step we are building the Leer Vandaag place together.',
        receivedSuffix: 'received',
        somethingToShare: 'Something to share too?',
        workshopHead: 'Do you have a workshop that fits?',
        workshopText: 'Do you have a workshop from your organisation or expertise that fits young people and personal development? Get in touch with us.',
        proposeWorkshop: 'Propose a workshop',
        offerKicker: 'Donate',
        offerHead2: 'I want to donate materials',
        offerText: 'Fill in your details and tell us what you would like to donate. We will then contact you to discuss the practical arrangements.',
        noMoney: 'We do not ask for money and are not currently asking for volunteers.',
        disclaimer: 'Project HELP offers accessible support, information and guidance. We do not take over the role of professional care.',
      }
    : {
        initiative: 'Een initiatief van Project HELP',
        heroSub: 'Een plek voor huiswerk, taal, workshops en digitale vaardigheden.',
        heroSub2: 'Een plek waar je vragen mag stellen, kunt leren en stap voor stap verder komt.',
        ctaOffer: 'Ik wil materiaal aanbieden',
        ctaNeeded: 'Bekijk wat we nodig hebben',
        heroTags: ['Leren', 'Groeien', 'Verbinden'],
        whatWeOffer: 'Wat bieden we aan?',
        offerHead: 'Vier manieren om te leren en te groeien',
        whatWeNeed: 'Wat hebben we nodig?',
        materialsHead: 'Materiaal dat we zoeken',
        materialsSub: 'Bekijk wat we nog nodig hebben en bied aan wat je kunt missen. Elk item helpt mee.',
        madePossible: 'Wat is al mogelijk gemaakt?',
        madePossibleHead: 'Stap voor stap bouwen we samen de Leer Vandaag-plek op.',
        receivedSuffix: 'ontvangen',
        somethingToShare: 'Ook iets te delen?',
        workshopHead: 'Heb jij een workshop die past?',
        workshopText: 'Heb jij vanuit een organisatie of vanuit jouw expertise een workshop die past bij jongeren en persoonlijke ontwikkeling? Neem contact met ons op.',
        proposeWorkshop: 'Stel een workshop voor',
        offerKicker: 'Aanbieden',
        offerHead2: 'Ik wil materiaal aanbieden',
        offerText: 'Vul je gegevens in en vertel ons wat je wilt aanbieden. We nemen daarna contact met je op om de praktische afspraken te bespreken.',
        noMoney: 'We vragen geen geld en vragen op dit moment geen vrijwilligers.',
        disclaimer: 'Project HELP biedt laagdrempelige ondersteuning, informatie en begeleiding. Wij nemen de rol van professionele hulpverlening niet over.',
      };

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data } = await (supabase.from('leer_vandaag_materials') as any)
        .select('*')
        .eq('active', true)
        .order('category', { ascending: true })
        .order('sort_order', { ascending: true })
        .order('name', { ascending: true });
      setMaterials((data as Material[]) ?? []);
      setLoading(false);
    })();
  }, []);

  // Group materials by category
  const byCategory = materials.reduce<Record<string, Material[]>>((acc, m) => {
    (acc[m.category] ??= []).push(m);
    return acc;
  }, {});

  const categoryOrder = ['techniek', 'meubilair', 'lesmateriaal'];

  // Materials that have received something (for "Wat is al mogelijk gemaakt?")
  const received = materials.filter(m => m.quantity_received > 0);

  return (
    <AppLayout>
      <PageWrapper>
        {/* ---------------------------------------------------------------- */}
        {/*  HERO                                                            */}
        {/* ---------------------------------------------------------------- */}
        <section ref={heroRef} className="relative flex flex-col overflow-visible lg:overflow-hidden min-h-[420px] lg:min-h-[520px] lg:h-[80svh] lg:max-h-[100dvh]">
          <motion.div className="absolute inset-0" style={{ y: heroY }}>
            <div className="absolute inset-0 bg-gradient-to-b from-[#040814] via-[#061018]/60 to-[#0a1410]" />
            <motion.div
              className="absolute inset-0"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
              style={{ background: 'radial-gradient(ellipse at 60% 30%, rgba(20,184,166,0.12) 0%, transparent 60%)' }}
            />
            <motion.div
              className="absolute inset-0"
              animate={{ opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 5 }}
              style={{ background: 'radial-gradient(ellipse at 20% 70%, rgba(249,115,22,0.06) 0%, transparent 50%)' }}
            />
            <motion.div
              className="absolute inset-0"
              animate={{ opacity: [0.35, 0.65, 0.35] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
              style={{ background: 'radial-gradient(ellipse at 28% 42%, rgba(20,184,166,0.10) 0%, transparent 50%)' }}
            />
            <div
              className="absolute inset-0 opacity-[0.022] pointer-events-none"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
                backgroundSize: '160px',
              }}
            />
            <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-[#040814] to-transparent" />
          </motion.div>

          <motion.div style={{ opacity: heroOpacity }} className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 lg:px-10 pt-28 sm:pt-48 pb-8 sm:pb-24">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Left: text */}
              <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="max-w-xl">
                <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-6">
                  <div className="h-px w-10 bg-gradient-to-r from-teal-500/60 to-transparent" />
                  <span className="text-xs font-medium tracking-[0.25em] uppercase text-teal-400/65 font-body">
                    {T.initiative}
                  </span>
                </motion.div>
                <motion.h1
                  variants={fadeInUp}
                  className="font-heading font-bold text-white mb-5"
                  style={{ fontSize: 'clamp(2.4rem, 8vw, 5rem)', lineHeight: 1.04, letterSpacing: '-0.03em' }}
                >
                  Leer{' '}
                  <span style={{ background: 'linear-gradient(135deg, #5eead4 0%, #2dd4bf 40%, #14b8a6 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                    Vandaag
                  </span>
                </motion.h1>
                <motion.p variants={fadeInUp} className="text-white/45 font-body leading-relaxed max-w-lg" style={{ fontSize: 'clamp(0.95rem, 2vw, 1.1rem)' }}>
                  {T.heroSub}
                </motion.p>
                <motion.p variants={fadeInUp} className="text-white/55 font-body leading-relaxed max-w-lg mt-3" style={{ fontSize: 'clamp(0.85rem, 1.6vw, 0.95rem)' }}>
                  {T.heroSub2}
                </motion.p>
                <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 mt-8">
                  <a href="#aanbieden" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 shadow-lg shadow-ember-900/30 transition-all">
                    {T.ctaOffer}
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a href="#nodig" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white/60 border border-white/12 hover:text-white hover:border-white/25 transition-all">
                    {T.ctaNeeded}
                    <ChevronRight className="w-4 h-4" />
                  </a>
                </motion.div>
              </motion.div>

              {/* Right: hero image */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="relative block mt-8 lg:mt-0"
              >
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-teal-500/10 via-transparent to-ember-500/8 blur-2xl pointer-events-none" />
                <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/40">
                  <img
                    src={HERO_IMAGE}
                    alt="Diverse groep jongeren die samen leren aan een tafel"
                    className="w-full aspect-[4/3] sm:aspect-auto sm:h-[380px] lg:h-[460px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080c14]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-center justify-center gap-2.5">
                    <span className="text-[11px] font-body font-medium tracking-[0.15em] uppercase text-teal-300/70">{T.heroTags[0]}</span>
                    <span className="text-teal-400/30 text-xs">•</span>
                    <span className="text-[11px] font-body font-medium tracking-[0.15em] uppercase text-teal-300/70">{T.heroTags[1]}</span>
                    <span className="text-teal-400/30 text-xs">•</span>
                    <span className="text-[11px] font-body font-medium tracking-[0.15em] uppercase text-teal-300/70">{T.heroTags[2]}</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          <div className="hidden lg:block absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#080c14] to-transparent pointer-events-none z-10" />
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  WAT BIEDEN WE AAN                                               */}
        {/* ---------------------------------------------------------------- */}
        <section className="py-20 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="mb-12">
            <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
              <div className="h-px w-8 bg-teal-500/40" />
              <span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/55 font-body">{T.whatWeOffer}</span>
            </motion.div>
            <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', letterSpacing: '-0.02em' }}>
              {T.offerHead}
            </motion.h2>
          </motion.div>

          <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {OFFERINGS.map(o => (
              <motion.div key={o.title} variants={fadeInUp}>
                <div className="rounded-2xl p-6 border border-teal-500/12 hover:border-teal-500/22 transition-colors h-full" style={{ background: 'linear-gradient(160deg, rgba(10,16,14,0.96) 0%, rgba(8,12,10,1) 100%)' }}>
                  <div className="w-11 h-11 rounded-xl bg-teal-500/10 border border-teal-500/15 flex items-center justify-center mb-4">
                    <o.icon className="w-5 h-5 text-teal-400/80" />
                  </div>
                  <h3 className="font-heading font-semibold text-white text-sm mb-2 leading-tight">{isEn ? o.titleEn : o.title}</h3>
                  <p className="text-white/35 font-body text-xs leading-relaxed">{isEn ? o.descEn : o.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  WAT HEBBEN WE NODIG                                              */}
        {/* ---------------------------------------------------------------- */}
        <section id="nodig" className="py-20 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="mb-12">
            <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
              <div className="h-px w-8 bg-teal-500/40" />
              <span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/55 font-body">{T.whatWeNeed}</span>
            </motion.div>
            <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white mb-3" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', letterSpacing: '-0.02em' }}>
              {T.materialsHead}
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-white/35 font-body text-sm max-w-lg">
              {T.materialsSub}
            </motion.p>
          </motion.div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="rounded-2xl p-5 border border-white/6 animate-pulse">
                  <div className="h-10 w-10 rounded-xl bg-white/[0.04] mb-4" />
                  <div className="h-4 bg-white/[0.05] rounded w-2/3 mb-3" />
                  <div className="h-2 bg-white/[0.03] rounded w-full mb-2" />
                  <div className="h-2 bg-white/[0.03] rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-10">
              {categoryOrder.map(cat => {
                const items = byCategory[cat];
                if (!items?.length) return null;
                const meta = CATEGORY_META[cat];
                const CatIcon = meta?.icon ?? Package;
                return (
                  <div key={cat}>
                    <motion.div variants={fadeInUp} initial="hidden" whileInView="visible" viewport={viewportOnce} className="flex items-center gap-3 mb-5">
                      <CatIcon className="w-4 h-4 text-teal-400/60" />
                      <h3 className="font-heading font-semibold text-white/70 text-sm tracking-wide uppercase">{meta ? (isEn ? meta.labelEn : meta.labelNl) : cat}</h3>
                      <div className="h-px flex-1 bg-white/5" />
                    </motion.div>
                    <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {/* Show needed items first, then completed */}
                      {[...items].sort((a, b) => {
                        const sa = statusOf(a), sb = statusOf(b);
                        if (sa === 'complete' && sb !== 'complete') return 1;
                        if (sa !== 'complete' && sb === 'complete') return -1;
                        return 0;
                      }).map(m => (
                        <motion.div key={m.id} variants={fadeInUp}>
                          <MaterialCard m={m} />
                        </motion.div>
                      ))}
                    </motion.div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  WAT IS AL MOGELIJK GEMAAKT                                       */}
        {/* ---------------------------------------------------------------- */}
        {received.length > 0 && (
          <section className="py-16 border-y border-white/5">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
              <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="mb-8">
                <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-3">
                  <div className="h-px w-8 bg-teal-500/40" />
                  <span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/55 font-body">{T.madePossible}</span>
                </motion.div>
                <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white mb-2" style={{ fontSize: 'clamp(1.4rem, 3.5vw, 2rem)', letterSpacing: '-0.02em' }}>
                  {T.madePossibleHead}
                </motion.h2>
              </motion.div>

              <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="flex flex-wrap gap-3">
                {received.map(m => (
                  <motion.div key={m.id} variants={fadeInUp} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-teal-500/15 bg-teal-500/[0.06]">
                    <CheckCircle2 className="w-4 h-4 text-teal-400 flex-shrink-0" />
                    <span className="text-sm text-white/65 font-body">
                      {m.quantity_received} {m.name} {T.receivedSuffix}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </section>
        )}

        {/* ---------------------------------------------------------------- */}
        {/*  OOK IETS TE DELEN — WORKSHOPS                                    */}
        {/* ---------------------------------------------------------------- */}
        <section className="py-20 sm:py-24 max-w-5xl mx-auto px-5 sm:px-8 lg:px-10">
          <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="text-center">
            <motion.div variants={fadeInUp} className="flex items-center justify-center gap-3 mb-4">
              <div className="h-px w-8 bg-teal-500/40" />
              <span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/55 font-body">{T.somethingToShare}</span>
              <div className="h-px w-8 bg-teal-500/40" />
            </motion.div>
            <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white mb-4" style={{ fontSize: 'clamp(1.4rem, 3.5vw, 2rem)', letterSpacing: '-0.02em' }}>
              {T.workshopHead}
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-white/40 font-body text-sm leading-relaxed max-w-xl mx-auto">
              {T.workshopText}
            </motion.p>
            <motion.div variants={fadeInUp} className="mt-6">
              <a href="#aanbieden" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium text-white/70 border border-white/12 hover:text-white hover:border-white/25 transition-all">
                <Megaphone className="w-4 h-4" />
                {T.proposeWorkshop}
              </a>
            </motion.div>
          </motion.div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  AANBODEN FORMULIER                                               */}
        {/* ---------------------------------------------------------------- */}
        <section id="aanbieden" className="py-20 sm:py-28">
          <div className="max-w-3xl mx-auto px-5 sm:px-8">
            <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={viewportOnce} className="mb-10">
              <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-4">
                <div className="h-px w-8 bg-teal-500/40" />
                <span className="text-xs font-medium tracking-[0.2em] uppercase text-teal-400/55 font-body">{T.offerKicker}</span>
              </motion.div>
              <motion.h2 variants={fadeInUp} className="font-heading font-bold text-white mb-3" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', letterSpacing: '-0.02em' }}>
                {T.offerHead2}
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-white/40 font-body text-sm leading-relaxed">
                {T.offerText}
              </motion.p>
              <motion.p variants={fadeInUp} className="text-white/30 font-body text-xs leading-relaxed mt-2">
                {T.noMoney}
              </motion.p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={viewportOnce}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] }}
              className="rounded-2xl border border-white/8 p-6 sm:p-8"
              style={{ background: 'linear-gradient(160deg, rgba(10,16,14,0.96) 0%, rgba(8,12,10,1) 100%)' }}
            >
              <OfferForm materials={materials} t={t} />
            </motion.div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  DISCLAIMER                                                       */}
        {/* ---------------------------------------------------------------- */}
        <section className="py-12 border-t border-white/5">
          <div className="max-w-3xl mx-auto px-5 sm:px-8 lg:px-10 text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <HandHeart className="w-4 h-4 text-teal-400/50" />
              <span className="text-xs font-medium tracking-[0.15em] uppercase text-teal-400/50 font-body">{isEn ? 'Disclaimer' : 'Disclaimer'}</span>
            </div>
            <p className="text-white/30 font-body text-xs leading-relaxed max-w-lg mx-auto">
              {T.disclaimer}
            </p>
          </div>
        </section>
      </PageWrapper>
    </AppLayout>
  );
}
