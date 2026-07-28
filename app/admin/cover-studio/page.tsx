'use client';

import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { AdminField, AdminInput, AdminTextarea } from '@/components/admin/AdminField';
import { Upload, X, Image as ImageIcon, Frame } from 'lucide-react';

interface CoverData {
  photo: string;
  name: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  quote: string;
}

const EMPTY: CoverData = {
  photo: '',
  name: '',
  titleLine1: '',
  titleLine2: '',
  subtitle: '',
  quote: '',
};

export default function CoverStudioPage() {
  const [data, setData] = useState<CoverData>(EMPTY);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof CoverData>(key: K, value: CoverData[K]) => {
    setData(prev => ({ ...prev, [key]: value }));
  };

  const handleFile = useCallback((file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setData(prev => {
      if (prev.photo) URL.revokeObjectURL(prev.photo);
      return { ...prev, photo: url };
    });
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files?.[0]);
  }, [handleFile]);

  const removePhoto = () => {
    if (data.photo) URL.revokeObjectURL(data.photo);
    set('photo', '');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const reset = () => {
    if (data.photo) URL.revokeObjectURL(data.photo);
    setData(EMPTY);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const hasContent = data.photo || data.name || data.titleLine1 || data.titleLine2 || data.subtitle || data.quote;

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-6xl">
        <AdminPageHeader
          title="Cover Studio"
          description="Ontwerp Project HELP covers met een live preview. Fase 1 — lokale preview alleen."
          action={
            <button
              onClick={reset}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/10 text-white/40 hover:text-white/70 hover:border-white/20 text-xs font-body font-medium transition-all"
            >
              <X className="w-3.5 h-3.5" />
              Wissen
            </button>
          }
        />

        {/* Layout: form left, preview right on desktop; stacked on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* ─── Form ─── */}
          <div className="space-y-5">
            <AdminCard>
              <div className="space-y-5">
                {/* Photo upload */}
                <AdminField label="Foto" hint="Lokaal alleen — niets wordt opgeslagen.">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={e => handleFile(e.target.files?.[0])}
                  />
                  {data.photo ? (
                    <div className="relative aspect-video rounded-xl overflow-hidden border border-white/10 group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={data.photo} alt="Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-body font-medium transition-colors"
                        >
                          <Upload className="w-3 h-3" />
                          Vervangen
                        </button>
                        <button
                          type="button"
                          onClick={removePhoto}
                          className="w-8 h-8 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 flex items-center justify-center text-rose-400 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      onDrop={handleDrop}
                      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      className={`w-full aspect-video rounded-xl border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center gap-2.5 cursor-pointer ${
                        dragOver
                          ? 'border-ember-500/60 bg-ember-500/8'
                          : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${dragOver ? 'bg-ember-500/15' : 'bg-white/[0.04]'}`}>
                        <ImageIcon className={`w-5 h-5 ${dragOver ? 'text-ember-400' : 'text-white/25'}`} />
                      </div>
                      <div className="text-center px-4">
                        <p className="text-white/50 text-xs font-body font-medium">
                          {dragOver ? 'Loslaten om te uploaden' : 'Klik of sleep een afbeelding'}
                        </p>
                        <p className="text-white/20 text-[10px] font-body mt-0.5">JPG, PNG, WebP · lokaal alleen</p>
                      </div>
                    </button>
                  )}
                </AdminField>

                <AdminInput
                  label="Naam"
                  placeholder="Bijv. Project HELP Portugal"
                  value={data.name}
                  onChange={e => set('name', e.target.value)}
                />

                <AdminInput
                  label="Titelregel 1"
                  placeholder="Bijv. Verborgen Gevechten"
                  value={data.titleLine1}
                  onChange={e => set('titleLine1', e.target.value)}
                />

                <AdminInput
                  label="Titelregel 2"
                  placeholder="Bijv. Een verhaal van hoop"
                  value={data.titleLine2}
                  onChange={e => set('titleLine2', e.target.value)}
                />

                <AdminInput
                  label="Subtitel"
                  placeholder="Bijv. Première · 15 maart 2026"
                  value={data.subtitle}
                  onChange={e => set('subtitle', e.target.value)}
                />

                <AdminTextarea
                  label="Quote"
                  placeholder="Bijv. Je bent niet alleen in dit gevecht."
                  rows={3}
                  value={data.quote}
                  onChange={e => set('quote', e.target.value)}
                />
              </div>
            </AdminCard>
          </div>

          {/* ─── Live Preview ─── */}
          <div className="lg:sticky lg:top-8 lg:self-start">
            <div className="flex items-center gap-2 mb-3">
              <Frame className="w-3.5 h-3.5 text-ember-400/60" />
              <span className="text-xs font-medium tracking-[0.18em] uppercase text-white/30 font-body">Live Preview</span>
            </div>

            {/* 16:9 preview — never distorts */}
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-white/10 bg-[#060810] shadow-2xl">
              {/* Background photo */}
              {data.photo ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={data.photo} alt="" className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <ImageIcon className="w-12 h-12 text-white/8" />
                </div>
              )}

              {/* Gradient overlay for readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />

              {/* Content */}
              <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-7">
                {/* Name badge */}
                {data.name && (
                  <div className="mb-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ember-500/20 border border-ember-500/30 backdrop-blur-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-ember-400" />
                      <span className="text-[10px] sm:text-xs font-body font-semibold text-ember-300 tracking-wide">
                        {data.name}
                      </span>
                    </span>
                  </div>
                )}

                {/* Title lines */}
                {(data.titleLine1 || data.titleLine2) && (
                  <div className="mb-2">
                    {data.titleLine1 && (
                      <h2 className="font-heading font-bold text-white text-lg sm:text-2xl lg:text-3xl tracking-tight leading-[1.1] drop-shadow-lg">
                        {data.titleLine1}
                      </h2>
                    )}
                    {data.titleLine2 && (
                      <h2 className="font-heading font-bold text-white text-lg sm:text-2xl lg:text-3xl tracking-tight leading-[1.1] drop-shadow-lg">
                        {data.titleLine2}
                      </h2>
                    )}
                  </div>
                )}

                {/* Subtitle */}
                {data.subtitle && (
                  <p className="text-white/60 font-body text-xs sm:text-sm mb-3">
                    {data.subtitle}
                  </p>
                )}

                {/* Quote */}
                {data.quote && (
                  <div className="flex items-start gap-2 mt-1">
                    <span className="w-1 h-full min-h-[1.5rem] rounded-full bg-ember-500/60 flex-shrink-0" />
                    <p className="font-body text-white/80 text-xs sm:text-sm italic leading-relaxed line-clamp-3">
                      {data.quote}
                    </p>
                  </div>
                )}

                {/* Empty state hint */}
                {!hasContent && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <Frame className="w-8 h-8 text-white/10 mb-2" />
                    <p className="text-white/15 text-xs font-body">Vul het formulier in om de preview te zien</p>
                  </div>
                )}
              </div>
            </div>

            {/* Preview info */}
            <p className="text-white/20 text-[10px] font-body mt-2 text-center">
              16:9 verhouding · live preview · fase 1
            </p>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
