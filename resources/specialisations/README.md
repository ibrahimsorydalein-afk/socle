# Fiches de spécialisation — Socle

> **Statut** : référence v0.1
> **Date** : 2026-12-01
> **Rôle** : fiches opérationnelles par domaine. Elles complètent les documents de référence (`vision_produit.md`, `architecture_fonctionnelle.md`, `modules.md`, `design_system.md`, `securite.md`, `bonne_pratique_nextjs.md`, `plan_implementation.md`) sans les remplacer.

## 1. Comment utiliser ces fiches

- **Avant de coder** : lire la fiche du domaine concerné + `AGENTS.md`.
- **Pendant une revue** : utiliser la checklist de la fiche concernée.
- **En cas de doute ou de contradiction** : les documents de référence prévalent ; mettre à jour la fiche concernée et le journal.
- **Une fiche n’est pas une validation produit** : un module reste « Candidat » tant qu’un cas réel ne l’a pas validé (voir `validation_cas_reel.md`).

## 2. Index

| Fiche | Domaine | À utiliser pour |
|---|---|---|
| [`01-essence-produit.md`](./01-essence-produit.md) | Produit / stratégie | Rappeler l’essence, l’objectif, les particularités et les non-objectifs de Socle |
| [`02-design-ux-ui.md`](./02-design-ux-ui.md) | Design / UX / UI | Concevoir et revoir les écrans, l’accessibilité et le mobile-first |
| [`03-code-review.md`](./03-code-review.md) | Revue de code | Relire une contribution, qualifier les remarques, décider du merge |
| [`04-bonnes-pratiques-dev.md`](./04-bonnes-pratiques-dev.md) | Développement | Conventions, structure, Git, qualité, dette technique |
| [`05-securite-anti-piratage.md`](./05-securite-anti-piratage.md) | Sécurité opérationnelle | Éviter les piratages, arnaques, pertes d’accès et de données |
| [`06-donnees-supabase-rls.md`](./06-donnees-supabase-rls.md) | Données / Supabase | Schéma, RLS, migrations, isolation et types |
| [`07-tests-qa.md`](./07-tests-qa.md) | Tests / QA | Définir les tests minimum et vérifier un flux de bout en bout |
| [`08-ops-deploiement.md`](./08-ops-deploiement.md) | Ops / déploiement | Environnements, mises en production, monitoring, incidents |
| [`09-skills-agents.md`](./09-skills-agents.md) | Skills agents / veille | Sources inspirantes, principes de design des skills et catalogue des skills Socle |

> Les skills opérationnels sont dans `.opencode/skills/` (un dossier par skill, avec `SKILL.md`). Voir la fiche `09-skills-agents.md` pour le catalogue et le format.

## 3. Règles communes

1. **Sécurité d’abord** : auth, permissions, validation et RLS côté serveur, jamais uniquement dans l’UI.
2. **Pas de secret dans le code** ni dans Git ; `.env.local` non versionné.
3. **Server-first** : Server Component par défaut, `'use client'` seulement si nécessaire.
4. **Traçabilité** : toute action sensible laisse une trace exploitable.
5. **Petit et vérifiable** : préférer des changements petits, testés, documentés.
6. **Pas de spéculation** : ne pas implémenter une fonctionnalité non validée par un besoin réel.
7. **Journal** : mettre à jour `resources/journal_implementation.md` après tout changement significatif.

## 4. Responsabilités (à désigner)

| Domaine | Responsable | Suppléant |
|---|---|---|
| Produit / essence | À désigner | À désigner |
| Design / UX | À désigner | À désigner |
| Revue de code | À désigner | À désigner |
| Sécurité / accès | À désigner | À désigner |
| Données / Supabase | À désigner | À désigner |
| Tests / QA | À désigner | À désigner |
| Ops / déploiement | À désigner | À désigner |
