'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useRouter, useParams } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminInput, AdminTextarea, AdminSelect, AdminDivider } from '@/components/admin/AdminField';
import { supabase } from '@/lib/supabase';
import type { WorkshopFormQuestion, WorkshopFormOption, QuestionType } from '@/lib/workshop-forms-types';
import { QUESTION_TYPE_LABELS } from '@/lib/workshop-forms-types';
import { Plus, Trash2, ArrowUp, ArrowDown, Save, X } from 'lucide-react';

interface QuestionDraft {
  id?: string;
  question_text: string;
  help_text: string;
  question_type: QuestionType;
  required: boolean;
  sort_order: number;
  has_other: boolean;
  options: { id?: string; option_text: string; sort_order: number }[];
}

const EMPTY_QUESTION: QuestionDraft = {
  question_text: '',
  help_text: '',
  question_type: 'short_text',
  required: false,
  sort_order: 0,
  has_other: false,
  options: [],
};

const CHOICE_TYPES: QuestionType[] = ['single_choice', 'multiple_choice', 'dropdown'];

export default function FormEditor() {
  const router = useRouter();
  const params = useParams();
  const formId = params?.id as string | undefined;
  const isNew = formId === 'nieuw' || !formId;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [slug, setSlug] = useState('');
  const [status, setStatus] = useState<'draft' | 'active' | 'closed'>('draft');
  const [closingDate, setClosingDate] = useState('');
  const [thankYouText, setThankYouText] = useState('Bedankt voor het invullen.');
  const [closedText, setClosedText] = useState('Dit formulier is gesloten.');
  const [allowAnonymous, setAllowAnonymous] = useState(true);
  const [questions, setQuestions] = useState<QuestionDraft[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (isNew) { setLoading(false); return; }

    const { data: form } = await (supabase.from('workshop_forms') as any)
      .select('id, title, description, slug, status, closing_date, thank_you_text, closed_text, allow_anonymous')
      .eq('id', formId)
      .maybeSingle();

    if (!form) { setLoading(false); return; }

    setTitle(form.title);
    setDescription(form.description);
    setSlug(form.slug);
    setStatus(form.status);
    setClosingDate(form.closing_date ? form.closing_date.slice(0, 16) : '');
    setThankYouText(form.thank_you_text);
    setClosedText(form.closed_text);
    setAllowAnonymous(form.allow_anonymous);

    const { data: qs } = await (supabase.from('workshop_form_questions') as any)
      .select('id, question_text, help_text, question_type, required, sort_order, has_other')
      .eq('form_id', formId)
      .order('sort_order', { ascending: true });

    if (!qs) { setLoading(false); return; }

    const loaded: QuestionDraft[] = [];
    for (const q of qs as WorkshopFormQuestion[]) {
      const { data: opts } = await (supabase.from('workshop_form_options') as any)
        .select('id, option_text, sort_order')
        .eq('question_id', q.id)
        .order('sort_order', { ascending: true });

      loaded.push({
        id: q.id,
        question_text: q.question_text,
        help_text: q.help_text ?? '',
        question_type: q.question_type as QuestionType,
        required: q.required,
        sort_order: q.sort_order,
        has_other: q.has_other,
        options: (opts as WorkshopFormOption[]) ?? [],
      });
    }
    setQuestions(loaded);
    setLoading(false);
  }, [formId, isNew]);

  useEffect(() => { load(); }, [load]);

  const addQuestion = () => {
    setQuestions(prev => [...prev, { ...EMPTY_QUESTION, sort_order: prev.length }]);
  };

  const updateQuestion = (idx: number, patch: Partial<QuestionDraft>) => {
    setQuestions(prev => prev.map((q, i) => i === idx ? { ...q, ...patch } : q));
  };

  const removeQuestion = (idx: number) => {
    setQuestions(prev => prev.filter((_, i) => i !== idx).map((q, i) => ({ ...q, sort_order: i })));
  };

  const moveQuestion = (idx: number, dir: -1 | 1) => {
    setQuestions(prev => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next.map((q, i) => ({ ...q, sort_order: i }));
    });
  };

  const addOption = (qIdx: number) => {
    setQuestions(prev => prev.map((q, i) =>
      i === qIdx ? { ...q, options: [...q.options, { option_text: '', sort_order: q.options.length }] } : q
    ));
  };

  const updateOption = (qIdx: number, optIdx: number, text: string) => {
    setQuestions(prev => prev.map((q, i) =>
      i === qIdx ? { ...q, options: q.options.map((o, j) => j === optIdx ? { ...o, option_text: text } : o) } : q
    ));
  };

  const removeOption = (qIdx: number, optIdx: number) => {
    setQuestions(prev => prev.map((q, i) =>
      i === qIdx ? { ...q, options: q.options.filter((_, j) => j !== optIdx).map((o, j) => ({ ...o, sort_order: j })) } : q
    ));
  };

  const save = async () => {
    setError('');
    if (!title.trim()) { setError('Vul een titel in.'); return; }
    if (!slug.trim()) { setError('Vul een slug in voor de publieke link.'); return; }

    setSaving(true);
    try {
      const formData = {
        title,
        description,
        slug: slug.trim().toLowerCase().replace(/\s+/g, '-'),
        status,
        closing_date: closingDate ? new Date(closingDate).toISOString() : null,
        thank_you_text: thankYouText,
        closed_text: closedText,
        allow_anonymous: allowAnonymous,
        updated_at: new Date().toISOString(),
      };

      let actualFormId = formId;

      if (isNew) {
        const { data: newForm, error: createErr } = await (supabase.from('workshop_forms') as any)
          .insert({ ...formData, status: 'draft' })
          .select('id')
          .single();
        if (createErr || !newForm) throw new Error(createErr?.message ?? 'Aanmaken mislukt');
        actualFormId = newForm.id;
      } else {
        const { error: updateErr } = await (supabase.from('workshop_forms') as any)
          .update(formData)
          .eq('id', actualFormId);
        if (updateErr) throw new Error(updateErr.message);
      }

      // Save questions
      // Delete removed questions, update existing, insert new
      const existingQIds = questions.filter(q => q.id).map(q => q.id);
      const { data: remoteQs } = await (supabase.from('workshop_form_questions') as any)
        .select('id')
        .eq('form_id', actualFormId);

      if (remoteQs) {
        const remoteIds = remoteQs.map((q: any) => q.id);
        const toDelete = remoteIds.filter((id: string) => !existingQIds.includes(id));
        if (toDelete.length > 0) {
          await (supabase.from('workshop_form_questions') as any).delete().in('id', toDelete);
        }
      }

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const qData = {
          form_id: actualFormId,
          question_text: q.question_text,
          help_text: q.help_text || null,
          question_type: q.question_type,
          required: q.required,
          sort_order: i,
          has_other: q.has_other,
        };

        let qId = q.id;
        if (qId) {
          await (supabase.from('workshop_form_questions') as any).update(qData).eq('id', qId);
        } else {
          const { data: newQ } = await (supabase.from('workshop_form_questions') as any)
            .insert(qData)
            .select('id')
            .single();
          if (newQ) qId = newQ.id;
        }

        if (!qId) continue;

        // Sync options
        if (CHOICE_TYPES.includes(q.question_type)) {
          const existingOptIds = q.options.filter(o => o.id).map(o => o.id);
          const { data: remoteOpts } = await (supabase.from('workshop_form_options') as any)
            .select('id')
            .eq('question_id', qId);

          if (remoteOpts) {
            const remoteOptIds = remoteOpts.map((o: any) => o.id);
            const toDeleteOpts = remoteOptIds.filter((id: string) => !existingOptIds.includes(id));
            if (toDeleteOpts.length > 0) {
              await (supabase.from('workshop_form_options') as any).delete().in('id', toDeleteOpts);
            }
          }

          for (let j = 0; j < q.options.length; j++) {
            const opt = q.options[j];
            if (!opt.option_text.trim()) continue;
            const optData = { question_id: qId, option_text: opt.option_text, sort_order: j };
            if (opt.id) {
              await (supabase.from('workshop_form_options') as any).update(optData).eq('id', opt.id);
            } else {
              await (supabase.from('workshop_form_options') as any).insert(optData);
            }
          }
        }
      }

      router.push('/admin/formulieren');
    } catch (err: any) {
      setError(err.message ?? 'Opslaan mislukt');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminShell>
        <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-3xl">
          <div className="h-8 w-48 bg-white/[0.04] rounded animate-pulse mb-8" />
          <div className="h-64 bg-white/[0.03] rounded-2xl animate-pulse" />
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-3xl">
        <AdminPageHeader
          title={isNew ? 'Nieuw formulier' : 'Formulier bewerken'}
          description={isNew ? 'Maak een nieuw formulier aan' : title}
          action={
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-white/50 hover:text-white border border-white/8 hover:border-white/15 transition-colors"
            >
              <X className="w-4 h-4" />
              Terug
            </button>
          }
        />

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/20 bg-rose-500/8 px-4 py-3 text-sm text-rose-300 font-body">
            {error}
          </div>
        )}

        {/* Form settings */}
        <AdminCard className="mb-6">
          <div className="space-y-4">
            <AdminInput
              label="Titel"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Bijv. Vragen voor de ouderworkshop over pesten"
            />
            <AdminTextarea
              label="Korte uitleg voor ouders"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Leg uit waar dit formulier voor is…"
            />
            <AdminInput
              label="Publieke link (slug)"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="pesten-vervolg"
              hint="De link wordt /vragen/[slug]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <AdminSelect
                label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                options={[
                  { value: 'draft', label: 'Concept' },
                  { value: 'active', label: 'Actief' },
                  { value: 'closed', label: 'Gesloten' },
                ]}
              />
              <AdminInput
                label="Sluitingsdatum (optioneel)"
                type="datetime-local"
                value={closingDate}
                onChange={(e) => setClosingDate(e.target.value)}
                hint="Sluit automatisch na deze datum"
              />
            </div>
            <AdminTextarea
              label="Tekst na verzenden"
              value={thankYouText}
              onChange={(e) => setThankYouText(e.target.value)}
              rows={3}
              placeholder="Bedankt voor het invullen…"
            />
            <AdminTextarea
              label="Tekst wanneer gesloten"
              value={closedText}
              onChange={(e) => setClosedText(e.target.value)}
              rows={2}
              placeholder="Dit formulier is gesloten."
            />
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={allowAnonymous}
                onChange={(e) => setAllowAnonymous(e.target.checked)}
                className="w-4 h-4 rounded accent-ember-500"
              />
              <span className="text-sm text-white/55 font-body">Anoniem invullen toegestaan</span>
            </label>
          </div>
        </AdminCard>

        {/* Questions */}
        <AdminCard className="mb-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-heading font-semibold text-white text-sm">Vragen</h3>
            <button
              onClick={addQuestion}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-white/[0.06] hover:bg-white/[0.1] border border-white/8 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Vraag toevoegen
            </button>
          </div>

          {questions.length === 0 ? (
            <p className="text-white/30 font-body text-sm text-center py-8">Nog geen vragen. Voeg de eerste toe.</p>
          ) : (
            <div className="space-y-4">
              {questions.map((q, idx) => (
                <div key={idx} className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
                  <div className="flex items-start gap-3 mb-3">
                    <span className="text-xs font-medium text-white/30 font-body mt-3 flex-shrink-0">Vraag {idx + 1}</span>
                    <div className="flex-1 space-y-3">
                      <AdminInput
                        value={q.question_text}
                        onChange={(e) => updateQuestion(idx, { question_text: e.target.value })}
                        placeholder="Schrijf de vraag…"
                      />
                      <AdminInput
                        value={q.help_text}
                        onChange={(e) => updateQuestion(idx, { help_text: e.target.value })}
                        placeholder="Korte uitleg (optioneel)"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <AdminSelect
                          value={q.question_type}
                          onChange={(e) => updateQuestion(idx, { question_type: e.target.value as QuestionType })}
                          options={Object.entries(QUESTION_TYPE_LABELS).map(([value, label]) => ({ value, label }))}
                        />
                        <div className="flex items-center gap-4 pt-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={q.required}
                              onChange={(e) => updateQuestion(idx, { required: e.target.checked })}
                              className="w-4 h-4 rounded accent-ember-500"
                            />
                            <span className="text-xs text-white/50 font-body">Verplicht</span>
                          </label>
                          {CHOICE_TYPES.includes(q.question_type) && (
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={q.has_other}
                                onChange={(e) => updateQuestion(idx, { has_other: e.target.checked })}
                                className="w-4 h-4 rounded accent-ember-500"
                              />
                              <span className="text-xs text-white/50 font-body">"Iets anders" veld</span>
                            </label>
                          )}
                        </div>
                      </div>

                      {/* Options for choice types */}
                      {CHOICE_TYPES.includes(q.question_type) && (
                        <div className="space-y-2 pt-2">
                          {q.options.map((opt, optIdx) => (
                            <div key={optIdx} className="flex items-center gap-2">
                              <input
                                value={opt.option_text}
                                onChange={(e) => updateOption(idx, optIdx, e.target.value)}
                                placeholder={`Antwoordmogelijkheid ${optIdx + 1}`}
                                className="flex-1 bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-white font-body text-sm placeholder:text-white/20 outline-none focus:border-ember-500/40 transition-all"
                              />
                              <button
                                onClick={() => removeOption(idx, optIdx)}
                                className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/8 text-white/30 hover:text-rose-400 hover:border-rose-500/20 transition-colors flex-shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                          <button
                            onClick={() => addOption(idx)}
                            className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white/70 font-body transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                            Antwoordmogelijkheid toevoegen
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Move & delete */}
                    <div className="flex flex-col gap-1 flex-shrink-0">
                      <button
                        onClick={() => moveQuestion(idx, -1)}
                        disabled={idx === 0}
                        className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/8 text-white/30 hover:text-white hover:border-white/20 transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveQuestion(idx, 1)}
                        disabled={idx === questions.length - 1}
                        className="w-7 h-7 flex items-center justify-center rounded-lg border border-white/8 text-white/30 hover:text-white hover:border-white/20 transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removeQuestion(idx)}
                        className="w-7 h-7 flex items-center justify-center rounded-lg border border-rose-500/15 text-rose-400/50 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </AdminCard>

        {/* Save */}
        <div className="flex items-center gap-3">
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 transition-all shadow-lg shadow-ember-900/30 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Opslaan…' : 'Opslaan'}
          </button>
          <button
            onClick={() => router.push('/admin/formulieren')}
            className="px-4 py-2.5 rounded-xl text-sm text-white/50 hover:text-white border border-white/8 hover:border-white/15 transition-colors"
          >
            Annuleren
          </button>
        </div>
      </div>
    </AdminShell>
  );
}
