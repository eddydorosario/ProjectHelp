'use client';

/**
 * Hybrid admin auth layer for Sprint 2C.
 *
 * Provides a unified interface that works across both admin systems:
 *
 *   PIN mode  — legacy /admin routes. User is anon in Supabase.
 *               PIN verified via sessionStorage. Works for tables
 *               where anon write is still allowed.
 *
 *   Auth mode — /admin/login + Supabase Auth session.
 *               User is `authenticated` in Supabase. Required for
 *               tables locked to authenticated in Sprint 2B.1.
 *
 * During migration both modes coexist. Auth mode is preferred when
 * a real session is present. PIN mode is the fallback.
 */

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import type { UserProfile, UserRole } from '@/lib/types';
import type { Session, User } from '@supabase/supabase-js';

const PIN_SESSION_KEY = 'help_admin_auth';

export type AdminMode = 'pin' | 'auth' | 'none';

export interface AdminAuthState {
  /** Which auth mode is active. 'auth' = real Supabase session, 'pin' = PIN gate only. */
  mode: AdminMode;

  /** True if either PIN or Supabase Auth is active. Use for general page access. */
  isAdminUnlocked: boolean;

  /** True only when a real Supabase Auth session exists. Required for auth-gated RLS. */
  isAuthenticated: boolean;

  /** Whether we are still resolving the initial auth state. */
  loading: boolean;

  /** Supabase Auth user (null in PIN mode). */
  user: User | null;

  /** Supabase Auth session (null in PIN mode). */
  session: Session | null;

  /** user_profiles row (null in PIN mode or if no profile exists). */
  profile: UserProfile | null;

  /** Convenience role check helpers. */
  isSuperAdmin: boolean;
  isCountryDirector: boolean;
  isEditor: boolean;

  /** Sign in with email+password (promotes to auth mode). */
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;

  /** Sign out Supabase session (falls back to PIN mode if PIN is active). */
  signOut: () => Promise<void>;
}

export function useAdminAuth(): AdminAuthState {
  const [user,    setUser]    = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [pinActive, setPinActive] = useState(false);

  async function loadProfile(uid: string) {
    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', uid)
      .maybeSingle();
    setProfile((data as unknown as UserProfile) ?? null);
  }

  useEffect(() => {
    // Check PIN gate (synchronous sessionStorage read)
    try {
      setPinActive(sessionStorage.getItem(PIN_SESSION_KEY) === 'true');
    } catch {
      setPinActive(false);
    }

    // Resolve Supabase Auth session
    supabase.auth.getSession().then(({ data }) => {
      const s = data.session;
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        loadProfile(s.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      if (s?.user) {
        loadProfile(s.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
  }, []);

  const isAuthenticated = !!user;
  const mode: AdminMode = isAuthenticated ? 'auth' : pinActive ? 'pin' : 'none';
  const role = profile?.role as UserRole | undefined;

  return {
    mode,
    isAdminUnlocked: isAuthenticated || pinActive,
    isAuthenticated,
    loading,
    user,
    session,
    profile,
    isSuperAdmin:      role === 'super_admin',
    isCountryDirector: role === 'country_director',
    isEditor:          role === 'editor' || role === 'super_admin' || role === 'country_director',
    signIn,
    signOut,
  };
}

/** Returns true if the current user profile has one of the required roles. */
export function hasAdminRole(profile: UserProfile | null, roles: UserRole[]): boolean {
  if (!profile) return false;
  return roles.includes(profile.role as UserRole);
}

/** Returns true if the user can manage content for the given organization. */
export function canManageOrganization(profile: UserProfile | null, orgId: string): boolean {
  if (!profile) return false;
  if (profile.role === 'super_admin') return true;
  if (profile.can_access_all_countries) return true;
  return profile.organization_id === orgId;
}

/** Returns true if the user is a super_admin (most permissive check). */
export function isSuperAdmin(profile: UserProfile | null): boolean {
  return profile?.role === 'super_admin';
}
