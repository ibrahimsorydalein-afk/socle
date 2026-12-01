# Fiche — Revue de code

> **Statut** : référence v0.1
> **Date** : 2026-12-01
> **Domaine** : qualité / revue de code
> **Source** : `resources/bonne_pratique_nextjs.md`, `resources/securite.md`

## 1. Objectif

Attraper les bugs, les failles de sécurité et la dette **avant** le merge. Une revue n’est pas une formalité : c’est le dernier filet avant la production.

## 2. Quand faire une revue

- Toute contribution significative (fonctionnalité, refactor, migration, config).
- **Obligatoire** pour : auth, permissions, RLS, Server Actions, uploads, paiements, secrets, migrations DB, changements de dépendances.
- Un changement trivial (typo, doc) peut être relu rapidement, mais reste vérifié.

## 3. Qui révise

- Au moins **un relecteur** autre que l’auteur.
- Pour les sujets sensibles : un second relecteur ou une revue sécurité dédiée.
- L’auteur ne s’auto-approuve pas sur un changement sensible.

## 4. Checklist de revue

### Sécurité

- [ ] Auth vérifiée côté serveur (`getUser()`, pas `getSession()` seul).
- [ ] Permissions métier vérifiées, pas seulement l’authentification.
- [ ] Aucun IDOR : chaque ressource par ID vérifie l’appartenance et le droit.
- [ ] RLS activée et policy cohérente sur toute nouvelle table.
- [ ] `SUPABASE_SERVICE_ROLE_KEY` jamais côté client ; modules secrets en `server-only`.
- [ ] Entrées externes validées avec Zod (actions, routes, webhooks, query params sensibles).
- [ ] Pas de secret, token ou donnée réelle dans le code, les tests ou les logs.
- [ ] Uploads : type MIME, taille, extension, nom, destination contrôlés.
- [ ] Redirections validées (`isSafeRedirectPath`).

### Qualité

- [ ] Le code fait ce que la demande dit, sans scope caché.
- [ ] TypeScript strict, pas de `any` non justifié, pas de `@ts-ignore` sans raison.
- [ ] Server Component par défaut ; `'use client'` au plus bas et justifié.
- [ ] Fichiers ~300 lignes max ; UI et logique séparées si nécessaire.
- [ ] Nommage cohérent (`PascalCase.tsx`, `camelCase.ts`, `verbe.action.ts`).
- [ ] Pas de duplication de logique métier.
- [ ] Erreurs gérées : message utilisateur clair, détails serveur non exposés.
- [ ] Pas de `console.log` oublié en production.
- [ ] `pnpm lint` et `pnpm build` passent.

### Données et perf

- [ ] Requêtes : colonnes nécessaires seulement, listes paginées.
- [ ] Pas de N+1 évident.
- [ ] Migrations versionnées, réversibles ou documentées.
- [ ] Types DB à jour (`pnpm types:supabase`).
- [ ] `next/image` et `next/link` utilisés quand pertinent.

### UX et documentation

- [ ] États vide/chargement/erreur présents.
- [ ] Mobile et accessibilité vérifiés (focus, labels, contraste).
- [ ] Le journal `resources/journal_implementation.md` est mis à jour si changement significatif.
- [ ] La doc de référence est mise à jour si une décision change.

## 5. Niveaux de remarque

| Niveau | Signification | Merge |
|---|---|---|
| **Bloquant** | Faille, perte de données, bug fonctionnel, secret exposé | Interdit |
| **Majeur** | Comportement incorrect, dette importante, test critique manquant | À corriger avant merge |
| **Mineur** | Lisibilité, nommage, petite duplication | Peut être corrigé après, si tracé |
| **Suggestion** | Amélioration optionnelle | Auteur libre |

## 6. Format d’une remarque

- **Constat** : ce qui pose problème, avec le fichier et la ligne.
- **Pourquoi** : risque concret (sécurité, bug, maintenance).
- **Proposition** : correction attendue ou option.
- **Niveau** : bloquant / majeur / mineur / suggestion.

## 7. Definition of Done d’une contribution

- [ ] Comportement attendu décrit et vérifié.
- [ ] `pnpm lint` et `pnpm build` passent.
- [ ] Tests ajoutés ou justification de l’absence.
- [ ] Checklist sécurité de cette fiche passée.
- [ ] Journal mis à jour.
- [ ] Revue approuvée par un relecteur.

## 8. Template de description de PR

```md
## Objectif
…

## Ce qui change
- …

## Comment vérifier
1. …
2. …

## Risques / sécurité
- Auth :
- Permissions / RLS :
- Données sensibles :
- Migrations :

## Checklist
- [ ] lint
- [ ] build
- [ ] tests
- [ ] journal mis à jour
```
