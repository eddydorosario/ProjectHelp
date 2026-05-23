'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const IDE_ADMIN_PIN = process.env.NEXT_PUBLIC_IDE_ADMIN_PIN ?? '2525';
const SESSION_KEY   = 'ide_admin_auth';

export function ideAdminLogout() {
  sessionStorage.removeItem(SESSION_KEY);
  window.location.reload();
}

export default function IdeAdminPinGate({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState(false);
  const [pin, setPin]       = useState('');
  const [error, setError]   = useState(false);
  const [shake, setShake]   = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY) === 'true') setAuthed(true);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pin.toUpperCase() === IDE_ADMIN_PIN.toUpperCase()) {
      sessionStorage.setItem(SESSION_KEY, 'true');
      setAuthed(true);
    } else {
      setError(true);
      setShake(true);
      setPin('');
      setTimeout(() => { setShake(false); setError(false); }, 700);
      inputRef.current?.focus();
    }
  }

  if (authed) return <>{children}</>;

  return (
    <div className="ide-ap-root">
      <div className="ide-ap-bg" />
      <motion.div
        className="ide-ap-glow"
        animate={{ opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="ide-ap-wrap"
      >
        {/* Logo */}
        <div className="ide-ap-logo">
          <span className="ide-ap-logo-text">IDE 💙</span>
          <span className="ide-ap-logo-sub">Admin</span>
        </div>

        <motion.div
          animate={shake ? { x: [-8, 8, -5, 5, -2, 2, 0] } : {}}
          transition={{ duration: 0.45 }}
          className="ide-ap-card"
        >
          <h1 className="ide-ap-title">Toegang vereist</h1>
          <p className="ide-ap-body">Voer de IDE admin PIN in om verder te gaan.</p>

          <form onSubmit={handleSubmit} className="ide-ap-form">
            <input
              ref={inputRef}
              type="password"
              value={pin}
              onChange={e => setPin(e.target.value)}
              placeholder="Voer PIN in"
              autoFocus
              className={`ide-ap-input${error ? ' ide-ap-input-error' : ''}`}
            />
            <AnimatePresence>
              {error && (
                <motion.p
                  className="ide-ap-error"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  Onjuiste pincode
                </motion.p>
              )}
            </AnimatePresence>
            <button type="submit" className="ide-ap-btn">
              Toegang
            </button>
          </form>
        </motion.div>

        <p className="ide-ap-footer">IDE Outreach Platform · Project HELP</p>
      </motion.div>
    </div>
  );
}
