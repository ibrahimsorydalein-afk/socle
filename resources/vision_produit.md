# Vision produit — Socle

> **Statut** : brouillon de référence v0.1  
> **Date** : 2026-11-29  
> **Nom du produit** : Socle (provisoire, susceptible de changer)

## 1. Vision

**Socle** est une plateforme modulaire de digitalisation des entreprises. Elle fournit une base logicielle commune sur laquelle chaque entreprise peut activer les modules dont elle a besoin, configurer ses règles, et faire évoluer ses outils numériques au fil de ses besoins.

Le transport de carburant est le **premier domaine d’étude et de test**, pas la limite du produit. La plateforme doit rester conçue pour accueillir d’autres secteurs sans refonte majeure.

## 2. Problème adressé

De nombreuses entreprises gèrent encore des procédures critiques de manière manuelle ou dispersée :

- documents papier ou fichiers non centralisés ;
- validations informelles (oral, WhatsApp, appels) sans trace fiable ;
- suivi incomplet des opérations, incidents, véhicules, stocks ou personnel ;
- perte d’historique et difficulté à prouver qui a fait quoi, quand, et avec quelle validation ;
- outils numériques génériques mal adaptés aux processus métier locaux.

**Hypothèse à valider** : ces problèmes sont suffisamment fréquents et coûteux pour justifier une digitalisation progressive, module par module.

## 3. Objectifs produit

- **Digitaliser progressivement** les procédures manuelles à forte valeur.
- **Réutiliser un socle commun** pour éviter de reconstruire un logiciel par client.
- **Permettre l’adoption sélective** : un client n’active que les modules utiles.
- **Garantir l’isolation** des données et des configurations par client.
- **Rendre les processus traçables** : actions, validations, documents, historiques.
- **Permettre l’extension** : ajouter un module sectoriel ou une extension spécifique sans contaminer le cœur.

## 4. Non-objectifs (pour l’instant)

- Ne pas construire un ERP monolithique couvrant tous les métiers dès le départ.
- Ne pas figer la plateforme autour du seul transport de carburant.
- Ne pas coder des extensions spécifiques client dans le cœur générique.
- Ne pas promettre des intégrations externes (paiement, SMS, ERP, comptabilité) avant validation du besoin et de la faisabilité.
- Ne pas optimiser prématurément pour une architecture multi-tenant mutualisée si le modèle retenu est l’instance indépendante.

## 5. Utilisateurs visés

| Utilisateur | Description | Statut |
|---|---|---|
| Fondateur / décideur client | Définit les besoins, valide les modules, suit les résultats | Hypothèse |
| Administrateur entreprise | Configure les utilisateurs, rôles, modules, paramètres | Hypothèse |
| Responsable opérationnel | Suit les opérations, valide des demandes, consulte les rapports | Hypothèse |
| Agent terrain / opérateur | Saisit des données, remonte des incidents, exécute des tâches | Hypothèse |
| Équipe Socle (produit/tech/support) | Déploie, configure, maintient, étend la plateforme | Hypothèse |

> Les rôles réels, leurs permissions et leurs workflows doivent être validés avec des entreprises pilotes.

## 6. Principes produit

1. **Modulaire par défaut** — toute fonctionnalité doit trouver sa place : socle, module A/B, ou extension C.
2. **Progressif** — commencer par un besoin réel validé, puis étendre.
3. **Traçable** — les actions importantes doivent laisser un historique exploitable.
4. **Configurable** — les règles métier varient selon les clients ; le cœur doit exposer des paramètres, pas des cas codés en dur.
5. **Isolé** — aucune fuite de données entre clients.
6. **Simple à adopter** — interface claire, mobile-first, adaptée à des contextes terrain.
7. **Réutilisable avant spécifique** — une extension client ne devient générique qu’après preuve de réutilisation.

## 7. Positionnement

- **Catégorie** : plateforme modulaire de digitalisation des processus d’entreprise.
- **Portée initiale** : Guinée / contexte local, avec potentiel d’extension sous-régionale (hypothèse).
- **Premier domaine d’exploration** : transport de carburant / logistique associée.
- **Stratégie** : partir d’un domaine concret pour valider le socle, puis généraliser les briques réutilisables.

## 8. Modèle client et déploiement (cible)

**Cible retenue pour la documentation** : **instance indépendante par client**.

- Chaque client dispose de son environnement applicatif et de ses données.
- Personnalisation possible : identité visuelle, paramètres, modules activés, rôles, règles de validation.
- Les évolutions du cœur sont propagées de façon maîtrisée (processus de release à définir).

**À valider** :
- Mode d’hébergement (cloud managé, VPS, on-premise, hybride).
- Stratégie de mise à jour des instances.
- Politique de backup/restauration par instance.
- Coût d’exploitation par client.
- Cas où un modèle multi-tenant mutualisé deviendrait pertinent.

## 9. Personnalisation et activation des modules

- **Branding** : logo, couleurs, nom affiché, éléments de thème (dans les limites du design system).
- **Modules** : activation/désactivation par client selon contrat et besoin.
- **Paramètres** : champs, workflows, seuils, rôles, notifications configurables par module.
- **Extensions C** : développements spécifiques isolés, activables uniquement pour le client concerné.

## 10. Critères d’évaluation d’une nouvelle fonctionnalité

Avant d’accepter une fonctionnalité, répondre à :

1. **Problème** — quel processus manuel ou douleur métier est adressé ?
2. **Niveau** — A (transversal), B (sectoriel) ou C (spécifique client) ?
3. **Réutilisabilité** — combien de clients/secteurs sont concernés ?
4. **Valeur** — gain de temps, réduction d’erreur, traçabilité, conformité, ou contrôle ?
5. **Complexité** — coût de développement, maintenance, support, formation ?
6. **Dépendances** — modules, données, permissions, intégrations nécessaires ?
7. **Alternative** — peut-on résoudre avec une configuration d’un module existant ?

## 11. Hypothèses et points à valider

- [ ] Les entreprises pilotes acceptent une digitalisation progressive (pas un big-bang).
- [ ] Le transport de carburant est un bon premier domaine d’entrée.
- [ ] Le modèle instance indépendante est viable économiquement.
- [ ] Les clients ont besoin de personnalisation de workflows/validations.
- [ ] Les contraintes terrain (connexion, mobile, alphabétisation numérique) sont confirmées.
- [ ] Les exigences légales/locales (documents, archives, conformité) sont identifiées.

## 12. Références

- `resources/architecture_fonctionnelle.md`
- `resources/modules.md`
- `resources/plan_implementation.md`
- `resources/securite.md`
