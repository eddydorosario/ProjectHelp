import type { ReactNode } from 'react';

export const metadata = {
  title: 'Admin — Project HELP',
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#050709] text-white">
      {children}
    </div>
  );
}
