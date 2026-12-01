-- Phase 1 — Identité et configuration
-- Une instance Supabase = un client. Pas de table organizations mutualisée.

create type public.app_role as enum ('admin', 'manager', 'operator');

-- Profils : miroir de auth.users, jamais auth.users directement.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role public.app_role not null default 'operator',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Une seule ligne de paramètres par instance.
create table public.instance_settings (
  id smallint primary key default 1 check (id = 1),
  instance_name text not null default 'Socle',
  contact_email text,
  locale text not null default 'fr-GN',
  updated_at timestamptz not null default now()
);

insert into public.instance_settings (id, instance_name)
values (1, 'Socle')
on conflict (id) do nothing;

-- Activation des modules. Tous désactivés par défaut : aucun module n'est validé.
create table public.module_flags (
  key text primary key,
  enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.module_flags (key, enabled) values
  ('A-001', false),
  ('A-002', false),
  ('A-003', false),
  ('A-005', false),
  ('A-007', false)
on conflict (key) do nothing;

-- Audit minimal : qui, quoi, quand, sur quoi.
create table public.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  resource_type text not null,
  resource_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index audit_events_created_at_idx on public.audit_events (created_at desc);
create index audit_events_actor_idx on public.audit_events (actor_id);

-- Horodatage automatique.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger instance_settings_set_updated_at
before update on public.instance_settings
for each row execute function public.set_updated_at();

create trigger module_flags_set_updated_at
before update on public.module_flags
for each row execute function public.set_updated_at();

-- Profil créé automatiquement à l'inscription.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Droit admin, SECURITY DEFINER pour éviter la récursion RLS.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin' and p.is_active
  );
$$;

-- Écriture d'audit via fonction sécurisée : pas de policy insert pour les clients.
create or replace function public.log_audit_event(
  p_action text,
  p_resource_type text,
  p_resource_id text default null,
  p_metadata jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_events (actor_id, action, resource_type, resource_id, metadata)
  values (auth.uid(), p_action, p_resource_type, p_resource_id, coalesce(p_metadata, '{}'::jsonb));
end;
$$;

-- RLS — activée avant toute utilisation.
alter table public.profiles enable row level security;
alter table public.instance_settings enable row level security;
alter table public.module_flags enable row level security;
alter table public.audit_events enable row level security;

-- Une instance = un client : tous les utilisateurs authentifiés voient les profils.
create policy profiles_select_authenticated on public.profiles
  for select to authenticated using (true);

create policy profiles_update_self on public.profiles
  for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy profiles_update_admin on public.profiles
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy instance_settings_select on public.instance_settings
  for select to authenticated using (true);

create policy instance_settings_update_admin on public.instance_settings
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy module_flags_select on public.module_flags
  for select to authenticated using (true);

create policy module_flags_update_admin on public.module_flags
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Lecture de l'audit réservée aux admins. Aucune policy insert : fonction dédiée.
create policy audit_events_select_admin on public.audit_events
  for select to authenticated using (public.is_admin());

grant usage on schema public to authenticated;
grant select on public.profiles, public.instance_settings, public.module_flags to authenticated;
grant update on public.profiles, public.instance_settings, public.module_flags to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.log_audit_event(text, text, text, jsonb) to authenticated;
