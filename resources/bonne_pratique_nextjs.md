# Bonnes pratiques Next.js — Socle

> **Statut** : référence v0.1  
> **Date** : 2026-11-29  
> **Stack constatée** : Next.js 16.4.6, React 19.3.0, TypeScript strict, Tailwind v4, Supabase SSR, Zod (déclaré dans package.json).  
> **Vérification** : basé sur la configuration du dépôt et les pratiques Next.js 16/React 19. Les docs locales `node_modules/next/dist/docs/` n’ont pas été consultées si `node_modules` est incomplet ; vérifier avant d’utiliser une API récente ou ambiguë.

## 1. Principes

- **Server-first** : Server Components par défaut.
- **Sécurité serveur** : auth, permissions, validation, secrets côté serveur.
- **Simplicité** : pas d’abstraction prématurée.
- **Cohérence** : conventions de nommage, structure par domaine, patterns réutilisables.

## 2. Server Components vs Client Components

| Cas | Recommandation |
|---|---|
| Affichage de données, layout, page | Server Component |
| Formulaire interactif, état local, événements, browser APIs | Client Component (`'use client'`) |
| Composant avec hooks React client | Client Component |
| Accès DB/secrets | Serveur uniquement |

**Règles** :
- Ajouter `'use client'` le plus bas possible dans l’arbre.
- Ne pas marquer toute une page client pour un petit widget interactif.
- Ne pas passer de secrets/objets serveur sensibles aux Client Components.

## 3. Server Actions et mutations

- Fichiers `*.action.ts` avec `'use server'` en tête.
- Chaque action : **valider Zod** → **vérifier auth** → **vérifier permission** → **exécuter** → **retourner résultat typé**.
- Ne pas faire confiance aux données venant du client, même cachées dans un formulaire.
- Utiliser `revalidatePath`/`revalidateTag` selon le besoin après mutation (vérifier la stratégie de cache retenue).
- Gérer les erreurs proprement ; ne pas exposer de détails internes sensibles.

## 4. Supabase SSR

- **Browser** : `src/lib/supabase/client.ts` avec `@supabase/ssr`.
- **Server** : `src/lib/supabase/server.ts` avec cookies.
- **Middleware** : `src/lib/supabase/middleware.ts` + `src/middleware.ts` ; utiliser `getUser()`, jamais `getSession()` pour l’autorisation.
- `SUPABASE_SERVICE_ROLE_KEY` uniquement côté serveur, dans un module `server-only`.
- RLS activée sur toutes les tables métier ; policies testées.

## 5. Validation et types

- Zod pour les entrées externes (actions, route handlers, webhooks).
- Types TypeScript stricts ; éviter `any`.
- Types DB générés dans `src/types/database.ts` via `pnpm types:supabase`.
- Types métier partagés dans `src/types/index.ts` ou par domaine quand pertinent.

## 6. Sécurité

- Pas de secrets en `NEXT_PUBLIC_*` sauf valeurs réellement publiques.
- Vérifier authZ sur chaque action sensible et chaque ressource par ID (anti-IDOR).
- Headers de sécurité via `next.config.ts` + `src/lib/security.ts`.
- Valider les redirections avec `isSafeRedirectPath`.
- Uploads : contrôler taille, type, extension, nom.
- Ne pas utiliser `dangerouslySetInnerHTML` sans sanitization stricte.

## 7. Performance

- Utiliser `next/image` pour les images.
- Utiliser `next/link` pour la navigation interne.
- Charger dynamiquement les composants lourds client-only si nécessaire.
- Éviter le sur-fetching ; sélectionner uniquement les colonnes nécessaires.
- Paginer les listes.
- Mesurer avant d’optimiser.

## 8. Gestion des erreurs et états

- `error.tsx` pour les erreurs de segment.
- `loading.tsx` pour les états de chargement.
- `not-found.tsx` pour les ressources absentes.
- Messages utilisateur clairs, logs serveur détaillés mais non sensibles.

## 9. Conventions de fichiers

| Élément | Convention |
|---|---|
| Composant | `PascalCase.tsx` |
| Hook | `useXxx.ts` |
| Utilitaire | `camelCase.ts` |
| Server Action | `verbe.action.ts` |
| Constante globale | `UPPER_SNAKE_CASE` |
| Route group | `(nom-groupe)` |

## 10. Organisation recommandée

- `src/components/ui` : composants génériques réutilisables.
- `src/components/features/<domaine>` : composants métier.
- `src/lib/actions` : actions serveur (ou par domaine si volume).
- `src/lib/supabase` : clients Supabase.
- `src/config` : env, site, constantes de config.
- `src/types` : types partagés.

## 11. Tests et qualité (à mettre en place)

- Lint : `pnpm lint` avant PR/commit important.
- Build : `pnpm build` pour vérifier la compilation.
- Tests à planifier : unitaires (utils/validation), intégration (actions), e2e (flux critiques).
- Pas de merge avec secrets, erreurs TypeScript, ou régressions lint bloquantes.

## 12. Anti-patterns

- Mettre `'use client'` partout.
- Faire confiance au client pour l’autorisation.
- Lire/écrire des secrets dans des composants client.
- Dupliquer la logique métier dans plusieurs composants.
- Ajouter des dépendances sans besoin clair.
- Coder des règles spécifiques client dans le socle générique.

## 13. Points à valider

- [ ] Stratégie de cache/revalidation Next 16 retenue pour le projet.
- [ ] Convention finale pour l’organisation des actions (centralisée vs par domaine).
- [ ] Outil de tests (Vitest/Playwright) et seuils minimum.
- [ ] Politique de gestion des erreurs/observabilité (Sentry, logs, etc.).
