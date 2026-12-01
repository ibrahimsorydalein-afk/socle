# Fiche — Skills agents et veille bonnes pratiques

> **Statut** : référence v0.1
> **Date** : 2026-12-01
> **Domaine** : outillage agents / bonnes pratiques
> **But** : capitaliser sur les meilleurs dépôts publics, puis définir les skills propres à Socle.

## 1. Sources étudiées

| Dépôt | Ce que c’est | Ce qu’on en retient |
|---|---|---|
| [`anthropics/skills`](https://github.com/anthropics/skills) | Implémentation de référence du standard Agent Skills (dossier + `SKILL.md`) | Format `SKILL.md`, frontmatter `name`/`description`, divulgation progressive, `scripts/` + `references/` |
| [`obra/superpowers`](https://github.com/obra/superpowers) | Méthodologie de dev complète pour agents | Brainstorming avant code, plan écrit, TDD, revue de code, **verification-before-completion** |
| [`mattpocock/skills`](https://github.com/mattpocock/skills) | Skills petits et composables pour ingénierie réelle | Skills courts, adaptables, orientés workflow (code review, diagnostic, spec) |
| [`agentsmd/agents.md`](https://github.com/agentsmd/agents.md) | Format ouvert `AGENTS.md` | `AGENTS.md` = README pour agents : contexte, commandes, règles, PR |
| [`google-labs-code/design.md`](https://github.com/google-labs-code/design.md) | Spécification `DESIGN.md` | Tokens machine-readable + prose qui explique le *pourquoi* |
| [`agamm/claude-code-owasp`](https://github.com/agamm/claude-code-owasp) | Skill sécurité OWASP 2025-2026 | Revue par points d’entrée, triage des findings, sévérité par exploitabilité, ASVS |
| [`wshobson/agents`](https://github.com/wshobson/agents) | Catalogue multi-harness (agents, skills, commands) | Un source Markdown, adaptateurs par harnais, validation et evals |
| [`PatrickJS/awesome-cursorrules`](https://github.com/PatrickJS/awesome-cursorrules) | Collection de règles Cursor | Inspiration de règles, à ne **pas** copier aveuglément |

## 2. Principes adoptés

1. **Un skill = un workflow précis**, pas une encyclopédie.
2. **Description = déclencheur** : elle dit *quoi* et *quand*, sinon le skill ne se déclenche pas.
3. **Divulgation progressive** : le corps reste court ; les détails vivent dans `references/` ou dans `resources/`.
4. **Pas de duplication** : les skills renvoient aux documents de référence, ils ne les recopient pas.
5. **Checklists actionnables** : chaque skill produit une décision ou une liste de vérifications.
6. **Preuve avant affirmation** : pas de « c’est fini » sans commande exécutée et sortie lue.
7. **Français** : les skills du projet sont rédigés en français, avec les termes techniques anglais nécessaires.

## 3. Ce qu’on rejette

- Les prompts géants always-on qui polluent le contexte.
- Les skills copiés-collés sans adaptation au projet.
- Les skills qui autorisent à coder sans cas réel validé.
- Les affirmations de succès sans vérification fraîche.
- Les skills qui stockent des secrets ou des données client.

## 4. Catalogue des skills Socle

| ID | Déclencheur | Lit | Sortie |
|---|---|---|---|
| `socle-context` | Début de toute tâche sur Socle | `AGENTS.md`, vision, architecture, modules, journal | Résumé du contexte + fiche pertinente + plan |
| `socle-validate-module` | Avant d’implémenter/planifier un module métier | `modules.md`, `validation_cas_reel.md` | Décision VALIDÉ / NON VALIDÉ / À CLARIFIER |
| `socle-code-review` | Relecture d’une contribution | `03-code-review.md` | Findings par sévérité + décision de merge |
| `socle-security-review` | Revue sécurité/auth/RLS/données | `securite.md`, `05-securite-anti-piratage.md` | Findings sécurité + correctifs |
| `socle-design-review` | Conception/relecture d’un écran | `design_system.md`, `02-design-ux-ui.md` | Problèmes UX/UI + corrections |
| `socle-supabase` | Schéma, migration, RLS, stockage | `06-donnees-supabase-rls.md` | Proposition de schéma/policies + tests |
| `socle-verify` | Avant de déclarer une tâche terminée | `07-tests-qa.md`, `08-ops-deploiement.md` | Preuves de vérification + risques restants |

## 5. Format d’un skill projet

Emplacement : `.opencode/skills/<id>/SKILL.md` (ID = nom du dossier, kebab-case).

```markdown
---
name: Nom affiché
description: Ce que fait le skill et QUAND l’utiliser (déclencheur explicite).
---

# Titre

## Quand utiliser
…

## Étapes
1. …

## Checklist
- [ ] …

## Sortie attendue
…
```

Fichiers annexes possibles : `references/` (doc à charger à la demande), `scripts/` (automatisation), `assets/` (modèles).

## 6. Qualité d’un skill

- [ ] La description contient un déclencheur clair (« utiliser quand… »).
- [ ] Le corps fait moins de ~500 lignes et reste actionnable.
- [ ] Les chemins référencés existent réellement.
- [ ] Aucun secret, aucune donnée client.
- [ ] Le skill ne contredit pas `AGENTS.md` ni les documents de référence.
- [ ] Le skill est testé sur au moins un prompt réel.
- [ ] Il est indexé ici et signalé dans le journal.

## 7. Roadmap

- [ ] Tester les skills sur des tâches réelles et ajuster les descriptions.
- [ ] Ajouter un skill `socle-incident` (réponse à incident) quand l’ops sera en place.
- [ ] Ajouter un skill `socle-onboarding-client` (provisioning d’une instance) quand le modèle ops sera validé.
- [ ] Évaluer les skills (jeux de prompts, résultats attendus) quand les flux métier existeront.
- [ ] Envisager un plugin/package si les skills deviennent nombreux.

## 8. Références locales

- `AGENTS.md`
- `resources/vision_produit.md`
- `resources/architecture_fonctionnelle.md`
- `resources/modules.md`
- `resources/securite.md`
- `resources/specialisations/`
