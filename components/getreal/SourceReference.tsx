'use client';

import type { SourceRef } from '@/lib/getreal/types';

// Inline source references — compact, consistent across GET REAL.

export default function SourceReference({ sources, compact = false }: { sources: SourceRef[]; compact?: boolean }) {
  if (!sources?.length) return null;
  return (
    <div className={compact ? 'flex flex-wrap gap-x-3 gap-y-1' : 'mt-4 pt-4 border-t border-white/6'}>
      {!compact && (
        <p className="text-[10px] uppercase tracking-wider text-white/30 font-semibold mb-1.5">Bron</p>
      )}
      <div className={compact ? 'contents' : 'space-y-1'}>
        {sources.map(s => (
          <a
            key={s.url}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`text-xs ${compact ? 'text-white/40 hover:text-ember-400' : 'text-ember-400/80 hover:text-ember-300'} underline underline-offset-3 transition-colors`}
          >
            {s.name}
          </a>
        ))}
      </div>
    </div>
  );
}

export function SourceRow({ sources }: { sources: SourceRef[] }) {
  return (
    <p className="text-xs text-white/35">
      Bronnen:{' '}
      {sources.map((s, i) => (
        <span key={s.url}>
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-white/45 hover:text-ember-400 underline underline-offset-3 transition-colors">
            {s.name}
          </a>
          {i < sources.length - 1 && ', '}
        </span>
      ))}
    </p>
  );
}
