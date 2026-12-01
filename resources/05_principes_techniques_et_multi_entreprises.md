# Principes techniques et multi-entreprises de SOCLE

> **Statut** : document de principe
> **Date** : 2026-12-01

## 1. Environnements indépendants

- Une entreprise = une instance indépendante (base, config, stockage, secrets).
- Données, fichiers, logs, configurations : isolés par instance.
- Aucune navigation inter-client.

## 2. Isolation des données

- RLS / contrôle d’accès par utilisateur, instance, rôle.
- Aucune donnée d’une instance accessible depuis une autre.

## 3. Modules par instance

- Modules activables/désactivables selon instance.
- Désactivation sans corruption des données.

## 4. Permissions

- Vérification serveur (auth + permissions).
- Rôles et permissions configurables.

## 5. Traçabilité

- Audit des actions sensibles.
- RPC d’audit avec actions allowlist.

## 6. Évolutivité

- Extensions isolées (niveau C).
- Pas de fork caché du cœur.

## 7. Respect de l’existant

- Ne pas décider arbitrairement une nouvelle architecture technique.
- Documenter les principes en respectant le socle déjà présent dans le dépôt.

## 8. Points à valider

- Granularité permissions (RBAC simple/avancé/ABAC).
- Stratégie de provisioning/migrations multi-instance.
- Mode hors-ligne, notifications, politique d’audit.

## 9. Références

- `resources/architecture_fonctionnelle.md`
- `resources/securite.md`
- `resources/05_principes_architecture_et_evolution.md`
