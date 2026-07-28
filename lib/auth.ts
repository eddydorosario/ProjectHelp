// Supabase Auth helpers — typed wrappers around the shared client.
// These run alongside the existing PIN gate; they do NOT replace it yet.

import { supabase } from './supabase';
import type { UserProfile, UserRole } from './types';
import type { Session, User } from '@supabase/supabase-js';

// ─── Session / user ───────────────────────────────────────────────────────────

export async function getCurrentSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function getCurrentUser(): Promise<User | null> {
  const { data } = await supabase.auth.getUser();
  return data.user;
}

// ─── Sign in / out ────────────────────────────────────────────────────────────

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<{ user: User | null; error: string | null }> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { user: null, error: error.message };
  return { user: data.user, error: null };
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

// ─── Password reset ────────────────────────────────────────────────────────────

const RESET_REDIRECT_URL =
  typeof window !== 'undefined'
    ? `${window.location.origin}/admin/new-password`
    : '/admin/new-password';

export async function requestPasswordReset(email: string): Promise<{ error: string | null }> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: RESET_REDIRECT_URL,
  });
  return { error: error?.message ?? null };
}

export async function updateNewPassword(newPassword: string): Promise<{ error: string | null }> {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  return { error: error?.message ?? null };
}

// ─── User profile ─────────────────────────────────────────────────────────────

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  const user = await getCurrentUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (error) return null;
  return data as UserProfile | null;
}

// Throws if no authenticated user or profile is found.
export async function requireUserProfile(): Promise<UserProfile> {
  const profile = await getCurrentUserProfile();
  if (!profile) throw new Error('Geen gebruikersprofiel gevonden. Log opnieuw in.');
  return profile;
}

// ─── Role & org checks ────────────────────────────────────────────────────────

export async function hasRole(userId: string, roles: UserRole[]): Promise<boolean> {
  const { data } = await supabase
    .from('user_profiles')
    .select('role, auth_role, can_access_all_countries')
    .eq('id', userId)
    .maybeSingle();

  if (!data) return false;
  const d = data as unknown as { role: string; auth_role: string; can_access_all_countries: boolean };
  return roles.includes(d.role as UserRole) || roles.includes(d.auth_role as UserRole);
}

export async function canAccessOrganization(
  userId: string,
  organizationId: string,
): Promise<boolean> {
  const { data } = await supabase
    .from('user_profiles')
    .select('organization_id, can_access_all_countries, role')
    .eq('id', userId)
    .maybeSingle();

  if (!data) return false;
  const d = data as unknown as { organization_id: string; can_access_all_countries: boolean; role: string };
  if (d.can_access_all_countries) return true;
  if (d.role === 'super_admin') return true;
  return d.organization_id === organizationId;
}
