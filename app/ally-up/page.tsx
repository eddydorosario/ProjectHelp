'use client';

import { FormEvent, useState } from 'react';
import Image from 'next/image';
import { Check, ChevronLeft, Loader2, RotateCcw } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { ALLY_UP_GROUPS, AllyUpGroup, getAllyUpGroup, isValidWhatsApp, normalizeWhatsAppForClient } from '@/lib/ally-up';

export default function AllyUpPage() {
  const [selectedGroup, setSelectedGroup] = useState<AllyUpGroup | null>(null);
  const [submittedGroup, setSubmittedGroup] = useState<AllyUpGroup | null>(null);
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
    if (!name.trim()) return setError('Vul je naam in.');
    if (!isValidWhatsApp(whatsapp)) return setError('Vul een geldig WhatsApp-nummer in, bijvoorbeeld 06 12345678.');
    if (!consent) return setError('Geef toestemming om contact met je op te nemen via WhatsApp.');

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
      setError('Je verbinding is even weggevallen. Controleer je internet en probeer het opnieuw.');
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
      <main className="min-h-screen bg-[#101214] text-white px-5 py-8 sm:py-12" style={{ '--ally-accent': activeGroup.accent } as React.CSSProperties}>
        <div className="mx-auto flex min-h-[85vh] max-w-2xl flex-col items-center justify-center text-center">
          <div className="mb-8 w-full overflow-hidden rounded-3xl border-4 border-white/10 bg-white shadow-2xl">
            <Image src={activeGroup.image} alt={`JvO ${activeGroup.name}`} width={1701} height={1134} className="h-auto w-full" priority />
          </div>
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: activeGroup.accent }}><Check className="h-8 w-8 text-white" strokeWidth={3} /></div>
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em]" style={{ color: 'var(--ally-accent)' }}>JvO {activeGroup.name}</p>
          <h1 className="text-4xl font-black tracking-tight sm:text-6xl">Je bent aangemeld!</h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-white/75">Welkom bij JvO {activeGroup.name}. Wat leuk dat je mee wilt doen. Samen ontdekken we wat jij kunt betekenen.</p>
          <p className="mt-6 text-xl font-black uppercase tracking-wide" style={{ color: 'var(--ally-accent)' }}>Jouw talent kan het verschil maken!</p>
          <button type="button" onClick={resetForm} className="mt-10 inline-flex min-h-14 items-center gap-3 rounded-2xl px-7 text-base font-black uppercase tracking-wide text-white shadow-lg transition-transform hover:-translate-y-0.5" style={{ backgroundColor: activeGroup.accent }}><RotateCcw className="h-5 w-5" /> Volgende aanmelding</button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f6f7f8] text-[#111827]">
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-5 sm:px-6 sm:pt-8">
        <div className="overflow-hidden rounded-3xl bg-[#36393d] shadow-xl">
          <Image src="/assets/images/logos/HELP.jpg" alt="JvO HELP" width={1701} height={1134} className="h-auto w-full" priority sizes="(max-width: 768px) 100vw, 1152px" />
        </div>
        <div className="mx-auto max-w-3xl py-10 text-center sm:py-14">
          <p className="mb-4 text-sm font-black uppercase tracking-[0.24em] text-[#1c6dcb]">JvO Almere · Ally Up</p>
          <h1 className="text-4xl font-black uppercase leading-[0.95] tracking-tight text-[#111827] sm:text-6xl">Ontdek jouw talent.<br />Maak het verschil!</h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-[#4b5563] sm:text-lg">Ben jij al bekend met de projecten van JvO Almere? Of je nu sportief, creatief, technisch of ondernemend bent: er is een plek voor jouw talent!</p>
          <p className="mt-3 text-base font-bold text-[#111827] sm:text-lg">Kies wat bij jou past en maak deel uit van iets groots in jouw stad.</p>
          <p className="mt-8 text-lg font-black uppercase tracking-wide text-[#111827]">Kies jouw interesse</p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {ALLY_UP_GROUPS.map(group => (
            <button key={group.name} type="button" onClick={() => chooseGroup(group.name)} className="group overflow-hidden rounded-3xl border-4 border-white bg-white text-left shadow-lg transition duration-200 hover:-translate-y-1 hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-[#1c6dcb]/30 active:scale-[0.99]">
              <Image src={group.image} alt={`JvO ${group.name}`} width={1701} height={1134} className="h-auto w-full" loading="lazy" sizes="(max-width: 768px) 100vw, 50vw" />
              <div className="p-5 sm:p-6">
                <p className="text-base font-bold leading-7 text-[#4b5563]">{group.description}</p>
                <span className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl px-5 text-sm font-black uppercase tracking-wide text-white transition group-hover:brightness-110" style={{ backgroundColor: group.accent }}>Kies {group.name}</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {selectedGroup && activeGroup && (
        <section id="ally-up-form" className="border-t border-[#d9dde2] bg-white px-4 py-12 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-2xl">
            <button type="button" onClick={() => setSelectedGroup(null)} className="mb-8 inline-flex items-center gap-2 text-sm font-bold text-[#4b5563] hover:text-[#111827]"><ChevronLeft className="h-4 w-4" /> Andere groep kiezen</button>
            <div className="mb-8 overflow-hidden rounded-3xl border-4 border-white bg-[#f6f7f8] shadow-lg"><Image src={activeGroup.image} alt={`Gekozen groep ${activeGroup.name}`} width={1701} height={1134} className="h-auto w-full" sizes="(max-width: 768px) 100vw, 672px" /></div>
            <p className="text-sm font-black uppercase tracking-[0.2em]" style={{ color: activeGroup.accent }}>JvO {activeGroup.name}</p>
            <h2 className="mt-2 text-3xl font-black uppercase tracking-tight text-[#111827] sm:text-4xl">Jouw talent. Jouw groep.</h2>
            <p className="mt-3 text-[#4b5563]">Je hebt gekozen voor JvO {activeGroup.name}. Leuk dat je mee wilt doen!</p>
            <form onSubmit={submit} className="mt-8 space-y-5">
              <label className="block"><span className="mb-2 block text-sm font-bold">Wat is jouw naam? *</span><input value={name} onChange={e => setName(e.target.value)} autoComplete="name" className="min-h-14 w-full rounded-xl border-2 border-[#d9dde2] bg-white px-4 text-base outline-none transition focus:border-[#1c6dcb]" placeholder="Wat is jouw naam?" /></label>
              <label className="block"><span className="mb-2 block text-sm font-bold">WhatsApp-nummer *</span><input value={whatsapp} onChange={e => setWhatsapp(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" className="min-h-14 w-full rounded-xl border-2 border-[#d9dde2] bg-white px-4 text-base outline-none transition focus:border-[#1c6dcb]" placeholder="06 12345678" /><span className="mt-2 block text-sm text-[#6b7280]">Bijvoorbeeld 06 12345678 of +31 6 12345678.</span></label>
              <label className="block"><span className="mb-2 block text-sm font-bold">Wat is jouw specialiteit of wat zou je willen leren?</span><textarea value={specialty} onChange={e => setSpecialty(e.target.value)} rows={4} maxLength={500} className="w-full rounded-xl border-2 border-[#d9dde2] bg-white px-4 py-3 text-base outline-none transition focus:border-[#1c6dcb]" placeholder="Bijvoorbeeld: voetballen, fotograferen, video's maken, zingen, organiseren..." /><span className="mt-2 block text-sm text-[#6b7280]">Je hoeft nog geen ervaring te hebben.</span></label>
              <div className="rounded-2xl bg-[#f3f5f7] p-4"><p className="text-sm font-bold">Gekozen groep</p><p className="mt-1 text-lg font-black" style={{ color: activeGroup.accent }}>JvO {activeGroup.name}</p></div>
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-[#d9dde2] p-4"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[#1c6dcb]" /><span className="text-sm leading-6">Ik geef toestemming om via WhatsApp contact met mij op te nemen over mijn aanmelding bij JvO.</span></label>
              <p className="text-sm leading-6 text-[#6b7280]">We gebruiken je gegevens alleen voor contact over Ally Up en bewaren ze veilig. Je kunt vragen om verwijdering via Project HELP.</p>
              {error && <p role="alert" className="rounded-xl bg-[#fff1f2] p-4 text-sm font-bold text-[#be123c]">{error}</p>}
              <button type="submit" disabled={submitting} className="flex min-h-14 w-full items-center justify-center gap-3 rounded-2xl px-6 text-base font-black uppercase tracking-wide text-white shadow-lg transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60" style={{ backgroundColor: activeGroup.accent }}>{submitting ? <><Loader2 className="h-5 w-5 animate-spin" /> Bezig met aanmelden…</> : 'Ik doe mee!'}</button>
            </form>
          </div>
        </section>
      )}
    </main>
  );
}
