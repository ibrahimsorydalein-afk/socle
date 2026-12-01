# Principes d’architecture et évolution de SOCLE

> **Statut** : document de principe
> **Date** : 2026-12-01

## 1. Architecture cible

- Socle commun : authentification, utilisateurs, rôles, permissions, configuration, audit, notifications, shell UI.
- Modules A/B : entités, écrans, actions, règles, validations, rapports propres au domaine.
- Extensions C : règles métier non généralisables, intégrations spécifiques, workflows clients.

## 2. Principes

1. Plateforme commune.
2. Modules.
3. Configuration avant code.
4. Extension isolée.
5. Isolation des données.
6. Traçabilité.

## 3. Évolution

- Processus de release à définir.
- Propagation maîtrisée des évolutions du cœur.
- Ajout de modules sans refonte majeure.

## 4. Points à valider

- Granularité permissions.
- Stratégie multi-instance : provisioning, mises à jour, migrations.
- Mode hors-ligne.

## 5. Références

- `resources/05_principes_techniques_et_multi_entreprises.md`
- `resources/architecture_fonctionnelle.md`
