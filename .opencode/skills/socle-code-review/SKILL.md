---
name: Socle Code Review
description: Utiliser pour relire une contribution Socle (fonctionnalité, correctif, refactor, migration, configuration) et décider si elle peut être mergée. Couvre sécurité, TypeScript, Server Actions, RLS, performance, UX et tests.
---

# Socle Code Review

## Quand utiliser

Toute revue de code significative, en particulier auth, permissions, RLS, Server Actions, uploads, migrations et dépendances.

## Étapes

1. Lire la description de la contribution et le diff complet.
2. Vérifier la checklist ci-dessous.
3. Classer chaque remarque : **bloquant**, **majeur**, **mineur**, **suggestion**.
4. Rendre une décision : approuvé, approuvé avec réserves, ou bloqué.
5. Demander les preuves exécutées (`pnpm lint`, `pnpm build`, tests) si elles manquent.

## Checklist

### Sécurité

- [ ] `getUser()` côté serveur, pas `getSession()` seul.
- [ ] Permission métier vérifiée, pas seulement l’authentification.
- [ ] Pas d’IDOR : appartenance et droit vérifiés sur chaque ressource par ID.
- [ ] RLS activée et policy cohérente sur toute nouvelle table.
- [ ] `SUPABASE_SERVICE_ROLE_KEY` jamais côté client ; modules secrets en `server-only`.
- [ ] Entrées externes validées avec Zod.
- [ ] Aucun secret, token ou donnée réelle dans le code, les tests ou les logs.
- [ ] Uploads contrôlés : MIME, taille, extension, nom, destination.
- [ ] Redirections validées (`isSafeRedirectPath`).

### Qualité

- [ ] Le code correspond à la demande, sans scope caché.
- [ ] TypeScript strict, pas de `any` ou `@ts-ignore` non justifié.
- [ ] Server Component par défaut ; `'use client'` justifié et au plus bas.
- [ ] Fichiers ~300 lignes max ; UI et logique séparées si nécessaire.
- [ ] Nommage cohérent avec `AGENTS.md`.
- [ ] Erreurs gérées sans exposer de détails internes.
- [ ] Pas de `console.log` oublié.
- [ ] `pnpm lint` et `pnpm build` passent.

### Données et performance

- [ ] Colonnes nécessaires seulement, listes paginées.
- [ ] Pas de N+1 évident.
- [ ] Migration versionnée et retour documenté.
- [ ] Types DB à jour.
- [ ] `next/image` et `next/link` utilisés quand pertinent.

### UX et documentation

- [ ] États vide/chargement/erreur présents.
- [ ] Mobile et accessibilité vérifiés.
- [ ] `resources/journal_implementation.md` mis à jour si changement significatif.
- [ ] La documentation de référence est à jour si une décision change.

## Règles

- L’auteur ne s’auto-approuve pas sur un changement sensible.
- Une faille ou un secret exposé est toujours **bloquant**.
- Ne pas réécrire le code à la place de l’auteur sans le signaler.
- Ne pas approuver sur la base de « ça devrait marcher ».

## Sortie attendue

```md
## Revue
- Décision : approuvé / réserves / bloqué
- Preuves : lint …, build …, tests …

### Bloquant
- fichier:ligne — problème — correctif attendu

### Majeur
…

### Mineur / suggestions
…
```
