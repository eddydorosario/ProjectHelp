// Global OS database helpers — read-only queries for the foundation layer.
// All functions use the shared supabase client with the anon key.
// Admin mutations (create/update/delete) are added in later sprints.

import { createClient } from '@supabase/supabase-js';
import type { Country, Organization, UserProfile, Database } from './types';

const db = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

// ─── Countries ───────────────────────────────────────────────────────────────

export async function getActiveCountries(): Promise<Country[]> {
  const { data, error } = await db
    .from('countries')
    .select('*')
    .eq('is_active', true)
    .order('name');
  if (error) throw error;
  return (data ?? []) as Country[];
}

export async function getCountryByCode(code: string): Promise<Country | null> {
  const { data, error } = await db
    .from('countries')
    .select('*')
    .eq('code', code.toUpperCase())
    .maybeSingle();
  if (error) throw error;
  return data as Country | null;
}

// ─── Organizations ────────────────────────────────────────────────────────────

export async function getOrganizations(): Promise<Organization[]> {
  const { data, error } = await db
    .from('organizations')
    .select('*')
    .eq('is_active', true)
    .order('name');
  if (error) throw error;
  return (data ?? []) as Organization[];
}

export async function getOrganizationById(id: string): Promise<Organization | null> {
  const { data, error } = await db
    .from('organizations')
    .select('*')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data as Organization | null;
}

// ─── User profiles ────────────────────────────────────────────────────────────

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await db
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data as UserProfile | null;
}

export async function isGlobalSuperAdmin(userId: string): Promise<boolean> {
  const profile = await getUserProfile(userId);
  if (!profile) return false;
  return (
    profile.role === 'super_admin' ||
    profile.auth_role === 'super_admin' ||
    profile.can_access_all_countries === true
  );
}

export async function getUserOrganizations(userId: string): Promise<Organization[]> {
  const profile = await getUserProfile(userId);
  if (!profile) return [];

  // Super admins see all organizations
  if (await isGlobalSuperAdmin(userId)) {
    return getOrganizations();
  }

  // Regular users see only their assigned organization
  const org = await getOrganizationById(profile.organization_id);
  return org ? [org] : [];
}

// ─── Diagnostic counts (used by the admin diagnostic page) ───────────────────

export interface GlobalOsStats {
  countries_count: number;
  organizations_count: number;
  user_profiles_count: number;
}

export async function getProfileByEmail(email: string): Promise<UserProfile | null> {
  const { data, error } = await db
    .from('user_profiles')
    .select('*')
    .eq('email', email.toLowerCase().trim())
    .maybeSingle();
  if (error) throw error;
  return data as UserProfile | null;
}

export async function getGlobalOsStats(): Promise<GlobalOsStats> {
  const [countriesRes, orgsRes, profilesRes] = await Promise.all([
    db.from('countries').select('code', { count: 'exact', head: true }),
    db.from('organizations').select('id',  { count: 'exact', head: true }),
    // user_profiles is auth-gated — anon key returns 0, which is accurate for display
    db.from('user_profiles').select('id', { count: 'exact', head: true }),
  ]);

  return {
    countries_count:     countriesRes.count ?? 0,
    organizations_count: orgsRes.count      ?? 0,
    user_profiles_count: profilesRes.count  ?? 0,
  };
}
