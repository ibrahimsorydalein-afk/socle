# ÉTAT DES LIEUX SOCLE + FMS & DÉCISION STRATÉGIQUE

> Fichier racine généré pour reprendre le projet sans perdre le contexte. 
> **FMS prioritaire + socle conservé. Prototype jetable demandé. PAS production. PAS module validé.**

## 1. Où on en est

- **Socle** : `SOCLE` (pas app Django). `Next.js 16 + React19 + TS + Supabase(Postgres/Auth/RLS) + Tailwind4 + Base UI/shadcn + Zod + audit`.
- **Socle sécurité** : `roles`+`permissions` dynamiques, `can()` + `has_permission`, `role_permissions`, `user_permissions`, `roles.manage`, `users.manage`, `settings.manage`, `modules.manage`, `audit.view`, `permissions.read`, `users.view`, `dashboard.view`, `roles.read`, **RLS**, trigger `guard_profile_privileged_fields`, `is_admin`, `log_audit_event` allowlist, `getUser`, Zod, service key serveur. Anti-admin testé. **13/13 tests, lint, build.** 
- **DA** : **HYBRID PREMIUM — D non diminuée**, `#14243A/#3478F6/#16A68A/#F4F6FA/#FFFFFF/#172033/#64748B/#E2E8F0`, **Inter**, tokens `oklch` pas hex composant, FR, responsive, WCAG, clair+sombre, no-nested, tableaux, modal, navy sidebar. 
- **Guides `resources/`** corrigés + `resources/11_fms_hydrocarbure.md`. 
- **FMS cahier des charges** + **fiche validation FICTIVE** + **fictional pilot** reçus. 

**Construit :** `/dashboard`,`/users`,`/roles`,`/permissions`,`/audit`,`/settings`,`/login`,`/api/roles`, `module_flags`. 
**Pas construit :** modules FMS métier, `validation_cas_reel` réelle, `socle-validate-module` Validé, `module_flags` ON. 

## 2. FMS objectifs spécifiques (1-12) — À PRENDRE EN COMPTE

1. **Centraliser camions + chauffeurs.** 
2. **BL + tournées.** 
3. **Contrôler validité documents.** 
4. **Bloquer affectations non conformes.** 
5. **Planifier maintenance.** 
6. **Historique réparations.** 
7. **Pièces + stocks.** 
8. **Contrôler consommation.** 
9. **GPS.** 
10. **Dépenses + coûts.** 
11. **Stats + rapports.** 
12. **Contrôle accès postes/responsabilités.** 

## 3. Scope

**50-100 camions + horizon centaines sans reconstruction.** 
**multi-agences / pays / devises / users simultanés / services / types véhicules / docs selon pays.** 
**responsive.** 

## 4. MODULE 1 TABLEAU DE BORD (écran principal + droits)

**Synthèse :**
- camions total / dispo / en mission / maintenance / immobilisés. 
- chauffeurs actifs. 
- BL créés. 
- livraisons en cours. 
- docs expirés + proches. 
- entretiens à effectuer. 
- alertes techniques + admin. 
- conso. 
- stats dépenses. 
**Infos selon droits `has_permission`.** 
**Socle dashboard + FMS KPI + rôle.** 

## 5. FMS combiné (socle + hydrocarbure)

### Socle A/B/C réutilisé
A-001 docs, A-002 validation, A-003 registres, A-004 incidents, A-005 notifs, A-006 rapports, A-007 audit + permissions. **B-001 transport + B-002 carburant + B-004 RH + B-003 stocks + C-001.** 

### FMS modules + règles RG01-RG12 + §8 entités + §11
camions/citernes, chauffeurs, docs, BL+tournées, maintenance, stocks, conso, GPS(future), finance, RBAC, multi-agence/pays/devise, **RG**, `has_permission`, `module_flags`, RLS, audit. 

### `socle-validate-module`
**FMS Candidat/À rechercher + cas réel NON validé.** **prototype jetable exception.** 

## 6. CE QUE JE SUGGÈRE (décision stratégique)

### Stack
**Garder SOCLE** + `has_permission`. **FMS pas Django.** GPS/Traccar/Leaflet future. 

### Priorité
**FMS + socle. Prototype jetable hybride.** 

### Construire le prototype minimal étiqueté `PROTOTYPE JETABLE HORS PRODUCTION`, `module_flags` OFF, fictional, RLS + `has_permission`, audit, socle permissions. 

**Scope minimal `fms` :** 
`fms_camions` + `fms_citernes`, `fms_chauffeurs`, `fms_documents`+`types`, `fms_tournees`, `fms_bons_livraison`, `fms_produits`, `fms_maintenance`, `fms_interventions`, `fms_pieces`, `fms_stocks`, `fms_mouvements`, `fms_ravitaillements`, `fms_consommations`, `fms_depenses`, `fms_agences`, `fms_pays`, `fms_devises`, `fms_incidents`, `fms_blocks`, `fms_affectations`, + socle `roles`/`permissions`. 

### Ordre
1. **socle `has_permission` propre** (fait, `socle-verify`). 
2. **cas réel + `validation_cas_reel` réel** + `socle-validate-module`. 
3. prototype `camions`+`chauffeurs`. 
4. `documents`+alertes+blocage. 
5. `BL`+`tournées`+contrôles. 
6. `maintenance`. 
7. `stock`. 
8. `conso`+`dépenses`. 
9. `dashboard FMS` + `rapports`. 
10. `GPS`. 
11. tests sécurité + prod. 

### Règles prototype
**Non `has_permission`-free**, non `role_permissions`-free, `RLS`, `audit`, Zod, no-IDOR, `getUser`, service key serveur. **Pas `flag ON`, pas prod, pas pilote réel.** **Ne pas inventer** `densité/température`, légal, chiffres, pilote, exemples, `app_role`, hex dur, Django. 

### Validation
`socle-validate-module`, `socle-security-review`, `socle-design-review`, `socle-supabase`, `socle-code-review`, `socle-verify`, `socle-context`, `socle-validate-module`. 

## 7. Ce qui bloque réellement

**`socle-validate-module`** : pas de code module **réel**. **FMS §11 + `validation_cas_reel` + pilote réel + 3-5 exemples + impact + legal + budget + hébergement + GPS + notifs + multi-devise + matrice RBAC.** **Prototype jetable possible.** 

## 8. Questions clés (simples)

1. Construire **prototype jetable** maintenant ? 
2. FMS réel à venir : **module minimal** quel scope ? 
3. Garder SOCLE + module ? 
4. Cas réel pilote réel ? 

## 9. Preuves

`pnpm lint`→0, `pnpm build`→OK, `pnpm test`→13/13, `socle-verify`, runtime sécurité. **Pas QA navigateur. Pas prod.**
