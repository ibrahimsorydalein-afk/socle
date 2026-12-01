# Fiche — Ops et déploiement

> **Statut** : référence v0.1 (cible)
> **Date** : 2026-12-01
> **Domaine** : ops / déploiement
> **Source** : `resources/securite.md`, `resources/plan_implementation.md`

## 1. Modèle cible

**Une instance indépendante par client** : application, base de données, stockage, secrets, logs et backups séparés. Une compromission d’une instance ne doit pas donner accès aux autres.

## 2. Environnements

| Environnement | Usage | Données |
|---|---|---|
| **dev** | Développement local | Fictives / anonymisées |
| **staging** | Recette, tests de migration | Anonymisées |
| **prod** | Client | Réelles, accès restreint |

- Secrets séparés par environnement.
- Pas d’accès admin prod depuis un compte partagé.
- HTTPS partout, HSTS activé.

## 3. Checklist avant mise en production

- [ ] `pnpm lint` et `pnpm build` passent.
- [ ] Migrations testées sur staging.
- [ ] Checklist sécurité `securite.md` section 9 passée.
- [ ] MFA et comptes critiques vérifiés.
- [ ] Backups configurés et **restauration testée**.
- [ ] RLS et permissions testées.
- [ ] Monitoring erreurs/disponibilité actif.
- [ ] Procédure de rollback écrite.
- [ ] Accès prestataires revus et expirants.
- [ ] Journal mis à jour.

## 4. Déploiement

1. Figer la version (commit/tag).
2. Vérifier les migrations et leur réversibilité.
3. Déployer sur staging, exécuter les tests critiques.
4. Sauvegarder avant migration destructive.
5. Déployer en production.
6. Vérifier les logs, l’auth et le parcours principal.
7. Documenter la mise à jour (version, date, changements).

## 5. Monitoring minimum

- Erreurs applicatives (serveur et client).
- Disponibilité et latence.
- Tentatives d’authentification anormales.
- Échecs de migration/backup.
- Espace disque/stockage.
- Alertes vers un canal connu (email/personne).

## 6. Mises à jour multi-instance

- Processus reproductible et tracé.
- Version de l’application connue par instance.
- Propagation maîtrisée des évolutions du cœur.
- Migrations DB compatibles avec les données existantes.
- Fenêtre de maintenance communiquée si nécessaire.

## 7. Accès support Socle

- Temporaire, justifié et audité.
- Compte nominatif, jamais partagé.
- Révocation après intervention.
- Journalisation des accès admin.

## 8. Incident

1. **Contenir** : révoquer clés/sessions, isoler l’instance.
2. **Évaluer** : portée, données, vecteur.
3. **Restaurer** : backup sain si nécessaire.
4. **Tracer** : horodatage, actions, preuves.
5. **Communiquer** : interne, puis client/autorités si requis.
6. **Corriger** : patch, rotation des secrets, renforcement.

## 9. À valider

- [ ] Mode d’hébergement (cloud managé, VPS, on-premise, hybride).
- [ ] Outil de monitoring/observabilité.
- [ ] Stratégie de provisioning d’une nouvelle instance.
- [ ] RTO/RPO par type de client.
- [ ] Coût d’exploitation par instance.
