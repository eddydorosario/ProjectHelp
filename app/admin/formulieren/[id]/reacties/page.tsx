'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useRouter, useParams } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { supabase } from '@/lib/supabase';
import type { WorkshopFormQuestion, WorkshopFormOption } from '@/lib/workshop-forms-types';
import { Download, Trash2, ArrowLeft, Search } from 'lucide-react';

interface Submission {
  id: string;
  created_at: string;
  answers: {
    question_id: string;
    answer_text: string | null;
    selected_options: string[] | null;
    other_text: string | null;
  }[];
}

export default function FormResponses() {
  const router = useRouter();
  const params = useParams();
  const formId = params?.id as string;

  const [formTitle, setFormTitle] = useState('');
  const [formSlug, setFormSlug] = useState('');
  const [questions, setQuestions] = useState<WorkshopFormQuestion[]>([]);
  const [options, setOptions] = useState<Record<string, string[]>>({});
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterQ, setFilterQ] = useState('');
  const [filterVal, setFilterVal] = useState('');
  const [tab, setTab] = useState<'responses' | 'topics'>('responses');

  const load = useCallback(async () => {
    const { data: form } = await (supabase.from('workshop_forms') as any)
      .select('id, title, slug')
      .eq('id', formId)
      .maybeSingle();

    if (!form) { setLoading(false); return; }
    setFormTitle(form.title);
    setFormSlug(form.slug);

    const { data: qs } = await (supabase.from('workshop_form_questions') as any)
      .select('id, question_text, help_text, question_type, required, sort_order, has_other')
      .eq('form_id', formId)
      .order('sort_order', { ascending: true });

    if (qs) {
      setQuestions(qs as WorkshopFormQuestion[]);
      const optsMap: Record<string, string[]> = {};
      for (const q of qs) {
        const { data: opts } = await (supabase.from('workshop_form_options') as any)
          .select('option_text')
          .eq('question_id', q.id)
          .order('sort_order', { ascending: true });
        optsMap[q.id] = (opts as WorkshopFormOption[])?.map(o => o.option_text) ?? [];
      }
      setOptions(optsMap);
    }

    const { data: subs } = await (supabase.from('workshop_form_submissions') as any)
      .select('id, created_at')
      .eq('form_id', formId)
      .order('created_at', { ascending: false });

    if (!subs) { setLoading(false); return; }

    const loaded: Submission[] = [];
    for (const s of subs as any[]) {
      const { data: answers } = await (supabase.from('workshop_form_answers') as any)
        .select('question_id, answer_text, selected_options, other_text')
        .eq('submission_id', s.id);
      loaded.push({ id: s.id, created_at: s.created_at, answers: answers ?? [] });
    }
    setSubmissions(loaded);
    setLoading(false);
  }, [formId]);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    let result = submissions;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(s =>
        s.answers.some(a =>
          (a.answer_text?.toLowerCase().includes(q)) ||
          (a.other_text?.toLowerCase().includes(q)) ||
          (a.selected_options?.some(o => o.toLowerCase().includes(q)))
        )
      );
    }
    if (filterQ && filterVal) {
      result = result.filter(s =>
        s.answers.some(a =>
          a.question_id === filterQ &&
          ((a.selected_options?.includes(filterVal)) || (a.answer_text === filterVal))
        )
      );
    }
    return result;
  }, [submissions, search, filterQ, filterVal]);

  const deleteSubmission = async (id: string) => {
    if (!confirm('Deze reactie verwijderen?')) return;
    await (supabase.from('workshop_form_submissions') as any).delete().eq('id', id);
    setSubmissions(prev => prev.filter(s => s.id !== id));
  };

  const deleteAll = async () => {
    if (!confirm('Alle reacties verwijderen? Dit kan niet ongedaan worden gemaakt.')) return;
    if (!confirm('Weet je het echt zeker? Alle reacties gaan permanent verloren.')) return;
    await (supabase.from('workshop_form_submissions') as any).delete().eq('form_id', formId);
    setSubmissions([]);
  };

  const downloadCSV = () => {
    const headers = ['Datum', ...questions.map(q => q.question_text)];
    const rows = filtered.map(s => {
      const date = new Date(s.created_at).toLocaleString('nl-NL');
      const cells = questions.map(q => {
        const a = s.answers.find(ans => ans.question_id === q.id);
        if (!a) return '';
        if (a.selected_options && a.selected_options.length > 0) {
          let val = a.selected_options.join('; ');
          if (a.other_text) val += ` (anders: ${a.other_text})`;
          return val;
        }
        return a.answer_text ?? a.other_text ?? '';
      });
      return [date, ...cells];
    });
    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formSlug}-reacties.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Topic analysis: count frequent words in text answers
  const topics = useMemo(() => {
    const words: Record<string, number> = {};
    const stopWords = new Set(['de', 'het', 'een', 'en', 'van', 'ik', 'dat', 'is', 'te', 'met', 'in', 'op', 'voor', 'mijn', 'we', 'hij', 'zij', 'ze', 'maar', 'niet', 'ook', 'wel', 'als', 'om', 'zich', 'naar', 'bij', 'dit', 'die', 'kan', 'heb', 'heeft', 'wat', 'hoe', 'waar', 'wie', 'zijn', 'was', 'waren', 'wordt', 'worden', 'doen', 'doe', 'aan', 'uit', 'door', 'over', 'al', 'nog', 'meer', 'zo', 'maar', 'want', 'dus', 'of', 'je', 'u', 'uw', 'ons', 'onze', 'hun', 'hem', 'haar', 'mij', 'me', 'mijn', 'jou', 'jouw', 'zichzelf', 'elkaar', 'iets', 'niets', 'alles', 'soms', 'altijd', 'nooit', 'vaak', 'weinig', 'veel', 'weer', 'terug', 'verder', 'alleen', 'samen', 'nergens', 'overal', 'ieder', 'elke', 'sommige']);
    for (const s of submissions) {
      for (const a of s.answers) {
        const text = a.answer_text ?? a.other_text;
        if (!text) continue;
        text.toLowerCase().split(/[\s,.!?;:\-]+/).forEach(w => {
          w = w.trim();
          if (w.length < 4 || stopWords.has(w)) return;
          words[w] = (words[w] ?? 0) + 1;
        });
      }
    }
    return Object.entries(words).sort((a, b) => b[1] - a[1]).slice(0, 30);
  }, [submissions]);

  // Summary per choice question
  const choiceSummary = useMemo(() => {
    return questions.filter(q => ['single_choice', 'multiple_choice', 'yes_no', 'dropdown'].includes(q.question_type)).map(q => {
      const counts: Record<string, number> = {};
      let total = 0;
      for (const s of submissions) {
        const a = s.answers.find(ans => ans.question_id === q.id);
        if (a?.selected_options) {
          a.selected_options.forEach(o => { counts[o] = (counts[o] ?? 0) + 1; total++; });
        }
      }
      return { question: q, counts, total };
    });
  }, [questions, submissions]);

  if (loading) {
    return (
      <AdminShell>
        <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-4xl">
          <div className="h-8 w-48 bg-white/[0.04] rounded animate-pulse mb-8" />
          <div className="h-64 bg-white/[0.03] rounded-2xl animate-pulse" />
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-4xl">
        <AdminPageHeader
          title="Reacties"
          description={formTitle}
          action={
            <button
              onClick={() => router.push('/admin/formulieren')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-white/50 hover:text-white border border-white/8 hover:border-white/15 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Terug
            </button>
          }
        />

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setTab('responses')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'responses' ? 'bg-white/[0.08] text-white' : 'text-white/40 hover:text-white/70'}`}
          >
            Reacties ({submissions.length})
          </button>
          <button
            onClick={() => setTab('topics')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'topics' ? 'bg-white/[0.08] text-white' : 'text-white/40 hover:text-white/70'}`}
          >
            Veelgenoemde onderwerpen
          </button>
        </div>

        {tab === 'responses' && (
          <>
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Zoeken in antwoorden…"
                  className="w-full bg-white/[0.04] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white font-body text-sm placeholder:text-white/20 outline-none focus:border-ember-500/40 transition-all"
                />
              </div>
              <button
                onClick={downloadCSV}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white/70 border border-white/10 hover:text-white hover:border-white/20 transition-colors"
              >
                <Download className="w-4 h-4" />
                CSV
              </button>
              {submissions.length > 0 && (
                <button
                  onClick={deleteAll}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-400/70 border border-rose-500/15 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Alles verwijderen
                </button>
              )}
            </div>

            {/* Choice summary */}
            {choiceSummary.length > 0 && (
              <AdminCard className="mb-6">
                <h3 className="font-heading font-semibold text-white text-sm mb-4">Samenvatting per vraag</h3>
                <div className="space-y-5">
                  {choiceSummary.map(({ question, counts, total }) => (
                    <div key={question.id}>
                      <p className="text-xs text-white/50 font-body mb-2">{question.question_text}</p>
                      <div className="space-y-1.5">
                        {Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([opt, count]) => {
                          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                          return (
                            <div key={opt} className="flex items-center gap-3">
                              <span className="text-xs text-white/60 font-body w-1/2 truncate">{opt}</span>
                              <div className="flex-1 h-2 rounded-full bg-white/[0.04] overflow-hidden">
                                <div className="h-full rounded-full bg-teal-500/40" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-xs text-white/40 font-body w-12 text-right">{count} ({pct}%)</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </AdminCard>
            )}

            {/* Individual responses */}
            {filtered.length === 0 ? (
              <AdminCard>
                <p className="text-white/30 font-body text-sm text-center py-8">
                  {submissions.length === 0 ? 'Nog geen reacties ontvangen.' : 'Geen resultaten met deze filter.'}
                </p>
              </AdminCard>
            ) : (
              <div className="space-y-4">
                {filtered.map((s, i) => (
                  <motion.div key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                    <AdminCard className="!p-5">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs text-white/35 font-body">
                          Reactie {i + 1} · {new Date(s.created_at).toLocaleString('nl-NL')}
                        </span>
                        <button
                          onClick={() => deleteSubmission(s.id)}
                          className="w-7 h-7 flex items-center justify-center rounded-lg border border-rose-500/15 text-rose-400/50 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="space-y-3">
                        {questions.map(q => {
                          const a = s.answers.find(ans => ans.question_id === q.id);
                          if (!a) return null;
                          let display = '';
                          if (a.selected_options && a.selected_options.length > 0) {
                            display = a.selected_options.join(', ');
                            if (a.other_text) display += ` (anders: ${a.other_text})`;
                          } else {
                            display = a.answer_text ?? a.other_text ?? '';
                          }
                          if (!display && q.question_type !== 'info_text') return null;
                          return (
                            <div key={q.id}>
                              <p className="text-xs font-medium text-white/40 font-body mb-1">{q.question_text}</p>
                              <p className="text-sm text-white/80 font-body whitespace-pre-wrap">{display || '—'}</p>
                            </div>
                          );
                        })}
                      </div>
                    </AdminCard>
                  </motion.div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'topics' && (
          <AdminCard>
            <h3 className="font-heading font-semibold text-white text-sm mb-4">Vaak genoemde woorden</h3>
            {topics.length === 0 ? (
              <p className="text-white/30 font-body text-sm text-center py-8">Nog geen tekstantwoorden om te analyseren.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {topics.map(([word, count]) => (
                  <span
                    key={word}
                    className="px-3 py-1.5 rounded-lg text-sm font-body border border-teal-500/15 bg-teal-500/[0.06] text-teal-300/80"
                    style={{ fontSize: `${Math.min(1, 0.75 + count * 0.05)}rem` }}
                  >
                    {word} <span className="text-teal-400/40 text-xs">{count}×</span>
                  </span>
                ))}
              </div>
            )}
          </AdminCard>
        )}
      </div>
    </AdminShell>
  );
}
