'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { usePublicLocale } from '@/hooks/usePublicLocale';
import { tipTypeMeta, tipDurationLabel, tipAccent } from '@/lib/tips';
import type { TipContent } from '@/lib/types';

export default function TipCard({ item }: { item: TipContent }) {
  const { t } = usePublicLocale();
  const meta = tipTypeMeta(item.content_type);
  const Icon = meta.icon;
  const accent = item.topic ? tipAccent(item.topic.accent_color) : tipAccent('ocean');
  const duration = tipDurationLabel(item.duration_minutes);

  return (
    <Link href={item.topic ? `/tips/${item.topic.slug}/${item.slug}` : '/tips'} className="block group h-full">
      <motion.article
        whileHover={{ y: -3 }}
        className={`glass rounded-2xl border ${accent.border} p-5 h-full flex flex-col transition-all duration-300`}
      >
        <div className="flex items-center gap-2 mb-3">
          <span className={`inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full border ${meta.color} font-body`}>
            {Icon && <Icon className="w-3 h-3" />}
            {t(meta.labelKey) !== meta.labelKey ? t(meta.labelKey) : meta.fallback}
          </span>
        </div>
        <h3 className="font-heading font-semibold text-white text-base leading-snug group-hover:text-help-500 transition-colors">
          {item.title}
        </h3>
        {item.short_description && (
          <p className="mt-2 text-white/40 font-body text-xs leading-relaxed line-clamp-3 flex-1">
            {item.short_description}
          </p>
        )}
        <div className="mt-4 flex items-center gap-3 text-[10px] font-body text-white/25">
          {item.topic && <span className={accent.text}>{item.topic.title}</span>}
          {duration && (
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {duration}
            </span>
          )}
        </div>
      </motion.article>
    </Link>
  );
}
