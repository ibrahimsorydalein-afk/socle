# Fiche — Données, Supabase et RLS

> **Statut** : référence v0.1 (cible, non implémentée)
> **Date** : 2026-12-01
> **Domaine** : données / Supabase
> **Source** : `resources/securite.md`, `resources/architecture_fonctionnelle.md`

> Aucune table métier n’existe encore. Cette fiche fixe les règles à respecter dès la première migration.

## 1. Principes

- **Instance indépendante par client** : chaque instance a sa DB, son stockage, ses secrets, ses backups.
- **RLS par défaut** : toute table métier a la RLS activée avant d’être utilisée.
- **Moindre privilège** : la clé `service_role` reste serveur (`server-only`), jamais dans le navigateur.
- **Isolation vérifiée** : une ressource n’est jamais accessible uniquement par son ID.
- **Traçabilité** : les actions sensibles produisent un événement d’audit.

## 2. Conventions de schéma

| Élément | Convention |
|---|---|
| Nom de table | `snake_case`, au pluriel (ex. `documents`, `document_versions`) |
| Clé primaire | `id uuid primary key default gen_random_uuid()` |
| Horodatage | `created_at timestamptz not null default now()`, `updated_at` |
| Auteur | `created_by uuid references auth.users(id)` |
| Suppression | Préférer `archived_at` / statut à une suppression physique |
| Statuts | Enum ou table de référence, valeurs explicites |
| Audit | Table dédiée (`audit_events`) : acteur, action, ressource, diff, date |

Ne pas exposer `auth.users` directement : utiliser un profil (`profiles`) relié à `auth.users`.

## 3. RLS — checklist obligatoire

- [ ] `alter table … enable row level security;`
- [ ] Policies distinctes pour `select`, `insert`, `update`, `delete`.
- [ ] Aucune policy `using (true)` sans justification documentée.
- [ ] `auth.uid()` utilisé pour l’acteur, jamais une valeur fournie par le client.
- [ ] Vérification de l’appartenance à l’instance/organisation.
- [ ] Test avec au moins deux utilisateurs de rôles différents.
- [ ] Test d’accès inter-instance (doit échouer).
- [ ] RLS testée après chaque migration.

## 4. Anti-IDOR

Pour toute ressource par ID :

1. Récupérer l’utilisateur (`getUser()`).
2. Vérifier son rôle/permission.
3. Vérifier que la ressource appartient à son périmètre.
4. Ne jamais se contenter de `select … where id = $1` sans contrôle.

La RLS est une barrière, **pas** un substitut à l’autorisation applicative.

## 5. Migrations

- Versionnées dans `supabase/migrations/`.
- Une migration = un changement compréhensible.
- Jamais de modification manuelle en production sans trace.
- Documenter les migrations destructives et prévoir un plan de retour.
- Régénérer les types après migration : `pnpm types:supabase`.

## 6. Stockage de fichiers

- Buckets séparés par usage (documents, avatars, exports).
- Policies de stockage alignées sur les permissions métier.
- Vérifier type MIME, taille, extension, nom.
- Ne pas stocker dans un chemin exécutable.
- Préférer des URLs signées et une durée limitée.

## 7. Audit

Événements à tracer : connexion sensible, création/modification/suppression, changement de statut, validation, export, changement de permission/config.

Champs minimum : qui, quoi, quand, sur quel objet, ancienne/nouvelle valeur (ou diff), instance, origine.

## 8. Backups

- Automatiques, chiffrés, stockés séparément.
- Restauration testée et documentée.
- Rétention définie.
- Procédure d’export/suppression en cas de départ client.

## 9. Checklist avant la première table métier

- [ ] Modèle de données validé par un cas réel.
- [ ] RLS écrite et testée avec deux rôles.
- [ ] Types générés.
- [ ] Policies de stockage si fichiers.
- [ ] Audit prévu pour les actions sensibles.
- [ ] Migration versionnée.
- [ ] Journal mis à jour.

## 10. Points à valider

- [ ] Modèle exact instance/client (table `organizations` ?).
- [ ] Granularité des rôles/permissions (RBAC simple ou avancé).
- [ ] Politique de rétention et d’archivage.
- [ ] Stratégie de migrations multi-instance.
