'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

const ADMIN_PIN = process.env.NEXT_PUBLIC_ADMIN_PIN ?? '2525';
const SESSION_KEY = 'help_admin_auth';

interface AdminPinGateProps {
  children: React.ReactNode;
}

export default function AdminPinGate({ children }: AdminPinGateProps) {
  const [authed, setAuthed] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === 'true') {
      setAuthed(true);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === ADMIN_PIN) {
      sessionStorage.setItem(SESSION_KEY, 'true');
      setAuthed(true);
    } else {
      setError(true);
      setShake(true);
      setPin('');
      setTimeout(() => { setShake(false); setError(false); }, 700);
      inputRef.current?.focus();
    }
  };

  if (authed) return <>{children}</>;

  return (
    <div className="min-h-screen bg-[#050709] flex items-center justify-center px-4">
      {/* Ambient glow */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 40%, rgba(249,115,22,0.04) 0%, transparent 65%)' }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm"
      >
        {/* Logo */}
        <div className="flex justify-center mb-10">
          <Image
            src="/HELP_LOGO_geel.png"
            alt="Project HELP"
            width={100}
            height={40}
            className="h-9 w-auto object-contain opacity-80"
          />
        </div>

        {/* Card */}
        <motion.div
          animate={shake ? { x: [-8, 8, -6, 6, -3, 3, 0] } : {}}
          transition={{ duration: 0.5 }}
          className="rounded-2xl border border-white/8 bg-white/[0.03] backdrop-blur-xl p-8"
        >
          <h1 className="font-heading font-bold text-white text-xl mb-1 tracking-tight">
            Admin toegang
          </h1>
          <p className="text-white/35 font-body text-sm mb-8">
            Voer de admin PIN in om verder te gaan.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                ref={inputRef}
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="PIN"
                autoFocus
                className={`
                  w-full bg-white/[0.05] border rounded-xl px-4 py-3.5 text-white
                  font-body text-base tracking-[0.3em] placeholder:tracking-normal
                  placeholder:text-white/20 outline-none transition-all duration-200
                  ${error
                    ? 'border-rose-500/50 focus:border-rose-500'
                    : 'border-white/10 focus:border-ember-500/50'
                  }
                `}
              />
              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-rose-400/80 text-xs font-body mt-2"
                  >
                    Onjuiste PIN — probeer opnieuw.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-ember-600 to-ember-500 hover:from-ember-500 hover:to-ember-400 text-white text-sm font-semibold transition-all duration-200 shadow-lg shadow-ember-900/30"
            >
              Toegang
            </button>
          </form>
        </motion.div>

        <p className="text-center text-white/18 font-body text-xs mt-6">
          Project HELP · Beheeromgeving
        </p>
      </motion.div>
    </div>
  );
}
