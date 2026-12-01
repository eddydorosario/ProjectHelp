'use client';

import { FormEvent, useState } from 'react';
import Image from 'next/image';
import { Check, ChevronLeft, Loader2, RotateCcw } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import PageWrapper from '@/components/layout/PageWrapper';
import SectionContainer from '@/components/layout/SectionContainer';
import GlassCard from '@/components/ui/GlassCard';
import GlowButton from '@/components/ui/GlowButton';
import { supabase } from '@/lib/supabase';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { ALLY_UP_GROUPS, AllyUpGroup, getAllyUpGroup, isValidWhatsApp, normalizeWhatsAppForClient } from '@/lib/ally-up';

const inputClass = 'w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/25 outline-none transition-colors focus:border-ember-500/50 focus:bg-white/[0.06]';
const labelClass = 'mb-2 block text-xs font-medium tracking-wide text-white/50';

export default function AllyUpPage() {
  const [selectedGroup, setSelectedGroup] = useState<AllyUpGroup | null>(null);
  const [submittedGroup, setSubmittedGroup] = useState<AllyUpGroup | null>(null);
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { locale } = usePublicLocale();
  const isEn = locale === 'en';

  const T = isEn
    ? {
        errName: 'Enter your name.',
        errWhatsapp: 'Enter a valid WhatsApp number, for example 06 12345678.',
        errConsent: 'Give permission to contact you via WhatsApp.',
        errConnection: 'Your connection dropped for a moment. Check your internet and try again.',
        successTitle: 'You are signed up!',
        successText: (g: string) => `Welcome to JvO ${g}. Great that you want to join. Together we discover what you can contribute.`,
        successTagline: 'Your talent can make the difference!',
        nextRegistration: 'Next registration',
        heroTitle1: 'Discover your talent.',
        heroTitle2: 'Make the difference!',
        heroText: 'Are you already familiar with the projects of JvO Almere? Whether you are sporty, creative, technical or entrepreneurial: there is a place for your talent!',
        heroText2: 'Choose what suits you and be part of something big in your city.',
        chooseInterest: 'Choose your interest',
        choose: (g: string) => `Choose ${g}`,
        back: 'Choose another group',
        formTitle: 'Your talent. Your group.',
        formText: (g: string) => `You chose JvO ${g}. Great that you want to join!`,
        nameLabel: 'What is your name? *',
        namePlaceholder: 'What is your name?',
        whatsappLabel: 'WhatsApp number *',
        whatsappHint: 'For example 06 12345678 or +31 6 12345678.',
        specialtyLabel: 'What is your specialty, or what would you like to learn?',
        specialtyPlaceholder: 'For example: playing football, photography, making videos, singing, organising...',
        specialtyHint: 'You do not need any experience yet.',
        chosenGroup: 'Chosen group',
        consentLabel: 'I give permission to contact me via WhatsApp about my registration with JvO.',
        privacyNote: 'We only use your details for contact about Ally Up and store them securely. You can ask Project HELP for removal.',
        submitting: 'Signing you up…',
        submit: "I'm in!",
      }
    : {
        errName: 'Vul je naam in.',
        errWhatsapp: 'Vul een geldig WhatsApp-nummer in, bijvoorbeeld 06 12345678.',
        errConsent: 'Geef toestemming om contact met je op te nemen via WhatsApp.',
        errConnection: 'Je verbinding is even weggevallen. Controleer je internet en probeer het opnieuw.',
        successTitle: 'Je bent aangemeld!',
        successText: (g: string) => `Welkom bij JvO ${g}. Wat leuk dat je mee wilt doen. Samen ontdekken we wat jij kunt betekenen.`,
        successTagline: 'Jouw talent kan het verschil maken!',
        nextRegistration: 'Volgende aanmelding',
        heroTitle1: 'Ontdek jouw talent.',
        heroTitle2: 'Maak het verschil!',
        heroText: 'Ben jij al bekend met de projecten van JvO Almere? Of je nu sportief, creatief, technisch of ondernemend bent: er is een plek voor jouw talent!',
        heroText2: 'Kies wat bij jou past en maak deel uit van iets groots in jouw stad.',
        chooseInterest: 'Kies jouw interesse',
        choose: (g: string) => `Kies ${g}`,
        back: 'Andere groep kiezen',
        formTitle: 'Jouw talent. Jouw groep.',
        formText: (g: string) => `Je hebt gekozen voor JvO ${g}. Leuk dat je mee wilt doen!`,
        nameLabel: 'Wat is jouw naam? *',
        namePlaceholder: 'Wat is jouw naam?',
        whatsappLabel: 'WhatsApp-nummer *',
        whatsappHint: 'Bijvoorbeeld 06 12345678 of +31 6 12345678.',
        specialtyLabel: 'Wat is jouw specialiteit of wat zou je willen leren?',
        specialtyPlaceholder: "Bijvoorbeeld: voetballen, fotograferen, video's maken, zingen, organiseren...",
        specialtyHint: 'Je hoeft nog geen ervaring te hebben.',
        chosenGroup: 'Gekozen groep',
        consentLabel: 'Ik geef toestemming om via WhatsApp contact met mij op te nemen over mijn aanmelding bij JvO.',
        privacyNote: 'We gebruiken je gegevens alleen voor contact over Ally Up en bewaren ze veilig. Je kunt vragen om verwijdering via Project HELP.',
        submitting: 'Bezig met aanmelden…',
        submit: 'Ik doe mee!',
      };

  const resetForm = () => {
    setSelectedGroup(null);
    setSubmittedGroup(null);
    setName('');
    setWhatsapp('');
    setSpecialty('');
    setConsent(false);
    setError('');
    setSubmitting(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const chooseGroup = (group: AllyUpGroup) => {
    setSelectedGroup(group);
    setError('');
    window.setTimeout(() => document.getElementById('ally-up-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedGroup || submitting) return;
    setError('');
    if (!name.trim()) return setError(T.errName);
    if (!isValidWhatsApp(whatsapp)) return setError(T.errWhatsapp);
    if (!consent) return setError(T.errConsent);

    setSubmitting(true);
    const { error: insertError } = await (supabase as any).rpc('create_jvo_ally_up_registration', {
      p_name: name.trim(),
      p_whatsapp: normalizeWhatsAppForClient(whatsapp),
      p_group_name: selectedGroup,
      p_specialty: specialty.trim() || null,
      p_consent: true,
    });

    if (insertError) {
      console.error('[ally-up] registration failed', insertError);
      setError(T.errConnection);
      setSubmitting(false);
      return;
    }

    setSubmittedGroup(selectedGroup);
    setSubmitting(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeGroup = submittedGroup ? getAllyUpGroup(submittedGroup) : selectedGroup ? getAllyUpGroup(selectedGroup) : null;

  if (submittedGroup && activeGroup) {
    return (
      <AppLayout>
        <PageWrapper>
          <SectionContainer maxWidth="md" padding="lg" className="pt-32">
            <GlassCard hover={false} className="p-6 text-center sm:p-10">
              <div className="mb-8 overflow-hidden rounded-2xl border border-white/10 bg-black/20">
                <Image src={activeGroup.image} alt={`JvO ${activeGroup.name}`} width={1701} height={1134} className="h-auto w-full" priority />
              </div>
              <div className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-full bg-ember-500/15 text-ember-400 ring-1 ring-ember-500/30"><Check className="h-8 w-8" strokeWidth={3} /></div>
              <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-ember-400/70">JvO {activeGroup.name}</p>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-5xl">{T.successTitle}</h1>
              <p className="mx-auto mt-5 max-w-lg font-body text-base leading-relaxed text-white/55">{T.successText(activeGroup.name)}</p>
              <p className="mt-6 font-heading text-lg font-semibold text-ember-400">{T.successTagline}</p>
              <GlowButton onClick={resetForm} variant="ember" size="lg" className="mt-8"><RotateCcw className="h-5 w-5" /> {T.nextRegistration}</GlowButton>
            </GlassCard>
          </SectionContainer>
        </PageWrapper>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageWrapper>
        <SectionContainer maxWidth="lg" padding="md" className="pt-28 sm:pt-32">
          <GlassCard hover={false} className="mb-12 overflow-hidden p-0 sm:mb-16">
            <Image src="/assets/images/logos/HELP.jpg" alt="JvO HELP" width={1701} height={1134} className="h-auto w-full" priority sizes="(max-width: 768px) 100vw, 1024px" />
          </GlassCard>

          <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
            <div className="mb-5 flex items-center justify-center gap-3"><div className="h-px w-8 bg-ember-500/50" /><span className="font-body text-xs font-medium uppercase tracking-[0.2em] text-ember-400/70">JvO Almere · Ally Up</span><div className="h-px w-8 bg-ember-500/50" /></div>
            <h1 className="font-heading text-4xl font-bold leading-tight tracking-tight text-white sm:text-6xl">{T.heroTitle1}<br /><span className="gradient-text-ember">{T.heroTitle2}</span></h1>
            <p className="mx-auto mt-6 max-w-2xl font-body text-base leading-relaxed text-white/50 sm:text-lg">{T.heroText}</p>
            <p className="mt-3 font-body text-base font-medium text-white/75 sm:text-lg">{T.heroText2}</p>
            <p className="mt-8 font-heading text-sm font-semibold uppercase tracking-[0.2em] text-white/80">{T.chooseInterest}</p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {ALLY_UP_GROUPS.map(group => (
              <button key={group.name} type="button" onClick={() => chooseGroup(group.name)} className="glass group overflow-hidden rounded-2xl border border-white/8 text-left transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-ember-400/60 active:scale-[0.99]">
                <Image src={group.image} alt={`JvO ${group.name}`} width={1701} height={1134} className="h-auto w-full" loading="lazy" sizes="(max-width: 768px) 100vw, 50vw" />
                <div className="p-5 sm:p-6"><p className="font-body text-sm leading-relaxed text-white/55">{group.description}</p><span className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-gradient-to-r from-ember-600 to-ember-500 px-5 text-xs font-semibold text-white shadow-lg shadow-ember-900/25 transition group-hover:from-ember-500 group-hover:to-ember-400">{T.choose(group.name)}</span></div>
              </button>
            ))}
          </div>
        </SectionContainer>

        {selectedGroup && activeGroup && (
          <SectionContainer id="ally-up-form" maxWidth="md" padding="md" className="scroll-mt-24 pt-4 sm:pt-8">
            <GlassCard hover={false} className="p-6 sm:p-8">
              <button type="button" onClick={() => setSelectedGroup(null)} className="mb-8 inline-flex items-center gap-2 font-body text-sm text-white/45 transition-colors hover:text-white"><ChevronLeft className="h-4 w-4" /> {T.back}</button>
              <div className="mb-8 overflow-hidden rounded-2xl border border-white/10 bg-black/20"><Image src={activeGroup.image} alt={`Gekozen groep ${activeGroup.name}`} width={1701} height={1134} className="h-auto w-full" sizes="(max-width: 768px) 100vw, 768px" /></div>
              <p className="font-body text-xs font-medium uppercase tracking-[0.2em] text-ember-400/70">JvO {activeGroup.name}</p>
              <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight text-white sm:text-4xl">{T.formTitle}</h2>
              <p className="mt-3 font-body text-sm leading-relaxed text-white/50">{T.formText(activeGroup.name)}</p>
              <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
                <div><label className={labelClass}>{T.nameLabel}</label><input value={name} onChange={event => setName(event.target.value)} autoComplete="name" className={inputClass} placeholder={T.namePlaceholder} /></div>
                <div><label className={labelClass}>{T.whatsappLabel}</label><input value={whatsapp} onChange={event => setWhatsapp(event.target.value)} type="tel" inputMode="tel" autoComplete="tel" className={inputClass} placeholder="06 12345678" /><span className="mt-2 block font-body text-xs text-white/30">{T.whatsappHint}</span></div>
                <div><label className={labelClass}>{T.specialtyLabel}</label><textarea value={specialty} onChange={event => setSpecialty(event.target.value)} rows={4} maxLength={500} className={`${inputClass} resize-none`} placeholder={T.specialtyPlaceholder} /><span className="mt-2 block font-body text-xs text-white/30">{T.specialtyHint}</span></div>
                <div className="rounded-xl border border-white/8 bg-white/[0.03] p-4"><p className="font-body text-xs font-medium uppercase tracking-wide text-white/35">{T.chosenGroup}</p><p className="mt-1 font-heading text-lg font-semibold text-ember-400">JvO {activeGroup.name}</p></div>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-ember-500" /><span className="font-body text-sm leading-relaxed text-white/65">{T.consentLabel}</span></label>
                <p className="font-body text-xs leading-relaxed text-white/30">{T.privacyNote}</p>
                {error && <p role="alert" className="flex items-center gap-2 font-body text-sm text-rose-400"><span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-400" />{error}</p>}
                <GlowButton type="submit" variant="ember" size="lg" fullWidth disabled={submitting}>{submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> {T.submitting}</> : T.submit}</GlowButton>
              </form>
            </GlassCard>
          </SectionContainer>
        )}
      </PageWrapper>
    </AppLayout>
  );
}
