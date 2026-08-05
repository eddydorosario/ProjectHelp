'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { Organization } from '@/lib/types';

interface SuperAdminOrgContextValue {
  organizations: Organization[];
  selectedOrg: string | null;
  setSelectedOrg: (orgId: string | null) => void;
  loading: boolean;
}

const SuperAdminOrgContext = createContext<SuperAdminOrgContextValue>({
  organizations: [],
  selectedOrg: null,
  setSelectedOrg: () => {},
  loading: true,
});

export function useSuperAdminOrg() {
  return useContext(SuperAdminOrgContext);
}

export function SuperAdminOrgProvider({ children }: { children: React.ReactNode }) {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [selectedOrg, setSelectedOrgState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrgs() {
      const { data } = await supabase
        .from('organizations')
        .select('*')
        .order('name');
      setOrganizations((data as Organization[]) ?? []);
      setLoading(false);
    }
    loadOrgs();
  }, []);

  const setSelectedOrg = useCallback((orgId: string | null) => {
    setSelectedOrgState(orgId);
    if (typeof window !== 'undefined') {
      if (orgId) {
        sessionStorage.setItem('sa-selected-org', orgId);
      } else {
        sessionStorage.removeItem('sa-selected-org');
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = sessionStorage.getItem('sa-selected-org');
    if (stored) setSelectedOrgState(stored);
  }, []);

  return (
    <SuperAdminOrgContext.Provider value={{ organizations, selectedOrg, setSelectedOrg, loading }}>
      {children}
    </SuperAdminOrgContext.Provider>
  );
}
