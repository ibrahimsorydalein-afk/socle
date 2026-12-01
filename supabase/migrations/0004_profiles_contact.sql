-- 0004 — Fiche utilisateur complète : contact + organisation
-- Champs optionnels renseignés par un administrateur (garde privilège inchangée).

alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists job_title text;
alter table public.profiles add column if not exists department text;
