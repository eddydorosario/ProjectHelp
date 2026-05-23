'use client';

import IdeAdminPinGate from './IdeAdminPinGate';
import IdeAdminSidebar from './IdeAdminSidebar';

export default function IdeAdminShell({ children }: { children: React.ReactNode }) {
  return (
    <IdeAdminPinGate>
      <div className="ide-adm-shell">
        <IdeAdminSidebar />
        <main className="ide-adm-main">
          {children}
        </main>
      </div>
    </IdeAdminPinGate>
  );
}
