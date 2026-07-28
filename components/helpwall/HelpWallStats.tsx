'use client';

import { motion } from 'framer-motion';

export function HelpWallStats({ totalMessages, totalLikes, totalPartners, labels }: {
  totalMessages: number; totalLikes: number; totalPartners: number;
  labels: { likes: string; messages: string; partners: string };
}) {
  const stats = [
    { value: totalLikes, label: labels.likes, icon: '❤️' },
    { value: totalMessages, label: labels.messages, icon: '📝' },
    { value: totalPartners, label: labels.partners, icon: '🤝' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.35 }}
      className="mt-12 pt-8 border-t border-white/[0.06]"
    >
      <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
        {stats.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 + i * 0.1 }}
            whileHover={{ y: -3, scale: 1.03 }}
            className="flex flex-col items-center px-6 py-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] backdrop-blur-sm min-w-[100px] hover:border-white/[0.12] hover:bg-white/[0.05] transition-all duration-300 cursor-default"
            style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.25)' }}
          >
            <span className="text-lg mb-1">{s.icon}</span>
            <motion.p
              className="font-heading font-bold text-2xl sm:text-3xl text-white"
              key={s.value}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              {s.value.toLocaleString('nl-NL')}
            </motion.p>
            <p className="text-[11px] text-white/28 font-body tracking-wide mt-0.5 text-center">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
