---
name: Socle Design Review
description: Utiliser pour concevoir ou relire un écran, un composant ou un parcours Socle. Vérifie tokens, mobile-first, accessibilité WCAG AA, états (vide/chargement/erreur/succès) et cohérence avec le design system. Déclencheur : toute demande UI/UX, même un petit composant.
---

# Socle Design Review

## Quand utiliser

- Création ou modification d’un écran, formulaire, tableau, badge, modale ou navigation.
- Revue UI d’une contribution.
- Doute sur mobile, accessibilité, libellés ou hiérarchie visuelle.

## Étapes

1. Lire `resources/design_system.md` et `resources/specialisations/02-design-ux-ui.md`.
2. Identifier l’objectif de l’écran et l’action principale attendue.
3. Vérifier la structure avant le style : hiérarchie, contenu, états.
4. Passer la checklist ci-dessous.
5. Proposer des corrections classées : bloquant / majeur / mineur / suggestion.

## Checklist

### Structure et clarté

- [ ] Le but de l’écran est compréhensible en moins de 5 secondes.
- [ ] Un seul CTA primary par zone ; action principale évidente.
- [ ] Titre H1 unique par page ; hiérarchie H1 → H2 → H3 cohérente.
- [ ] Libellés en français, clairs pour un utilisateur terrain (pas de jargon).
- [ ] Statuts lisibles : couleur **+ texte** (+ icône si utile), jamais la couleur seule.

### États obligatoires

- [ ] Vide avec action proposée (pas un écran mort).
- [ ] Chargement (skeleton ou indicateur).
- [ ] Erreur explicite avec action de récupération.
- [ ] Succès / confirmation.
- [ ] Désactivé / permissions insuffisantes.

### Mobile et accessibilité

- [ ] Conçu mobile-first, vérifié petit écran puis desktop.
- [ ] Touch targets ≥ 44 px ; actions critiques espacées.
- [ ] Focus visible et navigation clavier complète.
- [ ] Contraste WCAG AA respecté (texte, bordures, icônes).
- [ ] Labels explicites liés aux champs ; erreurs associées au bon champ.
- [ ] Tableau lisible sur mobile (cartes ou scroll maîtrisé).
- [ ] Aucune information importante transmise par la couleur seule.

### Style et tokens

- [ ] Classes Tailwind + variables CSS / tokens ; aucun hex en dur.
- [ ] Espacements multiples de 4 px (4, 8, 12, 16, 24, 32, 48, 64).
- [ ] Rayons cohérents (sm 6, md 10, lg 14).
- [ ] `cn()` de `@/lib/utils` utilisé pour fusionner les classes.
- [ ] Densité adaptée au contexte terrain (confort vs compact, à valider).

### Composants et parcours

- [ ] Modal réservée aux confirmations / formulaires courts ; drawer pour détail rapide.
- [ ] Toast pour feedback éphémère ; alert pour message persistant.
- [ ] Navigation : état actif visible, sidebar desktop, drawer/bottom nav mobile.
- [ ] Parcours testé avec un cas réel, pas seulement des données fictives.
- [ ] Données sensibles non affichées inutilement.

## Anti-patterns à signaler

- Écran vide sans action.
- Multiples boutons primary.
- Surcharge de bordures / couleurs.
- Tableau illisible sur mobile.
- Modale pour un flux long.
- Messages techniques (« 500 », « null »).
- Branding client qui casse le contraste ou la hiérarchie.

## Règles

- Ne pas inventer de décision non validée (police définitive, couleur primary, mode sombre) : renvoyer aux points ouverts de la fiche design.
- Ne pas proposer une UI qui contourne les permissions serveur.
- Rester sobre et professionnel : pas de décor superflu.

## Sortie attendue

```md
## Revue design
- Écran / composant : …
- Objectif identifié : …
- Décision : conforme / réserves / à reprendre

### Bloquant
- fichier:ligne — problème — correction

### Majeur / mineur / suggestion
…

### Points ouverts à valider
- …
```
