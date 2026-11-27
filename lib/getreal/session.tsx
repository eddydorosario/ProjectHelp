'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { RealityAnswers } from './types';

// ── GET REAL session state ──────────────────────────────────────────────────
// Answers live in temporary session state by default. Persistent localStorage
// is opt-in only (explicit consent). Nothing is sent to a server or analytics.

const SESSION_KEY = 'getreal-session-v1';
const CONSENT_KEY = 'getreal-persist-consent';

interface GetRealSessionValue {
  answers: RealityAnswers;
  setAnswer: <K extends keyof RealityAnswers>(key: K, value: RealityAnswers[K]) => void;
  resetAll: () => void;
  consent: boolean;
  setConsent: (v: boolean) => void;
  ready: boolean;
}

const GetRealSessionContext = createContext<GetRealSessionValue | null>(null);

function readStored(): { answers: RealityAnswers; consent: boolean } {
  if (typeof window === 'undefined') return { answers: {}, consent: false };
  try {
    const consent = window.localStorage.getItem(CONSENT_KEY) === 'true';
    const raw = consent ? window.sessionStorage.getItem(SESSION_KEY) : null;
    if (raw) return { answers: JSON.parse(raw) as RealityAnswers, consent };
    return { answers: {}, consent };
  } catch {
    return { answers: {}, consent: false };
  }
}

export function GetRealSessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ answers: RealityAnswers; consent: boolean }>({ answers: {}, consent: false });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(readStored());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      if (state.consent && Object.keys(state.answers).length > 0) {
        window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(state.answers));
      }
    } catch {
      // storage unavailable — session state still works in memory
    }
  }, [state, ready]);

  const value = useMemo<GetRealSessionValue>(
    () => ({
      answers: state.answers,
      consent: state.consent,
      ready,
      setAnswer: (key, val) => setState(s => ({ ...s, answers: { ...s.answers, [key]: val } })),
      setConsent: (v: boolean) => {
        setState(s => ({ ...s, consent: v }));
        try {
          window.localStorage.setItem(CONSENT_KEY, v ? 'true' : 'false');
          if (!v) window.sessionStorage.removeItem(SESSION_KEY);
        } catch {
          // ignore
        }
      },
      resetAll: () => {
        setState({ answers: {}, consent: false });
        try {
          window.sessionStorage.removeItem(SESSION_KEY);
          window.localStorage.removeItem(CONSENT_KEY);
        } catch {
          // ignore
        }
      },
    }),
    [state, ready]
  );

  return <GetRealSessionContext.Provider value={value}>{children}</GetRealSessionContext.Provider>;
}

export function useGetRealSession(): GetRealSessionValue {
  const ctx = useContext(GetRealSessionContext);
  if (!ctx) throw new Error('useGetRealSession must be used inside GetRealSessionProvider');
  return ctx;
}
