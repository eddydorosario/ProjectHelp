'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send, Upload, X, Image as ImageIcon, CircleCheck as CheckCircle2, Loader as Loader2, Heart } from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { createClient } from '@supabase/supabase-js';

const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

interface FormData {
  author_name: string;
  organization: string;
  message: string;
  image_url: string;
  consent: boolean;
}

const EMPTY: FormData = { author_name: '', organization: '', message: '', image_url: '', consent: false };

export default function HelpWallSharePage() {
  const [form, setForm] = useState<FormData>(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm(f => ({ ...f, [key]: value }));
    setErrors(e => ({ ...e, [key]: undefined }));
  }

  function validate(): boolean {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (!form.author_name.trim()) e.author_name = 'Naam is verplicht.';
    if (!form.message.trim()) e.message = 'Boodschap is verplicht.';
    if (form.message.trim().length < 10) e.message = 'Boodschap is te kort (minimaal 10 tekens).';
    if (!form.consent) e.consent = 'Je moet toestemming geven om door te gaan.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function uploadImage(file: File) {
    if (file.size > 8 * 1024 * 1024) { setUploadError('Afbeelding mag niet groter zijn dan 8 MB.'); return; }
    if (!file.type.startsWith('image/')) { setUploadError('Alleen afbeeldingen zijn toegestaan.'); return; }
    setUploadError('');
    setUploading(true);
    const ext = file.name.split('.').pop() ?? 'jpg';
    const filename = `uploads/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await db.storage.from('helpwall').upload(filename, file, { upsert: false, contentType: file.type });
    if (error) { setUploadError('Upload mislukt — probeer opnieuw.'); setUploading(false); return; }
    const { data } = db.storage.from('helpwall').getPublicUrl(filename);
    set('image_url', data.publicUrl);
    setUploading(false);
  }

  function handleFiles(files: FileList | null) {
    if (files?.length) uploadImage(files[0]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    const { error } = await db.from('help_wall_posts').insert({
      author_name: form.author_name.trim(),
      organization: form.organization.trim() || null,
      message: form.message.trim(),
      image_url: form.image_url || null,
      status: 'pending',
      source_type: 'external',
    });
    setSubmitting(false);
    if (!error) setSubmitted(true);
  }

  if (submitted) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center px-4 pt-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-md w-full text-center"
          >
            <div className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/25 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
            </div>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-white mb-3">Bedankt!</h2>
            <p className="text-white/55 font-body leading-relaxed mb-8">
              Je boodschap wordt eerst bekeken voordat deze online komt.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/HelpWall"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-help-600 hover:bg-help-500 text-white font-body text-sm font-medium transition-colors"
              >
                <Heart className="w-4 h-4" />
                Bekijk de Help Wall
              </Link>
              <button
                onClick={() => { setForm(EMPTY); setSubmitted(false); }}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-white/10 text-white/55 hover:text-white/80 font-body text-sm transition-colors"
              >
                Nog een boodschap
              </button>
            </div>
          </motion.div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="min-h-screen pt-24 pb-20 px-4">
        <div className="max-w-lg mx-auto">
          {/* Back */}
          <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
            <Link href="/HelpWall" className="inline-flex items-center gap-1.5 text-white/35 hover:text-white/70 font-body text-sm transition-colors mb-8">
              <ArrowLeft className="w-3.5 h-3.5" />
              Terug naar Help Wall
            </Link>
          </motion.div>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.05 }}
            className="mb-8"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-help-500/25 bg-help-500/[0.06] mb-4">
              <Heart className="w-3 h-3 text-help-400 fill-help-400" />
              <span className="text-[11px] font-semibold tracking-widest uppercase text-help-400 font-body">Deel jouw boodschap</span>
            </div>
            <h1 className="font-heading font-bold text-3xl sm:text-4xl text-white mb-3">
              Deel een positieve boodschap
            </h1>
            <p className="text-white/45 font-body leading-relaxed text-sm sm:text-base">
              Deel een boodschap, quote of afbeelding die jongeren kan bemoedigen. Na controle door Project HELP kan jouw boodschap zichtbaar worden op de Help Wall.
            </p>
          </motion.div>

          {/* Form */}
          <motion.form
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {/* Name */}
            <div>
              <label className="block text-xs font-medium text-white/50 font-body tracking-wide uppercase mb-1.5">
                Naam <span className="text-help-400">*</span>
              </label>
              <input
                type="text"
                value={form.author_name}
                onChange={e => set('author_name', e.target.value)}
                placeholder="Jouw naam"
                className={`w-full px-4 py-3 rounded-xl bg-white/[0.04] border text-white placeholder-white/20 font-body text-sm outline-none focus:border-help-500/50 focus:bg-white/[0.06] transition-all ${errors.author_name ? 'border-red-500/50' : 'border-white/[0.08]'}`}
              />
              {errors.author_name && <p className="text-red-400/80 text-xs font-body mt-1">{errors.author_name}</p>}
            </div>

            {/* Organization */}
            <div>
              <label className="block text-xs font-medium text-white/50 font-body tracking-wide uppercase mb-1.5">
                Organisatie <span className="text-white/25">(optioneel)</span>
              </label>
              <input
                type="text"
                value={form.organization}
                onChange={e => set('organization', e.target.value)}
                placeholder="Bijv. Gemeente Amsterdam, School, ..."
                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/20 font-body text-sm outline-none focus:border-help-500/50 focus:bg-white/[0.06] transition-all"
              />
            </div>

            {/* Message */}
            <div>
              <label className="block text-xs font-medium text-white/50 font-body tracking-wide uppercase mb-1.5">
                Boodschap <span className="text-help-400">*</span>
              </label>
              <textarea
                value={form.message}
                onChange={e => set('message', e.target.value)}
                placeholder="Schrijf hier jouw bemoedigende boodschap of quote..."
                rows={5}
                className={`w-full px-4 py-3 rounded-xl bg-white/[0.04] border text-white placeholder-white/20 font-body text-sm outline-none focus:border-help-500/50 focus:bg-white/[0.06] transition-all resize-none ${errors.message ? 'border-red-500/50' : 'border-white/[0.08]'}`}
              />
              <div className="flex items-center justify-between mt-1">
                {errors.message
                  ? <p className="text-red-400/80 text-xs font-body">{errors.message}</p>
                  : <span />
                }
                <span className={`text-[11px] font-body ${form.message.length > 500 ? 'text-red-400' : 'text-white/20'}`}>
                  {form.message.length}/500
                </span>
              </div>
            </div>

            {/* Image upload */}
            <div>
              <label className="block text-xs font-medium text-white/50 font-body tracking-wide uppercase mb-1.5">
                Afbeelding <span className="text-white/25">(optioneel)</span>
              </label>

              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={e => handleFiles(e.target.files)}
              />

              <AnimatePresence mode="wait">
                {form.image_url ? (
                  <motion.div
                    key="preview"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className="relative rounded-xl overflow-hidden aspect-video border border-white/10 group"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={form.image_url} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                      <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-body">
                        <Upload className="w-3 h-3" /> Vervangen
                      </button>
                      <button type="button" onClick={() => set('image_url', '')} className="w-8 h-8 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 flex items-center justify-center text-rose-400">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.button
                    key="dropzone"
                    type="button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => !uploading && fileRef.current?.click()}
                    onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
                    onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    disabled={uploading}
                    className={`w-full h-28 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                      dragOver ? 'border-help-500/50 bg-help-500/[0.06]' : 'border-white/[0.1] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                    } ${uploading ? 'cursor-not-allowed opacity-60' : ''}`}
                  >
                    {uploading ? (
                      <><Loader2 className="w-5 h-5 text-help-400 animate-spin" /><span className="text-white/40 text-xs font-body">Uploaden…</span></>
                    ) : (
                      <>
                        <ImageIcon className={`w-5 h-5 ${dragOver ? 'text-help-400' : 'text-white/25'}`} />
                        <div className="text-center">
                          <p className="text-white/45 text-xs font-body font-medium">{dragOver ? 'Loslaten om te uploaden' : 'Klik of sleep een afbeelding'}</p>
                          <p className="text-white/20 text-[10px] font-body mt-0.5">JPG, PNG, WebP · max 8 MB</p>
                        </div>
                      </>
                    )}
                  </motion.button>
                )}
              </AnimatePresence>

              {uploadError && <p className="text-red-400/80 text-xs font-body mt-1">{uploadError}</p>}
            </div>

            {/* Consent */}
            <div>
              <label className="flex items-start gap-3 cursor-pointer group">
                <div
                  onClick={() => set('consent', !form.consent)}
                  className={`mt-0.5 w-5 h-5 flex-shrink-0 rounded-md border transition-all ${
                    form.consent ? 'bg-help-600 border-help-500' : errors.consent ? 'border-red-500/50' : 'border-white/[0.15] bg-white/[0.04] group-hover:border-white/30'
                  } flex items-center justify-center`}
                >
                  {form.consent && <CheckCircle2 className="w-3 h-3 text-white" />}
                </div>
                <span className="text-xs text-white/45 font-body leading-relaxed">
                  Ik geef Project HELP toestemming om mijn boodschap te delen op de Help Wall.
                </span>
              </label>
              {errors.consent && <p className="text-red-400/80 text-xs font-body mt-1 ml-8">{errors.consent}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || uploading}
              className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-help-600 hover:bg-help-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-body font-medium text-sm transition-all duration-200 hover:shadow-[0_0_24px_rgba(255,209,0,0.18)]"
            >
              {submitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Verzenden…</>
              ) : (
                <><Send className="w-4 h-4" /> Boodschap versturen</>
              )}
            </button>
          </motion.form>
        </div>
      </div>
    </AppLayout>
  );
}
