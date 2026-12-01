-- Données de développement — sans donnée réelle de client.
--Appliquer APRÈS 0001_phase1.sql sur un projet Supabase de développement.

update public.instance_settings
set instance_name = 'Socle — Développement',
    contact_email = 'dev@example.invalid',
    locale = 'fr-GN'
where id = 1;

-- Les modules restent TOUS désactivés : aucun cas réel n'a validé A-001.
update public.module_flags set enabled = false;

-- Comptes de test : créer les utilisateurs depuis Supabase Auth (Dashboard → Auth → Users),
-- puis attribuer un rôle avec :
--   update public.profiles set role = 'admin' where full_name = 'Admin Dev';
--   update public.profiles set role = 'manager' where full_name = 'Responsable Dev';
--   update public.profiles set role = 'operator' where full_name = 'Opérateur Dev';
--
-- Ne jamais mettre de mot de passe réel ni de donnée client dans ce fichier.
