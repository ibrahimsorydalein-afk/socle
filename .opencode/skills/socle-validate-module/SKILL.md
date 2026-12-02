---
name: Socle Validate Module
description: Utiliser avant d'implémenter ou de planifier un module ou une fonctionnalité métier de Socle. Vérifie le statut du module, l'existence d'un cas réel validé et bloque tout code produit non validé.
---

# Socle Validate Module

## Quand utiliser

Dès qu’une demande concerne un module métier (A-001, A-002, A-003…), une nouvelle fonctionnalité, un écran métier, une table ou un workflow.

## Étapes

1. Identifier le module et son niveau :
   - **A** transversal ;
   - **B** sectoriel ;
   - **C** spécifique client.
2. Lire son statut dans `resources/modules.md` : Validé / Candidat / À rechercher.
3. Lire `resources/validation_cas_reel.md` :
   - le cas réel est-il décrit ?
   - les critères de validation sont-ils cochés ?
4. Vérifier les dépendances du module et les décisions ouvertes.
5. Rendre une décision explicite :
   - **VALIDÉ** : le cas réel est documenté, les critères sont cochés → plan d’implémentation possible ;
   - **NON VALIDÉ** : pas de code produit ; proposer les questions manquantes et/ou remplir la fiche ;
   - **À CLARIFIER** : une information bloque ; poser la question précise.

## Règles

- Le catalogue ne vaut pas validation : un module « Candidat » ne se code pas.
- Aucun code produit avant la décision **VALIDÉ**.
- Exception : un prototype explicitement demandé, clairement étiqueté « jetable », hors production.
- Ne pas inventer de cas réel, de client, de chiffre ou de contrainte.
- Vérifier aussi les exigences de sécurité et de données du module.

## Sortie attendue

```md
## Décision module
- Module : A-00X — nom
- Niveau : A/B/C
- Statut catalogue : …
- Cas réel : documenté / manquant
- Décision : VALIDÉ / NON VALIDÉ / À CLARIFIER
- Raisons : …
- Prochaine action : …
```


## Mode flexible explicite (ajout)

- **Si l’utilisateur fournit une spécification détaillée** (cahier des charges, objectifs, périmètre, modules, règles métier, exemples) **et demande explicitement l’implémentation**, tu peux **commencer sans remplir `resources/validation_cas_reel.md`.**
- **Ni cas réel validé, ni prototype jetable obligatoire** dans ce cas.
- **Mais tu fais d’abord une recherche complémentaire en ligne** (websearch / webfetch) pour trouver **bonnes pratiques, modèles, suggestions** et vérifier cohérence, puis tu implémentes.
- **Tu ne marques PAS `socle-validate-module` `VALIDÉ`.** Tu conserves statut **Candidat** + `module_flags` OFF + `validation_cas_reel` à renseigner + pilote réel à valider + prototype/non prod.
- **Tu ne contournes pas** sécurité (`has_permission`, RLS, Zod, `getUser`, service key serveur, audit), `socle-security-review`, `socle-supabase`, `socle-design-review`, `socle-code-review`, `socle-verify`, `socle-context`.
- **Tu ne renommes pas prototype.** Présenter ≠ module validé.
- **Ne pas inventer** cas réel, client, chiffre, contrainte, règle métier, réglementation, densité/température hydrocarbure. 
- **Si quelque chose n’est pas précisé, poser la question précise.**
- **La décision `socle-validate-module` peut être `À CLARIFIER` + implémentation autorisée par l’utilisateur** (non `VALIDÉ` pour production).
