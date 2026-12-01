# Architecture fonctionnelle — Socle

> **Statut** : brouillon de référence v0.1  
> **Date** : 2026-11-29

## 1. Objectif

Décrire comment Socle organise ses capacités métier : socle commun, modules, configuration par client, extensions spécifiques, et flux génériques. Ce document distingue la **cible fonctionnelle** de l’**état technique actuel** du dépôt.

## 2. État actuel du dépôt (observé)

- Scaffold Next.js App Router présent (`src/app`, `src/middleware.ts`, configs TS/ESLint/Tailwind).
- Helpers Supabase SSR présents (`src/lib/supabase/*`).
- Aucune fonctionnalité métier implémentée.
- Aucune table métier, aucun module activable, aucun système de rôles/permissions métier implémenté.
- `node_modules` peut être incomplet selon l’état d’installation local (à vérifier par `pnpm install`).

> Toute section ci-dessous qui décrit des modules, workflows ou entités est une **cible fonctionnelle**, sauf mention contraire.

## 3. Principes d’architecture

1. **Socle commun** : authentification, gestion des utilisateurs, rôles, permissions, configuration, audit, notifications, shell UI.
2. **Modules** : unités fonctionnelles activables, avec périmètre clair et dépendances explicites.
3. **Configuration avant code** : privilégier les paramètres quand le besoin varie entre clients.
4. **Extension isolée** : les spécificités client ne polluent pas le cœur.
5. **Isolation des données** : aucune donnée d’un client ne doit être accessible à un autre.
6. **Traçabilité** : les actions sensibles produisent des événements d’audit.

## 4. Modèle fonctionnel

### 4.1 Notions clés

| Notion | Définition | Statut |
|---|---|---|
| **Client / Entreprise** | Organisation utilisant Socle | Cible |
| **Instance** | Environnement indépendant déployé pour un client | Cible retenue |
| **Utilisateur** | Personne authentifiée appartenant à une instance | Cible |
| **Rôle** | Ensemble de permissions assigné à des utilisateurs | Cible |
| **Permission** | Droit d’effectuer une action sur une ressource | Cible |
| **Module** | Bloc fonctionnel activable (A/B/C) | Cible |
| **Configuration** | Paramètres client ou module (champs, workflows, branding) | Cible |
| **Workflow** | Étapes de traitement/validation d’un objet métier | Cible |
| **Audit log** | Trace immuable des actions sensibles | Cible |
| **Extension spécifique** | Fonctionnalité dédiée à un client (niveau C) | Cible |

### 4.2 Niveaux de modules

| Niveau | Portée | Exemples | Règle |
|---|---|---|---|
| **A — Transversal** | Plusieurs secteurs | Documents, validations, formulaires, incidents, notifications, audit | Doit être générique et réutilisable |
| **B — Sectoriel** | Un métier/domaine | Transport & logistique, distribution, RH | Peut dépendre de modules A |
| **C — Extension spécifique** | Un client | Circuit de validation particulier, rapport custom | Isolé, activé uniquement pour le client concerné |

## 5. Frontières

### 5.1 Ce qui va dans le socle

- Authentification, sessions, gestion des comptes.
- Modèle utilisateur/rôle/permission.
- Gestion des entreprises/instances (selon modèle opérationnel).
- Activation des modules et paramètres globaux.
- Shell applicatif : navigation, layout, notifications, recherche globale (à terme).
- Audit, journalisation, observabilité de base.
- Composants UI et conventions transverses.

### 5.2 Ce qui va dans un module A/B

- Entités métier du domaine.
- Écrans, actions, règles, validations, rapports propres au domaine.
- Permissions spécifiques au module.
- Configuration propre au module.

### 5.3 Ce qui va dans une extension C

- Règle métier non généralisable.
- Intégration spécifique à un outil client.
- Workflow ou rapport propre à une organisation.
- Toute adaptation qui, si mise dans le cœur, augmenterait la complexité pour tous.

## 6. Activation et configuration

```mermaid
flowchart LR
  A[Instance client] --> B[Modules disponibles]
  B --> C[Activation par admin/Socle]
  C --> D[Configuration du module]
  D --> E[Permissions & rôles]
  E --> F[Utilisation métier]
  F --> G[Audit / rapports]
```

**Règles cibles** :
- Un module ne s’active que si ses dépendances sont satisfaites.
- La désactivation d’un module ne doit pas corrompre les données ; stratégie à définir (lecture seule, archivage, masquage).
- La configuration est versionnable/auditable pour les paramètres sensibles.

## 7. Flux génériques

### 7.1 Authentification

1. L’utilisateur accède à l’instance.
2. Il s’authentifie (email/mot de passe initialement ; autres méthodes à valider).
3. Le serveur valide la session (Supabase Auth SSR, `getUser()` côté serveur).
4. Les permissions sont résolues selon rôles/profil.
5. L’accès aux routes/actions est contrôlé.

### 7.2 Autorisation

1. Une action est demandée (lecture, création, validation, export, admin).
2. Le système vérifie : utilisateur authentifié, appartenance à l’instance, rôle/permission, état de l’objet.
3. La décision est accordée ou refusée.
4. Les refus sensibles peuvent être journalisés.

### 7.3 Validation / workflow

1. Un utilisateur crée une demande/objet.
2. L’objet passe en état `soumis` (ou équivalent).
3. Les validateurs concernés sont notifiés.
4. Chaque décision (approuver/rejeter/demander complément) est tracée.
5. L’état final déclenche des effets métier (notification, action suivante, archivage).

### 7.4 Audit / historique

- Événements à tracer : connexion sensible, création/modification/suppression, changement de statut, validation, export, changement de permission/config.
- Champs minimum : qui, quoi, quand, sur quel objet, ancienne/nouvelle valeur (ou diff), instance/client, origine.

### 7.5 Notifications

- Canaux cibles : in-app d’abord ; email/SMS/WhatsApp à valider.
- Déclencheurs : assignation, validation requise, échéance, incident, changement d’état.
- Les notifications ne remplacent pas l’audit.

## 8. Isolation des données

**Cible retenue** : instance indépendante par client.

Implications fonctionnelles :
- Données, fichiers, logs et configurations séparés par instance.
- Pas de navigation inter-client.
- Les comptes Socle de support/maintenance doivent avoir un accès encadré, audité et contractuel.

**À valider** :
- Modèle exact pour les équipes Socle multi-clients (support, déploiement).
- Politique de backup/restauration et rétention.
- Chiffrement au repos/en transit et gestion des clés.

## 9. Dépendances entre modules

- Les modules B peuvent dépendre de modules A (ex. Transport dépend de Documents, Validation, Notifications).
- Les dépendances doivent être déclarées dans le catalogue de modules.
- Le socle ne doit pas dépendre d’un module B/C.
- Une extension C peut dépendre d’un module A/B, mais pas l’inverse.

## 10. Extensibilité

- **Points d’extension cibles** : champs personnalisés, workflows configurables, templates de documents/notifications, hooks d’événements, permissions par module.
- **Règle** : toute extension doit être documentée, isolée, testable et désactivable.
- **Anti-pattern** : fork caché du cœur pour un client sans stratégie de maintenance.

## 11. Points à valider

- [ ] Granularité des permissions (RBAC simple, RBAC avancé, ABAC).
- [ ] Modèle de workflow générique vs workflows spécifiques par module.
- [ ] Stratégie multi-instance : provisioning, mises à jour, migrations DB.
- [ ] Besoin d’un mode hors-ligne/connexion faible.
- [ ] Canaux de notification prioritaires.
- [ ] Politique d’audit (rétention, export, immutabilité).
