'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import AppLayout from '@/components/layout/AppLayout';
import { supabase } from '@/lib/supabase';
import { Check, Heart, Share2, Copy, Loader2, AlertCircle, ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';
const PAGE_URL = 'https://projecthelp.nl/winterjassen';
const WHATSAPP_TEXT = `🧥 *50 winterjassen gezocht!*

Project HELP zamelt 50 goede winterjassen in voor jongens van 15 t/m 18 jaar die zelf niet de middelen hebben om een goede winterjas te kopen.

Heb jij een goede winterjas die je kunt missen? Je kunt hem inleveren bij verschillende locaties in Nederland.

❤️ Help mee:
https://projecthelp.nl/winterjassen`;

interface CoatLocation {
  id: string;
  name: string;
  street: string;
  postal_code: string;
  city: string;
}

interface CampaignStats {
  goal: number;
  received: number;
  pledged: number;
  acceptAfterGoal: boolean;
}

export default function WinterjassenPage() {
  const [locations, setLocations] = useState<CoatLocation[]>([]);
  const [stats, setStats] = useState<CampaignStats>({ goal: 50, received: 0, pledged: 0, acceptAfterGoal: true });
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<null | { name: string; quantity: number; location: CoatLocation }>(null);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [locationId, setLocationId] = useState('');
  const [confirmedCondition, setConfirmedCondition] = useState(false);

  const load = useCallback(async () => {
    const { data: locs } = await (supabase.from('winter_coat_locations') as any)
      .select('id, name, street, postal_code, city')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    if (locs) setLocations(locs as CoatLocation[]);

    const { data: settings } = await (supabase.from('winter_coat_settings') as any)
      .select('goal, accept_new_pledges_after_goal')
      .eq('id', 1)
      .maybeSingle();

    const { data: donations } = await (supabase.from('winter_coat_donations') as any)
      .select('quantity_pledged, quantity_received, status');

    let pledged = 0;
    let received = 0;
    if (donations) {
      for (const d of donations) {
        if (d.status !== 'cancelled') {
          pledged += d.quantity_pledged;
          received += d.quantity_received;
        }
      }
    }

    setStats({
      goal: settings?.goal ?? 50,
      received,
      pledged,
      acceptAfterGoal: settings?.accept_new_pledges_after_goal ?? true,
    });
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const goalReached = stats.received >= stats.goal;
  const canDonate = !goalReached || stats.acceptAfterGoal;
  const remaining = Math.max(0, stats.goal - stats.received);
  const progressPct = stats.goal > 0 ? Math.min(100, (stats.received / stats.goal) * 100) : 0;

  const scrollToForm = () => {
    setFormOpen(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const toggleSize = (size: string) => {
    setSelectedSizes(prev => prev.includes(size) ? prev.filter(s => s !== size) : [...prev, size]);
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = 'Vul uw naam in.';
    if (!email.trim()) errors.email = 'Vul uw e-mailadres in.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = 'Vul een geldig e-mailadres in.';
    if (!locationId) errors.locationId = 'Kies een inleverlocatie.';
    if (!confirmedCondition) errors.confirmedCondition = 'Bevestig dat de jas nieuw of schoon en in goede staat is.';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submit = async () => {
    if (submitting) return;
    if (!validate()) return;
    setError('');
    setSubmitting(true);

    try {
      const { data: donation, error: insertErr } = await (supabase.from('winter_coat_donations') as any)
        .insert({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
          quantity_pledged: quantity,
          sizes: selectedSizes.length > 0 ? selectedSizes : ['Onbekend'],
          location_id: locationId,
          confirmed_condition: true,
          status: 'pledged',
        })
        .select('id')
        .single();

      if (insertErr || !donation) {
        throw new Error(insertErr?.message ?? 'Opslaan mislukt');
      }

      // Send confirmation email (non-blocking)
      const loc = locations.find(l => l.id === locationId);
      if (loc) {
        fetch(`${SUPABASE_URL}/functions/v1/send-winter-coat-confirmation`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` },
          body: JSON.stringify({
            naam: name.trim(),
            email: email.trim(),
            aantal: quantity,
            locatie_naam: loc.name,
            straat: loc.street,
            postcode: loc.postal_code,
            plaats: loc.city,
          }),
        }).catch(() => {});
      }

      setSubmitted({ name: name.trim(), quantity, location: loc! });
      // Refresh stats
      load();
    } catch (err: any) {
      setError('Het opslaan is niet gelukt. Uw ingevulde antwoorden blijven staan. Probeer het opnieuw.');
      console.error('[winterjassen] Fout bij aanmelden:', err?.message);
    } finally {
      setSubmitting(false);
    }
  };

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(WHATSAPP_TEXT)}`, '_blank');
  };

  const shareFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(PAGE_URL)}`, '_blank');
  };

  const copyLink = () => {
    navigator.clipboard.writeText(PAGE_URL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: '50 winterjassen gezocht | Project HELP',
          text: '🧥 Help ons 50 winterjassen in te zamelen voor jongeren van 15 t/m 18 jaar.',
          url: PAGE_URL,
        });
      } catch {}
    } else {
      copyLink();
    }
  };

  return (
    <AppLayout>
      <div className="pt-24 pb-32 lg:pb-16">
        {/* HERO */}
        <section className="px-5 sm:px-8 lg:px-10 max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            {/* Emoji icon */}
            <div className="text-5xl sm:text-6xl mb-4">🧥</div>

            <h1 className="font-heading font-bold text-white text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-tight mb-3">
              50 WINTERJASSEN GEZOCHT
            </h1>
            <p className="font-heading font-semibold text-ember-400 text-lg sm:text-xl mb-6">
              Help een jongere warm de winter door.
            </p>
            <p className="text-white/55 font-body text-base leading-relaxed mb-8">
              Voor jongens in het AZC van 15 t/m 18 jaar zamelen we 50 goede, warme winterjassen in. Deze jongeren hebben momenteel niet de financiële middelen om zelf een goede winterjas te kopen.
            </p>

            {/* Progress */}
            {!loading && (
              <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-5 sm:p-6 mb-8">
                {goalReached ? (
                  <div className="text-center py-2">
                    <div className="text-3xl mb-2">❤️</div>
                    <p className="font-heading font-bold text-white text-xl mb-1">We hebben ons doel bereikt!</p>
                    <p className="text-white/50 font-body text-sm">{stats.received} winterjassen ingezameld</p>
                    <p className="text-white/40 font-body text-xs mt-2">Dankzij alle donateurs hebben we samen ons doel van {stats.goal} winterjassen bereikt.</p>
                  </div>
                ) : (
                  <>
                    <p className="font-heading font-bold text-white text-2xl mb-3">
                      {stats.received} van {stats.goal} jassen ontvangen
                    </p>
                    <div className="h-3 rounded-full bg-white/[0.06] overflow-hidden mb-3">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-ember-600 to-ember-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPct}%` }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                    <p className="text-white/45 font-body text-sm">Nog {remaining} jassen nodig</p>
                  </>
                )}
              </div>
            )}

            {/* CTAs */}
            {canDonate && !goalReached && (
              <div className="flex flex-col sm:flex-row gap-3 mb-2">
                <button
                  onClick={scrollToForm}
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 shadow-lg shadow-ember-900/30 transition-all min-h-[44px]"
                >
                  🧥 Ik doneer een jas
                </button>
                <button
                  onClick={nativeShare}
                  className="inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-base font-medium text-white/70 border border-white/12 hover:text-white hover:border-white/25 transition-all min-h-[44px]"
                >
                  <Share2 className="w-5 h-5" />
                  Deel deze actie
                </button>
              </div>
            )}
          </motion.div>
        </section>

        {/* WHAT WE'RE LOOKING FOR */}
        <section className="px-5 sm:px-8 lg:px-10 max-w-3xl mx-auto mt-12">
          <h2 className="font-heading font-bold text-white text-xl sm:text-2xl mb-5">Wat zoeken we?</h2>
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-5 sm:p-6">
            <p className="text-white/60 font-body text-base mb-4">🧥 Winterjassen voor jongens van 15 t/m 18 jaar</p>
            <ul className="space-y-2.5">
              {['Nieuw of in zeer goede staat', 'Schoon', 'Warm en geschikt voor de winter', 'Verschillende maten zijn welkom'].map(item => (
                <li key={item} className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-teal-400 flex-shrink-0" />
                  <span className="text-white/65 font-body text-sm">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-white/40 font-body text-sm mt-4">Mensen mogen één of meerdere jassen doneren.</p>
          </div>
          <p className="text-white/25 font-body text-xs mt-3 leading-relaxed">
            Deze inzamelingsactie is een initiatief van Project HELP en betrokken initiatiefnemers en is geen officiële inzamelingsactie van het AZC.
          </p>
        </section>

        {/* DONATION FORM */}
        {canDonate && (
          <section ref={formRef} className="px-5 sm:px-8 lg:px-10 max-w-3xl mx-auto mt-12 scroll-mt-24">
            {submitted ? (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-ember-500/20 bg-ember-500/[0.04] p-6 sm:p-8">
                <div className="text-4xl mb-4">❤️</div>
                <h2 className="font-heading font-bold text-white text-xl sm:text-2xl mb-3">Bedankt voor uw bijdrage!</h2>
                <p className="text-white/60 font-body text-base mb-6">
                  U heeft <strong className="text-ember-400">{submitted.quantity} winterjas{submitted.quantity > 1 ? "sen" : ""}</strong> toegezegd.
                </p>

                <div className="rounded-xl border border-white/8 bg-white/[0.03] p-4 mb-6">
                  <p className="text-xs font-medium text-white/40 font-body mb-1 uppercase tracking-wide">Uw gekozen inleverlocatie</p>
                  <p className="font-heading font-semibold text-white text-base">{submitted.location.name}</p>
                  <p className="text-white/50 font-body text-sm">{submitted.location.street}<br />{submitted.location.postal_code} {submitted.location.city}</p>
                </div>

                <p className="text-white/50 font-body text-sm mb-6">
                  Vermeld bij het afgeven dat de jas(sen) bestemd zijn voor de <strong className="text-ember-400">Project HELP Winterjassenactie</strong>.
                </p>
                <p className="text-white/35 font-body text-xs mb-6">
                  Uw donatie wordt pas als "ontvangen" geregistreerd nadat de jas(sen) daadwerkelijk zijn ingeleverd.
                </p>

                {/* Share after donation */}
                <div className="border-t border-white/8 pt-6">
                  <p className="font-heading font-semibold text-white text-sm mb-2">Help ons de 50 te bereiken</p>
                  <p className="text-white/40 font-body text-sm mb-4">Uw jas maakt verschil. Door deze actie te delen, helpt u ons om ook de andere jassen bij elkaar te krijgen.</p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button onClick={shareWhatsApp} className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium text-white bg-[#25D366] hover:bg-[#20bd5a] transition-all min-h-[44px]">
                      Deel via WhatsApp
                    </button>
                    <button onClick={nativeShare} className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium text-white/70 border border-white/12 hover:text-white hover:border-white/25 transition-all min-h-[44px]">
                      <Share2 className="w-4 h-4" />
                      Deel de actie
                    </button>
                    <button onClick={copyLink} className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium text-white/70 border border-white/12 hover:text-white hover:border-white/25 transition-all min-h-[44px]">
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      {copied ? 'Gekopieerd' : 'Kopieer link'}
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div>
                <button
                  onClick={() => setFormOpen(!formOpen)}
                  className="w-full flex items-center justify-between px-5 py-4 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.05] transition-colors text-left"
                >
                  <span className="font-heading font-semibold text-white text-lg">Ik doneer een jas</span>
                  {formOpen ? <ChevronUp className="w-5 h-5 text-white/40" /> : <ChevronDown className="w-5 h-5 text-white/40" />}
                </button>

                {formOpen && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 rounded-2xl border border-white/8 bg-white/[0.02] p-5 sm:p-6 space-y-5">
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-medium text-white/60 font-body mb-2">Naam <span className="text-ember-400/60">*</span></label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3.5 text-white font-body text-base placeholder:text-white/20 outline-none focus:border-ember-500/40 transition-all"
                        style={{ fontSize: '16px' }}
                        placeholder="Uw naam"
                      />
                      {fieldErrors.name && <p className="text-rose-400/80 text-sm font-body mt-1.5">{fieldErrors.name}</p>}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-white/60 font-body mb-2">E-mailadres <span className="text-ember-400/60">*</span></label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3.5 text-white font-body text-base placeholder:text-white/20 outline-none focus:border-ember-500/40 transition-all"
                        style={{ fontSize: '16px' }}
                        placeholder="naam@voorbeeld.nl"
                      />
                      {fieldErrors.email && <p className="text-rose-400/80 text-sm font-body mt-1.5">{fieldErrors.email}</p>}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-medium text-white/60 font-body mb-2">Telefoonnummer <span className="text-white/25 text-xs">(optioneel)</span></label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3.5 text-white font-body text-base placeholder:text-white/20 outline-none focus:border-ember-500/40 transition-all"
                        style={{ fontSize: '16px' }}
                        placeholder="06 12345678"
                      />
                    </div>

                    {/* Quantity */}
                    <div>
                      <label className="block text-sm font-medium text-white/60 font-body mb-2">Hoeveel jassen wilt u doneren?</label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setQuantity(q => Math.max(1, q - 1))}
                          className="w-12 h-12 flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/70 hover:text-white hover:border-white/20 transition-colors"
                        >
                          <Minus className="w-5 h-5" />
                        </button>
                        <span className="font-heading font-bold text-white text-2xl w-12 text-center">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(q => q + 1)}
                          className="w-12 h-12 flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/70 hover:text-white hover:border-white/20 transition-colors"
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    {/* Sizes */}
                    <div>
                      <label className="block text-sm font-medium text-white/60 font-body mb-2">Welke maat/maten?</label>
                      <div className="flex flex-wrap gap-2">
                        {['S', 'M', 'L', 'XL', 'XXL', 'Weet ik nog niet'].map(size => (
                          <button
                            key={size}
                            type="button"
                            onClick={() => toggleSize(size)}
                            className={`px-4 py-2.5 rounded-xl border text-sm font-body transition-all min-h-[44px] ${
                              selectedSizes.includes(size)
                                ? 'bg-teal-500/10 border-teal-500/30 text-white'
                                : 'bg-white/[0.03] border-white/8 text-white/60 hover:border-white/15'
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Location */}
                    <div>
                      <label className="block text-sm font-medium text-white/60 font-body mb-2">Waar wilt u de jas(sen) inleveren? <span className="text-ember-400/60">*</span></label>
                      <p className="text-white/30 font-body text-xs mb-3">
                        Project HELP maakt voor deze actie gebruik van verschillende inleverlocaties in Nederland. Kies hieronder de locatie die voor u het makkelijkst is.
                      </p>
                      <div className="space-y-2.5">
                        {locations.map(loc => (
                          <button
                            key={loc.id}
                            type="button"
                            onClick={() => setLocationId(loc.id)}
                            className={`w-full flex flex-col items-start gap-1 px-4 py-3.5 rounded-xl border text-left transition-all min-h-[44px] ${
                              locationId === loc.id
                                ? 'bg-teal-500/10 border-teal-500/30 text-white'
                                : 'bg-white/[0.03] border-white/8 text-white/70 hover:bg-white/[0.06] hover:border-white/15'
                            }`}
                          >
                            <span className="font-heading font-semibold text-sm">{loc.name}</span>
                            <span className="font-body text-xs text-white/45">{loc.street}, {loc.postal_code} {loc.city}</span>
                          </button>
                        ))}
                      </div>
                      {fieldErrors.locationId && <p className="text-rose-400/80 text-sm font-body mt-1.5">{fieldErrors.locationId}</p>}
                    </div>

                    {/* Condition checkbox */}
                    <div>
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={confirmedCondition}
                          onChange={(e) => setConfirmedCondition(e.target.checked)}
                          className="w-5 h-5 rounded accent-ember-500 mt-0.5 flex-shrink-0"
                        />
                        <span className="text-white/65 font-body text-sm">Ik bevestig dat de jas nieuw of schoon en in goede, draagbare staat is.</span>
                      </label>
                      {fieldErrors.confirmedCondition && <p className="text-rose-400/80 text-sm font-body mt-1.5">{fieldErrors.confirmedCondition}</p>}
                    </div>

                    {/* Error */}
                    {error && (
                      <div className="rounded-xl border border-rose-500/20 bg-rose-500/8 px-4 py-3 text-sm text-rose-300 font-body">
                        {error}
                      </div>
                    )}

                    {/* Submit */}
                    <button
                      onClick={submit}
                      disabled={submitting}
                      className="w-full py-4 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 shadow-lg shadow-ember-900/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
                    >
                      {submitting ? (
                        <span className="inline-flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Uw aanmelding wordt verstuurd…
                        </span>
                      ) : (
                        'MIJN DONATIE AANMELDEN'
                      )}
                    </button>
                  </motion.div>
                )}
              </div>
            )}
          </section>
        )}

        {/* SHARING SECTION */}
        <section className="px-5 sm:px-8 lg:px-10 max-w-3xl mx-auto mt-12">
          <h2 className="font-heading font-bold text-white text-lg sm:text-xl mb-4">Deel deze actie</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={shareWhatsApp} className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-medium text-white bg-[#25D366] hover:bg-[#20bd5a] transition-all min-h-[44px]">
              Deel via WhatsApp
            </button>
            <button onClick={shareFacebook} className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-medium text-white bg-[#1877F2] hover:bg-[#1466d6] transition-all min-h-[44px]">
              Deel via Facebook
            </button>
            <button onClick={copyLink} className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-medium text-white/70 border border-white/12 hover:text-white hover:border-white/25 transition-all min-h-[44px]">
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Gekopieerd' : 'Link kopiëren'}
            </button>
          </div>
        </section>
      </div>

      {/* Mobile sticky CTA */}
      {canDonate && !submitted && !formOpen && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#050709]/95 backdrop-blur-xl border-t border-white/8 px-4 py-3 flex gap-3" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 12px)' }}>
          <button
            onClick={scrollToForm}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 min-h-[44px]"
          >
            🧥 Doneer een jas
          </button>
          <button
            onClick={nativeShare}
            className="inline-flex items-center justify-center w-12 rounded-xl border border-white/12 text-white/70 min-h-[44px]"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      )}
    </AppLayout>
  );
}
