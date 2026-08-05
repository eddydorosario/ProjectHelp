'use client';

import SuperAdminGate from '@/components/super-admin/SuperAdminGate';
import SuperAdminSidebar from '@/components/super-admin/SuperAdminSidebar';
import { SuperAdminOrgProvider, useSuperAdminOrg } from '@/components/super-admin/SuperAdminOrgContext';

function Shell({ children }: { children: React.ReactNode }) {
  const { selectedOrg } = useSuperAdminOrg();
  return (
    <SuperAdminGate>
      <SuperAdminOrgProvider>
        <div className="flex min-h-screen">
          <SuperAdminSidebar selectedOrg={selectedOrg} />
          <div className="flex-1 min-w-0">
            {children}
          </div>
        </div>
      </SuperAdminOrgProvider>
    </SuperAdminGate>
  );
}

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
