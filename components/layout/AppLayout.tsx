import type { ReactNode } from 'react';
import AmbientBackground from './AmbientBackground';
import FloatingNavbar from './FloatingNavbar';
import ComingSoonOverlay from './ComingSoonOverlay';
import AnalyticsTracker from './AnalyticsTracker';

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="relative min-h-screen text-white">
      <AnalyticsTracker />
      <AmbientBackground />
      <FloatingNavbar />
      <main className="relative z-10">
        {children}
      </main>
      <ComingSoonOverlay />
    </div>
  );
}
