-- 0006 FMS MODULE 2 — camions-citernes (hydrocarbure) 
-- socle-validate-module : mode flexible, NON `VALIDÉ`, `module_flags` OFF, non prod, `validation_cas_reel` à renseigner.
-- `socle-supabase`, `socle-security-review`, `has_permission`, RLS, audit.

create table if not exists public.fms_citernes (
  id uuid primary key default gen_random_uuid(),
  numero text, capacite_totale numeric, nombre_compartiments int, equipements text, conformite text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), archived_at timestamptz
);

create table if not exists public.fms_camions (
  id uuid primary key default gen_random_uuid(),
  identifiant_interne text, immatriculation text, numero_chassis text, marque text, modele text, annee_fabrication int,
  type_vehicule text, type_carburant text, capacite_reservoir numeric, kilometrage_actuel numeric not null default 0,
  date_mise_en_circulation date, pays_immatriculation text, agence_id uuid, fms_citerne_id uuid references public.fms_citernes(id) on delete set null,
  statut text not null default 'disponible'
    check (statut in ('disponible','affecte_mission','en_mission','attente_maintenance','en_reparation','immobilise_administratif','immobilise_technique','hors_service')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), archived_at timestamptz
);

alter table public.fms_camions enable row level security;
alter table public.fms_citernes enable row level security;

create trigger fms_camions_set_updated_at before update on public.fms_camions for each row execute function public.set_updated_at();
create trigger fms_citernes_set_updated_at before update on public.fms_citernes for each row execute function public.set_updated_at();

-- RLS has_permission
create policy fms_camions_select on public.fms_camions for select to authenticated using (public.has_permission(auth.uid(),'fms.camions.view') and archived_at is null);
create policy fms_camions_insert on public.fms_camions for insert to authenticated with check (public.has_permission(auth.uid(),'fms.camions.create'));
create policy fms_camions_update on public.fms_camions for update to authenticated using (public.has_permission(auth.uid(),'fms.camions.update')) with check (public.has_permission(auth.uid(),'fms.camions.update'));
create policy fms_camions_delete on public.fms_camions for delete to authenticated using (public.has_permission(auth.uid(),'fms.camions.delete'));
create policy fms_citernes_select on public.fms_citernes for select to authenticated using (public.has_permission(auth.uid(),'fms.camions.view') and archived_at is null);
create policy fms_citernes_insert on public.fms_citernes for insert to authenticated with check (public.has_permission(auth.uid(),'fms.camions.create'));
create policy fms_citernes_update on public.fms_citernes for update to authenticated using (public.has_permission(auth.uid(),'fms.camions.update')) with check (public.has_permission(auth.uid(),'fms.camions.update'));
create policy fms_citernes_delete on public.fms_citernes for delete to authenticated using (public.has_permission(auth.uid(),'fms.camions.delete'));

-- permissions FMS
insert into public.permissions (key,name,resource,action,description) values
  ('fms.camions.view','Voir camions','fms_camions','view','FMS'),
  ('fms.camions.create','Créer camion','fms_camions','create','FMS'),
  ('fms.camions.update','Modifier camion','fms_camions','update','FMS'),
  ('fms.camions.delete','Supprimer/archiver camion','fms_camions','delete','FMS'),
  ('fms.camions.manage','Gérer camions','fms_camions','manage','FMS')
on conflict (key) do nothing;

-- module OFF
insert into public.module_flags (key,enabled) values ('B-002', false) on conflict (key) do nothing;
