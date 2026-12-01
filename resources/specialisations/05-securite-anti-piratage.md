# Fiche — Sécurité et anti-piratage

> **Statut** : référence v0.1
> **Date** : 2026-12-01
> **Domaine** : sécurité opérationnelle (fondateur + équipe)
> **Source** : `resources/securite.md` (référence complète et suivi section 12)

## 1. Objectif

Éviter de perdre le contrôle du projet : comptes, domaine, code, données, backups. La majorité des piratages réussis passent par un **compte**, un **lien**, un **prestataire** ou une **sauvegarde non testée** — pas par une attaque technique sophistiquée.

## 2. Les 8 réflexes

1. **Comptes critiques au nom de l’entreprise ou du fondateur**, jamais au nom d’un prestataire.
2. **MFA activée** sur tous les comptes critiques.
3. **Mots de passe uniques** dans un gestionnaire de mots de passe.
4. **Aucun secret** dans le code, Git, WhatsApp ou un email.
5. **Vérifier par un canal connu** toute demande d’argent, d’accès ou de changement de coordonnées.
6. **Moindre privilège** pour chaque personne, service et clé.
7. **Sauvegardes testées** : une sauvegarde non restaurée n’existe pas.
8. **Double validation** pour l’argent, le domaine/DNS et les accès super-admin.

## 3. Comptes critiques

| Service | Propriétaire attendu | MFA | Remarque |
|---|---|---|---|
| Domaine + DNS | Entreprise / fondateur | Obligatoire | Verrou de transfert activé |
| Hébergeur / cloud | Entreprise | Obligatoire | Pas de compte perso prestataire |
| Supabase / base de données | Entreprise | Obligatoire | Clés séparées dev/staging/prod |
| GitHub / code | Entreprise | Obligatoire | Accès prestataire nominatif et expirant |
| Email admin | Entreprise | Obligatoire | Récupération sécurisée |
| Stores mobiles (si applicable) | Entreprise | Obligatoire | Compte développeur au nom de l’entreprise |
| Paiement / facturation | Entreprise | Obligatoire | Double validation |

> Tenir ce tableau à jour dans `resources/securite.md` section 12 avec statut et preuve.

## 4. Phishing et arnaques — signaux et réflexes

| Signal | Risque | Réflexe |
|---|---|---|
| Urgence artificielle (« payez maintenant », « compte bloqué ») | Phishing / fraude | Pause, vérifier par canal officiel |
| Demande d’OTP, mot de passe, clé API | Prise de compte | Ne jamais partager |
| Changement d’IBAN par email/WhatsApp | Fraude au virement | Appeler le numéro connu |
| Prestataire qui demande un accès propriétaire total | Perte de contrôle | Accès minimal + contrat |
| Domaine/hébergement au nom du prestataire | Dépendance/otage | Comptes au nom de l’entreprise |
| « Support » qui veut un accès à distance | Piratage | Refuser sauf procédure vérifiée |
| Offre trop belle, licence douteuse, plugin cracké | Malware/backdoor | Sources officielles uniquement |

**Procédure de vérification** : ne jamais répondre au canal qui demande ; rappeler le contact connu ; vérifier l’identité ; faire valider par une seconde personne pour l’argent/les accès.

## 5. Prestataires

Avant de donner accès :

- [ ] Contrat : périmètre, livrables, propriété du code, confidentialité, révocation.
- [ ] Compte **nominatif**, pas de compte partagé.
- [ ] Rôle **minimal** et date d’expiration.
- [ ] Accès révoqué à la fin de la mission.
- [ ] Aucun accès propriétaire (domaine, facturation, super-admin).
- [ ] Paiement traçable, pas de total avant jalon validé.
- [ ] Changement de coordonnées bancaires vérifié oralement.

## 6. Sauvegardes et continuité

- Sauvegarde **automatique**, chiffrée, stockée séparément.
- Par instance/client : DB, stockage fichiers, configuration.
- **Test de restauration** régulier (mensuel/trimestriel selon criticité), avec compte rendu.
- Rétention définie : données métier, logs, audits, backups.
- Procédure de départ client : export, suppression, preuve.

## 7. Appareils et accès personnels

- Mises à jour système et navigateur.
- Verrouillage de session, chiffrement du disque.
- Pas de session admin prod laissée ouverte.
- Pas de connexion à la prod depuis un appareil inconnu ou partagé.
- Révoquer immédiatement les accès d’une personne qui part.

## 8. En cas d’incident

1. **Contenir** : révoquer clés/sessions, désactiver comptes suspects, isoler l’instance.
2. **Évaluer** : portée, données touchées, vecteur probable.
3. **Restaurer** : depuis un backup sain si nécessaire.
4. **Tracer** : horodatage, actions, preuves.
5. **Communiquer** : en interne, puis clients/autorités si requis.
6. **Corriger** : patch, rotation des secrets, renforcement.

## 9. Rythme de vérification

- **Avant chaque mise en production** : checklist `securite.md` section 9.
- **Chaque mois** : MFA, comptes critiques, backups, accès prestataires.
- **À chaque changement** : nouveau prestataire, nouveau domaine, nouvel accès admin.

## 10. À ne pas promettre

Ne pas affirmer « conforme », « inviolable » ou « 100 % sécurisé ». La sécurité est un ensemble de mesures et de vérifications continues.
