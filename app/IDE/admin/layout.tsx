import type { ReactNode } from 'react';
import '@/components/ide/admin/ide-admin.css';

export const metadata = {
  title: 'IDE Admin — Project HELP',
};

export default function IdeAdminLayout({ children }: { children: ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: '#04060a', color: '#f0f4ff' }}>
      {children}
    </div>
  );
}
