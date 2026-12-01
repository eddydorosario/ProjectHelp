'use client';

import { useState } from 'react';
import { Languages, Check, Contrast, Circle } from 'lucide-react';

export type TranslationStatus = 'complete' | 'partial' | 'missing';

export interface BilingualFieldDef {
  key: string;
  label: string;
  hint?: string;
  nl: string;
  en: string;
  onNl: (v: string) => void;
  onEn: (v: string) => void;
  multiline?: boolean;
  rows?: number;
  placeholderNl?: string;
  placeholderEn?: string;
  /** Custom renderer (e.g. rich text editor). Receives active tab, value, onChange. */
  render?: (tab: 'nl' | 'en', value: string, onChange: (v: string) => void) => React.ReactNode;
}

export function translationStatus(fields: { en: string }[]): TranslationStatus {
  if (fields.length === 0) return 'complete';
  const filled = fields.filter(f => (f.en ?? '').trim().length > 0).length;
  if (filled === 0) return 'missing';
  return filled === fields.length ? 'complete' : 'partial';
}

const STATUS_META: Record<TranslationStatus, { nl: string; en: string; cls: string }> = {
  complete: { nl: 'Engels volledig', en: 'English complete', cls: 'text-emerald-400 border-emerald-500/25 bg-emerald-500/10' },
  partial:  { nl: 'Engels gedeeltelijk', en: 'English partial', cls: 'text-amber-400 border-amber-500/25 bg-amber-500/10' },
  missing:  { nl: 'Geen Engelse vertaling', en: 'No English translation', cls: 'text-white/35 border-white/10 bg-white/[0.04]' },
};

/**
 * NL/EN tabbed field editor for CMS entries. Dutch is the source of truth;
 * English fields are optional — entries without complete English are excluded
 * from the English website automatically.
 */
export default function BilingualEditor({ fields, sharedNote, uiLocale }: {
  fields: BilingualFieldDef[];
  sharedNote?: string;
  uiLocale: string;
}) {
  const [tab, setTab] = useState<'nl' | 'en'>('nl');
  const isNlUi = uiLocale !== 'en';
  const status = translationStatus(fields);
  const meta = STATUS_META[status];

  const tabLabels = isNlUi
    ? { nl: 'Nederlands', en: 'English' }
    : { nl: 'Dutch', en: 'English' };
  const sharedLabel = sharedNote ?? (isNlUi
    ? 'Gedeelde velden (afbeeldingen, video, datums, locaties, links) zijn voor beide talen hetzelfde en worden alleen in het Nederlands-tabblad bewerkt.'
    : 'Shared fields (images, video, dates, locations, links) are the same for both languages and are edited on the Dutch tab only.');

  return (
    <div className="space-y-4">
      {/* Tabs + status */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/8">
          <Languages className="w-3.5 h-3.5 text-white/25 ml-2 mr-0.5" />
          {(['nl', 'en'] as const).map(l => (
            <button
              key={l} type="button" onClick={() => setTab(l)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-body font-medium transition-all duration-200 ${
                tab === l ? 'bg-white/10 text-white border border-white/10' : 'text-white/35 hover:text-white/65 border border-transparent'
              }`}
            >
              {tabLabels[l]}
              {l === 'en' && (
                <span
                  className={`inline-block w-1.5 h-1.5 rounded-full ml-1.5 align-middle ${
                    status === 'complete' ? 'bg-emerald-400' : status === 'partial' ? 'bg-amber-400' : 'bg-white/25'
                  }`}
                />
              )}
            </button>
          ))}
        </div>
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg border font-body ${meta.cls}`}>
          {status === 'complete' ? <Check className="w-3 h-3" /> : status === 'partial' ? <Contrast className="w-3 h-3" /> : <Circle className="w-3 h-3" />}
          {isNlUi ? meta.nl : meta.en}
        </span>
      </div>

      {/* Fields for active tab */}
      <div className="space-y-4">
        {fields.map(f => {
          const value = tab === 'nl' ? (f.nl ?? '') : (f.en ?? '');
          const onChange = tab === 'nl' ? f.onNl : f.onEn;
          if (f.render) {
            return (
              <div key={f.key}>
                {f.render(tab, value, onChange)}
              </div>
            );
          }
          const labelEl = (
            <label className="block text-xs font-medium text-white/40 font-body uppercase tracking-wide">
              {f.label}
              {tab === 'en' && <span className="text-white/20 normal-case tracking-normal"> · English</span>}
            </label>
          );
          return f.multiline ? (
            <div key={f.key} className="space-y-1.5">
              {labelEl}
              <textarea
                rows={f.rows ?? 5}
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={tab === 'en' ? (f.placeholderEn ?? f.label + '…') : (f.placeholderNl ?? f.label + '…')}
                className="w-full px-3.5 py-3 rounded-xl bg-white/[0.05] border border-white/8 text-white/80 text-sm font-body outline-none focus:border-ember-500/40 transition-all resize-y"
              />
            </div>
          ) : (
            <div key={f.key} className="space-y-1.5">
              {labelEl}
              <input
                type="text"
                value={value}
                onChange={e => onChange(e.target.value)}
                placeholder={tab === 'en' ? (f.placeholderEn ?? f.label + '…') : (f.placeholderNl ?? f.label + '…')}
                className="w-full px-3.5 py-3 rounded-xl bg-white/[0.05] border border-white/8 text-white/80 text-sm font-body outline-none focus:border-ember-500/40 transition-all"
              />
            </div>
          );
        })}
      </div>

      <p className="text-white/25 text-[11px] font-body leading-relaxed">{sharedLabel}</p>
    </div>
  );
}

/**
 * Warning shown when publishing an entry whose English translation is
 * incomplete. Returns the message for a confirm() dialog.
 */
export function publishWarningMessage(status: TranslationStatus, uiLocale: string): string | null {
  if (status === 'complete') return null;
  return uiLocale !== 'en'
    ? 'De Engelse vertaling is nog niet volledig. Dit item wordt op de Engelse website verborgen totdat de vertaling af is. Toch publiceren?'
    : 'The English translation is not complete yet. This entry will be hidden on the English website until the translation is finished. Publish anyway?';
}
