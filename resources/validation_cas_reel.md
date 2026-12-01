# Validation par un cas réel — premier module A

> **Statut** : en attente du cas réel. Le module **A-001 — Documents et archives** reste **Candidat** dans `modules.md` tant que la validation ci-dessous n’est pas complétée.
> **Date** : 2026-11-29
> **Règle** : aucun code produit n’est écrit avant la validation de ce cas. Ce document décrit une cible, pas une fonctionnalité confirmée.

## 1. Périmètre pressenti (non validé)

Issu du catalogue `resources/modules.md` :

- Centraliser, classer et retrouver les documents d’entreprise.
- MVP envisagé : upload, métadonnées, recherche/filtre, droits d’accès, aperçu/téléchargement, historique simple.
- Dépendances : authentification/permissions, stockage fichiers, audit.

## 2. Cas réel à renseigner

> À compléter à partir d’un échange avec l’entreprise pilote. Ne pas inventer de réponse : laisser « À renseigner » si l’information manque.

| Information | Réponse attendue |
|---|---|
| Entreprise pilote / secteur | Nom (ou anonymisé), taille, domaine d’activité |
| Processus manuel actuel | Étapes réelles, supports utilisés (papier, WhatsApp, dossiers locaux…), durée, fréquence |
| Type(s) de document concerné(s) | Ex. bons de livraison, documents véhicules, contrats ; volume approximatif |
| Problème observé | Ce qui se passe concrètement aujourd’hui (perte, retard, doublon, erreur, non-conformité) |
| Impact chiffré | Temps perdu, nombre d’occurrences, coût ou risque concret |
| Acteurs et rôles | Qui crée, dépose, consulte, valide, administre ; qui ne doit pas voir quoi |
| Traçabilité requise | Quelles informations doivent être prouvées (qui, quoi, quand, version, validation) |
| Rétention / conformité | Durée de conservation, exigence légale ou contractuelle connue |
| Contraintes terrain | Connexion, mobile, formats de fichiers, langue, niveau numérique des utilisateurs |
| Exemples anonymisés | 3 à 5 documents ou situations réelles, sans donnée sensible |
| Résultat attendu | Ce que l’utilisateur doit pouvoir faire de bout en bout, et ce qui serait un échec |

## 3. Critères de validation

- [ ] Le cas est décrit par une personne de l’entreprise pilote (ou documenté par une source identifiable) — ce n’est pas une hypothèse produit.
- [ ] Le problème est réel, récurrent et chiffré.
- [ ] Le flux de bout en bout est cartographié et reconnu par les acteurs concernés.
- [ ] Les rôles et permissions sont confirmés, y compris les restrictions de consultation.
- [ ] Les besoins de traçabilité, de version et de rétention sont précisés.
- [ ] Les contraintes terrain (connexion, mobile, formats) sont confirmées.
- [ ] Le MVP envisagé couvre le cas réel sans fonctionnalité spéculative ajoutée.
- [ ] La part spécifique au client est identifiée séparément de la partie réutilisable (niveau A).
- [ ] Les exigences sécurité/issues de `resources/securite.md` sont prises en compte (accès minimal, audit, stockage des fichiers).

## 4. Décision

Tant que les critères ci-dessus ne sont pas cochés :

- A-001 reste **Candidat** dans `resources/modules.md` ;
- la Phase 2 du plan d’implémentation n’est pas démarrée ;
- aucun code produit n’est écrit.

Après validation : modifier le statut de A-001 en **Validé**, dater la décision, puis uniquement alors démarrer l’implémentation.
