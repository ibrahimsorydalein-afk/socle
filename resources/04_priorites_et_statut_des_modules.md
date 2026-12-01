# Priorités et statut des modules

> **Statut** : document de priorisation
> **Date** : 2026-12-01

## 1. Méthode

Les fonctionnalités sont classées en quatre catégories :

1. **Existant** : fonctionnalité déjà présente dans le projet.
2. **Prioritaire** : fonctionnalité à étudier et développer en premier.
3. **À confirmer** : besoin à vérifier auprès des utilisateurs avant développement.
4. **Futur** : fonctionnalité prévue pour une évolution ultérieure.

## 2. Première proposition de priorisation

### Priorité 1 — Première couverture fonctionnelle

- Tableau de bord.
- Clients et partenaires.
- Fournisseurs.
- Commandes.
- Contrats.
- Opérations.
- Planification.
- Gestion de flotte.
- Chauffeurs.
- Documents.
- Dépenses.
- Facturation.
- Notifications.
- Circuits de validation.
- Rapports de base.

### Priorité 2 — Approfondissement métier

- Maintenance.
- Stocks.
- Achats.
- Sécurité.
- Gestion pétrolière.
- Livraisons détaillées.
- Rapports avancés.
- Gestion RH avancée.

### Priorité 3 — Extensions futures

- Géolocalisation GPS.
- Suivi temps réel.
- Applications mobiles.
- Portail client.
- Intégrations GPS.
- Automatisations.
- Intégrations comptables.
- Connecteurs externes.

## 3. Statut actuel des modules

| Module | Niveau | Statut | Priorité |
|---|---|---|---|
| A-001 … A-007 | Transversal | Candidat | Haute à Moyenne |
| B-001 … B-004 | Sectoriel | Candidat / À rechercher | Haute à Moyenne |
| C-001 | Extension client | Candidat (mécanisme) | Au cas par cas |

**Aucun module métier n’est activé en Phase 1** : toutes les feature flags sont `false`. A-001 reste **Candidat** jusqu’à validation du cas réel.

## 4. Points de vigilance

- Ces priorités sont des **propositions de travail**, pas des besoins validés par une entreprise cliente.
- Le transport de carburant (B-002) est prioritaire pour la découverte, mais son MVP dépend de l’enquête terrain.

## 5. Références

- `resources/01_catalogue_fonctionnel_socle.md`
- `resources/modules.md`
- `resources/00_essence_du_projet.md`

## Context combiné FMS priorisé (ajout)

**Prioriser FMS hydrocarbure (`resources/11_fms_hydrocarbure.md`) + socle SOCLE.** `FMS` = module sectoriel, pas remplacement. **Aucun module activé sans `socle-validate-module` + `validation_cas_reel`.** 
