# Contexte IA — Socle

> Ce fichier est lu automatiquement par les agents IA compatibles.
> Il est la porte d'entrée vers toute la documentation du projet.
> **Lis les fichiers référencés ci-dessous avant d'écrire du code.**

---

## 1. Ce qu'est ce projet

**Socle** est une plateforme modulaire de digitalisation des entreprises. Elle fournit un socle commun sur lequel brancher des modules transversaux, sectoriels et des extensions spécifiques à chaque client.

- **Vision** : digitaliser les procédures encore manuelles des entreprises, module par module.
- **Modèle cible** : instance indépendante par client (données/config isolées).
- **Premier domaine d’exploration** : transport de carburant (sans limiter la plateforme à ce secteur).
- **Nom** : provisoire, susceptible de changer.

### Niveaux de modules

- **Niveau A — Transversal** : documents/archives, demandes et validations, formulaires/registres, incidents/tâches, notifications, rapports, audit.
- **Niveau B — Sectoriel** : transport & logistique, distribution, personnel/RH, etc.
- **Niveau C — Extension spécifique** : règles/circuits propres à un client.

---

## 2. Stack technique

| Couche | Technologie |
|---|---|
| Framework | Next.js 16 (App Router) |
| Runtime | React 19 |
| Langage | TypeScript strict |
| Base de données | PostgreSQL via Supabase |
| Auth | Supabase Auth SSR |
| Styling | Tailwind CSS v4 |
| Composants | Base UI + shadcn |
| Validation | Zod |
| Icônes | Lucide React |

---

## 2.5. Contexte combiné SOCLE + FMS (DA + sécurité)

- **FMS hydrocarbure (`resources/11_fms_hydrocarbure.md`) PRIORITAIRE** mais **ne pas réduire le socle SOCLE.** Module sectoriel, **pas app Django**. 
- **DA HYBRID PREMIUM — D inchangée + renforcée** (`resources/design_system.md`, `resources/03_identite_visuelle_et_design_system.md`, `resources/specialisations/02-design-ux-ui.md`): **Inter**, tokens (pas hex dur composant), FR, responsive, WCAG AA, clair+sombre, 1 CTA, états, modal, **tableaux sans nesting**, navy sidebar. 
- **Sécurité permission-based** `can()`/`has_permission`, `roles`+`permissions`, RLS, trigger, audit, `getUser`, Zod, service key serveur, `socle-security-review`. 
- **Aucun module FMS sans `socle-validate-module`.**
- **Mode flexible** : si l’utilisateur fournit une **spécification détaillée** + demande explicitement l’implémentation, **pas besoin de remplir `resources/validation_cas_reel.md`** + pas prototype jetable obligatoire ; **mais** faire **recherche supplémentaire en ligne** d’abord, **ne pas** marquer `VALIDÉ`, `module_flags` OFF, `validation_cas_reel` à renseigner, **ne pas inventer**, sécurité + `socle-*`. 

## 3. Documents de référence — à lire avant de coder

- **`resources/vision_produit.md`** — vision, objectifs, non-objectifs, principes.
- **`resources/architecture_fonctionnelle.md`** — socle, modules A/B/C, flux, isolation.
- **`resources/modules.md`** — catalogue modules, statuts Validé/Candidat/À rechercher.
- **`resources/design_system.md`** — direction UI, tokens, composants, accessibilité.
- **`resources/securite.md`** — sécurité technique + anti-arnaque/fraude, checklists.
- **`resources/bonne_pratique_nextjs.md`** — conventions Next.js/React/Supabase/Zod.
- **`resources/plan_implementation.md`** — roadmap par phases.
- **`resources/journal_implementation.md`** — mémoire technique : décisions, bugs, patterns.
- **`resources/validation_cas_reel.md`** — fiche de validation du premier module A par un cas réel (à remplir avant tout code produit).
- **`resources/specialisations/`** — fiches opérationnelles par domaine : essence produit, design/UX, revue de code, bonnes pratiques, anti-piratage, données/RLS, tests/QA, ops/déploiement, skills agents. Index : `resources/specialisations/README.md`.

### Skills du projet

Les skills sont dans `.opencode/skills/<id>/SKILL.md` et se déclenchent automatiquement selon leur `description`. Les utiliser comme points d’entrée :

| Skill | À utiliser pour |
|---|---|
| `socle-context` | Charger le contexte au début de toute tâche |
| `socle-validate-module` | Valider un module métier avant de le coder |
| `socle-code-review` | Relire une contribution |
| `socle-security-review` | Revue auth / RLS / secrets / OWASP |
| `socle-design-review` | Concevoir ou relire un écran |
| `socle-supabase` | Schéma, migrations, RLS, stockage |
| `socle-verify` | Prouver qu’une tâche est terminée avant de l’annoncer |

> Règle : ne pas coder une fonctionnalité uniquement parce qu’elle apparaît dans le catalogue ; vérifier son statut et sa validation. Ne pas annoncer une tâche terminée sans preuve (skill `socle-verify`).

---

## 4. Structure du projet

```
src/
├── app/                    # App Router Next.js
│   ├── (auth)/             # Routes auth
│   ├── (main)/             # Pages principales
│   ├── (dashboard)/        # Espace connecté
│   └── (admin)/            # Administration
├── components/
│   ├── ui/                 # Composants génériques
│   ├── features/           # Composants métier par domaine
│   └── layouts/            # Layouts partagés
├── lib/
│   ├── supabase/           # client.ts, server.ts, middleware.ts
│   ├── actions/            # Server Actions (*.action.ts)
│   └── utils/              # Utilitaires
├── hooks/                  # Hooks React
├── types/                  # Types TypeScript
├── config/                 # env, site, constantes
└── styles/
    └── globals.css         # Tailwind v4 + tokens
```

---

## 5. Règles impératives

### Sécurité
- Ne jamais exposer `SUPABASE_SERVICE_ROLE_KEY` côté client.
- Toujours valider les entrées avec Zod dans les Server Actions/route handlers.
- Toujours vérifier auth + permissions côté serveur.
- Utiliser `getUser()` (pas `getSession()`) pour l’autorisation serveur.
- RLS Supabase active sur les tables métier ; ne pas contourner.

### Composants
- Server Component par défaut ; `'use client'` uniquement si nécessaire.
- Fichiers limités à ~300 lignes ; séparer UI/logique si dépassé.
- Named exports sauf pages/layouts Next.js (`export default`).
- `next/image` pour les images, `next/link` pour la navigation interne.

### Style
- Classes Tailwind + variables CSS/tokens ; pas de hex en dur.
- `cn()` de `@/lib/utils` pour fusionner les classes.
- Mobile-first.

### Nommage
- Composants : `PascalCase.tsx`
- Utilitaires/hooks : `camelCase.ts`
- Server Actions : `verbe.action.ts` avec `'use server'`
- Constantes globales : `UPPER_SNAKE_CASE`

### Journal obligatoire
Après chaque phase ou changement significatif, mettre à jour `resources/journal_implementation.md` : fichiers modifiés, décisions, bugs/corrections, patterns, vérifications, points à résoudre.

---

## 6. Commandes utiles

```bash
pnpm dev                  # Serveur de développement
pnpm build                # Build de production
pnpm lint                 # ESLint
pnpm types:supabase       # Régénérer src/types/database.ts
```

---

## 7. Variables d'environnement

Voir `.env.example`. Créer `.env.local` (non versionné). Ne jamais commiter de secrets.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
