# Fiche — Essence du produit

> **Statut** : référence v0.1
> **Date** : 2026-12-01
> **Domaine** : produit / stratégie
> **Source** : `resources/vision_produit.md`, `resources/architecture_fonctionnelle.md`, `resources/modules.md`

## 1. L’essence en une phrase

**Socle est une plateforme modulaire qui digitalise progressivement les procédures manuelles des entreprises, avec une base commune réutilisable et des modules activables selon les besoins.**

## 2. Le problème

Les entreprises pilotes gèrent encore des procédures critiques de façon dispersée :

- documents papier, WhatsApp, fichiers locaux ;
- validations orales sans trace fiable ;
- historique incomplet : impossible de prouver qui a fait quoi, quand et avec quelle validation ;
- outils génériques mal adaptés aux processus locaux.

## 3. L’objectif

- Digitaliser **un besoin réel à la fois**, pas un ERP monolithique.
- Réutiliser un **socle commun** au lieu de reconstruire un logiciel par client.
- Garantir l’**isolation** des données et configurations par client.
- Rendre les processus **traçables** : actions, validations, documents, historique.
- Permettre l’**extension** (module sectoriel ou spécifique client) sans contaminer le cœur.

## 4. Les particularités de Socle

| Particularité | Conséquence concrète |
|---|---|
| Modulaire A/B/C | Chaque fonctionnalité doit trouver sa place : transversal (A), sectoriel (B), spécifique client (C) |
| Instance indépendante par client | Données, secrets, stockage et backups séparés par client |
| Configuration avant code | Les règles variables se paramètrent ; le cœur reste générique |
| Traçabilité | Les actions sensibles produisent un audit exploitable |
| Mobile-first / terrain | Interface claire, touch targets ≥ 44 px, connexion faible prise en compte |
| Premier domaine : transport de carburant | Domaine d’étude et de test, **pas** une limite du produit |
| Contexte local | Guinée / sous-région (hypothèse), français, contraintes réelles à confirmer |

## 5. Ce que Socle n’est pas

- Pas un ERP monolithique couvrant tous les métiers dès le départ.
- Pas un produit figé sur le transport de carburant.
- Pas un dépôt de code spécifique client dans le cœur générique.
- Pas une promesse d’intégrations externes (paiement, SMS, ERP, comptabilité) avant validation.
- Pas un multi-tenant mutualisé par défaut : la cible documentée est l’instance indépendante.

## 6. Proposition de valeur par acteur

| Acteur | Ce qu’il gagne |
|---|---|
| Fondateur / décideur | Vue fiable sur l’activité, preuves de validation, adoption progressive |
| Admin entreprise | Utilisateurs, rôles, modules et paramètres maîtrisés |
| Responsable opérationnel | Suivi des opérations, validations, rapports |
| Agent terrain | Saisie simple sur mobile, moins de papier et d’allers-retours |
| Équipe Socle | Base réutilisable, déploiement et extension maîtrisés |

## 7. Les 7 questions avant d’accepter une fonctionnalité

1. **Problème** : quel processus manuel ou douleur réelle est adressé ?
2. **Niveau** : A (transversal), B (sectoriel) ou C (spécifique client) ?
3. **Réutilisabilité** : combien de clients/secteurs sont concernés ?
4. **Valeur** : gain de temps, réduction d’erreur, traçabilité, conformité ou contrôle ?
5. **Complexité** : coût de développement, maintenance, support, formation ?
6. **Dépendances** : modules, données, permissions, intégrations nécessaires ?
7. **Alternative** : une configuration d’un module existant suffit-elle ?

## 8. Signaux d’alerte produit

- On code une fonctionnalité uniquement parce qu’elle est au catalogue.
- On ajoute une règle spécifique client dans le cœur.
- On promet une intégration non validée.
- On complexifie le modèle de permissions avant d’avoir un cas réel.
- On généralise une particularité d’un seul client sans preuve de réutilisation.

## 9. Indicateurs de succès (à valider)

- Un client pilote utilise un flux réel de bout en bout.
- Les validations sont tracées et consultables.
- Le temps de traitement d’un processus manuel diminue.
- Les erreurs/pertes de documents diminuent.
- Un nouveau module A réutilise le socle sans refonte.

## 10. Pitch de travail (à valider)

> « Socle digitalise les procédures qui coûtent cher à votre entreprise, une brique à la fois : documents, validations, registres, incidents. Vous activez seulement ce dont vous avez besoin, vos données restent isolées, et chaque action importante laisse une trace. »
