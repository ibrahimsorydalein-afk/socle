-- 0008 — Durcissement sécurité (audit + exécution des fonctions internes)
-- Constats corrigés :
--  1) `anon` pouvait exécuter `log_audit_event` (forge d'entrées d'audit sans authentification).
--  2) `anon` pouvait exécuter `has_permission` / `is_admin` (fonctions internes).
--  3) Tout utilisateur authentifié pouvait appeler `log_audit_event` et forger une action
--     de l'allowlist (fausse trace RG09).
-- Correctif : l'audit n'est plus écrivable par les clients ; il passe par une fonction
-- réservée au `service_role` (serveur) ou par les fonctions SECURITY DEFINER internes.

-- 1) Fonctions internes : plus d'exécution anonyme / publique.
revoke all on function public.has_permission(uuid, text) from public, anon;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.has_permission(uuid, text) to authenticated;

-- 2) Audit : plus d'écriture client (anon + authenticated).
revoke all on function public.log_audit_event(text, text, text, jsonb) from public, anon, authenticated;

-- 3) Variante serveur avec acteur explicite, réservée au service_role.
create or replace function public.log_audit_event_as(
  p_actor uuid,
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
  if p_actor is null then
    raise exception 'Acteur requis';
  end if;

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
  values (p_actor, p_action, p_resource_type, p_resource_id, coalesce(p_metadata, '{}'::jsonb));
end;
$$;

revoke all on function public.log_audit_event_as(uuid, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.log_audit_event_as(uuid, text, text, text, jsonb) to service_role;
