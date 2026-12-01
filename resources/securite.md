# Sécurité et prévention des risques — Socle

> **Statut** : référence v0.1  
> **Date** : 2026-11-29  
> **Audience** : fondateur, équipe produit/tech, administrateurs client  
> **Périmètre** : sécurité technique + prévention fraude/arnaque + gouvernance opérationnelle.

## 1. Objectifs

- Protéger les données des clients et de leurs utilisateurs.
- Réduire les risques de piratage, fuite de données, indisponibilité et fraude.
- Donner au fondateur des règles simples pour éviter les arnaques (prestataires, faux services, phishing, ingénierie sociale).
- Établir des réflexes de base avant même le lancement commercial.

> **Principe** : aucune mesure unique ne suffit. La sécurité repose sur des couches : accès, code, infra, données, processus humains.

## 2. Règles d’or (non négociables)

1. **Jamais de secrets dans le code** : clés API, service role, mots de passe, tokens MCP, clés privées restent dans des gestionnaires de secrets / env locaux non versionnés.
2. **Moindre privilège** : chaque personne, service ou clé n’a que les droits nécessaires.
3. **Vérifier côté serveur** : l’UI n’est pas une protection. Toute action sensible est validée serveur (auth, permissions, Zod, RLS/policies).
4. **Tracer les actions sensibles** : qui a fait quoi, quand, sur quoi.
5. **Sauvegardes testées** : une sauvegarde non restaurée n’est pas une sauvegarde.
6. **Double validation pour l’argent et les accès critiques** : paiements, changements de domaine, accès admin, transferts de propriété.
7. **Zéro confiance par défaut** : ne pas faire confiance à un email, un lien, une pièce jointe, un “support”, ou un prestataire sans vérification.

## 3. Anti-arnaque / anti-fraude (fondateur)

### 3.1 Signaux d’alerte

| Signal | Risque | Réflexe |
|---|---|---|
| Urgence artificielle (“payez maintenant”, “compte bloqué”) | Phishing / fraude | Pause, vérifier par canal officiel |
| Demande de code OTP/MFA, mot de passe, clé API | Prise de compte | Ne jamais partager |
| Changement d’IBAN/coordonnées de paiement par email/WhatsApp | Fraude au virement | Confirmer par appel au numéro connu |
| Prestataire qui demande accès propriétaire total sans contrat | Perte de contrôle | Accès minimal, contrat, comptes au nom de l’entreprise |
| Domaine/hébergement acheté avec le compte personnel du prestataire | Dépendance/otage | Comptes au nom du fondateur/entreprise |
| “Support” qui demande installation d’outil de contrôle à distance | Piratage | Refuser sauf procédure vérifiée |
| Offre trop belle, licence “à vie” douteuse, plugin cracké | Malware/backdoor | N’utiliser que des sources officielles |

### 3.2 Règles de gouvernance

- **Comptes critiques au nom de l’entreprise** : domaine, DNS, hébergeur, Supabase/cloud, GitHub, email admin, store mobile, paiement. Le fondateur garde l’accès propriétaire.
- **Contrat prestataire** : périmètre, livrables, propriété du code, confidentialité, révocation des accès, délais, pénalités/conditions.
- **Accès prestataires** : comptes nominatifs, rôle minimal, expiration, révocation en fin de mission. Pas de partage de compte.
- **Paiements** : facture, devis, identité vérifiée, canal de paiement traçable. Pour tout changement de coordonnées bancaires, vérification orale sur contact connu.
- **Validation à deux** : tout paiement important, changement DNS/domaine, suppression backup, accès super-admin.
- **Inventaire des accès** : maintenir une liste des services, comptes, propriétaires, admins, MFA activée.

### 3.3 Checklist avant de payer un prestataire/service

- [ ] Identité vérifiée (entreprise, registre, références, site, contacts).
- [ ] Contrat/devis clair et signé.
- [ ] Code et comptes restent la propriété de Socle/entreprise.
- [ ] Accès minimal et temporaire défini.
- [ ] Livrables, critères d’acceptation, maintenance, support définis.
- [ ] Aucun paiement total avant jalon validé (sauf petit acompte justifié).
- [ ] Moyens de paiement traçables.

## 4. Sécurité des accès et identités

- **MFA obligatoire** sur comptes fondateur, GitHub, cloud, Supabase, DNS, email, outils de paiement.
- **Mots de passe uniques** via gestionnaire de mots de passe.
- **Comptes nominatifs** : pas de compte partagé “admin@...” utilisé par plusieurs personnes.
- **RBAC** : rôles métier clairs, permissions minimales, revue périodique.
- **Offboarding** : désactiver immédiatement les accès d’un collaborateur/prestataire sortant.
- **Sessions** : expiration, invalidation en cas de compromission, `getUser()` côté serveur (jamais faire confiance à `getSession()` seul pour l’autorisation).

## 5. Sécurité applicative (tech)

### 5.1 Authentification et autorisation

- Toute Server Action / route sensible : vérifier l’identité (`supabase.auth.getUser()`), puis les permissions métier.
- Ne jamais exposer `SUPABASE_SERVICE_ROLE_KEY` au client. Utiliser `server-only` pour les modules secrets.
- RLS Supabase activée et testée sur les tables métier. La RLS est une barrière, pas un substitut à l’autorisation applicative.
- Vérifier l’appartenance à l’instance/client sur chaque ressource.

### 5.2 Validation et données

- **Zod** pour toute entrée externe : formulaires, Server Actions, route handlers, webhooks, query params sensibles.
- Échapper/encoder les sorties selon contexte. Ne pas injecter de HTML non maîtrisé.
- Uploads : vérifier type MIME, taille, extension, nom, destination. Stocker hors chemins exécutables. Scanner si possible.
- Pas d’IDOR : ne jamais accéder à une ressource uniquement par ID sans contrôle d’autorisation.

### 5.3 Secrets et configuration

- `.env.local` non versionné. `.env.example` sans secrets réels.
- Rotation des clés en cas de suspicion de fuite.
- Séparer clés dev/staging/prod.
- Limiter les permissions des clés (publishable vs service role vs MCP token).

### 5.4 Frontend / Next.js

- Server Components par défaut ; `use client` uniquement si nécessaire.
- Ne pas envoyer de données sensibles au client.
- Headers de sécurité (CSP, HSTS, X-Frame-Options, nosniff, referrer policy) — déjà amorcés dans `src/lib/security.ts`.
- Éviter `dangerouslySetInnerHTML` ; si inévitable, sanitizer strictement.
- Protéger les redirections (`isSafeRedirectPath`).

### 5.5 Dépendances et supply chain

- Verrouiller les dépendances (`pnpm-lock.yaml`).
- Mettre à jour régulièrement les dépendances critiques.
- Auditer les packages avant ajout (mainteneur, popularité, dernière release, scripts postinstall).
- Ne pas installer de package sur simple suggestion non vérifiée.

## 6. Données, sauvegardes et continuité

- **Backups automatiques** par instance/client, chiffrés, stockés séparément.
- **Test de restauration** régulier (au moins mensuel/trimestriel selon criticité).
- **Rétention** définie : données métier, logs, audits, backups.
- **Export/suppression** : procédure claire en cas de départ client ou demande légale.
- **Journalisation** : conserver les logs d’accès admin, changements de config, actions sensibles.

## 7. Déploiement et infrastructure

- HTTPS partout. HSTS activé.
- Environnements séparés : dev / staging / prod.
- Pas d’accès admin prod depuis des comptes partagés.
- Monitoring : erreurs, disponibilité, latence, tentatives d’auth anormales.
- Plan de réponse incident : qui contacter, comment couper l’accès, comment restaurer, comment communiquer.

## 8. Sécurité spécifique au modèle “instance indépendante”

- Chaque instance doit avoir ses propres secrets, DB, stockage, backups.
- Une compromission d’une instance ne doit pas donner accès aux autres.
- Les mises à jour doivent être reproductibles et tracées.
- Les accès support Socle doivent être temporaires, justifiés et audités.

## 9. Checklist avant mise en production

- [ ] MFA activée sur tous les comptes critiques.
- [ ] Secrets hors Git, rotation possible.
- [ ] RLS/policies testées.
- [ ] AuthZ vérifiée sur toutes les actions sensibles.
- [ ] Validation Zod sur entrées externes.
- [ ] Backups + restauration testée.
- [ ] Logs/audit activés.
- [ ] Headers de sécurité en place.
- [ ] Dépendances auditées.
- [ ] Procédure d’incident documentée.
- [ ] Accès prestataires revus.

## 10. En cas de suspicion d’incident

1. **Contenir** : révoquer clés/sessions, désactiver comptes suspects, isoler l’instance.
2. **Évaluer** : portée, données touchées, vecteur probable.
3. **Restaurer** : depuis backup sain si nécessaire.
4. **Tracer** : horodatage, actions, preuves.
5. **Communiquer** : en interne, puis clients/autorités si requis.
6. **Corriger** : patch, rotation secrets, renforcement contrôle.

## 11. Points à valider

- [ ] Responsable sécurité / personne de référence.
- [ ] Politique de backup et RTO/RPO par type de client.
- [ ] Exigences légales locales sur données personnelles/archivage.
- [ ] Outil de gestion des secrets (1Password, Bitwarden, Vault, etc.).
- [ ] Procédure contractuelle standard prestataire.
- [ ] Assurance/couverture cyber (si pertinent).

## 12. Suivi opérationnel des mesures clés

> Ce tableau est la checklist opérationnelle à tenir à jour. Ne cocher une ligne que sur preuve vérifiable (capture, export, compte rendu de test, contrat). Statut initial : **Non vérifié** — aucun résultat n’est supposé.

| Mesure | Règle à appliquer | Responsable | Statut | Dernière vérification | Preuve / commentaire |
|---|---|---|---|---|---|
| Comptes critiques au nom de l’entreprise | Domaine, DNS, hébergeur, Supabase/cloud, GitHub, email admin, stores, paiement : propriété et accès fondateur/entreprise | À désigner | Non vérifié | — | — |
| MFA obligatoire | Comptes fondateur, GitHub, cloud, Supabase, DNS, email, outils de paiement | À désigner | Non vérifié | — | — |
| Backups testés | Backup chiffré par instance + restauration effectivement réalisée et documentée | À désigner | Non vérifié | — | — |
| Accès prestataires minimaux | Comptes nominatifs, rôle minimal, date d’expiration, révocation en fin de mission | À désigner | Non vérifié | — | — |

**Rythme de revue suggéré** : avant chaque mise en production, puis à chaque changement de prestataire, de domaine ou d’accès critique. Les lignes non vérifiées bloquent la mise en production (cf. section 9).
