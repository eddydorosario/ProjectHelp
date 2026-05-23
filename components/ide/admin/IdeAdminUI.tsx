'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

/* ── Page header ── */
export function AdminPageHeader({ title, sub, action }: {
  title: string;
  sub?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="ide-adm-page-header">
      <div>
        <h1 className="ide-adm-page-title">{title}</h1>
        {sub && <p className="ide-adm-page-sub">{sub}</p>}
      </div>
      {action && <div className="ide-adm-page-action">{action}</div>}
    </div>
  );
}

/* ── Stat card ── */
export function StatCard({ label, value, glow, icon }: {
  label: string;
  value: number | string;
  glow: string;
  icon: string;
}) {
  return (
    <motion.div
      className="ide-adm-stat"
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
      style={{ '--card-glow': glow } as React.CSSProperties}
    >
      <div className="ide-adm-stat-icon">{icon}</div>
      <div className="ide-adm-stat-value">{value}</div>
      <div className="ide-adm-stat-label">{label}</div>
      <div className="ide-adm-stat-glow" style={{ background: `radial-gradient(ellipse 80% 60% at 50% 100%, ${glow}18 0%, transparent 70%)` }} />
    </motion.div>
  );
}

/* ── Toggle pill ── */
export function TogglePill({ active, onChange }: { active: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      className={`ide-adm-toggle${active ? ' ide-adm-toggle-on' : ''}`}
      onClick={() => onChange(!active)}
      aria-label="Toggle"
    >
      <motion.span
        className="ide-adm-toggle-knob"
        animate={{ x: active ? 16 : 2 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      />
    </button>
  );
}

/* ── Generic modal ── */
export function IdeAdminModal({ title, onClose, children }: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      className="ide-adm-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        className="ide-adm-modal"
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={e => e.stopPropagation()}
      >
        <div className="ide-adm-modal-header">
          <h2 className="ide-adm-modal-title">{title}</h2>
          <button className="ide-adm-modal-close" onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <div className="ide-adm-modal-body">{children}</div>
      </motion.div>
    </motion.div>
  );
}

/* ── Form field ── */
export function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="ide-adm-field">
      <label className="ide-adm-field-label">{label}</label>
      {children}
    </div>
  );
}

/* ── Input ── */
export function AdminInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`ide-adm-input${props.className ? ` ${props.className}` : ''}`} />;
}

/* ── Textarea ── */
export function AdminTextarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`ide-adm-input ide-adm-textarea${props.className ? ` ${props.className}` : ''}`} />;
}

/* ── Select ── */
export function AdminSelect(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={`ide-adm-input ide-adm-select${props.className ? ` ${props.className}` : ''}`}>
      {props.children}
    </select>
  );
}

/* ── Button ── */
export function AdminBtn({ variant = 'primary', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'danger' }) {
  return (
    <button
      {...props}
      className={`ide-adm-btn ide-adm-btn-${variant}${props.className ? ` ${props.className}` : ''}`}
    />
  );
}

/* ── Badge ── */
export function Badge({ label, color }: { label: string; color: string }) {
  return (
    <span className="ide-adm-badge" style={{ background: `${color}22`, color, borderColor: `${color}44` }}>
      {label}
    </span>
  );
}

/* ── Emotion colors ── */
export const EMOTION_META: Record<string, { label: string; emoji: string; glow: string }> = {
  blijdschap:     { label: 'Blijdschap',     emoji: '😊', glow: '#FFD700' },
  moe:            { label: 'Moe',            emoji: '😔', glow: '#6B9FD4' },
  stress:         { label: 'Stress',         emoji: '😤', glow: '#F97316' },
  hoop:           { label: 'Hoop',           emoji: '❤️', glow: '#EC4899' },
  motivatie:      { label: 'Motivatie',      emoji: '🔥', glow: '#EF4444' },
  zelfvertrouwen: { label: 'Zelfvertrouwen', emoji: '😎', glow: '#22D3EE' },
  alleen:         { label: 'Alleen',         emoji: '😶', glow: '#A78BFA' },
};
