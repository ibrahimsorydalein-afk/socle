# Fiche — Bonnes pratiques de développement

> **Statut** : référence v0.1
> **Date** : 2026-12-01
> **Domaine** : développement / qualité
> **Source** : `resources/bonne_pratique_nextjs.md`, `AGENTS.md`

## 1. Principes

- **Server-first** : Server Component par défaut, `'use client'` seulement si nécessaire.
- **Sécurité serveur** : auth, permissions, validation, secrets côté serveur.
- **Simplicité** : pas d’abstraction prématurée, pas de dépendance sans besoin.
- **Cohérence** : mêmes conventions partout, même façon de nommer et d’organiser.
- **Petits changements** : plus faciles à relire, tester et corriger.

## 2. Structure du projet

```
src/
├── app/                    # App Router
│   ├── (auth)/             # Routes auth
│   ├── (main)/             # Pages principales
│   ├── (dashboard)/        # Espace connecté
│   └── (admin)/            # Administration
├── components/
│   ├── ui/                 # Composants génériques
│   ├── features/           # Composants métier par domaine
│   └── layouts/            # Layouts partagés
├── lib/
│   ├── supabase/           # Clients Supabase
│   ├── actions/            # Server Actions (*.action.ts)
│   └── utils/              # Utilitaires
├── hooks/                  # Hooks React
├── types/                  # Types TypeScript
├── config/                 # env, site, constantes
└── styles/globals.css      # Tailwind v4 + tokens
```

## 3. Nommage

| Élément | Convention |
|---|---|
| Composant | `PascalCase.tsx` |
| Hook | `useXxx.ts` |
| Utilitaire | `camelCase.ts` |
| Server Action | `verbe.action.ts` avec `'use server'` |
| Constante globale | `UPPER_SNAKE_CASE` |
| Route group | `(nom-groupe)` |
| Export | Named exports sauf pages/layouts Next.js (`export default`) |

## 4. TypeScript

- `strict: true`, pas de `any` non justifié.
- Pas de `@ts-ignore` sans commentaire expliquant pourquoi.
- Types DB générés dans `src/types/database.ts`.
- Types métier partagés dans `src/types/` ou par domaine.
- Valider les entrées externes avec Zod, puis typer à partir du schéma.

## 5. Server Actions — pattern obligatoire

1. Valider avec Zod.
2. Vérifier l’utilisateur (`supabase.auth.getUser()`).
3. Vérifier la permission métier et l’appartenance à la ressource.
4. Exécuter l’opération.
5. Tracer si action sensible.
6. Retourner un résultat typé (`{ ok: true, data }` ou `{ ok: false, error }`).
7. `revalidatePath` / `revalidateTag` si nécessaire.

Ne jamais faire confiance aux données cachées dans un formulaire.

## 6. Erreurs et logs

- Message utilisateur clair, sans détail interne.
- Logs serveur utiles mais sans secret ni donnée personnelle sensible.
- Pas de `console.log` oublié en production.
- Utiliser `error.tsx`, `loading.tsx`, `not-found.tsx` pour les états de segment.

## 7. Sécurité de base

- Pas de secret dans Git ; `.env.local` non versionné.
- Pas de `NEXT_PUBLIC_*` pour un secret.
- RLS activée sur les tables métier.
- Vérifier l’autorisation sur chaque ressource par ID.
- Uploads contrôlés (MIME, taille, extension, nom, destination).
- Pas de `dangerouslySetInnerHTML` sans sanitization stricte.

## 8. Dépendances

- Ne pas ajouter un package sur simple suggestion.
- Vérifier mainteneur, popularité, dernière release, scripts postinstall.
- Verrouiller avec `pnpm-lock.yaml`.
- Mettre à jour régulièrement les dépendances critiques.
- Auditer avant d’ajouter une dépendance lourde.

## 9. Git et commits

- Un commit = un changement cohérent.
- Message clair : `type(scope): description` (ex. `feat(auth): ajoute la connexion`).
- Ne pas commiter de secret, de fichier généré inutile ou de code mort.
- Ne pas mélanger refactor massif et fonctionnalité.

## 10. Qualité avant commit

```bash
pnpm lint
pnpm build
```

- Corriger les erreurs TypeScript et ESLint.
- Ajouter/mettre à jour les tests si logique critique.
- Mettre à jour `resources/journal_implementation.md` si changement significatif.

## 11. Dette technique

- Toute dette acceptée doit être écrite (journal ou ticket) avec raison et échéance.
- Pas de `TODO` sans contexte.
- Pas de fork caché du cœur pour un client.

## 12. Anti-patterns

- `'use client'` partout.
- Faire confiance au client pour l’autorisation.
- Lire/écrire des secrets dans un composant client.
- Dupliquer la logique métier.
- Ajouter une dépendance sans besoin clair.
- Coder une règle spécifique client dans le socle générique.
- Fichier géant qui mélange UI, données et règles métier.
