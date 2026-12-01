-- 0002 — Blocage de l'élévation de privilèges via l'API REST directe
-- La policy profiles_update_self autorisait la modification de role/is_active.
-- Une Server Action ne suffit pas : un client peut appeler PostgREST directement.

create or replace function public.guard_profile_privileged_fields()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin()
     and (
       new.role is distinct from old.role
       or new.is_active is distinct from old.is_active
     ) then
    raise exception 'Champs privilegies non modifiables par cet utilisateur';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_guard_privileged_fields on public.profiles;
create trigger profiles_guard_privileged_fields
before update on public.profiles
for each row execute function public.guard_profile_privileged_fields();

-- Audit : refuser les actions arbitraires envoyees par un client authentifie.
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
  if p_action not in ('update', 'module_enable', 'module_disable', 'role_change') then
    raise exception 'Action audit non autorisee';
  end if;

  insert into public.audit_events (actor_id, action, resource_type, resource_id, metadata)
  values (auth.uid(), p_action, p_resource_type, p_resource_id, coalesce(p_metadata, '{}'::jsonb));
end;
$$;
