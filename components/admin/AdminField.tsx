'use client';

import type { ReactNode } from 'react';

interface AdminFieldProps {
  label: string;
  hint?: string;
  children: ReactNode;
  required?: boolean;
}

export function AdminField({ label, hint, children, required }: AdminFieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-white/50 font-body tracking-wide uppercase">
        {label}
        {required && <span className="text-ember-400/60 ml-1">*</span>}
      </label>
      {hint && <p className="text-white/25 text-xs font-body -mt-0.5 mb-1.5">{hint}</p>}
      {children}
    </div>
  );
}

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
}

export function AdminInput({ label, hint, className = '', ...props }: InputProps) {
  const input = (
    <input
      {...props}
      className={`
        w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-white
        font-body text-sm placeholder:text-white/20 outline-none
        focus:border-ember-500/40 focus:bg-white/[0.06] transition-all duration-200
        ${className}
      `}
    />
  );
  if (!label) return input;
  return <AdminField label={label} hint={hint}>{input}</AdminField>;
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
}

export function AdminTextarea({ label, hint, className = '', ...props }: TextareaProps) {
  const ta = (
    <textarea
      {...props}
      className={`
        w-full bg-white/[0.04] border border-white/10 rounded-xl px-4 py-3 text-white
        font-body text-sm placeholder:text-white/20 outline-none resize-none
        focus:border-ember-500/40 focus:bg-white/[0.06] transition-all duration-200
        ${className}
      `}
    />
  );
  if (!label) return ta;
  return <AdminField label={label} hint={hint}>{ta}</AdminField>;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  options: { value: string; label: string }[];
}

export function AdminSelect({ label, hint, options, className = '', ...props }: SelectProps) {
  const select = (
    <select
      {...props}
      className={`
        w-full bg-[#0c0e14] border border-white/10 rounded-xl px-4 py-3 text-white
        font-body text-sm outline-none
        focus:border-ember-500/40 transition-all duration-200 cursor-pointer
        ${className}
      `}
    >
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
  if (!label) return select;
  return <AdminField label={label} hint={hint}>{select}</AdminField>;
}

export function AdminDivider({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="h-px flex-1 bg-white/6" />
      {label && <span className="text-[10px] font-medium tracking-[0.2em] uppercase text-white/20 font-body whitespace-nowrap">{label}</span>}
      <div className="h-px flex-1 bg-white/6" />
    </div>
  );
}
