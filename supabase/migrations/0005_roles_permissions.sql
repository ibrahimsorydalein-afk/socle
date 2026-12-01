-- 0005 — Permissions + rôles dynamiques en base (source de vérité unique)

create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  resource text not null,
  action text not null,
  description text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  description text not null default '',
  is_active boolean not null default true,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.permissions enable row level security;
alter table public.roles enable row level security;

-- Permissions seed (clés SOCLE réelles). Création/modification UNIQUEMENT en base par superadmin.
insert into public.permissions (key, name, resource, action, description) values
  ('dashboard.view','Voir le tableau de bord','dashboard','view','Accès à l’espace de travail.'),
  ('users.view','Consulter les utilisateurs','users','view','Voir les membres et rôles.'),
  ('users.manage','Gérer les utilisateurs','users','manage','Créer, modifier, désactiver.'),
  ('users.create','Créer un utilisateur','users','create','Créer un compte.'),
  ('users.update','Modifier un utilisateur','users','update','Modifier une fiche.'),
  ('roles.read','Consulter les rôles','roles','read','Voir les rôles.'),
  ('roles.manage','Gérer les rôles','roles','manage','Créer, modifier, désactiver, attribuer.'),
  ('permissions.read','Consulter les permissions','permissions','read','Voir le catalogue.'),
  ('modules.manage','Gérer les modules','modules','manage','Activer/désactiver.'),
  ('audit.view','Consulter l’audit','audit','view','Voir l’historique.'),
  ('settings.manage','Gérer les paramètres','settings','manage','Modifier la config.')
on conflict (key) do nothing;

insert into public.roles (key, name, description, is_active, is_system) values
  ('admin','Administrateur','Accès complet à l’instance.',true,true),
  ('manager','Responsable','Pilotage opérationnel.',true,true),
  ('operator','Opérateur','Usage terrain.',true,true)
on conflict (key) do nothing;

-- has_permission : rôle actif + grant ; admin a tout.
create or replace function public.has_permission(p_user uuid, p_permission text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = p_user and p.is_active and p.role::text = 'admin'
  ) or exists (
    select 1
    from public.profiles p
    join public.roles r on r.key = p.role::text and r.is_active
    join public.role_permissions rp on rp.role = r.key and rp.permission_key = p_permission and rp.granted
    join public.permissions perm on perm.key = rp.permission_key
    where p.id = p_user and p.is_active
  )
$$;

-- role_permissions FKs
alter table public.role_permissions add constraint role_permissions_role_fkey
  foreign key (role) references public.roles(key) on delete cascade;
alter table public.role_permissions add constraint role_permissions_permission_key_fkey
  foreign key (permission_key) references public.permissions(key) on delete restrict;
alter table public.user_permissions add constraint user_permissions_permission_key_fkey
  foreign key (permission_key) references public.permissions(key) on delete restrict;

-- RLS
create policy roles_select_admin on public.roles for select to authenticated using (public.is_admin());
create policy roles_insert_admin on public.roles for insert to authenticated with check (public.is_admin());
create policy roles_update_admin on public.roles for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy roles_delete_admin on public.roles for delete to authenticated using (public.is_admin() and not is_system);
create policy permissions_select_admin on public.permissions for select to authenticated using (public.is_admin());

-- audit allowlist : étendre
create or replace function public.log_audit_event(p_action text, p_resource_type text, p_resource_id text default null, p_metadata jsonb default '{}'::jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_action not in ('update','module_enable','module_disable','role_change','permission_grant','permission_revoke','role_create','role_update','role_activate','role_deactivate','role_permission_add','role_permission_remove','user_role_change') then
    raise exception 'Action audit non autorisee';
  end if;
  insert into public.audit_events (actor_id, action, resource_type, resource_id, metadata)
  values (auth.uid(), p_action, p_resource_type, p_resource_id, coalesce(p_metadata, '{}'::jsonb));
end; $$;

-- profiles.role : app_role enum -> text + FK roles.key ; app_role supprimé.
alter table public.profiles alter column role drop default;
alter table public.profiles alter column role type text using role::text;
alter table public.profiles alter column role set default 'operator';
alter table public.profiles add constraint profiles_role_fkey foreign key (role) references public.roles(key);
drop type public.app_role;

grant execute on function public.has_permission(uuid, text) to authenticated;

-- Défauts role_permissions (manager/operator ; admin a tout via has_permission)
insert into public.role_permissions (role, permission_key, granted) values
  ('manager','dashboard.view',true),('manager','users.view',true),('manager','roles.read',true),('manager','permissions.read',true),
  ('operator','dashboard.view',true)
on conflict (role, permission_key) do update set granted = true;

-- RLS permission-based
drop policy if exists profiles_update_admin on public.profiles;
create policy profiles_update_admin on public.profiles for update to authenticated
  using (public.has_permission(auth.uid(), 'users.manage')) with check (public.has_permission(auth.uid(), 'users.manage'));
drop policy if exists roles_select_admin on public.roles;
create policy roles_select_admin on public.roles for select to authenticated using (public.has_permission(auth.uid(), 'roles.manage'));
drop policy if exists roles_insert_admin on public.roles;
create policy roles_insert_admin on public.roles for insert to authenticated with check (public.has_permission(auth.uid(), 'roles.manage'));
drop policy if exists roles_update_admin on public.roles;
create policy roles_update_admin on public.roles for update to authenticated using (public.has_permission(auth.uid(), 'roles.manage')) with check (public.has_permission(auth.uid(), 'roles.manage'));
drop policy if exists roles_delete_admin on public.roles;
create policy roles_delete_admin on public.roles for delete to authenticated using (public.has_permission(auth.uid(), 'roles.manage') and not is_system);
drop policy if exists permissions_select_admin on public.permissions;
create policy permissions_select_admin on public.permissions for select to authenticated using (public.has_permission(auth.uid(), 'permissions.read'));
drop policy if exists role_permissions_select_admin on public.role_permissions;
create policy role_permissions_select_admin on public.role_permissions for select to authenticated using (public.has_permission(auth.uid(), 'roles.manage'));
drop policy if exists role_permissions_insert_admin on public.role_permissions;
create policy role_permissions_insert_admin on public.role_permissions for insert to authenticated with check (public.has_permission(auth.uid(), 'roles.manage'));
drop policy if exists role_permissions_update_admin on public.role_permissions;
create policy role_permissions_update_admin on public.role_permissions for update to authenticated using (public.has_permission(auth.uid(), 'roles.manage')) with check (public.has_permission(auth.uid(), 'roles.manage'));

-- set_role_permissions : has_permission(roles.manage)
create or replace function public.set_role_permissions(p_role_key text, p_permission_keys text[])
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_permission(auth.uid(), 'roles.manage') then raise exception 'Acces refuse'; end if;
  if not exists (select 1 from public.roles where key = p_role_key) then raise exception 'Role introuvable'; end if;
  if exists (select 1 from unnest(p_permission_keys) k where not exists (select 1 from public.permissions p where p.key = k)) then raise exception 'Permission invalide'; end if;
  delete from public.role_permissions rp where rp.role = p_role_key and rp.permission_key <> all (coalesce(p_permission_keys, array[]::text[]));
  insert into public.role_permissions (role, permission_key, granted, granted_by, granted_at)
  select p_role_key, k, true, auth.uid(), now() from unnest(coalesce(p_permission_keys, array[]::text[])) k
  on conflict (role, permission_key) do update set granted = true, granted_by = auth.uid(), granted_at = now();
end; $$;
