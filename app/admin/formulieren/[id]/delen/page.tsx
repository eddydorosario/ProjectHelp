'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import AdminCard from '@/components/admin/AdminCard';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Copy, Download, ExternalLink } from 'lucide-react';

export default function ShareForm() {
  const router = useRouter();
  const params = useParams();
  const formId = params?.id as string;

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [copied, setCopied] = useState(false);
  const [qrUrl, setQrUrl] = useState('');

  const publicUrl = typeof window !== 'undefined' ? `${window.location.origin}/vragen/${slug}` : '';

  useEffect(() => {
    (async () => {
      const { data: form } = await (supabase.from('workshop_forms') as any)
        .select('title, slug')
        .eq('id', formId)
        .maybeSingle();
      if (form) {
        setTitle(form.title);
        setSlug(form.slug);
      }
    })();
  }, [formId]);

  useEffect(() => {
    if (!slug || typeof window === 'undefined') return;
    const url = `${window.location.origin}/vragen/${slug}`;
    setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(url)}`);
  }, [slug]);

  const copyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQR = () => {
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = `${slug}-qr-code.png`;
    a.target = '_blank';
    a.click();
  };

  return (
    <AdminShell>
      <div className="px-5 sm:px-8 lg:px-10 py-8 max-w-2xl">
        <AdminPageHeader
          title="Delen"
          description={title}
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

        <AdminCard className="mb-6">
          <h3 className="font-heading font-semibold text-white text-sm mb-4">Publieke link</h3>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={publicUrl}
              className="flex-1 bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-white font-body text-sm outline-none"
            />
            <button
              onClick={copyLink}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-white/70 border border-white/10 hover:text-white hover:border-white/20 transition-colors"
            >
              {copied ? <span className="text-emerald-400 text-xs">Gekopieerd</span> : <Copy className="w-4 h-4" />}
            </button>
            <a
              href={publicUrl}
              target="_blank"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-white/70 border border-white/10 hover:text-white hover:border-white/20 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </AdminCard>

        {qrUrl && (
          <AdminCard>
            <h3 className="font-heading font-semibold text-white text-sm mb-4">QR-code</h3>
            <div className="flex flex-col items-center gap-4">
              <div className="rounded-2xl overflow-hidden border border-white/10 bg-white p-4">
                <img src={qrUrl} alt="QR code" width={240} height={240} />
              </div>
              <button
                onClick={downloadQR}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-white/70 border border-white/10 hover:text-white hover:border-white/20 transition-colors"
              >
                <Download className="w-4 h-4" />
                QR-code downloaden
              </button>
            </div>
          </AdminCard>
        )}
      </div>
    </AdminShell>
  );
}
