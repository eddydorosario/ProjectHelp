'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import AppLayout from '@/components/layout/AppLayout';
import { supabase } from '@/lib/supabase';
import type { WorkshopForm, WorkshopFormQuestion, WorkshopFormOption, QuestionType } from '@/lib/workshop-forms-types';
import { AlertTriangle, CheckCircle2, Loader2, RotateCcw } from 'lucide-react';

interface QuestionWithOptions extends WorkshopFormQuestion {
  options: WorkshopFormOption[];
}

export default function PublicFormPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const [form, setForm] = useState<WorkshopForm | null>(null);
  const [questions, setQuestions] = useState<QuestionWithOptions[]>([]);
  const [loading, setLoading] = useState(true);
  const [closed, setClosed] = useState(false);
  const [answers, setAnswers] = useState<Record<string, { text: string; options: string[]; other: string; otherChecked: boolean }>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    const { data: f } = await (supabase.from('workshop_forms') as any)
      .select('id, title, description, slug, status, closing_date, thank_you_text, closed_text, allow_anonymous')
      .eq('slug', slug)
      .maybeSingle();

    if (!f) { setLoading(false); return; }

    if (f.status !== 'active' || (f.closing_date && new Date(f.closing_date) < new Date())) {
      setForm(f as WorkshopForm);
      setClosed(true);
      setLoading(false);
      return;
    }

    setForm(f as WorkshopForm);

    const { data: qs } = await (supabase.from('workshop_form_questions') as any)
      .select('id, question_text, help_text, question_type, required, sort_order, has_other')
      .eq('form_id', f.id)
      .order('sort_order', { ascending: true });

    if (qs) {
      const withOpts: QuestionWithOptions[] = [];
      for (const q of qs as WorkshopFormQuestion[]) {
        const { data: opts } = await (supabase.from('workshop_form_options') as any)
          .select('id, question_id, option_text, sort_order')
          .eq('question_id', q.id)
          .order('sort_order', { ascending: true });
        withOpts.push({ ...q, options: (opts as WorkshopFormOption[]) ?? [] });
      }
      setQuestions(withOpts);
    }

    setLoading(false);
  }, [slug]);

  useEffect(() => { load(); }, [load]);

  const updateAnswer = (qId: string, patch: Partial<{ text: string; options: string[]; other: string; otherChecked: boolean }>) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: { ...prev[qId], ...patch },
    }));
  };

  const toggleOption = (qId: string, option: string, multiple: boolean) => {
    setAnswers(prev => {
      const current = prev[qId] ?? { text: '', options: [], other: '', otherChecked: false };
      if (multiple) {
        const opts = current.options.includes(option)
          ? current.options.filter(o => o !== option)
          : [...current.options, option];
        return { ...prev, [qId]: { ...current, options: opts, otherChecked: opts.includes('Iets anders') } };
      } else {
        return { ...prev, [qId]: { ...current, options: [option], otherChecked: option === 'Iets anders' } };
      }
    });
  };

  const validate = (): boolean => {
    for (const q of questions) {
      if (q.question_type === 'info_text') continue;
      if (!q.required) continue;
      const a = answers[q.id];
      if (!a) return false;
      if (q.question_type === 'short_text' || q.question_type === 'long_text') {
        if (!a.text.trim()) return false;
      }
      if (q.question_type === 'single_choice' || q.question_type === 'multiple_choice' || q.question_type === 'yes_no' || q.question_type === 'dropdown') {
        if (a.options.length === 0) return false;
        if (a.otherChecked && !a.other.trim()) return false;
      }
    }
    return true;
  };

  const submit = async () => {
    if (!validate()) {
      setError(true);
      return;
    }
    setError(false);
    setSubmitting(true);

    try {
      const { data: sub, error: subErr } = await (supabase.from('workshop_form_submissions') as any)
        .insert({ form_id: form!.id })
        .select('id')
        .single();

      if (subErr || !sub) throw new Error('Verzenden mislukt');

      const answerRows = questions
        .filter(q => q.question_type !== 'info_text')
        .map(q => {
          const a = answers[q.id];
          if (!a) return null;
          return {
            submission_id: sub.id,
            question_id: q.id,
            answer_text: (q.question_type === 'short_text' || q.question_type === 'long_text') ? a.text : null,
            selected_options: a.options.length > 0 ? a.options : null,
            other_text: a.otherChecked && a.other.trim() ? a.other.trim() : null,
          };
        })
        .filter(Boolean);

      if (answerRows.length > 0) {
        const { error: ansErr } = await (supabase.from('workshop_form_answers') as any)
          .insert(answerRows);
        if (ansErr) throw new Error('Antwoorden opslaan mislukt');
      }

      setSubmitted(true);
    } catch {
      setError(true);
    } finally {
      setSubmitting(false);
    }
  };

  const answeredCount = questions.filter(q => q.question_type !== 'info_text' && answers[q.id]).length;
  const totalQuestions = questions.filter(q => q.question_type !== 'info_text').length;

  if (loading) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center pt-24">
          <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!form) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center pt-24 px-5">
          <div className="text-center">
            <p className="text-white/40 font-body text-sm">Dit formulier bestaat niet.</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (closed) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center pt-24 px-5">
          <div className="max-w-lg w-full">
            <div className="flex justify-center mb-8">
              <Image src="/HELP_LOGO_geel.png" alt="Project HELP" width={100} height={40} className="h-10 w-auto object-contain" />
            </div>
            <h1 className="font-heading font-bold text-white text-xl sm:text-2xl text-center mb-4">{form.title}</h1>
            <p className="text-white/50 font-body text-sm text-center whitespace-pre-wrap">{form.closed_text}</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (submitted) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center pt-24 px-5">
          <div className="max-w-lg w-full text-center">
            <div className="flex justify-center mb-8">
              <Image src="/HELP_LOGO_geel.png" alt="Project HELP" width={100} height={40} className="h-10 w-auto object-contain" />
            </div>
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-7 h-7 text-emerald-400" />
            </div>
            <p className="text-white/70 font-body text-sm whitespace-pre-wrap">{form.thank_you_text}</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="min-h-screen pt-24 pb-16 px-5 sm:px-8">
        <div className="max-w-2xl mx-auto">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <Image src="/HELP_LOGO_geel.png" alt="Project HELP" width={100} height={40} className="h-10 w-auto object-contain" />
          </div>

          {/* Title */}
          <h1 className="font-heading font-bold text-white text-xl sm:text-2xl tracking-tight mb-3">
            {form.title}
          </h1>

          {/* Description */}
          <p className="text-white/55 font-body text-sm sm:text-base leading-relaxed whitespace-pre-wrap mb-6">
            {form.description}
          </p>

          {/* Safety warning */}
          <div className="rounded-2xl px-5 py-4 mb-8" style={{ background: 'rgba(250, 204, 21, 0.08)', border: '1px solid rgba(250, 204, 21, 0.15)' }}>
            <div className="flex gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400/80 flex-shrink-0 mt-0.5" />
              <p className="text-amber-100/70 font-body text-sm leading-relaxed">
                <strong className="font-semibold text-amber-100/90">Belangrijk:</strong> is uw kind op dit moment onveilig of wordt uw kind bedreigd of lichamelijk aangevallen? Wacht dan niet op de workshop, maar neem direct contact op met de school of een passende hulpverlener.
              </p>
            </div>
          </div>

          {/* Progress */}
          <div className="flex items-center gap-3 mb-8">
            <div className="flex-1 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-500 to-teal-400 transition-all duration-300"
                style={{ width: `${totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0}%` }}
              />
            </div>
            <span className="text-xs text-white/35 font-body whitespace-nowrap">
              {answeredCount} van {totalQuestions}
            </span>
          </div>

          {/* Questions */}
          <div className="space-y-8">
            {questions.map((q, idx) => {
              const a = answers[q.id] ?? { text: '', options: [], other: '', otherChecked: false };
              const isChoice = ['single_choice', 'multiple_choice', 'yes_no', 'dropdown'].includes(q.question_type);
              const multiple = q.question_type === 'multiple_choice';

              return (
                <div key={q.id}>
                  {/* Question label */}
                  <div className="mb-3">
                    <p className="font-heading font-semibold text-white text-base sm:text-lg leading-snug">
                      {q.question_type !== 'info_text' && <span className="text-white/30 mr-2">{idx + 1}.</span>}
                      {q.question_text}
                      {q.required && <span className="text-ember-400/60 ml-1.5">*</span>}
                    </p>
                    {q.help_text && (
                      <p className="text-white/40 font-body text-sm mt-1.5">{q.help_text}</p>
                    )}
                  </div>

                  {/* Info text — no input */}
                  {q.question_type === 'info_text' && null}

                  {/* Short text */}
                  {q.question_type === 'short_text' && (
                    <input
                      type="text"
                      value={a.text}
                      onChange={(e) => updateAnswer(q.id, { text: e.target.value })}
                      className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3.5 text-white font-body text-base placeholder:text-white/20 outline-none focus:border-teal-500/40 focus:bg-white/[0.06] transition-all"
                      style={{ fontSize: '16px' }}
                      placeholder="Uw antwoord…"
                    />
                  )}

                  {/* Long text */}
                  {q.question_type === 'long_text' && (
                    <textarea
                      value={a.text}
                      onChange={(e) => updateAnswer(q.id, { text: e.target.value })}
                      rows={5}
                      className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3.5 text-white font-body text-base placeholder:text-white/20 outline-none focus:border-teal-500/40 focus:bg-white/[0.06] transition-all resize-none"
                      style={{ fontSize: '16px', minHeight: '120px' }}
                      placeholder="Uw antwoord…"
                    />
                  )}

                  {/* Dropdown */}
                  {q.question_type === 'dropdown' && (
                    <select
                      value={a.options[0] ?? ''}
                      onChange={(e) => updateAnswer(q.id, { options: e.target.value ? [e.target.value] : [], otherChecked: e.target.value === 'Iets anders' })}
                      className="w-full bg-[#0c0e14] border border-white/10 rounded-xl px-4 py-3.5 text-white font-body text-base outline-none focus:border-teal-500/40 transition-all cursor-pointer"
                      style={{ fontSize: '16px' }}
                    >
                      <option value="">Kies…</option>
                      {q.options.map(o => (
                        <option key={o.id} value={o.option_text}>{o.option_text}</option>
                      ))}
                    </select>
                  )}

                  {/* Choice (single/multiple/yes_no) */}
                  {isChoice && q.question_type !== 'dropdown' && (
                    <div className="space-y-2.5">
                      {q.options.map(o => {
                        const checked = a.options.includes(o.option_text);
                        return (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => toggleOption(q.id, o.option_text, multiple)}
                            className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl border text-left transition-all min-h-[44px] ${
                              checked
                                ? 'bg-teal-500/10 border-teal-500/30 text-white'
                                : 'bg-white/[0.03] border-white/8 text-white/70 hover:bg-white/[0.06] hover:border-white/15'
                            }`}
                          >
                            <span className={`flex-shrink-0 w-5 h-5 border-2 rounded-md flex items-center justify-center transition-colors ${
                              checked
                                ? multiple
                                  ? 'bg-teal-500 border-teal-500'
                                  : 'bg-teal-500 border-teal-500'
                                : multiple
                                  ? 'border-white/20'
                                  : 'border-white/20 rounded-full'
                            }`}>
                              {checked && (
                                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </span>
                            <span className="font-body text-base">{o.option_text}</span>
                          </button>
                        );
                      })}

                      {/* "Iets anders" text field */}
                      {q.has_other && a.otherChecked && (
                        <input
                          type="text"
                          value={a.other}
                          onChange={(e) => updateAnswer(q.id, { other: e.target.value })}
                          placeholder="Vul in…"
                          className="w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3.5 text-white font-body text-base placeholder:text-white/20 outline-none focus:border-teal-500/40 focus:bg-white/[0.06] transition-all mt-2"
                          style={{ fontSize: '16px' }}
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Name warning */}
          <div className="mt-8 mb-2">
            <p className="text-xs text-white/30 font-body text-center">
              Noem geen namen van kinderen, ouders, medewerkers of scholen.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-4 rounded-xl border border-rose-500/20 bg-rose-500/8 px-4 py-3 text-sm text-rose-300 font-body text-center">
              Controleer of u alle verplichte vragen heeft ingevuld.
              <br />
              <button
                onClick={() => setError(false)}
                className="inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-300 border border-rose-500/20 hover:border-rose-500/30 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Opnieuw proberen
              </button>
            </div>
          )}

          {/* Submit */}
          <div className="mt-6">
            <button
              onClick={submit}
              disabled={submitting}
              className="w-full py-4 rounded-xl text-base font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 shadow-lg shadow-ember-900/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
            >
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uw antwoorden worden verstuurd…
                </span>
              ) : (
                'Versturen'
              )}
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
