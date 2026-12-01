# Fiche — Tests et QA

> **Statut** : référence v0.1 (outillage à choisir)
> **Date** : 2026-12-01
> **Domaine** : tests / qualité
> **Source** : `resources/bonne_pratique_nextjs.md`

## 1. Objectif

Prouver qu’un flux fonctionne et qu’une régression est détectée avant la production. Priorité aux parcours critiques et à la sécurité, pas au taux de couverture artificiel.

## 2. Pyramide cible

| Niveau | Cible | Exemples |
|---|---|---|
| **Unitaire** | Utils, validation Zod, calculs, formatage | `isSafeRedirectPath`, schémas, transformations |
| **Intégration** | Server Actions, RLS, permissions | créer un document, approuver une demande, refus inter-instance |
| **E2E** | Parcours utilisateur critique | connexion → liste → détail → action → historique |

## 3. Priorités de test

1. Authentification et session.
2. Permissions et isolation entre utilisateurs/instances.
3. Création et validation d’un objet métier.
4. Upload/téléchargement de document (type, taille, accès).
5. Journal d’audit sur action sensible.
6. Erreurs et états vides.

## 4. Seuils minimum avant merge

- `pnpm lint` passe.
- `pnpm build` passe.
- Test ajouté pour toute logique critique nouvelle ou modifiée.
- Test de non-régression pour tout bug corrigé.
- Checklist sécurité de `03-code-review.md` passée.

## 5. Scénarios minimum par module

### A-001 Documents et archives

- [ ] Un utilisateur autorisé dépose un document valide.
- [ ] Un type/taille invalide est refusé.
- [ ] Un utilisateur non autorisé ne peut pas consulter le document.
- [ ] L’historique/version est visible pour un utilisateur autorisé.
- [ ] Un accès inter-instance échoue.

### A-002 Demandes et validations

- [ ] Création d’une demande valide.
- [ ] Un validateur approuve/rejette ; la décision est tracée.
- [ ] Un utilisateur non validateur ne peut pas décider.
- [ ] Les transitions d’état invalides sont refusées.

### A-003 Registres et formulaires

- [ ] Saisie conforme acceptée.
- [ ] Saisie non conforme rejetée avec message clair.
- [ ] Liste/filtre/export respectent les permissions.

## 6. Données de test

- Jamais de données réelles de client dans les tests.
- Jeux de données anonymisés ou générés.
- Un utilisateur par rôle clé (admin, responsable, opérateur).
- Deux instances distinctes pour prouver l’isolation.

## 7. QA manuelle avant livraison

- [ ] Parcours principal testé sur mobile et desktop.
- [ ] États vide/chargement/erreur vérifiés.
- [ ] Permissions testées avec un compte restreint.
- [ ] Aucun secret visible dans le navigateur ou les logs.
- [ ] Messages d’erreur compréhensibles.
- [ ] Le journal est à jour.

## 8. Outillage (à valider)

- [ ] Unitaire/intégration : Vitest (candidat).
- [ ] E2E : Playwright (candidat).
- [ ] CI : lint + build + tests sur chaque PR.
- [ ] Rapport de test conservé pour les livraisons sensibles.

## 9. Anti-patterns

- Tester uniquement l’UI et pas les permissions serveur.
- Tests qui utilisent la clé `service_role` pour contourner la RLS.
- Tests dépendants de données de production.
- Couverture élevée sans scénario critique.
- Merge avec tests rouges ou ignorés.
