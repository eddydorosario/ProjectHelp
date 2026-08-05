/**
 * Organization context helpers — Sprint 2D Phase 1.
 *
 * Single source of truth for organization-scoped query filtering.
 *
 * Architecture:
 *   Phase 1 (now)   — helpers exist; public always NL; admin uses profile.
 *   Phase 2         — public queries call getPublicOrgId(locale) and add
 *                     .eq('organization_id', orgId) in each page query.
 *   Phase 3         — RLS policies enforce org isolation at database level;
 *                     frontend filters become redundant but are kept for
 *                     performance (index utilization).
 *
 * Usage in public pages (Phase 2+):
 *   const orgId = getPublicOrgId(locale);
 *   const { data } = await supabase.from('stories')
 *     .select('*')
 *     .eq('published', true)
 *     .eq('organization_id', orgId);
 *
 * Usage in admin pages (Phase 2+):
 *   const orgFilter = getAdminOrgFilter(profile);
 *   let q = supabase.from('stories').select('*');
 *   if (orgFilter) q = q.eq('organization_id', orgFilter);
 */

import type { UserProfile } from './types';
import type { Locale } from './i18n/config';
import { DEFAULT_LOCALE } from './i18n/config';

/** The production NL organization. All current rows belong to this org. */
export const NL_ORG_ID = 'project-help-nl';

/**
 * Locale → organization_id mapping.
 * Extend this as new country orgs are added to the organizations table.
 */
const LOCALE_TO_ORG: Record<string, string> = {
  nl: 'project-help-nl',
  fr: 'project-help-fr',
  en: 'project-help-en',
  pt: 'project-help-pt',
  es: 'project-help-es',
  pl: 'project-help-pl',
  de: 'project-help-de',
  it: 'project-help-it',
  ro: 'project-help-ro',
};

/** Reverse map: organization_id → locale */
const ORG_TO_LOCALE: Record<string, Locale> = {
  'project-help-nl': 'nl',
  'project-help-fr': 'fr',
  'project-help-en': 'en',
  'project-help-pt': 'pt',
  'project-help-es': 'es',
  'project-help-pl': 'pl',
  'project-help-de': 'de',
  'project-help-it': 'it',
  'project-help-ro': 'ro',
};

/** Map: organization_id → ISO country code */
const ORG_TO_COUNTRY: Record<string, string> = {
  'project-help-nl': 'NL',
  'project-help-fr': 'FR',
  'project-help-en': 'EN',
  'project-help-pt': 'PT',
  'project-help-es': 'ES',
  'project-help-be': 'BE',
  'project-help-pl': 'PL',
  'project-help-de': 'DE',
  'project-help-it': 'IT',
  'project-help-ro': 'RO',
};

/**
 * Returns the ISO country code for a given organization_id.
 * Falls back to 'NL' for unknown orgs.
 */
export function getOrgCountry(orgId: string): string {
  return ORG_TO_COUNTRY[orgId] ?? 'NL';
}

/**
 * Returns the organization_id for public website queries.
 *
 * Currently always returns the NL org regardless of locale (single-country
 * production). Phase 2: pass the active locale to get the matching org_id.
 *
 * @param locale  BCP-47 language code, e.g. 'nl', 'fr', 'de'. Optional.
 */
export function getPublicOrgId(locale?: string): string {
  if (!locale) return NL_ORG_ID;
  const lc = locale.toLowerCase();
  // Return the locale-specific org. For unmapped locales, return a scoped
  // placeholder that matches no rows — never leak NL content to other routes.
  return LOCALE_TO_ORG[lc] ?? `project-help-${lc}`;
}

/**
 * Returns the organization_id filter to apply to admin Supabase queries,
 * based on the authenticated user's profile.
 *
 * Returns null when the user has global access (super_admin or
 * can_access_all_countries = true), meaning no filter should be applied
 * and all organizations are visible.
 */
export function getAdminOrgFilter(profile: UserProfile | null): string | null {
  if (!profile) return NL_ORG_ID;
  if (profile.role === 'super_admin') return null;
  if (profile.can_access_all_countries) return null;
  return profile.organization_id;
}

/**
 * Returns true if the given profile has access to content from the target org.
 *
 * Used for row-level access checks in admin UI (e.g. edit button visibility).
 */
export function canAccessOrg(profile: UserProfile | null, targetOrgId: string): boolean {
  if (!profile) return false;
  if (profile.role === 'super_admin') return true;
  if (profile.can_access_all_countries) return true;
  return profile.organization_id === targetOrgId;
}

/**
 * Returns true if the profile belongs to the NL organization.
 * Convenience helper for the current single-country production.
 */
export function isNlAdmin(profile: UserProfile | null): boolean {
  if (!profile) return false;
  return profile.organization_id === NL_ORG_ID;
}

/**
 * Returns the locale associated with an organization_id.
 * Falls back to the default locale ('nl') for unknown orgs.
 */
export function getOrgLocale(orgId: string): Locale {
  return ORG_TO_LOCALE[orgId] ?? DEFAULT_LOCALE;
}
