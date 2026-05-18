'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import type { ReactNode } from 'react';

interface GlowButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: 'ember' | 'ocean' | 'ghost' | 'glass' | 'help';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit';
  fullWidth?: boolean;
}

const variantClasses = {
  ember: `
    bg-gradient-to-r from-ember-600 to-ember-500 text-white
    hover:from-ember-500 hover:to-ember-400
    shadow-lg shadow-ember-900/30 hover:shadow-ember-800/50
    border border-ember-500/20
  `,
  ocean: `
    bg-gradient-to-r from-ocean-700 to-ocean-600 text-white
    hover:from-ocean-600 hover:to-ocean-500
    shadow-lg shadow-ocean-900/30 hover:shadow-ocean-800/40
    border border-ocean-500/20
  `,
  help: `
    bg-gradient-to-r from-help-600 to-help-500 text-charcoal-950
    hover:from-help-500 hover:to-help-400
    shadow-lg shadow-help-900/20 hover:shadow-help-700/30
    border border-help-500/20
  `,
  ghost: `
    bg-transparent text-white/80 hover:text-white
    border border-white/10 hover:border-white/25
    hover:bg-white/5
  `,
  glass: `
    glass text-white/80 hover:text-white
    border border-white/10 hover:border-white/20
  `,
};

const sizeClasses = {
  sm: 'px-4 py-2 text-sm font-medium rounded-xl',
  md: 'px-6 py-3 text-sm font-semibold rounded-xl',
  lg: 'px-8 py-4 text-base font-semibold rounded-2xl',
};

export default function GlowButton({
  children,
  href,
  onClick,
  variant = 'ember',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  fullWidth = false,
}: GlowButtonProps) {
  const classes = `
    inline-flex items-center justify-center gap-2 transition-all duration-200
    ${variantClasses[variant]}
    ${sizeClasses[size]}
    ${fullWidth ? 'w-full' : ''}
    ${disabled ? 'opacity-50 pointer-events-none' : ''}
    ${className}
  `;

  if (href) {
    return (
      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
        <Link href={href} className={classes}>
          {children}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {children}
    </motion.button>
  );
}
