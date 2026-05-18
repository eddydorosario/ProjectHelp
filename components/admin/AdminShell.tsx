'use client';

import AdminPinGate from './AdminPinGate';
import AdminSidebar from './AdminSidebar';

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminPinGate>
      <div className="flex min-h-screen">
        <AdminSidebar />
        <div className="flex-1 min-w-0">
          {children}
        </div>
      </div>
    </AdminPinGate>
  );
}
