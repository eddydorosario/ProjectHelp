// Resend email utility — Project HELP
// Call via Supabase Edge Functions; this file provides shared types and template helpers for the frontend.

export const RESEND_FROM = 'Project HELP <info@projecthelp.nl>';
export const ADMIN_EMAIL = 'info@projecthelp.nl';

export const TOPIC_LABELS: Record<string, string> = {
  mentale_gezondheid: 'Mentale gezondheid & veerkracht',
  identiteit:         'Identiteit & zelfwaarde',
  sociale_druk:       'Sociale druk & peergroep',
  relaties:           'Relaties & grenzen',
  toekomst:           'Toekomst & stress',
  anders:             'Anders',
};

export const AGE_LABELS: Record<string, string> = {
  '10_12':   '10–12 jaar (basisschool)',
  '12_15':   '12–15 jaar (onderbouw)',
  '15_18':   '15–18 jaar (bovenbouw)',
  '18_25':   '18–25 jaar (MBO / HBO)',
  'gemengd': 'Gemengde groep',
};

export interface WorkshopRequestPayload {
  school:         string;
  contactpersoon: string;
  email:          string;
  telefoon?:      string;
  stad?:          string;
  onderwerp?:     string;
  leeftijdsgroep?:string;
  bericht?:       string;
  preferred_date?:string;
}

export interface ContactPayload {
  naam?:    string;
  bericht:  string;
  contact?: string;
}
