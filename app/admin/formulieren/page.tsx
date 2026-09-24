'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { supabase } from '@/lib/supabase';
import type { FormWithMeta } from '@/lib/workshop-forms-types';
import { Plus, Eye, Pencil, Copy, Trash2, Inbox, ExternalLink, QrCode } from 'lucide-react';

export default function FormulierenOverview() {
  const [forms, setForms] = useState<FormWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await (supabase.from('workshop_forms') as any)
      .select('id, title, description, slug, status, closing_date, created_at, updated_at, allow_anonymous')
      .order('created_at', { ascending: false });

    if (error || !data) { setForms([]); setLoading(false); return; }

    const withCounts = await Promise.all(
      (data as FormWithMeta[]).map(async (f) => {
        const { count } = await (supabase.from('workshop_form_submissions') as any)
          .select('id', { count: 'exact', head: true })
          .eq('form_id', f.id);
        return { ...f, submission_count: count ?? 0 };
      })
    );
    setForms(withCounts);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleStatus = async (id: string, currentStatus: string) => {
    const next = currentStatus === 'active' ? 'closed' : 'active';
    await (supabase.from('workshop_forms') as any).update({ status: next, updated_at: new Date().toISOString() }).eq('id', id);
    setForms(prev => prev.map(f => f.id === id ? { ...f, status: next as any } : f));
  };

  const duplicate = async (f: FormWithMeta) => {
    const newSlug = `${f.slug}-kopie`;
    const { data: newForm } = await (supabase.from('workshop_forms') as any)
      .insert({
        title: `${f.title} (kopie)`,
        description: f.description,
        slug: newSlug,
        status: 'draft',
        thank_you_text: f.thank_you_text,
        closed_text: f.closed_text,
        allow_anonymous: f.allow_anonymous,
      })
      .select('id')
      .single();

    if (!newForm) return;

    const { data: questions } = await (supabase.from('workshop_form_questions') as any)
      .select('id, question_text, help_text, question_type, required, sort_order, has_other')
      .eq('form_id', f.id)
      .order('sort_order', { ascending: true });

    if (questions) {
      for (const q of questions) {
        const { data: newQ } = await (supabase.from('workshop_form_questions') as any)
          .insert({
            form_id: newForm.id,
            question_text: q.question_text,
            help_text: q.help_text,
            question_type: q.question_type,
            required: q.required,
            sort_order: q.sort_order,
            has_other: q.has_other,
          })
          .select('id')
          .single();

        if (newQ) {
          const { data: opts } = await (supabase.from('workshop_form_options') as any)
            .select('option_text, sort_order')
            .eq('question_id', q.id)
            .order('sort_order', { ascending: true });

          if (opts && opts.length > 0) {
            await (supabase.from('workshop_form_options') as any)
              .insert(opts.map((o: any) => ({ question_id: newQ.id, option_text: o.option_text, sort_order: o.sort_order })));
          }
        }
      }
    }
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('Weet je zeker dat je dit formulier en alle reacties wilt verwijderen?')) return;
    await (supabase.from('workshop_forms') as any).delete().eq('id', id);
    setForms(prev => prev.filter(f => f.id !== id));
  };

  const copyLink = (slug: string, id: string) => {
    const url = `${window.location.origin}/vragen/${slug}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const statusBadge: Record<string, string> = {
    draft: 'bg-white/6 text-white/40',
    active: 'bg-emerald-500/12 text-emerald-400',
    closed: 'bg-rose-500/12 text-rose-400',
  };
  const statusLabel: Record<string, string> = {
    draft: 'Concept',
    active: 'Actief',
    closed: 'Gesloten',
  };

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-5xl">
        <AdminPageHeader
          title="Formulieren"
          description="Maak en beheer formulieren voor workshops en evenementen"
          action={
            <Link
              href="/admin/formulieren/nieuw"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 transition-all shadow-lg shadow-ember-900/30"
            >
              <Plus className="w-4 h-4" />
              Nieuw formulier
            </Link>
          }
        />

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-white/[0.03] animate-pulse" />
            ))}
          </div>
        ) : forms.length === 0 ? (
          <AdminCard>
            <div className="text-center py-12">
              <Inbox className="w-10 h-10 text-white/20 mx-auto mb-4" />
              <p className="text-white/40 font-body text-sm">Nog geen formulieren. Maak er een aan.</p>
            </div>
          </AdminCard>
        ) : (
          <div className="space-y-4">
            {forms.map((f, i) => (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <AdminCard className="!p-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Left: info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <h3 className="font-heading font-semibold text-white text-sm truncate">{f.title}</h3>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded font-body ${statusBadge[f.status]}`}>
                          {statusLabel[f.status]}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-white/35 font-body">
                        <span>{f.submission_count} reacties</span>
                        <span className="hidden sm:inline">/vragen/{f.slug}</span>
                        <span>{new Date(f.created_at).toLocaleDateString('nl-NL')}</span>
                      </div>
                    </div>

                    {/* Right: actions */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Active toggle */}
                      <button
                        onClick={() => toggleStatus(f.id, f.status)}
                        className={`relative w-11 h-6 rounded-full transition-colors ${f.status === 'active' ? 'bg-emerald-500/60' : 'bg-white/10'}`}
                        title={f.status === 'active' ? 'Actief — klik om te sluiten' : 'Inactief — klik om te activeren'}
                      >
                        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${f.status === 'active' ? 'translate-x-5' : 'translate-x-0.5'}`} />
                      </button>

                      <Link
                        href={`/vragen/${f.slug}`}
                        target="_blank"
                        className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/8 text-white/40 hover:text-white hover:border-white/20 transition-colors"
                        title="Bekijken"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>

                      <Link
                        href={`/admin/formulieren/${f.id}`}
                        className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/8 text-white/40 hover:text-white hover:border-white/20 transition-colors"
                        title="Bewerken"
                      >
                        <Pencil className="w-4 h-4" />
                      </Link>

                      <Link
                        href={`/admin/formulieren/${f.id}/reacties`}
                        className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/8 text-white/40 hover:text-white hover:border-white/20 transition-colors"
                        title="Reacties"
                      >
                        <Inbox className="w-4 h-4" />
                      </Link>

                      <button
                        onClick={() => copyLink(f.slug, f.id)}
                        className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/8 text-white/40 hover:text-white hover:border-white/20 transition-colors"
                        title={copiedId === f.id ? 'Gekopieerd!' : 'Link kopiëren'}
                      >
                        {copiedId === f.id ? <span className="text-[10px] text-emerald-400">OK</span> : <ExternalLink className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={() => duplicate(f)}
                        className="w-9 h-9 flex items-center justify-center rounded-lg border border-white/8 text-white/40 hover:text-white hover:border-white/20 transition-colors"
                        title="Dupliceren"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => remove(f.id)}
                        className="w-9 h-9 flex items-center justify-center rounded-lg border border-rose-500/15 text-rose-400/50 hover:text-rose-400 hover:border-rose-500/30 transition-colors"
                        title="Verwijderen"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* QR code link */}
                  <div className="mt-3 pt-3 border-t border-white/5">
                    <Link
                      href={`/admin/formulieren/${f.id}/delen`}
                      className="inline-flex items-center gap-1.5 text-xs text-white/30 hover:text-white/60 font-body transition-colors"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      QR-code & link delen
                    </Link>
                  </div>
                </AdminCard>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
