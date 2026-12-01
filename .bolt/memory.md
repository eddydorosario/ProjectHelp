# Project memory

## Product intent & audience

- **Project HELP** — bilingual (Dutch primary, English secondary) website for a mental-health / hidden-battles organization.
- Public site at `projecthelp.nl` (NL) and `projecthelp.nl/en` (EN); one shared site, two languages, identical experience.
- Audience: visitors seeking support, stories, workshops, events; admins manage content via dashboard.
- Key section: **Verborgen Gevechten** ("Hidden Battles") — personal testimonial stories with video.
- Goal: single website, two languages, no redesign, no branding changes, no unnecessary dependencies.

## Brand personality & voice

- Authentic, emotional, personal — preserves original meaning and tone of personal stories.
- Translations must be natural, not machine-stiff; never invent or remove personal details.
- Dutch is the source language; English mirrors it without altering emotional intent.

## Visual design & UX direction

- Next.js App Router; Tailwind CSS, shadcn/ui, Lucide React icons only (no extra UI/icon packages).
- Shared component base per page — only text changes per locale; layout, media, functionality identical.
- Language switcher preserves current page and in-progress user input (values are language-independent).
- Responsive across desktop/tablet/mobile; longer English text must not break layout.
- Videos shared unchanged across both languages (no dubbing/replacement); only written descriptions translate.
- Euros as currency for both languages.

## Decisions, constraints & rationale

- Locale-aware date/number/currency helpers already flow through public code — no hardcoded `nl-NL` formatting.
- SEO helpers centralized: `<html lang>` per locale, translated titles/descriptions, hreflang + canonical for nl/en (+pt/es) with `x-default` → Dutch original.
- Testimonial stories live in the **`stories` DB table**, not code — cannot be translated by editing frontend; belongs to dashboard CMS work.
- Existing groundwork: central **translations table migration + auto-translate helpers** were built earlier but never activated — basis for future bilingual dashboard.
- Proposed (pending approval, DB untouched): additive bilingual fields per dashboard entry (events, tips, workshops, news, testimonials) — Dutch + English text fields side-by-side; shared data (dates, locations, images, videos, registration links) entered once.
- Missing English translation fallback: show Dutch text with subtle "translation in progress" note on public site + "No English translation yet" marker in dashboard (recommended approach, awaiting approval).
- No paid translation APIs / subscriptions.
- All existing DB records preserved; no duplicates; additive-only schema changes.
- Build occasionally hits transient sandbox errors — environment-related, not code.

## Open questions & assumptions

- **Deployment pending:** latest translated build verified locally but NOT deployed; live `projecthelp.nl/en` was still showing Dutch content. Deployment action required from user.
- No `sitemap` file exists yet — gap noted; adding it is optional pending approval.
- Browser-based responsive/device testing unavailable in environment — remains unverified until post-deploy manual check.
- Awaiting user approval on: (1) additive bilingual dashboard field approach, (2) missing-translation fallback behavior, (3) whether to add sitemap.
- Assumption: Dutch remains canonical/source language; English is secondary mirror.