---
name: Socle Verify
description: Utiliser avant de déclarer une tâche Socle terminée, livrée ou prête à merger. Exige des preuves fraîches (lint, build, tests, checklist sécurité, journal) et interdit les affirmations de succès non vérifiées. Déclencheur : toute phrase du type 'c'est fini', 'ça marche', 'prêt à livrer'.
---

# Socle Verify

## Quand utiliser

- Avant d’annoncer qu’une tâche est terminée.
- Avant un merge ou une mise en production.
- Après un correctif, pour prouver la non-régression.
- Quand une affirmation de succès est avancée sans preuve.

## Règle d’or

**Aucune affirmation de succès sans preuve exécutée et lue dans cette session.** « Ça devrait marcher » n’est pas une preuve. Si une commande n’a pas pu être lancée, le dire explicitement et indiquer le risque restant.

## Étapes

1. Identifier ce qui a changé et le comportement attendu.
2. Exécuter les vérifications disponibles et lire la sortie.
3. Vérifier la checklist sécurité / données si le changement touche auth, RLS, actions ou secrets.
4. Vérifier la QA manuelle si le changement touche l’UI.
5. Mettre à jour `resources/journal_implementation.md` si changement significatif.
6. Rendre un verdict avec preuves et risques restants.

## Commandes de base

```bash
pnpm lint
pnpm build
```

- Ajouter les tests pertinents pour la logique critique (outillage à valider dans `07-tests-qa.md`).
- Si le serveur tourne, vérifier le parcours réel (ex. `curl` sur la route concernée).

## Checklist

- [ ] Comportement attendu décrit précisément.
- [ ] `pnpm lint` exécuté, sortie lue.
- [ ] `pnpm build` exécuté, sortie lue.
- [ ] Tests ajoutés ou absence justifiée.
- [ ] Test de non-régression pour tout bug corrigé.
- [ ] Checklist `socle-security-review` passée si changement sensible.
- [ ] Checklist `socle-design-review` passée si changement UI.
- [ ] RLS / permissions testées si changement données.
- [ ] Mobile et accessibilité vérifiés si changement UI.
- [ ] Aucun secret ni donnée réelle exposé.
- [ ] Journal mis à jour.
- [ ] Avertissements non bloquants notés (ex. middleware déprécié, ESLint 9).

## Règles

- Ne pas masquer un échec : l’afficher et le corriger ou le signaler.
- Ne pas confondre « commande passée » et « fonctionnalité validée par un cas réel ».
- Ne pas affirmer la sécurité ou la conformité sans preuve : marquer « Non vérifié ».
- Distinguer clairement vérifications exécutées, non exécutées et risques restants.

## Sortie attendue

```md
## Vérification
- Objet : …
- Verdict : terminé et vérifié / terminé avec réserves / non vérifiable

### Preuves exécutées
- `pnpm lint` → …
- `pnpm build` → …
- tests / parcours → …

### Non exécuté
- … (raison)

### Risques restants / points à résoudre
- …
```
