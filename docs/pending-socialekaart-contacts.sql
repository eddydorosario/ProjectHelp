-- Sociale Kaart: contacten per account
-- Handmatig toepassen (Supabase SQL Editor) — de migratie-map is in deze
-- omgeving geblokkeerd voor schrijfacties.
--
-- 1. Nieuwe tabel
--    `socialekaart_contacts`: persoonlijke contacten van een aangemeld
--    account (owner_id verwijst naar auth.users, cascade bij verwijderen).
-- 2. Beveiliging
--    - RLS ingeschakeld; één policy: ingelogde eigenaren beheren alleen
--      hun eigen rijen (auth.uid() = owner_id).
--    - Alle rechten ingetrokken voor public/anon/authenticated; daarna
--      alleen select/delete + kolom-restrictieve insert/update voor
--      authenticated.

begin;

create table public.socialekaart_contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  organization text not null default '' check (char_length(organization) <= 120),
  category text not null default 'overig' check (
    category in ('overig', 'geld', 'wonen', 'zorg', 'jongeren', 'werk', 'ontmoeten', 'juridisch')
  ),
  city text not null default '' check (char_length(city) <= 100),
  district text not null default '' check (char_length(district) <= 100),
  nationwide boolean not null default false,
  phone text not null default '' check (char_length(phone) <= 40),
  email text not null default '' check (char_length(email) <= 254),
  website text not null default '' check (
    char_length(website) <= 2048 and (website = '' or website ~* '^https?://')
  ),
  description text not null default '' check (char_length(description) <= 800),
  check (district = '' or city <> ''),
  check (not nationwide or (city = '' and district = ''))
);

create index socialekaart_contacts_owner_id_idx
  on public.socialekaart_contacts (owner_id, id);

alter table public.socialekaart_contacts enable row level security;
revoke all on public.socialekaart_contacts from public, anon, authenticated;
grant select, delete on public.socialekaart_contacts to authenticated;
grant insert (owner_id, name, organization, category, city, district, nationwide, phone, email, website, description),
      update (name, organization, category, city, district, nationwide, phone, email, website, description)
  on public.socialekaart_contacts to authenticated;

create policy "Owners can manage their social contacts"
  on public.socialekaart_contacts
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

commit;
