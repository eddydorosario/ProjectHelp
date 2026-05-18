'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Image as ImageIcon, Loader as Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  bucket?: string;
  folder?: string;
  aspectRatio?: 'video' | 'square' | 'cover';
  label?: string;
  hint?: string;
}

export default function ImageUpload({
  value,
  onChange,
  bucket = 'covers',
  folder = 'uploads',
  aspectRatio = 'cover',
  label = 'Cover afbeelding',
  hint,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const aspectClass = {
    video: 'aspect-video',
    square: 'aspect-square',
    cover: 'aspect-[16/7]',
  }[aspectRatio];

  const uploadFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Alleen afbeeldingen zijn toegestaan.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Afbeelding mag niet groter zijn dan 5 MB.');
      return;
    }

    setError('');
    setUploading(true);

    const ext = file.name.split('.').pop() ?? 'jpg';
    const filename = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(filename, file, { upsert: false, contentType: file.type });

    if (uploadError) {
      setError('Upload mislukt — probeer opnieuw.');
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(filename);
    onChange(data.publicUrl);
    setUploading(false);
  }, [bucket, folder, onChange]);

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files?.length) return;
    uploadFile(files[0]);
  }, [uploadFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => setDragOver(false);

  const handleRemove = () => {
    onChange('');
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      {label && (
        <div className="flex items-baseline gap-1.5 mb-1.5">
          <label className="text-xs font-medium text-white/50 font-body tracking-wide uppercase">
            {label}
          </label>
          {hint && <span className="text-[10px] text-white/25 font-body">{hint}</span>}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={e => handleFiles(e.target.files)}
      />

      <AnimatePresence mode="wait">
        {value ? (
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.25 }}
            className={`relative ${aspectClass} rounded-xl overflow-hidden border border-white/10 group`}
          >
            <img
              src={value}
              alt=""
              className="w-full h-full object-cover"
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-body font-medium transition-colors"
              >
                <Upload className="w-3 h-3" />
                Vervangen
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="w-8 h-8 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 flex items-center justify-center text-rose-400 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {uploading && (
              <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-ember-400 animate-spin" />
              </div>
            )}
          </motion.div>
        ) : (
          <motion.button
            key="dropzone"
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !uploading && inputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            disabled={uploading}
            className={`
              w-full ${aspectClass} rounded-xl border-2 border-dashed transition-all duration-200
              flex flex-col items-center justify-center gap-3 cursor-pointer
              ${dragOver
                ? 'border-ember-500/60 bg-ember-500/8'
                : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
              }
              ${uploading ? 'cursor-not-allowed opacity-60' : ''}
            `}
          >
            {uploading ? (
              <>
                <Loader2 className="w-7 h-7 text-ember-400 animate-spin" />
                <span className="text-white/40 text-xs font-body">Uploaden…</span>
              </>
            ) : (
              <>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${dragOver ? 'bg-ember-500/15' : 'bg-white/[0.04]'}`}>
                  <ImageIcon className={`w-5 h-5 transition-colors ${dragOver ? 'text-ember-400' : 'text-white/25'}`} />
                </div>
                <div className="text-center px-4">
                  <p className="text-white/50 text-xs font-body font-medium">
                    {dragOver ? 'Loslaten om te uploaden' : 'Klik of sleep een afbeelding'}
                  </p>
                  <p className="text-white/20 text-[10px] font-body mt-0.5">
                    JPG, PNG, WebP · max 5 MB
                  </p>
                </div>
              </>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-rose-400/80 text-xs font-body mt-2"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
