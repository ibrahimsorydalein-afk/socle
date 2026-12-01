# Catalogue des modules — Socle

> **Statut** : brouillon de référence v0.1  
> **Date** : 2026-11-29  
> **Règle** : un module n’est “Validé” que s’il est confirmé par le fondateur ou un besoin client documenté. Sinon, il est “Candidat” ou “À rechercher”.

## 1. Légende des statuts

| Statut | Signification |
|---|---|
| **Validé** | Explicitement confirmé dans le contexte projet ou par un client |
| **Candidat** | Cohérent avec la vision, non approuvé, à prioriser |
| **À rechercher** | Besoin potentiel nécessitant enquête terrain avant spécification |

## 2. Modules transversaux (Niveau A)

### A-001 — Documents et archives
- **Niveau** : A | **Statut** : Candidat
- **Objectif** : Centraliser, classer et retrouver les documents d’entreprise.
- **Problème** : Documents dispersés (papier, WhatsApp, dossiers locaux), perte de versions, accès non maîtrisé.
- **Utilisateurs** : Admin, responsables, opérateurs autorisés.
- **Entités principales** : Document, Dossier/Catégorie, Version, Tag, Permission, Lien vers objet métier.
- **MVP** : upload, métadonnées, recherche/filtre, droits d’accès, aperçu/téléchargement, historique simple.
- **Dépendances** : Socle auth/permissions, stockage fichiers, audit.
- **Priorité** : Haute.
- **Questions ouvertes** : types de documents prioritaires ? besoins OCR/signature ? rétention légale ?

### A-002 — Demandes et circuits de validation
- **Niveau** : A | **Statut** : Candidat
- **Objectif** : Standardiser les demandes internes et les validations.
- **Problème** : Validations orales/informelles, pas de trace, délais non maîtrisés.
- **Utilisateurs** : Demandeurs, validateurs, admins.
- **Entités principales** : Demande, Type de demande, Étape de validation, Décision, Commentaire, Pièce jointe.
- **MVP** : création de demande, circuit configurable simple, approbation/rejet, notifications, historique.
- **Dépendances** : Auth/permissions, notifications, audit, documents (optionnel).
- **Priorité** : Haute.
- **Questions ouvertes** : niveaux de validation ? délégation ? SLA/délais ?

### A-003 — Registres et formulaires
- **Niveau** : A | **Statut** : Candidat
- **Objectif** : Remplacer les registres papier/Excel par des formulaires numériques structurés.
- **Problème** : Saisie incohérente, données difficiles à exploiter.
- **Utilisateurs** : Opérateurs, responsables, admins.
- **Entités principales** : Formulaire, Champ, Entrée/Registre, Template, Validation de saisie.
- **MVP** : constructeur de formulaire simple, saisie, liste/filtre/export, permissions.
- **Dépendances** : Auth/permissions, audit, export.
- **Priorité** : Moyenne-Haute.
- **Questions ouvertes** : formulaires dynamiques complexes ? signatures ? mode hors-ligne ?

### A-004 — Incidents et tâches
- **Niveau** : A | **Statut** : Candidat
- **Objectif** : Déclarer, assigner et suivre incidents et tâches.
- **Problème** : Incidents non tracés, responsabilités floues, résolution lente.
- **Utilisateurs** : Opérateurs, responsables, maintenance/support.
- **Entités principales** : Incident/Tâche, Statut, Priorité, Assignation, Commentaire, Pièce jointe.
- **MVP** : création, assignation, statuts, commentaires, filtres, notifications.
- **Dépendances** : Auth/permissions, notifications, audit.
- **Priorité** : Moyenne.
- **Questions ouvertes** : SLA ? escalade ? lien avec équipements/missions ?

### A-005 — Notifications
- **Niveau** : A | **Statut** : Candidat
- **Objectif** : Informer les utilisateurs des événements importants.
- **Problème** : Informations critiques manquées, dépendance à des canaux informels.
- **Utilisateurs** : Tous les utilisateurs concernés.
- **Entités principales** : Notification, Préférence, Canal, Événement déclencheur.
- **MVP** : notifications in-app, centre de notifications, marquer lu/non lu.
- **Dépendances** : Auth, événements métier.
- **Priorité** : Haute (socle transverse).
- **Questions ouvertes** : email/SMS/WhatsApp ? horaires silencieux ?

### A-006 — Rapports et tableaux de bord
- **Niveau** : A | **Statut** : Candidat
- **Objectif** : Donner une vue synthétique de l’activité et des indicateurs.
- **Problème** : Décisions basées sur des informations incomplètes ou tardives.
- **Utilisateurs** : Décideurs, responsables.
- **Entités principales** : Dashboard, Widget/Indicateur, Rapport, Filtre, Export.
- **MVP** : tableaux de bord simples par module, filtres date, export CSV/PDF (à valider).
- **Dépendances** : Modules métiers, audit, permissions.
- **Priorité** : Moyenne.
- **Questions ouvertes** : KPIs prioritaires par secteur ? fréquence ?

### A-007 — Historique et audit
- **Niveau** : A | **Statut** : Candidat
- **Objectif** : Tracer les actions sensibles et fournir une preuve d’activité.
- **Problème** : Impossible de savoir qui a modifié/validé quoi.
- **Utilisateurs** : Admins, direction, audit/compliance.
- **Entités principales** : AuditEvent, Acteur, Ressource, Diff, Horodatage.
- **MVP** : journal d’audit consultable, filtres, export restreint.
- **Dépendances** : Auth/permissions, tous modules.
- **Priorité** : Haute.
- **Questions ouvertes** : rétention ? immutabilité ? accès support Socle ?

## 3. Modules sectoriels (Niveau B)

### B-001 — Transport et logistique
- **Niveau** : B | **Statut** : À rechercher
- **Objectif** : Gérer les opérations de transport (missions, flotte, chauffeurs, livraisons).
- **Problème** : Suivi opérationnel dispersé, documents véhicules/chauffeurs non centralisés.
- **Utilisateurs** : Dispatchers, responsables flotte, chauffeurs, admin.
- **Entités principales** : Véhicule, Chauffeur, Mission, Livraison, Document véhicule, Affectation.
- **MVP** : à définir après recherche terrain.
- **Dépendances** : A-001, A-002, A-005, A-007.
- **Priorité** : Haute (premier domaine d’exploration).
- **Questions ouvertes** : types de transport, documents obligatoires, workflow mission, preuves de livraison.

### B-002 — Transport de carburant (domaine exploratoire)
- **Niveau** : B | **Statut** : À rechercher
- **Objectif** : Comprendre et digitaliser les processus spécifiques aux transporteurs de carburant.
- **Problème** : Procédures critiques potentiellement manuelles ; détails non validés.
- **Utilisateurs** : à confirmer (dispatch, chauffeurs, HSE, direction, clients).
- **Entités principales envisagées** : à confirmer (mission, chargement, camion-citerne, chauffeur, bon de livraison, documents conformité).
- **MVP** : aucun — recherche terrain préalable obligatoire.
- **Dépendances** : B-001 potentiel, modules A.
- **Priorité** : Haute pour la découverte, non implémentation.
- **Sujets à étudier** : planification missions, affectation chauffeur/camion, documents véhicules/chauffeurs, chargement/déchargement, bons de livraison, incidents/HSE, contrôles, facturation/validation, suivi kilométrage/maintenance.
- **Note** : ne pas supposer que tous les transporteurs ont les mêmes procédures.

### B-003 — Distribution et stocks
- **Niveau** : B | **Statut** : Candidat
- **Objectif** : Suivre stocks, mouvements, inventaires et commandes.
- **Problème** : Écarts de stock, traçabilité faible.
- **Utilisateurs** : Magasiniers, responsables logistique, achats.
- **Entités principales** : Produit, Stock, Mouvement, Inventaire, Commande.
- **MVP** : à définir.
- **Dépendances** : A-003, A-005, A-007.
- **Priorité** : Moyenne.
- **Questions ouvertes** : multi-dépôts ? valorisation ? intégration comptable ?

### B-004 — Gestion du personnel / RH
- **Niveau** : B | **Statut** : Candidat
- **Objectif** : Gérer dossiers employés, absences, demandes administratives.
- **Problème** : Dossiers dispersés, demandes non tracées.
- **Utilisateurs** : RH, managers, employés.
- **Entités principales** : Employé, Contrat/Document RH, Absence, Demande.
- **MVP** : à définir.
- **Dépendances** : A-001, A-002, A-005, A-007.
- **Priorité** : Moyenne.
- **Questions ouvertes** : paie hors périmètre ? données sensibles ? conformité locale ?

## 4. Extensions spécifiques (Niveau C)

### C-001 — Extensions client
- **Niveau** : C | **Statut** : Candidat (mécanisme)
- **Objectif** : Répondre à un besoin propre à un client sans polluer le cœur.
- **Problème** : Procédures spécifiques non couvertes par A/B.
- **Utilisateurs** : Variables selon client.
- **Entités principales** : Variables.
- **MVP** : cadre de décision + isolation du code/config + documentation.
- **Dépendances** : Socle, modules A/B concernés.
- **Priorité** : Au cas par cas.
- **Règle** : documenter le besoin, évaluer la généralisation possible, isoler l’implémentation, éviter les forks non maintenus.

## 5. Backlog de découverte

| ID | Sujet | Type | Statut | Prochaine action |
|---|---|---|---|---|
| D-001 | Processus réels transporteurs de carburant | Recherche terrain | À rechercher | Interviews, observation, cartographie |
| D-002 | Besoins transversaux prioritaires | Priorisation | À rechercher | Identifier le module A le plus urgent |
| D-003 | Contraintes connexion/mobile/terrain | Technique/UX | À rechercher | Valider avec utilisateurs pilotes |
| D-004 | Exigences documentaires/légales locales | Compliance | À rechercher | Collecter exigences par secteur |

## 6. Points à valider

- [ ] Quel premier module A livrer (documents, validations, ou formulaires) ?
- [ ] Périmètre exact du premier pilote transport carburant.
- [ ] Niveau de personnalisation attendu par les premiers clients.
- [ ] Besoins de rapports/exports par profil.
- [ ] Contraintes réglementaires par secteur.

## FMS hydrocarbure (cahier des charges fourni, combiné)

**`resources/11_fms_hydrocarbure.md`.** FMS **prioritaire + combiné socle**, **NON validé** (Candidat/À rechercher), **pas construire** sans `socle-validate-module` + `validation_cas_reel`. B-001/B-002/B-004 + A + C. `FMS` ≠ remplacement stack/socle. 
