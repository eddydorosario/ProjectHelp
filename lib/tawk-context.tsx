'use client';

import { createContext, useContext, useEffect, useRef, useState, useCallback, type ReactNode } from 'react';

interface TawkContextValue {
  openChat: () => void;
  isOnline: boolean;
  isReady: boolean;
}

const TawkContext = createContext<TawkContextValue>({
  openChat: () => {},
  isOnline: false,
  isReady: false,
});

export function useTawk() {
  return useContext(TawkContext);
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Tawk_API?: any;
    Tawk_LoadStart?: Date;
  }
}

const TAWK_PROPERTY_ID = '638cc31cb0d6371309d2915d';
const TAWK_WIDGET_ID   = '1gjetkaco';

export function TawkProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(false);
  const [isReady, setIsReady]   = useState(false);
  // Track whether chat is currently open so we can re-hide on close
  const chatOpenRef = useRef(false);

  useEffect(() => {
    window.Tawk_API = window.Tawk_API ?? {};
    window.Tawk_LoadStart = new Date();

    window.Tawk_API.onLoad = () => {
      // Hide the default bubble — we control when it appears
      window.Tawk_API?.hideWidget?.();
      setIsReady(true);
    };

    window.Tawk_API.onStatusChange = (status: string) => {
      setIsOnline(status === 'online');
    };

    window.Tawk_API.onChatMaximized = () => {
      chatOpenRef.current = true;
      // Ensure widget is visible when chat is open
      window.Tawk_API?.showWidget?.();
    };

    window.Tawk_API.onChatMinimized = () => {
      chatOpenRef.current = false;
      // Re-hide the bubble after the user minimises
      window.Tawk_API?.hideWidget?.();
    };

    window.Tawk_API.onChatEnded = () => {
      chatOpenRef.current = false;
      window.Tawk_API?.hideWidget?.();
    };

    if (!document.getElementById('tawk-script')) {
      const s = document.createElement('script');
      s.id = 'tawk-script';
      s.async = true;
      s.src = `https://embed.tawk.to/${TAWK_PROPERTY_ID}/${TAWK_WIDGET_ID}`;
      s.charset = 'UTF-8';
      s.setAttribute('crossorigin', '*');
      document.head.appendChild(s);
    }
  }, []);

  const openChat = useCallback(() => {
    if (!window.Tawk_API) return;
    // Show the widget first, then maximise — both calls needed for reliability
    window.Tawk_API.showWidget?.();
    window.Tawk_API.maximize?.();
  }, []);

  return (
    <TawkContext.Provider value={{ openChat, isOnline, isReady }}>
      {children}
    </TawkContext.Provider>
  );
}
