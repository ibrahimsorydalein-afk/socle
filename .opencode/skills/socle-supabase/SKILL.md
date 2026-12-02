---
name: Socle Supabase
description: Utiliser pour toute proposition de schéma, migration SQL, politique RLS, policy de stockage ou regénération de types Supabase sur Socle. Vérifie isolation par instance, RLS, audit et conformité avec les conventions de données avant d'écrire du SQL.
---

# Socle Supabase

## Quand utiliser

- Nouvelle table, colonne, relation ou migration.
- Écriture ou revue de policies RLS / stockage.
- Ajout d’un bucket, de fichiers, d’un événement d’audit.
- Regénération des types (`pnpm types:supabase`).

## Pré-condition

Le module métier doit être **Validé** par un cas réel (voir `socle-validate-module`). Aucune table métier ne doit être créée pour un module « Candidat », **SAUF** mode flexible `socle-validate-module` : l’utilisateur fournit une spécification détaillée + demande l’implémentation + recherche en ligne faite, **sans** marquer `VALIDÉ`, **sans** `module_flags` ON, **non prod**, `validation_cas_reel` à renseigner, `socle-supabase`+`socle-security-review` inchangées.

## Étapes

1. Lire `resources/specialisations/06-donnees-supabase-rls.md`, `resources/architecture_fonctionnelle.md` et `resources/securite.md`.
2. Confirmer le modèle d’isolation : une instance / un client = DB, stockage, secrets, backups séparés.
3. Proposer le schéma en respectant les conventions ci-dessous.
4. Écrire la RLS **avant** toute utilisation de la table.
5. Prévoir les policies de stockage si des fichiers sont impliqués.
6. Prévoir les événements d’audit pour les actions sensibles.
7. Régénérer les types et vérifier la migration sur staging.

## Conventions de schéma

- Table : `snake_case`, pluriel (ex. `documents`, `document_versions`).
- PK : `id uuid primary key default gen_random_uuid()`.
- Horodatage : `created_at timestamptz not null default now()`, `updated_at`.
- Auteur : `created_by uuid references auth.users(id)`.
- Suppression : préférer `archived_at` / statut à une suppression physique.
- Statuts : enum ou table de référence, valeurs explicites.
- Audit : table `audit_events` — acteur, action, ressource, diff, date, instance, origine.
- Ne pas exposer `auth.users` : passer par `profiles`.

## RLS — obligatoire

- `alter table … enable row level security;`
- Policies distinctes pour `select`, `insert`, `update`, `delete`.
- `auth.uid()` pour l’acteur ; jamais une valeur fournie par le client.
- Vérification de l’appartenance à l’instance / organisation.
- Aucune `using (true)` sans justification documentée.
- Test avec au moins deux rôles + un test inter-instance (doit échouer).
- La RLS est une barrière, pas un substitut à l’autorisation applicative.

## Stockage

- Buckets séparés par usage (documents, avatars, exports).
- Policies alignées sur les permissions métier.
- Vérifier MIME, taille, extension, nom ; pas de chemin exécutable.
- URLs signées à durée limitée pour les fichiers privés.

## Migrations

- Versionnées dans `supabase/migrations/`, une migration = un changement compréhensible.
- Pas de modification manuelle non tracée en production.
- Migrations destructives : documenter et prévoir un retour.
- `service_role` reste `server-only` ; ne jamais l’utiliser pour contourner la RLS dans les tests d’autorisation.

## Sortie attendue

```md
## Proposition Supabase
- Pré-condition module : Validé / non validé
- Tables / colonnes : …
- RLS : policies select/insert/update/delete …
- Stockage : buckets et policies …
- Audit : événements tracés …
- Migration : fichier versionné, stratégie de retour …
- Tests : deux rôles + inter-instance …
- Commandes : pnpm types:supabase …
```
