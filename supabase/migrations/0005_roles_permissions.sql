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
