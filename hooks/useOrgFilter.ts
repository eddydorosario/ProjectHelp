'use client';

/**
 * Admin org filter hook — Sprint 2D Phase 1.
 *
 * Derives the organization_id filter from the authenticated user's profile.
 * Designed to be called at the top of admin page components that query
 * org-scoped content tables (stories, workshops, events, gallery_albums, etc.).
 *
 * Usage in admin pages (Phase 2+):
 *
 *   const { orgId, isGlobal, loading } = useOrgFilter();
 *
 *   const load = useCallback(async () => {
 *     if (loading) return;
 *     let q = supabase.from('stories').select('*').eq('published', false);
 *     if (orgId) q = q.eq('organization_id', orgId);
 *     const { data } = await q;
 *     ...
 *   }, [orgId, loading]);
 *
 * Behavior:
 *   - super_admin / can_access_all_countries → orgId = null (no filter, sees all)
 *   - country_director / editor / viewer     → orgId = profile.organization_id
 *   - not authenticated (PIN mode)           → orgId = 'project-help-nl' (NL fallback)
 *   - loading                                → orgId = null (do not query yet)
 */

import { useAdminAuth } from './useAdminAuth';
import { getAdminOrgFilter, NL_ORG_ID } from '@/lib/org-context';

export interface OrgFilterState {
  /**
   * The organization_id to use in .eq('organization_id', orgId) calls.
   * null = no filter (user is super_admin — sees everything).
   */
  orgId: string | null;

  /**
   * True when orgId is null (user sees all organizations).
   * Useful for showing a "Viewing all organizations" badge in UI.
   */
  isGlobal: boolean;

  /**
   * The user's own organization_id. Always set once profile loads.
   * Useful for auto-tagging new rows on INSERT.
   */
  ownOrgId: string;

  /**
   * True while auth is still resolving. Do not fire queries until false.
   */
  loading: boolean;
}

export function useOrgFilter(): OrgFilterState {
  const { profile, loading } = useAdminAuth();

  const orgId   = getAdminOrgFilter(profile);
  const isGlobal = orgId === null;
  const ownOrgId = profile?.organization_id ?? NL_ORG_ID;

  return { orgId, isGlobal, ownOrgId, loading };
}
