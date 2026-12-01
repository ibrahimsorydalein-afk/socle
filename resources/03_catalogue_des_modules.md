# Catalogue des modules de SOCLE

> **Statut** : catalogue fonctionnel (niveaux A / B / C)
> **Date** : 2026-12-01

## 1. Méthodologie

Pour chaque module :

1. Objectif.
2. Problème résolu.
3. Fonctionnalités principales.
4. Utilisateurs concernés.
5. Informations gérées.
6. Interactions avec les autres modules.
7. Priorité : Existant / Prioritaire / À confirmer / Futur.

## 2. Modules transversaux (Niveau A)

| ID | Module | Objectif | Problème | Priorité |
|---|---|---|---|---|
| A-001 | Documents et archives | Centraliser, classer, retrouver documents | Dispersion papier/Excel, perte de versions | Haute |
| A-002 | Demandes et circuits de validation | Standardiser demandes et validations | Validations orales, pas de trace | Haute |
| A-003 | Registres et formulaires | Remplacer registres papier/Excel | Saisie incohérente | Moyenne-Haute |
| A-004 | Incidents et tâches | Déclarer, assigner, suivre | Incidents non tracés | Moyenne |
| A-005 | Notifications | Informer des événements | Informations critiques manquées | Haute (socle transverse) |
| A-006 | Rapports et tableaux de bord | Vue synthétique / indicateurs | Décisions sur info incomplète | Moyenne |
| A-007 | Historique et audit | Tracer actions sensibles | Impossible de savoir qui/quoi/quand | Haute |

## 3. Modules sectoriels (Niveau B)

| ID | Module | Domaine | Statut | Priorité |
|---|---|---|---|---|
| B-001 | Transport et logistique | Opérations transport | À rechercher | Haute (premier domaine d’exploration) |
| B-002 | Transport de carburant | Spécifique carburant | À rechercher | Haute (découverte, MVP à valider) |
| B-003 | Distribution et stocks | Stocks/mouvements | Candidat | Moyenne |
| B-004 | Gestion du personnel / RH | RH | Candidat | Moyenne |

## 4. Extensions (Niveau C)

| ID | Module | Statut | Priorité |
|---|---|---|---|
| C-001 | Extensions client | Candidat (mécanisme) | Au cas par cas |

## 5. Statuts

- **Validé** : confirmé par le fondateur / besoin client documenté.
- **Candidat** : cohérent avec la vision, non approuvé.
- **À rechercher** : besoin potentiel, enquête terrain préalable.

## 6. Notes de cohérence

- Aucun module métier n’est activé en Phase 1 : toutes les flags sont `false`.
- A-001 reste **Candidat** : aucun code produit tant que `resources/validation_cas_reel.md` n’est pas rempli.

## 7. Références

- `resources/01_catalogue_fonctionnel_socle.md`
- `resources/modules.md`
- `resources/architecture_fonctionnelle.md`
