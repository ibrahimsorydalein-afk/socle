# Fiche — Design, UX et UI

> **Statut** : référence v0.1
> **Date** : 2026-12-01
> **Domaine** : design / UX / UI
> **Source** : `resources/design_system.md`

## 1. Intention

Donner l’impression d’un produit **fiable, professionnel et premium**, capable de convaincre des entreprises. Sobriété, clarté, confiance, modernité, personnalisation contrôlée. S’inspirer de la lisibilité des bons SaaS/ERP B2B **sans copier** une identité existante.

## 2. Règles non négociables

- **Tokens uniquement** : classes Tailwind + variables CSS. Aucun hex en dur dans les composants.
- **Mobile-first** : concevoir d’abord petit écran, enrichir ensuite.
- **Accessibilité WCAG AA** : contraste, focus visible, labels explicites, navigation clavier.
- **Pas de couleur seule** : un statut = couleur + texte (+ icône si utile).
- **Touch targets ≥ 44 px** et actions critiques non collées.
- **Un seul CTA primary par zone**.
- **États obligatoires** : vide, chargement, erreur, succès, désactivé.
- **Français** : libellés clairs, pas de jargon technique visible.

## 3. Hiérarchie visuelle

| Élément | Règle |
|---|---|
| H1 | 32/40, semibold, un seul par page |
| H2 | 24/32, semibold |
| H3 | 20/28, semibold |
| Body | 14/20 ou 16/24 |
| Small | 12/16 |
| Espacements | base 4 px : 4, 8, 12, 16, 24, 32, 48, 64 |
| Conteneur | 1280–1440 px selon vue |
| Rayons | sm 6, md 10, lg 14 |

## 4. Composants et patterns

- **Bouton** : primary, secondary, ghost, destructive ; états hover/focus/disabled/loading.
- **Input** : label visible, aide optionnelle, erreur explicite liée au champ.
- **Table** : en-tête lisible, tri/filtre, pagination, état vide actionnable ; sur mobile → cartes ou scroll maîtrisé.
- **Badge** : statut métier lisible (Brouillon, En attente, Validé, Rejeté, En cours, Archivé).
- **Card** : titre, contenu, actions secondaires.
- **Modal/Drawer** : modal pour confirmation/form court, drawer pour détail rapide.
- **Alert/Toast** : toast pour feedback éphémère, alert pour message persistant.
- **Navigation** : sidebar claire, état actif visible, collapse desktop ; mobile en drawer ou bottom nav.

## 5. Parcours à soigner

1. **Connexion** : erreur compréhensible, pas de fuite d’information, focus sur le premier champ.
2. **Liste** : filtres visibles, recherche, pagination, état vide avec action.
3. **Détail** : en-tête avec statut + actions, contenu en sections, historique/audit accessible.
4. **Création/édition** : formulaire structuré, validation inline, sauvegarde/annulation claires.
5. **Validation** : décision explicite (approuver/rejeter/demander complément), confirmation et trace.
6. **Erreur** : message humain, action de récupération, pas de détails techniques sensibles.

## 6. Checklist de revue design

- [ ] Le but de l’écran est compréhensible en moins de 5 secondes.
- [ ] L’action principale est évidente et unique.
- [ ] Les états vide/chargement/erreur/succès existent.
- [ ] Le mobile a été vérifié (pas seulement le desktop).
- [ ] Les contrastes et le focus clavier sont corrects.
- [ ] Les statuts ne reposent pas sur la couleur seule.
- [ ] Les libellés sont en français et compréhensibles par un utilisateur terrain.
- [ ] Aucun hex en dur : les tokens sont utilisés.
- [ ] Les données sensibles ne sont pas affichées inutilement.
- [ ] Le parcours est testé avec un cas réel, pas seulement avec des données fictives.

## 7. Anti-patterns

- Écran vide sans action proposée.
- Multiplier les boutons primaires.
- Surcharger de bordures/couleurs.
- Tableau illisible sur mobile.
- Modale pour un flux long.
- Messages d’erreur techniques (« 500 », « null »).
- Branding client qui casse le contraste ou la hiérarchie.

## 8. Points à valider

- [ ] Police finale (Geist, Inter, Sora…).
- [ ] Couleur primary par défaut de Socle.
- [ ] Densité confort vs compact pour les écrans opérationnels.
- [ ] Mode sombre : prioritaire ou plus tard.
- [ ] Logo / identité définitive.
