# Interactions et processus métier de SOCLE

> **Statut** : document de cadrage
> **Date** : 2026-12-01

## 1. Principes d’interaction entre modules

- Les modules ne doivent pas fonctionner comme des applications isolées : ils partagent les notions du socle (utilisateurs, instances, audit, notifications).
- Les flux transversaux (création → validation → action → archivage) doivent être réutilisables.
- Les modules métier ne doivent jamais dépendre d’un module plus bas dans la pyramide (socle > A > B > C).

## 2. Processus 1 — De la commande à la livraison

1. Client enregistré.
2. Commande créée.
3. Commande validée.
4. Opération créée.
5. Véhicule affecté.
6. Chauffeur affecté.
7. Mission exécutée.
8. Chargement enregistré (le cas échéant).
9. Livraison confirmée.
10. Bon de livraison archivé.
11. Facture préparée (optionnel selon modules).
12. Paiement suivi (optionnel).
13. Coûts de l’opération enregistrés (optionnel).
14. Rapport final disponible (optionnel).

## 3. Processus 2 — Gestion d’une panne / incident

1. Panne signalée.
2. Demande d’intervention créée.
3. Responsable maintenance examine.
4. Intervention validée.
5. Véhicule immobilisé (le cas échéant).
6. Réparations effectuées.
7. Dépenses enregistrées.
8. Véhicule remis en service.
9. Historique mis à jour.

## 4. Processus 3 — Gestion d’une dépense

1. Employé crée une dépense.
2. Catégorie / montant / justificatif.
3. Envoi au responsable.
4. Approbation / refus.
5. Service financier traite.
6. Dépense visible dans les rapports.

## 5. Processus 4 — Document expirant

1. Document enregistré avec date d’expiration.
2. SOCLE surveille l’échéance.
3. Alerte envoyée.
4. Responsable renouvelle le document.
5. Nouveau document archivé.

## 6. Processus 5 — Gestion des accès

1. Admin crée utilisateur / attribue rôle / permissions.
2. Accès aux menus et actions déterminés.
3. Actions sensibles tracées.

## 7. Points à valider

- Granularité des permissions (RBAC simple / avancé / ABAC).
- Modèle workflow générique vs workflows spécifiques.
- Notifications automatiques entre étapes.

## 8. Références

- `resources/architecture_fonctionnelle.md`
- `resources/modules.md`
- `resources/05_principes_techniques_et_multi_entreprises.md`
