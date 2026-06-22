'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { createClient } from '@supabase/supabase-js';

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

export default function PartnersBar() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    db
      .from('partners')
      .select('id, name, logo_url, website_url')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .then(({ data }) => setPartners((data as Partner[]) ?? []));
  }, []);

  if (partners.length === 0) return null;

  // Duplicate enough times so the marquee loop is seamless at any viewport
  const tiles = [...partners, ...partners, ...partners];

  return (
    <section className="relative py-14 sm:py-20 overflow-hidden border-t border-white/[0.05]">
      {/* Subtle background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#070911] to-[#080a0e]" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/8 to-transparent" />

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center mb-10 px-4">
          <motion.p
            className="text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] uppercase text-help-500/70 font-body mb-2"
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            Samenwerking
          </motion.p>
          <motion.h2
            className="font-heading font-bold text-xl sm:text-2xl text-white/90 mb-1"
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.06 }}
          >
            Onze partners &amp; supporters
          </motion.h2>
          <motion.p
            className="text-sm text-white/35 font-body"
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.12 }}
          >
            Samen maken we meer impact voor jongeren.
          </motion.p>
        </div>

        {/* Marquee track */}
        <div className="relative">
          {/* Edge fade left */}
          <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-24 sm:w-40 z-10 bg-gradient-to-r from-[#070911] to-transparent" />
          {/* Edge fade right */}
          <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-24 sm:w-40 z-10 bg-gradient-to-l from-[#070911] to-transparent" />

          <div className="overflow-hidden">
            <motion.div
              ref={trackRef}
              className="flex gap-6 sm:gap-8"
              animate={{ x: [`0%`, `-${100 / 3}%`] }}
              transition={{
                duration: partners.length * 4,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{ width: `${tiles.length * 180}px` }}
            >
              {tiles.map((partner, i) => (
                <PartnerLogo key={`${partner.id}-${i}`} partner={partner} />
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PartnerLogo({ partner }: { partner: Partner }) {
  const content = (
    <motion.div
      className="group flex-shrink-0 flex items-center justify-center w-[148px] sm:w-[164px] h-[72px] sm:h-[80px] rounded-2xl border border-white/[0.06] bg-white/[0.025] px-5 transition-all duration-300 hover:border-help-500/30 hover:bg-white/[0.05] hover:shadow-[0_0_24px_rgba(255,209,0,0.06)]"
      whileHover={{ scale: 1.04 }}
      transition={{ duration: 0.2 }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={partner.logo_url}
        alt={partner.name}
        className="max-h-10 sm:max-h-12 max-w-[120px] sm:max-w-[136px] w-auto h-auto object-contain opacity-55 group-hover:opacity-100 transition-opacity duration-300 filter grayscale group-hover:grayscale-0"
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
        {content}
      </a>
    );
  }

  return <div title={partner.name}>{content}</div>;
}
