'use client';

import { motion } from 'framer-motion';
import { Heart, MessageCircle, HandHeart } from 'lucide-react';

export function HelpWallStats({ totalMessages, totalLikes, totalPartners, labels }: {
  totalMessages: number; totalLikes: number; totalPartners: number;
  labels: { likes: string; messages: string; partners: string };
}) {
  const stats = [
    { value: totalLikes, label: labels.likes, Icon: Heart },
    { value: totalMessages, label: labels.messages, Icon: MessageCircle },
    { value: totalPartners, label: labels.partners, Icon: HandHeart },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.35 }}
      className="mt-12 pt-8 border-t border-white/[0.05]"
    >
      <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 + i * 0.1 }}
            className="flex flex-col items-center px-7 py-5 rounded-2xl border border-white/[0.05] min-w-[110px] transition-all duration-300 hover:border-white/[0.1]"
            style={{
              background: 'linear-gradient(160deg, rgba(255,255,255,0.025) 0%, rgba(255,255,255,0.008) 100%)',
              boxShadow: '0 4px 28px rgba(0,0,0,0.25)',
            }}
          >
            <s.Icon className="w-4 h-4 text-white/25 mb-2" />
            <motion.p
              className="font-heading font-bold text-2xl sm:text-3xl text-white/90"
              key={s.value}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              {s.value.toLocaleString('nl-NL')}
            </motion.p>
            <p className="text-[11px] text-white/25 font-body tracking-wide mt-1 text-center">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
