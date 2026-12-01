-- 0003 — Gestion granular des permissions utilisateur et rôle
-- Tables dédiées aux attributions de permissions (catalogue catégorisé côté application).

-- Permissions explicites accordées à un utilisateur (via modal d'attribution).
create table if not exists public.user_permissions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  permission_key text not null,
  granted boolean not null default false,
  granted_by uuid references public.profiles(id) on delete set null,
  granted_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (user_id, permission_key)
);

create index if not exists user_permissions_user_idx on public.user_permissions (user_id);

-- Permissions accordées par rôle (via modal d'attribution).
create table if not exists public.role_permissions (
  role text not null,
  permission_key text not null,
  granted boolean not null default false,
  granted_by uuid references public.profiles(id) on delete set null,
  granted_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (role, permission_key)
);

create index if not exists role_permissions_role_idx on public.role_permissions (role);

alter table public.user_permissions enable row level security;
alter table public.role_permissions enable row level security;

-- Lecture : admin uniquement. Pas de policy insert/update : les Server Actions
-- passent par la fonction dédiée log_audit_event (allowlist) et les clients ne
-- doivent jamais écrire directement (RLS + guard serveur).
create policy user_permissions_select_admin on public.user_permissions
  for select to authenticated using (public.is_admin());

create policy user_permissions_insert_admin on public.user_permissions
  for insert to authenticated with check (public.is_admin());

create policy user_permissions_update_admin on public.user_permissions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy role_permissions_select_admin on public.role_permissions
  for select to authenticated using (public.is_admin());

create policy role_permissions_insert_admin on public.role_permissions
  for insert to authenticated with check (public.is_admin());

create policy role_permissions_update_admin on public.role_permissions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Audit : étendre l'allowlist pour les actions de gestion des permissions.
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
  if p_action not in ('update', 'module_enable', 'module_disable', 'role_change', 'permission_grant', 'permission_revoke') then
    raise exception 'Action audit non autorisee';
  end if;

  insert into public.audit_events (actor_id, action, resource_type, resource_id, metadata)
  values (auth.uid(), p_action, p_resource_type, p_resource_id, coalesce(p_metadata, '{}'::jsonb));
end;
$$;
