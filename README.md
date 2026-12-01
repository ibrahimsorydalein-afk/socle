# Socle

Plateforme modulaire de digitalisation des entreprises.

> Nom provisoire. Premier domaine d’exploration : transport de carburant. La plateforme n’est pas limitée à ce secteur.

## Stack

- Next.js 16 (App Router)
- React 19 + TypeScript
- Tailwind CSS v4
- Supabase (Auth, Postgres, Storage)
- shadcn/ui + Base UI
- Zod

## Démarrage

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

## Scripts

```bash
pnpm dev             # Serveur de développement
pnpm build           # Build de production
pnpm start           # Serveur de production
pnpm lint            # ESLint
pnpm types:supabase  # Régénérer les types Supabase
```

## Documentation

La documentation de référence se trouve dans `resources/` :

- `vision_produit.md`
- `architecture_fonctionnelle.md`
- `modules.md`
- `design_system.md`
- `securite.md`
- `bonne_pratique_nextjs.md`
- `plan_implementation.md`
- `journal_implementation.md`
- `validation_cas_reel.md`
- `specialisations/` — fiches opérationnelles par domaine (index : `specialisations/README.md`)

Lire `AGENTS.md` avant toute contribution assistée par IA.