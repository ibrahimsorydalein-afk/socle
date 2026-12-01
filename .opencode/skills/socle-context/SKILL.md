---
name: Socle Context
description: Utiliser au début de toute tâche sur le projet Socle (code, documentation, design, sécurité, données, ops) pour charger le contexte produit, l'architecture A/B/C, les conventions et la fiche de spécialisation pertinente avant de proposer ou modifier quoi que ce soit.
---

# Socle Context

## Quand utiliser

Au démarrage de toute tâche sur Socle, surtout si l’utilisateur parle d’un module, d’un écran, d’une table, d’une permission ou d’une mise en production.

## Étapes

1. Lire `AGENTS.md` et la dernière entrée de `resources/journal_implementation.md`.
2. Identifier le domaine de la demande :
   - produit / module ;
   - design / UX ;
   - code / revue ;
   - sécurité ;
   - données / Supabase ;
   - tests / QA ;
   - ops / déploiement.
3. Charger la fiche correspondante dans `resources/specialisations/` :
   - `01-essence-produit.md`
   - `02-design-ux-ui.md`
   - `03-code-review.md`
   - `04-bonnes-pratiques-dev.md`
   - `05-securite-anti-piratage.md`
   - `06-donnees-supabase-rls.md`
   - `07-tests-qa.md`
   - `08-ops-deploiement.md`
4. Vérifier le statut du module concerné dans `resources/modules.md`. Si le module n’est pas **Validé**, utiliser le skill `socle-validate-module`.
5. Résumer en quelques lignes : objectif, module/niveau A/B/C, contraintes, fichiers concernés, prochaine action.

## Règles

- Les documents de `resources/` sont la source de vérité ; ne pas inventer une décision produit.
- Ne pas écrire de code produit pour un module non validé par un cas réel.
- Server-first, sécurité serveur, Zod, RLS : voir `AGENTS.md`.
- Répondre en français, avec les termes techniques anglais nécessaires.

## Sortie attendue

Un court bloc « Contexte » suivi d’un plan d’action vérifiable. Si une information bloque, poser uniquement la question nécessaire.
