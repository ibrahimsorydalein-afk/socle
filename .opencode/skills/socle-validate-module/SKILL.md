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
