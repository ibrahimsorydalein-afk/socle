-- 0007 FMS MODULE 2 — affectation citerne ↔ camion (historique) + statuts citerne
-- socle-validate-module : mode flexible, NON `VALIDÉ`, `module_flags` OFF, non prod.
-- `socle-supabase`, `socle-security-review`, `has_permission`, RLS, audit.

begin;

-- 1) Champs citerne (statut, identification, pays, mise en service)
alter table public.fms_citernes add column if not exists statut text not null default 'disponible';
alter table public.fms_citernes add column if not exists numero_serie text;
alter table public.fms_citernes add column if not exists pays_immatriculation text;
alter table public.fms_citernes add column if not exists date_mise_en_service date;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'fms_citernes_statut_check'
      and conrelid = 'public.fms_citernes'::regclass
  ) then
    alter table public.fms_citernes
      add constraint fms_citernes_statut_check
      check (statut in ('disponible','montee','en_maintenance','immobilisee','hors_service'));
  end if;
end $$;

-- 2) Historique des affectations citerne ↔ camion
-- Une ligne = une période de montage. `date_fin null` = affectation active.
create table if not exists public.fms_citerne_affectations (
  id uuid primary key default gen_random_uuid(),
  citerne_id uuid not null references public.fms_citernes(id) on delete restrict,
  camion_id uuid not null references public.fms_camions(id) on delete restrict,
  date_debut timestamptz not null default now(),
  date_fin timestamptz,
  motif text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists fms_citerne_affectations_citerne_idx
  on public.fms_citerne_affectations (citerne_id);
create index if not exists fms_citerne_affectations_camion_idx
  on public.fms_citerne_affectations (camion_id);

-- Une seule affectation active par citerne et par camion.
create unique index if not exists fms_citerne_affectations_active_citerne
  on public.fms_citerne_affectations (citerne_id) where date_fin is null;
create unique index if not exists fms_citerne_affectations_active_camion
  on public.fms_citerne_affectations (camion_id) where date_fin is null;

alter table public.fms_citerne_affectations enable row level security;

-- Lecture par les personnes qui voient les camions ou les citernes.
drop policy if exists fms_citerne_affectations_select on public.fms_citerne_affectations;
create policy fms_citerne_affectations_select on public.fms_citerne_affectations
  for select to authenticated
  using (
    public.has_permission(auth.uid(), 'fms.camions.view')
    or public.has_permission(auth.uid(), 'fms.citernes.view')
  );

-- Aucune policy insert/update/delete : la table est écrite uniquement par le
-- trigger et la fonction SECURITY DEFINER ci-dessous (pas de write REST direct).

-- 3) Synchronisation automatique fms_camions.fms_citerne_id -> historique
create or replace function public.fms_sync_citerne_affectation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Rien ne change sur le lien : ne rien faire.
  if tg_op = 'UPDATE' and new.fms_citerne_id is not distinct from old.fms_citerne_id then
    return new;
  end if;

  -- Clôture l'affectation active du camion.
  update public.fms_citerne_affectations
     set date_fin = now()
   where camion_id = new.id and date_fin is null;

  -- Statut de la citerne démontée.
  if tg_op = 'UPDATE' and old.fms_citerne_id is not null then
    update public.fms_citernes
       set statut = 'disponible'
     where id = old.fms_citerne_id and statut = 'montee';
  end if;

  if new.fms_citerne_id is not null then
    -- Statut de la citerne montée (sans écraser une maintenance/immobilisation).
    update public.fms_citernes
       set statut = 'montee'
     where id = new.fms_citerne_id and statut = 'disponible';

    insert into public.fms_citerne_affectations (citerne_id, camion_id, created_by)
    values (new.fms_citerne_id, new.id, auth.uid());
  end if;

  return new;
end;
$$;

drop trigger if exists fms_camions_sync_citerne_affectation on public.fms_camions;
create trigger fms_camions_sync_citerne_affectation
after insert or update of fms_citerne_id on public.fms_camions
for each row execute function public.fms_sync_citerne_affectation();

-- 4) Fonction d'affectation (atomique) : déplace la citerne si nécessaire.
create or replace function public.fms_affecter_citerne(
  p_citerne_id uuid,
  p_camion_id uuid,
  p_motif text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_permission(auth.uid(), 'fms.camions.update') then
    raise exception 'Accès refusé';
  end if;

  if p_camion_id is null then
    raise exception 'Camion requis';
  end if;

  perform 1 from public.fms_camions where id = p_camion_id and archived_at is null;
  if not found then
    raise exception 'Camion introuvable';
  end if;

  if p_citerne_id is not null then
    -- Le camion cible doit être ACTIF (opérationnel) et identifiable.
    -- Contrôle serveur : impossible de contourner en forgeant la requête.
    perform 1 from public.fms_camions
     where id = p_camion_id
       and statut in ('disponible','affecte_mission','en_mission')
       and (
         nullif(btrim(coalesce(immatriculation, '')), '') is not null
         or nullif(btrim(coalesce(identifiant_interne, '')), '') is not null
       );
    if not found then
      raise exception 'Camion non actif ou non identifié';
    end if;

    perform 1 from public.fms_citernes where id = p_citerne_id and archived_at is null;
    if not found then
      raise exception 'Citerne introuvable';
    end if;

    -- Le camion cible ne doit pas déjà porter une autre citerne.
    perform 1 from public.fms_camions
     where id = p_camion_id
       and fms_citerne_id is not null
       and fms_citerne_id <> p_citerne_id;
    if found then
      raise exception 'Ce camion a déjà une citerne';
    end if;

    -- Détache la citerne du camion qui la porte déjà (le trigger clôt l'historique).
    update public.fms_camions
       set fms_citerne_id = null
     where fms_citerne_id = p_citerne_id and id <> p_camion_id;
  end if;

  update public.fms_camions
     set fms_citerne_id = p_citerne_id
   where id = p_camion_id;

  -- Motif sur l'affectation active (créée par le trigger).
  update public.fms_citerne_affectations
     set motif = nullif(trim(p_motif), '')
   where camion_id = p_camion_id and date_fin is null;

  perform public.log_audit_event(
    'fms_citerne_affect',
    'fms_citernes',
    coalesce(p_citerne_id::text, p_camion_id::text),
    jsonb_build_object(
      'camion_id', p_camion_id,
      'citerne_id', p_citerne_id,
      'motif', nullif(trim(p_motif), '')
    )
  );
end;
$$;

revoke all on function public.fms_affecter_citerne(uuid, uuid, text) from public;
grant execute on function public.fms_affecter_citerne(uuid, uuid, text) to authenticated;

-- 4b) Archivage d'une citerne (soft delete, conserve l'historique)
create or replace function public.fms_archiver_citerne(p_citerne_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.has_permission(auth.uid(), 'fms.citernes.delete') then
    raise exception 'Accès refusé';
  end if;

  if p_citerne_id is null then
    raise exception 'Citerne requise';
  end if;

  perform 1 from public.fms_citernes where id = p_citerne_id and archived_at is null;
  if not found then
    raise exception 'Citerne introuvable';
  end if;

  -- Détache des camions (le trigger clôt l'affectation en cours).
  update public.fms_camions
     set fms_citerne_id = null
   where fms_citerne_id = p_citerne_id;

  update public.fms_citernes
     set archived_at = now()
   where id = p_citerne_id;

  perform public.log_audit_event(
    'fms_citerne_delete',
    'fms_citernes',
    p_citerne_id::text,
    jsonb_build_object('archived', true)
  );
end;
$$;

revoke all on function public.fms_archiver_citerne(uuid) from public;
grant execute on function public.fms_archiver_citerne(uuid) to authenticated;

-- 5) Réalignement du repo : permissions + RLS citernes (appliquées en base via API).
insert into public.permissions (key, name, resource, action, description) values
  ('fms.citernes.view',   'Voir citernes',      'fms_citernes', 'view',   'FMS'),
  ('fms.citernes.create', 'Créer citerne',       'fms_citernes', 'create', 'FMS'),
  ('fms.citernes.update', 'Modifier citerne',    'fms_citernes', 'update', 'FMS'),
  ('fms.citernes.delete', 'Supprimer citerne',   'fms_citernes', 'delete', 'FMS')
on conflict (key) do nothing;

insert into public.role_permissions (role, permission_key, granted, granted_by, granted_at) values
  ('admin', 'fms.citernes.view',   true, null, now()),
  ('admin', 'fms.citernes.create', true, null, now()),
  ('admin', 'fms.citernes.update', true, null, now()),
  ('admin', 'fms.citernes.delete', true, null, now())
on conflict (role, permission_key) do update set granted = true;

drop policy if exists fms_citernes_select on public.fms_citernes;
create policy fms_citernes_select on public.fms_citernes for select to authenticated
  using (public.has_permission(auth.uid(), 'fms.citernes.view') and archived_at is null);
drop policy if exists fms_citernes_insert on public.fms_citernes;
create policy fms_citernes_insert on public.fms_citernes for insert to authenticated
  with check (public.has_permission(auth.uid(), 'fms.citernes.create'));
drop policy if exists fms_citernes_update on public.fms_citernes;
create policy fms_citernes_update on public.fms_citernes for update to authenticated
  using (public.has_permission(auth.uid(), 'fms.citernes.update'))
  with check (public.has_permission(auth.uid(), 'fms.citernes.update'));
drop policy if exists fms_citernes_delete on public.fms_citernes;
create policy fms_citernes_delete on public.fms_citernes for delete to authenticated
  using (public.has_permission(auth.uid(), 'fms.citernes.delete'));

-- 6) Audit : actions citerne ajoutées à l'allowlist.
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
  if p_action not in (
    'update','module_enable','module_disable','role_change','permission_grant',
    'permission_revoke','role_create','role_update','role_activate','role_deactivate',
    'role_permission_add','role_permission_remove','user_role_change',
    'fms_camion_create','fms_camion_update','fms_camion_archive','fms_camion_delete',
    'fms_citerne_create','fms_citerne_update','fms_citerne_delete','fms_citerne_affect'
  ) then
    raise exception 'Action audit non autorisee';
  end if;
  insert into public.audit_events (actor_id, action, resource_type, resource_id, metadata)
  values (auth.uid(), p_action, p_resource_type, p_resource_id, coalesce(p_metadata, '{}'::jsonb));
end;
$$;

revoke all on function public.log_audit_event(text, text, text, jsonb) from public;
grant execute on function public.log_audit_event(text, text, text, jsonb) to authenticated;

-- 7) Backfill : transformer les liens existants en affectations actives.
insert into public.fms_citerne_affectations (citerne_id, camion_id, date_debut, created_by)
select c.fms_citerne_id, c.id, coalesce(c.created_at, now()), c.created_by
from public.fms_camions c
where c.fms_citerne_id is not null
  and c.archived_at is null
  and not exists (
    select 1 from public.fms_citerne_affectations a
    where a.camion_id = c.id and a.date_fin is null
  )
  and not exists (
    select 1 from public.fms_citerne_affectations a
    where a.citerne_id = c.fms_citerne_id and a.date_fin is null
  )
on conflict do nothing;

update public.fms_citernes t
   set statut = 'montee'
 where t.statut = 'disponible'
   and exists (
     select 1 from public.fms_camions c
     where c.fms_citerne_id = t.id and c.archived_at is null
   );

commit;
