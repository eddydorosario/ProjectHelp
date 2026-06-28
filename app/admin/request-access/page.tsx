'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Send, CircleCheck as CheckCircle2, Globe, User, Mail, Phone, MapPin, Shield, MessageSquare, ChevronDown, CircleAlert as AlertCircle } from 'lucide-react';

// ─── Country / Org mapping ────────────────────────────────────────────────────

const COUNTRY_OPTIONS = [
  { label: 'Netherlands',  country: 'NL', org: 'project-help-nl', active: true  },
  { label: 'France',       country: 'FR', org: 'project-help-fr', active: true  },
  { label: 'Portugal',     country: 'PT', org: 'project-help-pt', active: false },
  { label: 'Spain',        country: 'ES', org: 'project-help-es', active: false },
  { label: 'Germany',      country: 'DE', org: 'project-help-de', active: false },
  { label: 'Poland',       country: 'PL', org: 'project-help-pl', active: false },
  { label: 'Italy',        country: 'IT', org: 'project-help-it', active: false },
  { label: 'Romania',      country: 'RO', org: 'project-help-ro', active: false },
];

const LOCAL_ROLES = [
  { value: 'pastor',                     label: 'Pastor / Church leader' },
  { value: 'youth_leader',               label: 'Youth leader' },
  { value: 'helper',                     label: 'Helper / Volunteer' },
  { value: 'member',                     label: 'Member' },
  { value: 'media_team',                 label: 'Media team' },
  { value: 'country_director_candidate', label: 'Country director candidate' },
  { value: 'other',                      label: 'Other' },
];

const ADMIN_ROLES = [
  { value: 'viewer',           label: 'Viewer — read only' },
  { value: 'editor',           label: 'Editor — create & edit content' },
  { value: 'country_director', label: 'Country Director — full country access' },
];

const LANGUAGES = [
  { value: 'nl', label: 'Nederlands' },
  { value: 'fr', label: 'Français' },
  { value: 'en', label: 'English' },
  { value: 'pt', label: 'Português' },
  { value: 'es', label: 'Español' },
  { value: 'de', label: 'Deutsch' },
  { value: 'pl', label: 'Polski' },
  { value: 'it', label: 'Italiano' },
  { value: 'ro', label: 'Română' },
];

// ─── Form field components ────────────────────────────────────────────────────

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-semibold text-white/55 font-body mb-1.5 tracking-wide">
      {children}
      {required && <span className="text-ember-400/70 ml-1">*</span>}
    </label>
  );
}

function TextInput({
  value, onChange, placeholder, type = 'text', disabled,
}: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string; disabled?: boolean;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ember-500/50 focus:bg-white/[0.06] transition-all disabled:opacity-40"
    />
  );
}

function SelectInput({
  value, onChange, children, disabled,
}: {
  value: string; onChange: (v: string) => void; children: React.ReactNode; disabled?: boolean;
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-sm text-white font-body focus:outline-none focus:border-ember-500/50 focus:bg-white/[0.06] transition-all appearance-none cursor-pointer disabled:opacity-40"
      >
        {children}
      </select>
      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25 pointer-events-none" />
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

interface FormState {
  full_name: string;
  email: string;
  phone: string;
  country: string;
  organization_id: string;
  local_role: string;
  requested_admin_role: string;
  public_language: string;
  admin_language: string;
  message: string;
}

const EMPTY: FormState = {
  full_name: '', email: '', phone: '', country: '',
  organization_id: '', local_role: '', requested_admin_role: '',
  public_language: '', admin_language: '', message: '',
};

export default function RequestAccessPage() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const set = (key: keyof FormState) => (v: string) => setForm(prev => ({ ...prev, [key]: v }));

  const selectedCountry = COUNTRY_OPTIONS.find(c => c.country === form.country);
  const countryNotActive = selectedCountry && !selectedCountry.active;

  const handleCountryChange = (country: string) => {
    const opt = COUNTRY_OPTIONS.find(c => c.country === country);
    setForm(prev => ({
      ...prev,
      country,
      organization_id: opt?.org ?? '',
    }));
  };

  const canSubmit =
    form.full_name.trim() &&
    form.email.trim() &&
    form.country &&
    selectedCountry?.active &&
    form.local_role &&
    form.requested_admin_role &&
    form.public_language &&
    form.admin_language;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError('');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: dbError } = await (supabase.from('global_access_requests') as any).insert({
      full_name:            form.full_name.trim(),
      email:                form.email.trim().toLowerCase(),
      phone:                form.phone.trim() || null,
      country:              form.country,
      organization_id:      form.organization_id,
      local_role:           form.local_role,
      requested_admin_role: form.requested_admin_role,
      public_language:      form.public_language,
      admin_language:       form.admin_language,
      message:              form.message.trim() || null,
      status:               'pending',
    });

    if (dbError) {
      setError('Something went wrong. Please try again.');
      setSubmitting(false);
      return;
    }

    setSubmitted(true);
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#050709] flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/6">
        <Link href="/" className="flex items-center gap-2 opacity-70 hover:opacity-100 transition-opacity">
          <Image src="/HELP_LOGO_geel.png" alt="Project HELP" width={80} height={32} className="h-7 w-auto object-contain" />
        </Link>
        <Link
          href="/admin/login"
          className="flex items-center gap-2 text-xs text-white/35 hover:text-white/65 font-body transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to login
        </Link>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-start justify-center px-4 py-12">
        <div className="w-full max-w-xl">
          <AnimatePresence mode="wait">
            {submitted ? (
              /* Success state */
              <motion.div
                key="success"
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="text-center py-12"
              >
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="w-20 h-20 rounded-3xl bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center mx-auto mb-8"
                >
                  <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                </motion.div>
                <h1 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight mb-4">
                  Request sent
                </h1>
                <p className="text-white/45 font-body text-sm leading-relaxed max-w-sm mx-auto mb-8">
                  Your access request has been sent for review. Global Admin will contact you once it has been approved.
                </p>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] border border-white/8 text-xs text-white/35 font-body">
                  <Shield className="w-3.5 h-3.5" />
                  Access is reviewed before approval
                </div>
              </motion.div>
            ) : (
              /* Form */
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Header */}
                <div className="mb-8">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="h-px w-8 bg-ember-500/40" />
                    <span className="text-xs font-medium tracking-[0.2em] uppercase text-ember-400/50 font-body">
                      Global OS
                    </span>
                  </div>
                  <h1 className="font-heading font-bold text-white text-2xl sm:text-3xl tracking-tight mb-2">
                    Request admin access
                  </h1>
                  <p className="text-white/38 font-body text-sm leading-relaxed">
                    Fill in this form to request access for your country. All requests are reviewed by Global Admin before an account is created.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Personal info section */}
                  <div className="rounded-2xl border border-white/6 bg-white/[0.02] p-5 space-y-4">
                    <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/25 font-body flex items-center gap-2">
                      <User className="w-3 h-3" /> Personal information
                    </p>

                    <div>
                      <FieldLabel required>Full name</FieldLabel>
                      <TextInput value={form.full_name} onChange={set('full_name')} placeholder="Your full name" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <FieldLabel required>Email address</FieldLabel>
                        <TextInput value={form.email} onChange={set('email')} type="email" placeholder="your@email.com" />
                      </div>
                      <div>
                        <FieldLabel>Phone (optional)</FieldLabel>
                        <TextInput value={form.phone} onChange={set('phone')} type="tel" placeholder="+31 …" />
                      </div>
                    </div>
                  </div>

                  {/* Country & org section */}
                  <div className="rounded-2xl border border-white/6 bg-white/[0.02] p-5 space-y-4">
                    <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/25 font-body flex items-center gap-2">
                      <MapPin className="w-3 h-3" /> Country & organisation
                    </p>

                    <div>
                      <FieldLabel required>Country</FieldLabel>
                      <SelectInput value={form.country} onChange={handleCountryChange}>
                        <option value="">Select your country…</option>
                        {COUNTRY_OPTIONS.map(c => (
                          <option key={c.country} value={c.country}>
                            {c.label}{!c.active ? ' (not active yet)' : ''}
                          </option>
                        ))}
                      </SelectInput>
                      {countryNotActive && (
                        <div className="mt-2 flex items-start gap-2 p-3 rounded-xl bg-amber-500/8 border border-amber-500/15">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-amber-300/80 font-body">
                            This country is not active yet. Contact Global Admin at{' '}
                            <a href="mailto:info@projecthelp.nl" className="underline hover:text-amber-300">info@projecthelp.nl</a>.
                          </p>
                        </div>
                      )}
                    </div>

                    {form.organization_id && (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.03] border border-white/6">
                        <Globe className="w-3.5 h-3.5 text-ocean-400" />
                        <span className="text-xs font-body text-white/40">
                          Organisation: <span className="text-white/65">{form.organization_id}</span>
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <FieldLabel required>Your local role</FieldLabel>
                        <SelectInput value={form.local_role} onChange={set('local_role')}>
                          <option value="">Choose role…</option>
                          {LOCAL_ROLES.map(r => (
                            <option key={r.value} value={r.value}>{r.label}</option>
                          ))}
                        </SelectInput>
                      </div>
                      <div>
                        <FieldLabel required>Requested admin role</FieldLabel>
                        <SelectInput value={form.requested_admin_role} onChange={set('requested_admin_role')}>
                          <option value="">Choose role…</option>
                          {ADMIN_ROLES.map(r => (
                            <option key={r.value} value={r.value}>{r.label}</option>
                          ))}
                        </SelectInput>
                      </div>
                    </div>
                  </div>

                  {/* Language section */}
                  <div className="rounded-2xl border border-white/6 bg-white/[0.02] p-5 space-y-4">
                    <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/25 font-body flex items-center gap-2">
                      <Globe className="w-3 h-3" /> Language preferences
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <FieldLabel required>Public site language</FieldLabel>
                        <SelectInput value={form.public_language} onChange={set('public_language')}>
                          <option value="">Choose language…</option>
                          {LANGUAGES.map(l => (
                            <option key={l.value} value={l.value}>{l.label}</option>
                          ))}
                        </SelectInput>
                      </div>
                      <div>
                        <FieldLabel required>Admin UI language</FieldLabel>
                        <SelectInput value={form.admin_language} onChange={set('admin_language')}>
                          <option value="">Choose language…</option>
                          {LANGUAGES.map(l => (
                            <option key={l.value} value={l.value}>{l.label}</option>
                          ))}
                        </SelectInput>
                      </div>
                    </div>
                  </div>

                  {/* Message section */}
                  <div className="rounded-2xl border border-white/6 bg-white/[0.02] p-5 space-y-4">
                    <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-white/25 font-body flex items-center gap-2">
                      <MessageSquare className="w-3 h-3" /> Message
                    </p>
                    <div>
                      <FieldLabel>Why are you requesting access? (optional)</FieldLabel>
                      <textarea
                        value={form.message}
                        onChange={e => set('message')(e.target.value)}
                        placeholder="Tell us a bit about your role and motivation…"
                        rows={4}
                        className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-white/20 font-body focus:outline-none focus:border-ember-500/50 focus:bg-white/[0.06] transition-all resize-none"
                      />
                    </div>
                  </div>

                  {/* Security note */}
                  <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-white/[0.025] border border-white/6">
                    <Shield className="w-3.5 h-3.5 text-white/20 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-white/28 font-body leading-relaxed">
                      Access is reviewed by Global Admin before approval. No account is created automatically. You will be contacted by email.
                    </p>
                  </div>

                  {/* Error */}
                  {error && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/8 border border-rose-500/15">
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                      <p className="text-xs text-rose-300 font-body">{error}</p>
                    </div>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={!canSubmit || submitting || !!countryNotActive}
                    className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl font-body font-semibold text-sm transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{
                      background: canSubmit && !countryNotActive
                        ? 'linear-gradient(135deg, #ea580c 0%, #f97316 100%)'
                        : 'rgba(255,255,255,0.06)',
                      color: canSubmit && !countryNotActive ? '#fff' : 'rgba(255,255,255,0.3)',
                      boxShadow: canSubmit && !countryNotActive ? '0 4px 24px rgba(249,115,22,0.18)' : 'none',
                    }}
                  >
                    {submitting
                      ? <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      : <Send className="w-4 h-4" />
                    }
                    {submitting ? 'Sending…' : 'Send access request'}
                  </button>
                </form>

                {/* Login link */}
                <p className="text-center text-xs text-white/25 font-body mt-6">
                  Already have an account?{' '}
                  <Link href="/admin/login" className="text-ember-400/70 hover:text-ember-400 transition-colors">
                    Sign in here
                  </Link>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
