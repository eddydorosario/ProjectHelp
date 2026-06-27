'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { createClient } from '@supabase/supabase-js';
import { usePublicLocale } from '@/hooks/usePublicLocale';

const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

interface Partner {
  id: string;
  name: string;
  logo_url: string;
  website_url: string | null;
}

const MARQUEE_THRESHOLD = 6;
// Card width + gap (220px card + 20px gap)
const TILE_STRIDE = 240;

export default function PartnersBar() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const trackRef = useRef<HTMLDivElement>(null);
  const { t } = usePublicLocale();

  useEffect(() => {
    db
      .from('partners')
      .select('id, name, logo_url, website_url')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .then(({ data }) => setPartners((data as Partner[]) ?? []));
  }, []);

  if (partners.length === 0) return null;

  const useMarquee = partners.length >= MARQUEE_THRESHOLD;
  const tiles = useMarquee ? [...partners, ...partners, ...partners] : partners;

  return (
    <section className="relative py-16 sm:py-24 overflow-hidden border-t border-white/[0.05]">
      <div className="absolute inset-0 bg-gradient-to-b from-[#070911] to-[#080a0e]" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center mb-12 px-4">
          <motion.p
            className="text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] uppercase text-help-500/70 font-body mb-2"
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            {t('home.partners.label')}
          </motion.p>
          <motion.h2
            className="font-heading font-bold text-xl sm:text-2xl text-white/90 mb-1"
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.06 }}
          >
            {t('home.partners.heading')}
          </motion.h2>
          <motion.p
            className="text-sm text-white/35 font-body"
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.12 }}
          >
            {t('home.partners.tagline')}
          </motion.p>
        </div>

        {useMarquee ? (
          /* ── Infinite marquee (6+ partners) ── */
          <div className="relative">
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-24 sm:w-40 z-10 bg-gradient-to-r from-[#070911] to-transparent" />
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-24 sm:w-40 z-10 bg-gradient-to-l from-[#070911] to-transparent" />

            <div className="overflow-hidden py-2">
              <motion.div
                ref={trackRef}
                className="flex gap-5"
                animate={{ x: [`0%`, `-${100 / 3}%`] }}
                transition={{
                  duration: partners.length * 5,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                style={{ width: `${tiles.length * TILE_STRIDE}px` }}
              >
                {tiles.map((partner, i) => (
                  <PartnerCard key={`${partner.id}-${i}`} partner={partner} />
                ))}
              </motion.div>
            </div>
          </div>
        ) : (
          /* ── Static grid (fewer than 6 partners) ── */
          <motion.div
            className="px-6 sm:px-10 flex flex-wrap justify-center gap-5"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.07 } },
            }}
          >
            {partners.map(partner => (
              <motion.div
                key={partner.id}
                variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <PartnerCard partner={partner} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}

function PartnerCard({ partner }: { partner: Partner }) {
  const card = (
    <motion.div
      className="
        group flex-shrink-0
        flex items-center justify-center
        w-[220px] h-[108px]
        rounded-2xl border border-white/[0.06] bg-white/[0.025]
        px-8 py-6
        transition-all duration-300
        hover:border-help-500/30 hover:bg-white/[0.05]
        hover:shadow-[0_0_28px_rgba(255,209,0,0.07)]
        overflow-hidden
      "
      whileHover={{ scale: 1.04 }}
      transition={{ duration: 0.2 }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={partner.logo_url}
        alt={partner.name}
        className="
          block w-auto h-auto
          max-h-[60px] max-w-[156px]
          object-contain
          opacity-50 group-hover:opacity-100
          transition-opacity duration-300
          filter grayscale group-hover:grayscale-0
        "
        draggable={false}
      />
    </motion.div>
  );

  if (partner.website_url) {
    return (
      <a
        href={partner.website_url}
        target="_blank"
        rel="noopener noreferrer"
        title={partner.name}
        className="outline-none focus-visible:ring-2 focus-visible:ring-help-500/50 rounded-2xl"
      >
        {card}
      </a>
    );
  }

  return <div title={partner.name}>{card}</div>;
}
