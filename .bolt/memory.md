# Project memory

## Product intent & audience

- **Project HELP** — bilingual (Dutch primary, English secondary) website for a mental-health / hidden-battles organization.
- Public site at `projecthelp.nl` (NL) and `projecthelp.nl/en` (EN); identical experience in both languages.
- Audience: visitors seeking support, stories, workshops, events; admins manage content via dashboard.
- Key section: **Verborgen Gevechten** ("Hidden Battles") — personal testimonial stories with video.
- New feature: **Sociale Kaart** at `/socialekaart` — Dutch-only resource map with two tabs: "Hulp vinden" (public directory of help resources: Buurtteam Amsterdam, Schuldhulp, Regelhulp, Geldfit, De Kindertelefoon, Het Juridisch Loket; filterable by keyword, place, topic, and Amsterdam stadsdeel) and "Mijn netwerk" (personal contacts CRUD, login-gated).
- Sociale Kaart deep link `/socialekaart?gebied=Amsterdam` pre-fills Amsterdam with stadsdeel filter; area choice reflected in URL.

## Brand personality & voice

- Authentic, emotional, personal — preserve tone and details of personal stories in translations.
- Dutch is the source language; English mirrors it naturally, never machine-stiff.

## Visual design & UX direction

- Next.js App Router; Tailwind CSS, shadcn/ui, Lucide React icons only (no extra UI/icon packages).
- Shared component base per page — only text changes per locale; layout, media, functionality identical.
- Language switcher preserves current page and in-progress user input; longer English text must not break layout; responsive across devices.
- Videos shared unchanged across locales; only written text translates; euros as currency for both.
- Sociale Kaart has its own logo header, yellow Project HELP styling, own app manifest for phone use; always Dutch (no translation wrappers); chat widget disabled on it; language-router treats it as standalone route (also on international domain).

## Decisions, constraints & rationale

- Locale-aware date/number/currency helpers flow through code — no hardcoded `nl-NL` formatting.
- SEO centralized: `<html lang>` per locale, translated titles/descriptions, hreflang + canonical for nl/en (+pt/es) with `x-default` → Dutch.
- Testimonial stories live in the **`stories` DB table** — not translatable via frontend; belongs to dashboard CMS work.
- Prior groundwork: central **translations table migration + auto-translate helpers** built but never activated — basis for bilingual dashboard.
- Proposed (pending approval, DB untouched): additive bilingual fields per dashboard entry (events, tips, workshops, news, testimonials); shared data (dates, locations, media, links) entered once.
- Missing-translation fallback (recommended, awaiting approval): show Dutch text with subtle "translation in progress" note publicly + "No English translation yet" marker in dashboard.
- No paid translation APIs/subscriptions; DB changes additive-only, no duplicates.
- Supabase codebase pattern for tables outside the legacy typed client: cast (`supabase.from('...') as any`) with local interfaces — new table types via `overrideTypes`/`Relationships` resolved to `never` in this client version, so the cast pattern was used for Sociale Kaart.
- DB migrations on disk are blocked by tooling — SQL placed in `docs/` (now also `docs/pending-socialekaart-contacts.sql` for the network-contacts table) for manual application in Supabase SQL Editor (same as events migration).
- Build occasionally hits transient sandbox errors — environment-related, not code.

## Open questions & assumptions

- **Deployment pending:** translated build verified locally but NOT deployed; live `projecthelp.nl/en` was still showing Dutch. Not published after Sociale Kaart either (per request).
- **Sociale Kaart pending verification:** `/socialekaart` and `/socialekaart?gebied=Amsterdam` need manual Preview check (no browser in environment). "Mijn netwerk" fails gracefully with reload button until the contacts migration is applied; "Hulp vinden" works fully.
- No sitemap file exists — optional addition pending approval.
- Awaiting user approval on: (1) additive bilingual dashboard fields, (2) missing-translation fallback, (3) sitemap, (4) manual execution of `docs/pending-socialekaart-contacts.sql`.
- Assumption: Dutch remains canonical/source language; English is secondary mirror.