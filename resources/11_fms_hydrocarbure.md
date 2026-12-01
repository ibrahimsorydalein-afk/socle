# FMS Hydrocarbure — Cahier des charges + combinaison avec le socle SOCLE

> **Statut** : **PRIORITAIRE** (cas sectoriel réel le plus concret). **Combiné avec le socle SOCLE.**
> **Date** : 2026-12-01

## Source

Cahier des charges fourni : **FMS — Fleet Management System**, transport d’hydrocarbures, camions-citernes, international, 50-100→centaines, multi-agence/pays/devise/service, responsive. 

## Décision (best combined)

**On priorise FMS, mais on ne remplace pas le socle.** 

- **SOCLE socle** : multi-entreprise isolé, modules **A/B/C**, **`roles`+`permissions`+`has_permission`,RLS,audit**, `module_flags`, `has_permission`, `socle-validate-module`, **DA HYBRID PREMIUM D**, Next16+Supabase+TS+Tailwind+BaseUI+Zod+RLS. 
- **FMS = module sectoriel hydrocarbure** (B-001 transport + **B-002 carburant** + B-004 + C-001 + modules A réutilisés), **pas app Django séparée**. 

## ⚠️ Garde-fou (NON contourné par la priorité)

- **Pas de code module avant `socle-validate-module` + `resources/validation_cas_reel.md`** rempli + cas réel pilote + dépendances + RLS + `has_permission`. 
- **FMS ne change pas la DA** ; **FMS propose une stack concurrente** (Django/DjangoREST/Leaflet/Traccar/React-ou-HTML/PostgreSQL + « choix définitif après conception »). **SOCLE stack retenu** ; **GPS/Traccar/Leaflet = adapters future**. 
- **FMS §11 « points à confirmer »** restent à trancher. 

## Modules SOCLE A/B/C réutilisés (socle FMS)
**A** documents, demandes/validation, registres, incidents, notifications, rapports, audit + permissions. **B** transport B-001/B-002, stocks B-003, RH B-004. **C** extensions client. 

## Mapping FMS → SOCLE (best combined)
Tableau de bord→socle+KPI+`has_permission`; Camions/citernes→`vehicules`+`agences`+`affectations`+`blocks`+RLS; Chauffeurs→B-004+docs+blocage; Documents→A-001+expiration+notifications+levée habilitée; BL+tournées→B-002+A-002+`missions`/`tournées`+preuves+audit; Maintenance→`maintenance`+`interventions`+`pièces`+immobilisation+remise service; Stock→B-003+`mouvements`+seuils; Consommation→`ravitaillements`+KPI+écarts; GPS→future `gps`+Traccar+Leaflet; Finance→`dépenses`+multi-devise/agence; RBAC→**socle roles+permissions+has_permission+RLS+audit old/new**. 

## Règles métier FMS → sécurité + réalité
**RG01-RG12** → RLS + backend `can()` + triggers + audit. 

## Phasage combiné
0 socle permissions; 1 cas réel+`socle-validate-module`+flag; 2 camions/chauffeurs/documents/blocages; 3 BL/tournées; 4 maintenance; 5 stocks; 6 conso/dépenses; 7 rapports; 8 GPS; 9 tests/sécu/prod. 

## FMS §11 à confirmer
agences, multi-BL, refs BL, qui crée/valide affectations, GPS, comptes chauffeurs, seuils maintenance, exigences pays docs, notifications, hébergement, budget. 

## Agents IA
Voir `resources/07_regles_pour_les_agents_ia.md`. Ne pas inventer, ne pas construire FMS sans validation.
