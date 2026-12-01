# Règles pour les agents IA — SOCLE

> **Statut** : règle opérationnelle
> **Date** : 2026-12-01

## 1. Avant toute intervention

- Lire les documents fondateurs (`00_essence_du_projet.md`, `01_identite_et_positionnement.md`, `01_catalogue_fonctionnel_socle.md`, `02_identite_visuelle_et_design_system.md`).
- Consulter le catalogue fonctionnel avant toute création de menu/fonctionnalité.
- Vérifier les décisions déjà prises.
- Respecter la vision officielle du projet.

## 2. Règles

1. Ne pas inventer de modules sans validation.
2. Ne pas supprimer une fonctionnalité prévue pour le futur sans justification.
3. Respecter l’identité visuelle.
4. Réutiliser les composants communs.
5. Préserver la sécurité et les permissions.
6. Ne pas modifier les règles métier sans justification.
7. Vérifier les dépendances entre modules.
8. Distinguer prototype visuel / fonctionnalité réelle.
9. Vérifier tests / build après toute modification de code.
10. Signaler les informations manquantes au lieu d’inventer.
11. Ne pas recommencer une architecture sans nécessité.
12. Consulter l’existant avant toute réécriture.

## 3. Gestion des conflits

- En cas de contradiction entre ancienne hypothèse et décision validée récemment : signaler le conflit avant toute modification.

## 4. Références

- `resources/README_SCOLE_DOCUMENTATION.md`
- `AGENTS.md`

## Contexte combiné SOCLE + FMS (ajout)

- **Priorité FMS hydrocarbure** mais **ne pas réduire le socle SOCLE.** FMS **module sectoriel**, pas remplacement stack (`resources/11_fms_hydrocarbure.md`).
- **DA HYBRID PREMIUM — D inchangée + renforcée** ; tokens, Inter, FR, responsive, WCAG, no-nested, tableaux, sidebar ; pas hex dur.
- **Sécurité : permission-based** `can()`/`has_permission`, RLS, `roles`+`permissions`, `is_admin`, trigger, audit, `getUser`, Zod, service key serveur. FMS **RG01-RG12**.
- **Pas de module FMS sans `socle-validate-module` + `validation_cas_reel` + flag + RLS.**
