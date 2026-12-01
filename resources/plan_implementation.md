# Plan d’implémentation — Socle

> **Statut** : brouillon de référence v0.1  
> **Date** : 2026-11-29  
> **Principe** : avancer petit, valider sur un besoin réel, puis généraliser.

## Phase 0 — Fondations (réalisée — 2026-12-01)

**Objectif** : poser une base technique et documentaire saine.

- **Livrables**
  - Scaffold Next.js/TS/Tailwind/Supabase SSR créé.
  - Dossier `resources/` avec vision, architecture, modules, design system, sécurité, bonnes pratiques, plan, journal.
  - Fiches de spécialisation par domaine dans `resources/specialisations/` (index dans `README.md`).
  - AGENTS.md aligné.
- **Critères d’acceptation**
  - `pnpm install` et `pnpm lint` et `pnpm build` passent.
  - Structure de dossiers claire.
  - Documentation de référence lisible et cohérente.
- **Dépendances** : aucune.
- **Risques** : dépendances incomplètes, docs trop théoriques.

## Phase 1 — Socle d’identité et de configuration (implémentée en développement — 2026-12-01)

**Objectif** : permettre à une instance client d’exister de façon sécurisée.

> **État** : code et base de dev en place (auth, rôles, paramètres, flags, audit, RLS vérifiée). Non approuvée pour la production : MFA, backups/restauration et propriété des comptes restent **Non vérifié** (`resources/securite.md` §12). Aucun module activé, A-001 non validé.

- **Livrables**
  - Authentification (login, session, protection routes).
  - Modèle utilisateur/rôle/permission minimal.
  - Paramètres instance/client (nom, branding de base).
  - Activation des modules (feature flags/config).
  - Audit minimal.
- **Critères d’acceptation**
  - Un utilisateur peut se connecter et accéder selon son rôle.
  - Les routes/actions sensibles sont protégées côté serveur.
  - Les paramètres client sont isolés.
- **Dépendances** : Phase 0, schéma Supabase, décisions RLS.
- **Risques** : modèle de permissions trop complexe trop tôt.

## Phase 2 — Modules transversaux prioritaires

**Objectif** : livrer la première brique réutilisable à forte valeur.

- **Livrables (candidats, à prioriser)**
  - A-001 Documents et archives, ou
  - A-002 Demandes et validations, ou
  - A-003 Registres/formulaires.
  - A-005 Notifications in-app minimale.
  - A-007 Audit/historique sur actions clés.
- **Critères d’acceptation**
  - Un workflow réel de bout en bout fonctionne pour un client pilote.
  - Les actions sont tracées.
  - Les permissions sont respectées.
- **Dépendances** : Phase 1.
- **Risques** : choisir un module sans besoin pilote confirmé.

## Phase 3 — Premier module sectoriel (exploration transport carburant)

**Objectif** : valider le socle sur un domaine métier réel.

- **Livrables**
  - Recherche terrain (interviews, cartographie processus, documents).
  - Spécification MVP validée.
  - Implémentation du MVP sectoriel.
- **Critères d’acceptation**
  - Processus pilote cartographié et validé.
  - MVP utilisé sur un cas réel.
  - Écarts entre spécifique client et générique identifiés.
- **Dépendances** : Phase 2, accès à un client pilote.
- **Risques** : généraliser trop vite des particularités client.

## Phase 4 — Consolidation et pilote

**Objectif** : rendre le produit fiable pour usage pilote.

- **Livrables**
  - Tests fonctionnels/sécurité de base.
  - Backups/restauration testés.
  - Monitoring/erreurs.
  - Documentation support/déploiement.
- **Critères d’acceptation**
  - Checklist sécurité pré-prod passée.
  - Procédure de restauration validée.
  - Client pilote capable d’utiliser le flux principal.
- **Dépendances** : Phases 1–3.
- **Risques** : dette technique, manque d’observabilité.

## Phase 5 — Extension progressive

**Objectif** : étendre la plateforme sans perdre la cohérence.

- **Livrables**
  - Nouveaux modules A/B selon backlog validé.
  - Mécanisme propre pour extensions C.
  - Amélioration continue UX/perf/sécurité.
- **Critères d’acceptation**
  - Chaque nouveau module respecte la règle A/B/C.
  - Pas de régression majeure sur le socle.
- **Dépendances** : Phase 4.
- **Risques** : prolifération de modules non maintenus.

## Décisions transverses à prendre

- [ ] Premier client/pilote terrain.
- [ ] Premier module A prioritaire.
- [ ] Hébergement/ops des instances indépendantes.
- [ ] Stratégie de migrations DB multi-instance.
- [ ] Outils de monitoring, logs, support.
- [ ] Modèle commercial (licence, setup, support, modules).
