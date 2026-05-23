'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

interface IdeLogoProps {
  className?: string;
}

export default function IdeLogo({ className }: IdeLogoProps) {
  return (
    <motion.div
      className={`ide-logo-img-wrap ${className ?? ''}`}
      initial={{ opacity: 0, scale: 0.88 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="ide-logo-glow-ring"
        animate={{ opacity: [0.35, 0.75, 0.35] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      />
      <Image
        src="/Logo_ide copy copy.png"
        alt="IDE logo"
        width={400}
        height={225}
        priority
        className="ide-logo-img"
      />
    </motion.div>
  );
}
