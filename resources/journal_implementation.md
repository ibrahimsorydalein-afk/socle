# Journal d’implémentation — Socle

> Ce fichier est la mémoire technique du projet. Mettre à jour après chaque phase ou changement significatif.

## Format d’entrée

- **Date**
- **Objectif**
- **Fichiers créés/modifiés**
- **Décisions prises**
- **Bugs / problèmes rencontrés et corrections**
- **Patterns / conventions établis**
- **Tests / vérifications exécutés**
- **Points à résoudre**

---

## 2026-11-29 — Initialisation du projet Socle

### Objectif
Créer le projet `socle` (scaffold Next.js) à côté de `web_nafa`, aligner la base technique sur la stack Nafa, puis créer le référentiel documentaire initial dans `resources/`.

### Fichiers créés/modifiés
- **Scaffold / config** : `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`, `components.json`, `.gitignore`, `.env.example`, `.npmrc`, `pnpm-workspace.yaml`, `opencode.jsonc`, `README.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursorrules`
- **App / src** : `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/loading.tsx`, `src/app/error.tsx`, `src/app/not-found.tsx`, `src/app/(auth)/layout.tsx`, `src/app/(main)/layout.tsx`, `src/app/(dashboard)/layout.tsx`, `src/app/(admin)/layout.tsx`, `src/middleware.ts`
- **Lib / config / types** : `src/lib/utils.ts`, `src/lib/constants.ts`, `src/lib/security.ts`, `src/lib/supabase/{client.ts,server.ts,middleware.ts}`, `src/config/{env.ts,env.public.ts,site.ts}`, `src/types/{index.ts,database.ts}`, `src/styles/globals.css`
- **Resources** : `resources/vision_produit.md`, `resources/architecture_fonctionnelle.md`, `resources/modules.md`, `resources/design_system.md`, `resources/securite.md`, `resources/bonne_pratique_nextjs.md`, `resources/plan_implementation.md`, `resources/journal_implementation.md`

### Décisions prises
- Nom provisoire : **Socle**.
- Stack alignée sur Nafa : Next.js 16, React 19, TypeScript, Tailwind v4, Supabase SSR, shadcn/Base UI, Zod.
- Modèle cible documenté : **instance indépendante par client** (multi-tenant mutualisé non retenu par défaut).
- Design system : direction moderne, élégante, sobre, attractive, B2B ; base neutre personnalisable par client.
- Sécurité : document couvrant fondateur + technique (anti-arnaque/fraude + pratiques techniques).
- Modules classés A/B/C avec statuts Validé/Candidat/À rechercher ; aucune règle métier non validée présentée comme certaine.

### Bugs / problèmes rencontrés et corrections
- **Échec `pnpm add` / `pnpm install` par timeout réseau** : les dépendances déclarées dans `package.json` peuvent ne pas être complètement installées. `node_modules` peut être incomplet.
  - **Correction appliquée** : `package.json` mis à jour manuellement avec les dépendances cibles ; `pnpm install` à relancer jusqu’à succès.
- **README par défaut create-next-app** : contient encore des mentions Vercel génériques.
  - **Correction à faire** : réécrire le README pour Socle.

### Patterns / conventions établis
- Server Component par défaut ; `'use client'` seulement si nécessaire.
- Server Actions : Zod + auth + permission + exécution.
- Supabase SSR avec `getUser()` en middleware.
- Pas de secrets dans le code / pas de `NEXT_PUBLIC_` pour secrets.
- Documentation `resources/` comme source de vérité avant implémentation produit.
- Journal obligatoire après changement significatif.

### Tests / vérifications exécutés
- Création du scaffold via `pnpm create next-app` (commande exécutée).
- Vérification de la présence des fichiers/dossiers créés.
- `pnpm install` / `pnpm lint` / `pnpm build` : **non validés à ce stade** à cause de l’installation incomplète des dépendances.

### Points à résoudre
- [ ] Terminer `pnpm install` et vérifier `pnpm lint` / `pnpm build`.
- [ ] Nettoyer `README.md` (contenu Vercel par défaut).
- [ ] Valider identité Socle (nom définitif, logo, couleur primary).
- [ ] Choisir le premier client/pilote et le premier module A prioritaire.
- [ ] Définir le schéma Supabase initial (auth, instance/client, rôles, audit).
- [ ] Mettre en place la stratégie de déploiement des instances indépendantes.

---

## 2026-12-01 — Reprise Phase 0 : cadrage A-001 et vérification des fondations

### Objectif
Relancer `pnpm install`, vérifier `pnpm lint` et `pnpm build`, cadrer la validation du premier module A sur un cas réel avant tout code produit, et rendre la sécurité opérationnelle.

### Fichiers créés/modifiés
- **Créé** : `resources/validation_cas_reel.md` — fiche de validation A-001 (informations à renseigner, critères de validation, décision).
- **Créé** : `postcss.config.mjs` — plugin `@tailwindcss/postcss` (fichier annoncé dans l’entrée d’initialisation mais absent du dépôt).
- **Modifié** : `pnpm-workspace.yaml` — `core-js: false` dans `allowBuilds` (script de build non approuvé par pnpm 11).
- **Modifié** : `src/lib/supabase/middleware.ts` — garde de configuration : sans `NEXT_PUBLIC_SUPABASE_URL`/clé, le middleware est ignoré en développement (avec avertissement) et lève une erreur explicite en production.
- **Modifié** : `resources/securite.md` — ajout de la section 12 « Suivi opérationnel des mesures clés » : comptes critiques au nom de l’entreprise, MFA, backups testés, accès prestataires minimaux.
- **Modifié** : `resources/journal_implementation.md` — entrée courante.

### Décisions prises
- **A-001 — Documents et archives** est le module A priorisé pour la validation, mais reste **Candidat** tant que le cas réel n’est pas documenté et validé.
- Le cas réel sera fourni par le fondateur / entreprise pilote ; aucune hypothèse n’est présentée comme validée.
- Aucun code produit n’est écrit avant la validation du cas (critères de la fiche).
- La checklist sécurité est maintenue dans `resources/securite.md` avec un statut initial **Non vérifié** : une ligne n’est cochée que sur preuve.

### Bugs / problèmes rencontrés et corrections
- **Premier `pnpm install` échoué** : `TimeoutError: The operation was aborted due to timeout` sur les tarballs `next-16.4.6.tgz` et `@next/swc-darwin-arm64-16.4.6.tgz`, après plusieurs retries réseau (erreur 23, débits ~31–34 KiB/s). Ce n’est pas une erreur de code.
  - **Correction appliquée** : relance avec `npm_config_fetch_timeout=600000`, `npm_config_fetch_retries=5`, `--network-concurrency=2`, `--prefer-offline` → téléchargements terminés.
- **Deuxième échec `pnpm install`** : `ERR_PNPM_IGNORED_BUILDS` sur `core-js@3.51.0` (script de build non approuvé).
  - **Correction appliquée** : `allowBuilds.core-js: false` dans `pnpm-workspace.yaml`, puis `pnpm install` → **succès**.
- **Premier `pnpm build` échoué** : `Can't resolve 'tw-animate-css'` + règles `@apply`, `@theme`, `@custom-variant` inconnues.
  - **Cause** : `postcss.config.mjs` absent (journal d’initialisation inexact) → plugin Tailwind v4 non chargé.
  - **Correction appliquée** : création de `postcss.config.mjs` avec `@tailwindcss/postcss` → build réussi.
- **Localhost en erreur 500** : `pnpm dev` démarrait mais `http://localhost:3000` renvoyait `Your project's URL and Key are required to create a Supabase client!`.
  - **Cause** : `.env.local` absent → variables Supabase `undefined` → le middleware plantait à chaque requête (`createServerClient`).
  - **Correction appliquée** : garde dans `updateSession` — en dev, avertissement et middleware ignoré ; en prod, erreur explicite. Vérifié : `curl http://localhost:3000` → **200** et page « Socle » rendue.
- Avertissement restant : `eslint@9.39.5` déprécié, non bloquant.
- Avertissement restant : convention `middleware` dépréciée par Next.js 16 au profit de `proxy` ; migration non faite pour l’instant.

### Patterns / conventions établis
- Validation par un cas réel documenté avant implémentation d’un module (anti-spéculation).
- Statut de sécurité `Non vérifié` par défaut, preuve requise pour cocher.
- Journal mis à jour à chaque étape, y compris les incidents d’environnement.
- Tailwind v4 nécessite bien `postcss.config.mjs` avec `@tailwindcss/postcss` ; ne pas supposer que Next le détecte seul.

### Tests / vérifications exécutés
- Parcours complet de `resources/*.md`, `AGENTS.md` et des fichiers source/config présents : projet encore au stade scaffold, aucune table métier ni fonctionnalité implémentée.
- `pnpm install` : **✅ réussi** (lockfile à jour, supply-chain policies OK).
- `pnpm lint` : **✅ réussi** (aucune erreur ESLint).
- `pnpm build` : **✅ réussi** (compile + TypeScript + 4 pages statiques générées ; 2 avertissements non bloquants ci-dessus).

### Points à résoudre
- [ ] Renseigner le cas réel dans `resources/validation_cas_reel.md`, puis décider du passage de A-001 en **Validé**.
- [ ] Renseigner les responsables et statuts de la checklist opérationnelle `resources/securite.md` (section 12).
- [ ] Migrer `src/middleware.ts` vers la convention `proxy` de Next.js 16 (avertissement build).
- [ ] Évaluer la mise à jour d’ESLint 9 déprécié.
- [ ] Décisions ouvertes héritées de la Phase 0 : pilote, identité Socle, schéma Supabase initial, déploiement multi-instance.

---

## 2026-12-01 — Fondations documentaires : fiches de spécialisation

### Objectif
Structurer les fondations par domaine avec des fiches opérationnelles dans `resources/` : essence du projet, design, revue de code, bonnes pratiques, anti-piratage, données/RLS, tests et ops. Aucun code produit.

### Fichiers créés/modifiés
- **Créés** dans `resources/specialisations/` :
  - `README.md` (index, règles communes, responsables à désigner)
  - `01-essence-produit.md`
  - `02-design-ux-ui.md`
  - `03-code-review.md`
  - `04-bonnes-pratiques-dev.md`
  - `05-securite-anti-piratage.md`
  - `06-donnees-supabase-rls.md`
  - `07-tests-qa.md`
  - `08-ops-deploiement.md`
- **Modifiés** : `AGENTS.md` (références vers la fiche de validation et les spécialisations), `resources/plan_implementation.md` (livrable Phase 0), `resources/journal_implementation.md` (entrée courante).

### Décisions prises
- Les fiches de spécialisation **complètent** les documents de référence sans les remplacer ; en cas de contradiction, les documents de référence prévalent.
- Chaque fiche contient des checklists directement utilisables (revue de code, design, sécurité, données, tests, ops).
- Les rôles/responsables par domaine sont explicitement **à désigner** : aucun nom inventé.
- La fiche anti-piratage renvoie au suivi opérationnel de `securite.md` section 12 (statut `Non vérifié` par défaut, preuve requise).
- La fiche données/RLS est marquée **cible non implémentée** : aucune table métier n’existe encore.
- Aucun code produit ni fonctionnalité module A n’a été ajouté.

### Bugs / problèmes rencontrés et corrections
- Aucun bug technique. Les fichiers sont purement documentaires ; `pnpm lint` / `pnpm build` ne sont pas impactés.

### Patterns / conventions établis
- Une fiche par domaine, avec : objectif, règles, checklist, anti-patterns, points à valider.
- Index unique `resources/specialisations/README.md` pour l’entrée.
- Toute fiche indique sa source et son statut (référence v0.1 / cible).

### Tests / vérifications exécutés
- Relecture croisée avec `vision_produit.md`, `architecture_fonctionnelle.md`, `modules.md`, `design_system.md`, `securite.md`, `bonne_pratique_nextjs.md` et `plan_implementation.md`.
- Vérification que les fiches ne présentent aucune décision non validée comme certaine.

### Points à résoudre
- [ ] Désigner les responsables par domaine (tableau dans `resources/specialisations/README.md`).
- [ ] Renseigner le cas réel A-001 dans `resources/validation_cas_reel.md`.
- [ ] Renseigner les statuts/preuves de `resources/securite.md` section 12.
- [ ] Choisir l’outillage de tests (Vitest/Playwright) et la CI.
- [ ] Valider les points ouverts design (police, primary, densité, mode sombre).

---

## 2026-12-01 — Veille bonnes pratiques et skills agents

### Objectif
Rechercher des dépôts de référence riches en bonnes pratiques, s’en inspirer pour concevoir des skills adaptés à Socle, puis capitaliser dans `resources/` et `.opencode/skills/`. Aucun code produit.

### Contexte réseau
- `websearch` indisponible (HTTP 402) : contournement par l’API GitHub publique et `raw.githubusercontent.com` via `curl` / `webfetch`.
- Documentation OpenCode V2 consultée : `https://opencode.ai/docs/skills/` (format `.opencode/skills/<id>/SKILL.md`, `description` = déclencheur, fichiers annexes `references/` et `scripts/`).

### Sources étudiées et retenues
- `anthropics/skills` — standard Agent Skills, divulgation progressive.
- `obra/superpowers` — brainstorming avant code, plan, TDD, revue, **verification-before-completion**.
- `mattpocock/skills` — skills courts et workflow-oriented.
- `agentsmd/agents.md`, `google-labs-code/design.md`, `agamm/claude-code-owasp`, `wshobson/agents`, `PatrickJS/awesome-cursorrules`.
- Synthèse complète dans `resources/specialisations/09-skills-agents.md`.

### Fichiers créés
- **Fiche** : `resources/specialisations/09-skills-agents.md` (sources, principes, ce qu’on rejette, catalogue, format, roadmap).
- **Skills** (`.opencode/skills/<id>/SKILL.md`) :
  - `socle-context`
  - `socle-validate-module`
  - `socle-code-review`
  - `socle-security-review`
  - `socle-design-review`
  - `socle-supabase`
  - `socle-verify`
- **Modifiés** : `resources/specialisations/README.md` (fiche 09 + pointeur skills), `AGENTS.md` (section « Skills du projet » + règle preuve), `resources/journal_implementation.md` (entrée courante), `README.md` (réference `validation_cas_reel.md` et `specialisations/`).

### Décisions prises
- Un skill = **un workflow précis**, pas une encyclopédie ; la `description` est le déclencheur.
- Divulgation progressive : les skills renvoient aux documents de `resources/` au lieu de les recopier.
- Rédaction en français, termes techniques anglais conservés.
- `socle-verify` interdit toute affirmation de succès sans preuve exécutée et lue.
- Aucun skill n’autorise à coder un module non validé par un cas réel.
- Aucun secret ni donnée client dans les skills.

### Bugs / problèmes rencontrés et corrections
- `websearch` HTTP 402 → API GitHub + `curl` (contourné).
- Fichier `socle-design-review/SKILL.md` d’abord écrit de façon incomplète (ligne coupée) → réécriture intégrale du fichier avant publication.
- Aucun impact sur `pnpm lint` / `pnpm build` (fichiers `.md` uniquement).

### Patterns / conventions établis
- Format skill : frontmatter `name` / `description`, sections « Quand utiliser », « Étapes », « Checklist », « Règles », « Sortie attendue ».
- Catalogue des skills centralisé dans `09-skills-agents.md` et `AGENTS.md`.
- Découverte automatique par OpenCode ; pas de configuration supplémentaire requise.

### Tests / vérifications exécutés
- Lecture des README / structures des dépôts sources via API GitHub.
- Consultation de la doc officielle OpenCode V2 sur les skills.
- Vérification de la présence des 7 fichiers `SKILL.md` (liste des fichiers créés ci-dessus).

### Points à résoudre
- [ ] Tester les skills sur des tâches réelles et ajuster les descriptions de déclenchement.
- [ ] Ajouter `socle-incident` quand l’ops sera en place.
- [ ] Ajouter `socle-onboarding-client` quand le modèle d’instance sera validé.
- [ ] Renseigner le cas réel A-001 (bloque tout code produit).
- [ ] Tester à nouveau `pnpm lint` / `pnpm build` après les prochains changements (non relancés ici : uniquement des `.md`).

---

## 2026-12-01 — Phase 1 : identité, configuration et audit (développement)

### Objectif
Mettre en place le socle d’une instance : connexion email/mot de passe, rôles `admin` / `manager` / `operator`, paramètres d’instance, feature flags modules et audit minimal. Aucun module métier : `A-001` reste **Candidat**, toutes les flags restent `false`.

### Fichiers créés / modifiés
- **Base** : `supabase/migrations/0001_phase1.sql` (appliquée via API Management, HTTP 201), `supabase/seed.sql`.
- **Serveur** : `src/lib/auth/session.ts`, `src/lib/audit/server.ts`, `src/lib/actions/{auth,settings,users}.action.ts`, `src/lib/validation/{auth,settings}.ts`, `src/lib/supabase/admin.ts`, `src/middleware.ts`, `src/config/env.ts`.
- **UI** : `src/app/(auth)/login/page.tsx`, `src/app/(dashboard)/{layout,dashboard/page,users/page,settings/page,audit/page}.tsx`, `src/components/layouts/{app-shell,nav-link}.tsx`, `src/components/features/{auth,settings,setup}/*`, `src/components/ui/{button,input,card,badge,alert}.tsx`, `src/styles/globals.css`.
- **Types/outillage** : `src/types/actions.ts`, `src/types/database.ts` (généré), `scripts/generate-types.mjs`, `package.json`, `tsconfig.json`, `.env.example`.
- **Tests** : `tests/{security,permissions,validation}.test.ts` (10 tests).
- **Docs** : `resources/plan_implementation.md`, présent journal.

### Décisions prises
- Une instance Supabase = un client ; pas de table `organizations` mutualisée.
- `getUser()` partout côté serveur (jamais `getSession()` pour l’autorisation) ; redirections validées par `isSafeRedirectPath`.
- Audit : aucune policy `insert` client ; écriture uniquement via `log_audit_event()` (SECURITY DEFINER). Lecture réservée aux admins.
- Les flags de modules restent tous désactivés tant qu’aucun cas réel n’est validé (`resources/validation_cas_reel.md` vide).
- Comptes de dev avec rôles distincts, mots de passe générés et stockés uniquement dans `.env.local` (gitignored). Aucune donnée réelle de client.
- Logo/branding : `Blocks` (lucide) remplace `Sparkles` sur l’écran de connexion, pour rester sur un vocabulaire visuel de modularité sobre.
- Identité Git configurée **localement** au repo (Moustapha Diallo / ibrahimsorydalein@gmail.com) ; config globale inchangée.

### Bugs / problèmes rencontrés et corrections
- La clé `sbp_…` du template était un token Management/MCP, pas une clé publishable : récupération des vraies clés via `/v1/projects/{ref}/api-keys`.
- La clé secrète `sb_secret_…` n’est pas acceptée par Auth Admin : utilisation du JWT legacy `service_role` (`SUPABASE_LEGACY_SERVICE_ROLE_KEY`, serveur uniquement).
- Endpoint SQL Management attend `{"query": …}` et non `{"sql": …}`.
- Requête REST de contrôle mal formée (`select` contenant un filtre) corrigée ; aucun impact applicatif.
- Génération des types : le script CLI nécessitait un login ; `scripts/generate-types.mjs` utilise l’API Management avec le token du projet (prioritaire sur l’environnement, qui contenait un autre token Supabase).
- Tentative de typage des clients avec les types générés (PostgREST 17.1) : incompatible avec le parseur de requêtes de `@supabase/supabase-js` (`SelectQueryError`). Réverti ; `src/types/database.ts` reste généré et utilisable comme référence. À reprendre lors d’une montée de version alignée.
- Build : erreurs TS corrigées (signature `form action` en `void`, `FormDataEntryValue | null`, chemin d’accès à la config legacy).

### Patterns / conventions établis
- Server Actions `verbe.action.ts` avec `'use server'`, validation Zod avant tout accès aux données.
- Pages protégées par le middleware + garde `requireUser()` dans le layout ; permissions métier revérifiées dans chaque action/page (défense en profondeur).
- Composants UI locaux avec tokens Tailwind/CSS, `cn()`, mobile-first, focus visible, états vides/erreur/succès.
- Audit journalisé via RPC, hors portée des policies client.

### Tests / vérifications exécutés
- `pnpm lint` → OK, aucune erreur.
- `pnpm build` → OK (9 routes ; avertissement non bloquant : `middleware` déprécié au profit de `proxy`).
- `pnpm test` → 10/10 tests réussis (avertissement Node `MODULE_TYPELESS_PACKAGE_JSON` non bloquant).
- `curl` sur le serveur de dev : `/` → 200, `/login` → 200, `/dashboard` anonyme → 307 vers `/login?next=%2Fdashboard`.
- Connexion REST des 3 comptes de dev → HTTP 200 pour chacun.
- RLS via REST avec les 3 tokens : admin voit les événements d’audit, manager/operator ne voient rien ; écriture `instance_settings` acceptée pour admin, refusée (0 ligne) pour manager/operator ; insertion directe dans `audit_events` → 403 pour tous ; RPC `log_audit_event` → 204 pour tous ; lectures `profiles` / `module_flags` / `instance_settings` OK pour les 3 rôles. Événements de test supprimés ensuite.
- `git status` : `.env.local` absent de la liste (ignoré) ; aucun secret trouvé dans les fichiers destinés au commit.

### Non vérifié / points à résoudre
- [ ] A-001 : renseigner `resources/validation_cas_reel.md` avant tout code produit de module.
- [ ] Sécurité opérationnelle (`resources/securite.md` §12) : MFA, backups/restauration, propriété des comptes, accès prestataires → **Non vérifié** ; bloque toute mise en production.
- [ ] Migration du middleware vers `proxy` (Next.js 16) pour supprimer l’avertissement.
- [ ] Typage des clients Supabase avec des versions compatibles de `supabase-js` / types générés.
- [ ] Police définitive, primary et densité UI à valider (`resources/design_system.md` §9).
- [ ] Tests E2E navigateur (Playwright) et CI à mettre en place.

---

## 2026-12-01 — Ajustements mobile et typographie (en attente de validation)

### Objectif
Rendre l’espace de travail lisible et agréable sur petit écran, avec une hiérarchie de texte plus nette. Demande explicite du porteur du projet ; aucun module métier ajouté.

### Fichiers modifiés
- `src/components/layouts/app-shell.tsx` : suppression du double branding sur mobile, en-tête unique avec logo + rôle + déconnexion en cible 44 px, navigation défilante espacée.
- `src/components/layouts/nav-link.tsx` : `shrink-0` pour éviter la compression des libellés dans la navigation horizontale.
- `src/app/(auth)/login/page.tsx` : bloc d’identité compact au-dessus du formulaire sur mobile uniquement.
- `src/app/(dashboard)/settings/page.tsx` : lignes de modules en `flex-wrap`, boutons d’activation à 44 px minimum.
- `src/app/(dashboard)/users/page.tsx` : sélecteur de rôle et bouton pleine largeur sur mobile.
- `src/styles/globals.css` : interlignage 24 px, `text-pretty` sur le corps, `text-balance` sur les titres.

### Vérifications exécutées
- `pnpm lint` → OK ; `pnpm build` → OK ; `pnpm test` → 10/10.
- `curl` : `/login` → 200 avec `viewport` mobile, marqueur `lg:hidden` et bloc d’identité présents dans le HTML ; `/dashboard` anonyme → 307 vers `/login`.

### En attente
- [ ] Validation visuelle sur téléphone par le porteur du projet avant de poursuivre.
- [ ] Commit/push de ces ajustements après validation (commit précédent `486091b` déjà poussé).

---

## 2026-12-01 — Revue sécurité : élévation de privilèges corrigée

### Objectif
Répondre à la question du porteur : un utilisateur peut-il changer son rôle, accéder à `/admin`, faire une injection SQL ou uploader un document malveillant ?

### Finding critique (confirmé par test)
- `supabase/migrations/0001_phase1.sql` — la policy `profiles_update_self` autorisait la mise à jour de **toutes** les colonnes de son propre profil, y compris `role` et `is_active`. Un opérateur pouvait appeler directement `PATCH /rest/v1/profiles?id=eq.<son-id> {"role":"admin"}` avec son JWT (clé publishable publique) → **HTTP 200, rôle devenu admin**. La vérification dans la Server Action était contournable.
- Correctif : `supabase/migrations/0002_guard_profile_privileges.sql` — trigger `BEFORE UPDATE` qui refuse à tout non-admin la modification de `role` / `is_active` (basé sur `public.is_admin()`, donc `auth.uid()`). Appliqué en base (HTTP 201).
- Durcissement associé : `log_audit_event()` n’accepte plus qu’une liste fermée d’actions (`update`, `module_enable`, `module_disable`, `role_change`) pour empêcher la fabrication d’événements arbitraires.

### Autres mesures
- `src/middleware.ts` — `/admin` ajouté aux préfixes protégés.
- `src/app/(admin)/layout.tsx` — garde serveur `requireUser()` + redirection des non-admin vers `/dashboard` (aucune page `/admin` n’existe encore : 404 → désormais 307 vers `/login` pour un anonyme).

### Preuves après correction
- Opérateur → `PATCH` propre profil `{"role":"admin"}` → **400**, `Champs privilegies non modifiables`.
- Opérateur → `{"is_active":false}` → **400**, même message.
- Opérateur → modification du rôle du manager → **200 avec 0 ligne** (RLS).
- Admin → modification d’un rôle (valeur identique) → **200 avec la ligne** : l’administration reste fonctionnelle.
- Audit → action arbitraire `fake_role_change` → **400** ; action autorisée `update` → **204**. Événement de test supprimé.
- Rôles finaux relus en base : `admin`, `manager`, `operator` (aucune élévation résiduelle).
- `/admin` anonyme → **307** vers `/login?next=%2Fadmin`.
- `pnpm types:supabase` → OK (types inchangés) ; `pnpm lint` OK ; `pnpm build` OK ; `pnpm test` 10/10.

### Réponse aux autres vecteurs
- **Injections SQL** : aucune requête SQL construite à partir d’une entrée utilisateur dans l’application. Accès données via PostgREST (`supabase-js`) et paramètres liés ; entrées validées par Zod dans les Server Actions. Aucun `dangerouslySetInnerHTML`.
- **Uploads malveillants** : aucune fonctionnalité d’upload, aucun bucket Storage, aucun champ fichier dans l’application — la surface n’existe donc pas encore. Lors de l’ajout, appliquer `resources/specialisations/06-donnees-supabase-rls.md` §6 (MIME, taille, extension, chemin non exécutable, URLs signées courtes).
- **Non vérifié** : MFA, backups/restauration, propriété des comptes (`resources/securite.md` §12) — bloque la production, sans changement.

---

## 2026-12-01 — Correction erreurs runtime post-login et messages utilisateur compréhensibles

### Objectif
- Éliminer les erreurs RSC propageant des composants Lucide de Server Component vers Client Component.
- Remplacer l’UI d’erreur/chargement par des messages en français, sans détails techniques.
- Donner un feedback utilisateur (succès / erreur) aux actions sensibles (module, rôle).

### Fichiers modifiés
- `src/components/layouts/app-shell.tsx` : `NAV` utilise désormais des clés texte (`icon: NavIcon`) ; plus de composant Lucide passé en Server → Client.
- `src/components/layouts/nav-link.tsx` : mapping `ICONS: Record<NavIcon, LucideIcon>` faites dans le Client Component ; type exporté `NavIcon`.
- `src/app/error.tsx` : message générique « Cette page n’a pas pu s’afficher », action Réessayer + retour tableau de bord, plus de `error.message` exposé.
- `src/app/loading.tsx` : indicateur de chargement avec texte français, `role="status"`, sr-only.
- `src/app/not-found.tsx` : message clair, deux CTA (Tableau de bord / Accueil).
- `src/lib/actions/settings.action.ts` : `toggleModule` avec signature `(previousState, formData)` + messages de succès (`Module activé/désactivé`).
- `src/lib/actions/users.action.ts` : `updateUserRole` avec signature `(previousState, formData)` + messages.
- `src/components/features/settings/module-toggle.tsx` (nouveau) : formulaire client `useActionState` avec `Alert` succès/erreur.
- `src/components/features/users/role-form.tsx` (nouveau) : formulaire client `useActionState` avec `Alert` succès/erreur.

### Erreurs corrigées
- **RSC** : `Only plain objects can be passed to Client Components...` + `Functions cannot be passed directly to Client Components` — source : Lucide icon component passed from `AppShell` (Server) to `NavLink` (Client). Correction : clés de mapping dans le Client.
- **Warning** : `React does not recognize the asChild prop on a DOM element` — corrélation avec un ancien chunk Turbopack (`.next/dev` datant d’avant la correction source). Purge de `.next` + redémarrage effectués ; plus aucune occurrence de `asChild` dans `src/`. Aucune utilisation fautive dans le code actuel.

### Vérifications exécutées
- `pnpm lint` → OK ; `pnpm build` → OK ; `pnpm test` → 10/10.
- `pnpm build` final vert après ajout des composants client `useActionState`.
- `curl` : `/`, `/login` → 200 ; routes protégées → 307 vers `/login?next=...` ; `/admin` anonyme → 307.
- Redémarrage dev après purge `.next` : serveur de nouveau OK sur `http://localhost:3000`.

### En attente / points à valider
- [ ] Test manuel de connexion réelle (admin/manager/operator) : absence d’erreur console RSC et rendu du tableau de bord.
- [ ] Test manuel du feedback des actions (module, rôle) depuis l’interface.
- [ ] Validation visuelle mobile par le porteur (voir section ajustements du 2026-12-01).

---

## 2026-12-01 — Mission documentation fondatrice (SOCLE)

### Objectif

Créer la documentation fondatrice dans `resources/` servant de référence permanente (vision, identité, design, catalogue fonctionnel, modules, cas usage, principes, roadmap, règles IA).

### Fichiers créés (15)

- `resources/00_essence_du_projet.md`
- `resources/01_identite_et_positionnement.md`
- `resources/01_catalogue_fonctionnel_socle.md`
- `resources/02_identite_visuelle_et_design_system.md`
- `resources/02_interactions_et_processus_metier.md`
- `resources/03_catalogue_des_modules.md`
- `resources/03_identite_visuelle_et_design_system.md`
- `resources/04_cas_usage_transport_logistique.md`
- `resources/04_priorites_et_statut_des_modules.md`
- `resources/05_principes_architecture_et_evolution.md`
- `resources/05_principes_techniques_et_multi_entreprises.md`
- `resources/06_roadmap_du_projet.md`
- `resources/06_roadmap_socle.md`
- `resources/07_regles_pour_les_agents_ia.md`
- `resources/README_SCOLE_DOCUMENTATION.md`

### Contenu / périmètre

- Essence et vision, identité/positionnement, catalogue fonctionnel menus/fonctionnalités, design system + identité visuelle, interactions/processus, catalogue modules A/B/C, cas usage transport, priorités, principes, roadmaps, règles IA, README central.

### Ce qui n’a pas été modifié

- Aucun document existant (vision_produit, modules, design_system, architecture, plan, journal hors entrée ci-dessous, securite, validation_cas_real) n’a été modifié pour cette mission.
- Aucun code applicatif et aucune base de données n’a été touché.

### Informations encore à confirmer

- Choix de police final (Inter retenu par les nouvelles docs vs « À valider » dans l’ancien design system).
- Définition contractuelle du modèle instance / support multi-clients.
- Besoins réels pilote A-001.

### Contradictions détectées (documentation existante)

- `design_system.md` : police « À valider » (Geist / Inter / Sora) vs nouvelle doc design « Inter » (HYBRID PREMIUM — D).
- `vision_produit.md` : nom « Socle » provisoire vs nouvelles docs « SOCLE ».

### Vérifications

- Création uniquement de fichiers Markdown sous `resources/`.




---

## 2026-12-01 — Réorganisation design des écrans (dashboard, accueil, connexion)

### Objectif

Réorganiser le design des écrans existants (accueil `/`, connexion `/login`, tableau de bord `/dashboard`) car certains écrans semblaient vides / peu professionnels.

### Fichiers modifiés

- `src/app/page.tsx` : ajout d’une grille de 3 valeurs produit (Modularité, Traçabilité, Efficacité) avec icônes + descriptions.
- `src/app/(auth)/login/page.tsx` : panneau de marque enrichi d’une liste de 3 fonctionnalités avec icônes.
- `src/app/(dashboard)/dashboard/page.tsx` : indicateurs KPI rendus plus structurés (cartes avec descriptions), hiérarchie header conservée, sections épurées.

### Design system appliqué

- Tokens Tailwind/CSS, espacements 4/8/16/24/32, un seul CTA primary par zone, états, français, mobile-first.

### Vérifications

- `pnpm lint` → OK (0 error, 0 warning après nettoyage).
- `pnpm build` → OK.
- `pnpm test` → 10/10.
- Dev server + routes : `/` 200, `/login` 200, `/dashboard` anon 307 → `/login`.

### En attente

- [ ] Validation visuelle mobile / design finale par le porteur.
- [ ] Confirmation du lot de corrections d’implémentation (middleware → proxy, police Inter) avant suite fonctionnelle.

---

## 2026-12-01 — Ajustements design : sidebar, dashboard, parametres

### Objectif

Approfondir la réorganisation design demandée : sidebar, tableau de bord et page parametres.

### Fichiers modifiés

- `src/components/layouts/app-shell.tsx` : sidebar desktop repensée (marque avec icone Blocks, nav, user footer), top bar mobile repensée (brand + navigation scrollable + deconnexion).
- `src/app/(dashboard)/dashboard/page.tsx` : KPI enrichis avec icônes (Instance, Modules actifs, Sécurité, Langue), sections conservées.
- `src/app/(dashboard)/settings/page.tsx` : icône `TriangleAlert` pour l’alerte « Aucun cas réel validé » (plus coherent).

### Design system appliqué

- Tokens, un CTA primary par zone, états, français, mobile-first, icônes coherentes.

### Vérifications

- `pnpm lint` → OK ; `pnpm build` → OK ; `pnpm test` → 10/10.

### En attente

- [ ] Validation design finale (sidebar / dashboard / parametres) par le porteur.
- [ ] Correction implementation restante (middleware → proxy, police Inter) avant suite fonctionnelle.

---

## 2026-12-01 — Menu profil ajouté dans la sidebar

### Objectif

Ajout d’un **menu profil / compte** dans la sidebar (remplacement du bloc utilisateur statique).

### Fichiers modifiés

- `src/components/layouts/user-menu.tsx` (nouveau) : menu utilisateur (avatar + nom + chevron, items : Paramètres / Se déconnecter).
- `src/components/layouts/app-shell.tsx` : sidebar desktop utilise `UserMenu`.

### Vérifications

- `pnpm lint` → OK ; `pnpm build` → OK ; `pnpm test` → 10/10.

### En attente

- [ ] Validation design finale (sidebar, dashboard, parametres, menu profil) par le porteur.

---

## 2026-12-01 — Lot A + Lot B : corrections implémentation + gestion permissions & rôles + tableaux

### Objectif

- **Lot A** (corrections implémentation Phase 1) : migration `middleware.ts` → `proxy.ts` (Next 16) + alignement police **Inter**.
- **Lot B** (fonctionnalité) : menu admin **« Permissions »** — attribuer/révoquer une permission **via une modal** sur un **utilisateur** ou sur un **rôle** ; permissions **catégorisées**.
- **Design** (mission refonte globale) : tableaux classiques (lignes/colonnes), sidebar catégorisée + bleu nuit, tables partagées.

### Fichiers modifiés / créés

**Lot A**
- `src/middleware.ts` → `src/proxy.ts` (rename + `export function proxy`, matcher + `/permissions` protégé).
- `src/app/layout.tsx` : `Inter` (next/font/google) remplace Geist Sans ; variable `--font-inter`.
- `src/styles/globals.css` : `--font-sans: var(--font-inter)` ; sidebar navy (`--sidebar: #14243a`, tokens `sidebar-*`).

**Lot B — permissions**
- `src/lib/auth/permissions.ts` : `PERMISSION_KEYS`, `PERMISSION_CATEGORIES`, `PERMISSIONS` (catégorisées), `ROLE_BASE_PERMISSIONS`, `hasPermission`, `getEffectivePermissionKeys`, `canManageUsers`, `isPermissionKey`, `getPermission`, `APP_ROLES`.
- `src/lib/validation/permissions.ts` : Zod `permissionKeySchema`, `userPermissionSchema`, `rolePermissionSchema`, `grantedSchema`, `permissionScopeSchema` (strict, anti-injection).
- `src/lib/actions/permissions.action.ts` : `assignPermission` (admin-only `canManageUsers`, Zod, anti-IDOR `profiles` check, upsert `user_permissions`/`role_permissions`, audit `permission_grant`/`permission_revoke`, `revalidatePath`).
- `src/components/features/permissions/permission-modal.tsx` : **modal Base UI Dialog** (contrôlée, focus trap, ESC, aria Title/Description, pending/error/success, `useActionState`).
- `src/components/features/permissions/permissions-admin.tsx` : tableaux rôles + utilisateurs, états, modal partagée.
- `src/app/(dashboard)/permissions/page.tsx` : page admin `/permissions`, `AccessDenied`, données Supabase (profiles + grants + emails admin).
- `src/components/ui/table.tsx` (nouveau) : **Table classique** (grille complète, en-tête, scroll).
- `src/components/layouts/app-shell.tsx` : navigation **catégorisée** (Espace de travail / Administration / Gestion métier / Configuration) + `/permissions` admin-only + navy sidebar.
- `src/components/layouts/nav-link.tsx` : `tone="dark"`, icône `permissions`.
- `src/components/layouts/user-menu.tsx` : contraste sidebar navy + popup.
- `src/components/features/users/...` : `/users` en tableau ; `src/app/(dashboard)/audit/page.tsx` : audit en tableau.

**Base de données**
- `supabase/migrations/0003_user_role_permissions.sql` : `user_permissions` + `role_permissions` (PK, FK cascade, `granted`, `granted_by/at`), **RLS admin-only**, audit allowlist `+permission_grant` `+permission_revoke`.
- Migration **appliquée** via API Management Supabase ; `src/types/database.ts` **régénéré** (`pnpm types:supabase`).

**Tests**
- `tests/permissions.test.ts` : +7 tests (catalogue catégorisé/unique, `isPermissionKey`, défauts rôle, `hasPermission`, `getEffectivePermissionKeys`, `canManageUsers`).

### Sécurité (progressive tests + socle-security-review)

- `assignPermission` : auth `requireUser`, autorisation admin `canManageUsers`, validation Zod, scope validé, `permissionKey` validé, `granted` strict `"true"|"false"`, `targetId` UUID + `profiles` existence (anti-IDOR), rôle enum.
- RLS : `user_permissions`/`role_permissions` accès **admin-only** ; pas de policy `using(true)` ; pas de service key côté client.
- Audit : allowlist backend étendue ; événements `permission_grant`/`permission_revoke`.
- **Preuves runtime** : anon → `/permissions` 307 ; en-têtes sécurité (CSP/X-Frame/nosniff/Referrer/HSTS/Permissions-Policy/COOP/CORP) ; opérateur `role_permissions` select `[]` + insert `403` ; admin `200` ; `rpc log_audit_event` `permission_grant` `204` + invalide `400` ; escalade `role→admin` bloquée `400`. Artifacts de test nettoyés.

### Design (socle-design-review)

- Modal : `Dialog.Title`/`Description`, clavier/focus, Annuler/Confirmer, **un CTA primary**, états pending/error/success/disabled, mobile-first, tokens (pas de hex dur composant).
- Tables classiques + états vide + scroll mobile ; FR ; statuts texte + badge.

### Vérifications

- `pnpm lint` → 0 error/0 warning ; `pnpm build` → OK (+`/permissions`, `ƒ Proxy`) ; `pnpm test` → **17/17** ; `pnpm types:supabase` → OK.

### En attente

- Validation visuelle par le porteur (navy sidebar, modal, tableaux) + QA manuelle.
- Production : MFA / backups / propriété comptes — Non vérifié (`resources/securite.md` §12).
- A-001 reste Candidat (aucun code module).

### Plan restant (voir réponse session)

- Lot C : briques transversales (notifications, recherche globale, exports, circuits validation, documents...).
- Lot D : modules métier A-001+ (bloqués sur `resources/validation_cas_reel.md` + `socle-validate-module`).
- Rôles métier étendus (directeur, dispatcher...) + workflows si validés.

---

## 2026-12-01 — Tableaux riches + /users backend + modals utilisateur

### Objectif (demande porteur)

- Tableaux riches style shadcn/TanStack (recherche, tri, pagination, filtres), pas tableau classique ; adaptés tokens SOCLE.
- Pas de dropdown inline dans la liste pour modifier le rôle → **modal d’édition**.
- Filtres + pagination **côté backend** (perf).
- **Créer un utilisateur** (bouton + formulaire modal).
- **Détails** utilisateur dans une **modal**.
- **Édition** utilisateur dans une **modal large**, tous les champs.
- Pas de **nesting de containers** inutile ; **toutes les colonnes visibles**.
- Ne pas afficher l’**identifiant**.

### Décisions

- **`@tanstack/react-table` v9.3.1** installé. v9 ≠ v8 : `useTable`, `tableFeatures`, `columnFilteringFeature`, `globalFilteringFeature`, `rowSortingFeature`, `rowPaginationFeature`, `createFilteredRowModel`, `createSortedRowModel`, `createPaginatedRowModel`, `createColumnHelper<typeof features, TData>`, `flexRender`. (docs `node_modules/@tanstack/react-table/skills/*`). Adapté au style user + **tokens SOCLE** (pas de hex dur, `bg-blue-*` retirés) + **rôles SOCLE** (admin/Responsable/Opérateur, pas RH) + **Base UI Dialog** + **touch 44px** + i18n FR.
- `/users` rendu **côté serveur** : filtrage (q/role/status) + pagination en server + `URLSearchParams`, **scalable**. Filtres côté serveur ; classique table **table classic** + colonnes toutes visibles.
- **`DataTable<TData>` générique** réutilisable (TanStack) + `AuditTable` sur `/audit`. (`UsersTable` conservé.)
- `UserEditButton` + `UserEditModal`, `UserDetailButton` + `UserDetailModal`, `UserCreateModal`, **`user-edit-modal.tsx`**.
- **Suppression** `users-admin.tsx`, `/users` sans Card imbriqués, `MoreHorizontal`, dropdowns inline.
- `table.tsx` : `TableHTMLAttributes`, `ThHTMLAttributes`, `TdHTMLAttributes`, `colSpan`, `TableCaptionHTMLAttributes`→`HTMLAttributes`.
- `badge.tsx` +`outline` ; `button.tsx` +`outline` +`icon`. `avatar.tsx`.
- **Aucun id affiché.**

### `updateUserProfile` + `createUser` (users.action.ts)

- `updateUserProfile` : admin-only, Zod, **nom + rôle + état + email (`auth.admin.updateUserById`)**, protège **dernière admin** + **auto-désactivation**, audit `update`, `revalidatePath`. 
- `createUser` : admin-only, Zod, `auth.admin.createUser` + `email_confirm`, **nom + rôle via client authentifié admin** (contourne `guard_profile_privileged_fields` qui bloque service-role `auth.uid()=null`), audit.

### Sécurité

- **Revue** : pas de dropdown inline → modal ; modification concerne tout ; pas d'identifiant affiché ; admin-only ; Zod ; RLS inchangée ; trigger `guard_profile_privileged_fields` respecté (profil rôle via caller-admin, pas service-role).

### Vérifications

- `pnpm lint` → 0 error ; `pnpm build` → OK (+ `/users/[id]` détail hérité, `/permissions`...) ; `pnpm test` → 17/17.

### En attente

- Validation visuelle (rich tables, modals, backend filters, navy, no-nesting, no-identifier).
- Décision `/users` classic server + `DataTable` generic vs `UsersTable` pour aligner style riche + backend manuel.

---

## 2026-12-01 — Fiche utilisateur complète + animations + création

### Demande porteur

- Création utilisateur plus complète : **téléphone** etc. ; **icône** sur le bouton de création ; **meilleur emplacement** ; **animations** pro.
- (rappel) pas d’identifiant affiché.

### Migration

- `0004_profiles_contact.sql` : `profiles` + `phone`, `job_title`, `department` (optionnels, admin). Appliquée + types régénérés.

### Fichiers

- `users.action.ts` : `createUser` + `updateUserProfile` étendus (phone/jobTitle/department), **email éditable** (`auth.admin.updateUserById`), admin-only, Zod, garde admin/auto-désactivation.
- `UserRow` + `/users` : nouveaux champs.
- `user-edit-modal.tsx`, `user-detail-modal.tsx`, `user-create-modal.tsx` : champs complets.
- `user-create-modal.tsx` : **`<UserPlus>`** + emplacement + classes d’animation.
- `dialog-styles.ts` (nouveau) : `MODAL_BACKDROP_CLASS` + `MODAL_POPUP_CLASS`/`MODAL_POPUP_SM_CLASS` (Base UI `data-starting-style`/`data-ending-style` + `transition` + tw-animate-css).
- `permission-modal.tsx`, `user-edit-modal`, `user-detail-modal`, `user-create-modal` : animations.
- `button.tsx` : `transition-all` + `active:scale-[0.98]`.

### Sécurité

- Champs contact optionnels non sensibles ; RLS inchangée ; garde privilège inchangée ; admin-only ; Zod.
- **Note RH** : `profiles_select_authenticated` expose les profils (incl. `phone`/`job_title`/`department`) aux authentifiés de l’instance. Restriction par rôle RH/admin à étudier (docs projet exigent protection infos personnelles RH) — **non appliquée** ici. Ne pas exposer dans UI non-admin.

### Vérifications

- `pnpm lint` → 0 ; `pnpm build` → OK ; `pnpm test` → 17/17 ; `pnpm types:supabase` OK.

---

## 2026-12-01 — Filtres multi-critères + nettoyage + tableau isolé

### Demande porteur

- Améliorer les filtres ; **pas dans une capsule** ; **multi-critères** ; **nettoyer** ; **seul le tableau bouge, pas toute la page**.

### Changements

- `/users` : filtres retirés du formulaire serveur `<form method=get>` ; `UsersTable` (TanStack) + `UsersBoard` (client).
- Filtres **hors capsule**, séparés du tableau, `md:flex-wrap`, **multi-critères** (recherche + rôle + statut combinés) + **bouton « Nettoyer les filtres »** (reset).
- **Seul le tableau** se re-rend, pas toute la page (client `useTable`).
- `UsersBoard` : `UserCreateModal`, `UserDetailModal`, `UserEditModal`, `onView/onEdit`, création **icône**, pas d’identifiant.

### ⚠️ Conflit à clarifier

- Demande antérieure = filtrage + pagination **backend** ; demande actuelle = **seul le tableau bouge**. Implémentation **client** (`UsersTable`). `DataTable` + `/users` serveur disponibles si backend + partiel requis.

### Vérifications

- `pnpm lint` → 0 ; `pnpm build` → OK ; `pnpm test` → 17/17.

## 2026-12-01 — Filtres explicites : bouton Filtrer + Nettoyer

- `UsersTable` : filtres en saisie **brouillon** + **appliqués explicitement** ; bouton **« Filtrer »** (appliquer) + bouton **« Nettoyer les filtres »** (contraire, reset + désactivé si rien à nettoyer). Plus de filtrage live. Multi-critères combinés. Seul tableau bouge.
- `pnpm lint` → 0 ; `pnpm build` → OK ; `pnpm test` → 17/17.

---

## 2026-12-01 — Filtrage + pagination BACKEND + tableau adaptatif + emplacement création

### Demande porteur

- « c'est le backend qui filtrera et mon tableau visuelle se readaptera » ; backend filtering + only-table-moving.
- Emplacement du bouton de création (décalage ?).

### Implémentation (backend + seul tableau bouge)

- **Server action `getUsersPage`** (`users.action.ts`, `"use server"`) : filtrage + pagination côté serveur — Supabase `.eq` (role/status) + **email auth merge** + recherche texte serveur + `slice` + `total`. Admin-only.
- **`UsersBoard` (client)** : `useTransition`, `applied` vs `draft`, appel `getUsersPage`, re-rend **seul le tableau** (`pending` opacity), `pageIndex`/`pageSize`, `pageCount`. Filtres explicites **« Filtrer »** + **« Réinitialiser »** (discret). Nettoyage.
- **`UsersTable`** : rendu **page reçue** (pas de filtrage/pagination client), pagination backend, tri local page, Eye/Pencil (→ modal), pas d’identifiant. Filtres multi-critères contrôlés parent.
- **Création** : `<UserCreateModal/>` déplacé dans **en-tête `/users`** `sm:justify-between` (aligné titre, plus de décalage).
- `/users` serveur : gate admin + `<UsersBoard/>`.

### Vérifications

- `pnpm lint` → 0 ; `pnpm build` → OK ; `pnpm test` → 17/17.
- `getUsersPage` requiert admin. **Note** : appel server action réel non re-testé en navigateur (pas de browser env).

### Emplacement création

- Avant : `UsersBoard` `flex justify-end` + `space-y-4`. Après : `/users` header. Pas de décalage.

## 2026-12-01 — Sécurité : anti-élévation admin + Zod `updateUserProfile`

- `updateUserProfile` → **Zod `updateUserProfileSchema`** (userId uuid, nom, rôle enum, email validé, tel/poste/dept, isActive bool), `formData ?? ""`.
- admin-only + `requireUser` + `is_admin()` RLS + `guard_profile_privileged_fields` trigger + anti auto-admin + anti auto-désactivation + anti-cible + email service admin + audit.
- `createUser` admin-only + Zod + appel Auth admin + rôle via caller-admin.
- **Preuves live opérateur→admin** : `PATCH role=admin` → 400 trigger (×2) ; `PATCH autre profil` → `[]` non modifié ; `auth admin createUser` → 403 `not_admin` ; self name ok + rôle/état inchangés. Artifacts restaurés.
- `pnpm lint` → 0 ; `pnpm build` → OK ; `pnpm test` → 17/17.

---

## 2026-12-01 — Mission : permissions + rôles + users dynamiques (source unique backend)

### Schéma (migration 0005 appliquée + `0005_roles_permissions.sql`)
- `permissions` + seed réels, `roles` + seed admin/manager/operator `is_system`, `role_permissions` FK (+granted), `has_permission` security-definer (+grant), `profiles.role` `app_role`→**text + FK roles.key** + `app_role` supprimé, `is_admin()` inchangé, `role_permissions`/`user_permissions` FK permissions, RLS roles/permissions, **audit allowlist + role_***. types régénérés.
### App
- **`/permissions` = catalogue `GET` lecture seule** (+ recherche…). `/roles` liste (nom/code/desc/#perms/#users/statut), `createRole`, `setRoleActive`. `GET /api/roles` (`?active=true`, admin, 401/403). `getRoles`/`getPermissions`. `createRole` transactionnel + permissions existantes + rollback. admin-gate.
- `updateUserRole`/`createUser`/`updateUserProfile` : rôle **dynamique `roles`** + `is_active`, pas `app_role`, anti-admin/auto-désactivation + rollback + Zod + audit.
### Tests fléaux live opérateur
select roles/permissions `[]`, insert `permissions`/`roles`/`role_permissions` **403**, self→admin **400**, `has_permission` `false`, RLS. 
### Vérif
lint 0 (warnings nettoyés), build OK, 17/17.
### ⚠️ Conflit (honnête)
- **Schéma appliqué en DB** + code OK, mais **PAS non-régression browser**. 
- **Pas encore** : permission-based `can()` rewrite (`canViewUsers`, `canViewAudit`, `canManageUsers`, `canManageSettings`, `hasAtLeastRole`, `ROLE_RANK`, `ROLE_BASE_PERMISSIONS`, `PERMISSIONS`/`PERMISSION_KEYS` TS, `assignPermission`, `PermissionsAdmin` restés), `app_role`→`AppRole` types legacy, **hardcoded `ROLES`/`ROLE_LABELS`** (`RoleForm`, `UserCreateModal`, `UserEditModal`, `UsersTable`, `RoleBadge`, `RoleForm`) → source `GET /api/roles`, `user_roles` multi-role, `/roles` édition permissions + `setRolePermissions` + confirmation + anti-suppression utilisée + `role_permissions` RPC transactionnelle, `canView*`→`has_permission`, prod checks.

## 2026-12-01 — DA combinée + guides agents resources/ rectifiés + FMS priorité

- DA **non diminuée** : **HYBRID PREMIUM D** + **Inter** + tokens + FR + responsive + WCAG + clair/sombre + no-nested + tableaux + navy + permission-based.
- **Corrections guides** : `design_system.md` (Inter définitif, `oklch`, sidebar, combiné, écarts), `03_identite...` (impl + combiné honnête), `specialisations/02` (Inter), `07_regles` (combiné + `has_permission` + FMS), `04_priorites` (FMS prioritaire + gate), `modules.md`, **`AGENTS.md`**.
- **Nouveau `resources/11_fms_hydrocarbure.md`.** 
- `src/lib/constants.ts` `APP_PRIMARY_COLOR` `#2563eb`→**`#3478f6`**. 
- **Non contourné** : `socle-validate-module` + `validation_cas_reel` + module flag + RLS + `has_permission`.

## 2026-12-02 — Socle cleanup + revue sécurité + tests

- **(a) finir socle** : retrait `canView*`, `hasAtLeastRole`, `isAppRole`, `canManage*`, `ROLE_RANK`, `APP_ROLES`; `assignPermission`, `PermissionModal`, `PermissionsAdmin`, `userPermissionSchema`, `rolePermissionSchema`, `permissionKeySchema`, `permissions.action`, `validation/permissions`, `permissions-admin`, `permission-modal`; **`permissions-table` gardé**. `app_role`→roles. 
- **permission-based** `can()`+`has_permission`, tests ajustés. 
- **`socle-code-review`** + **`socle-verify`**. 
- **`socle-validate-module` A-001** : Candidat + cas réel non rempli → NON VALIDÉ.

## 2026-12-02 — FMS MODULE 2 `fms_camions` + `fms_citernes` (dev sécurisé)

- `socle-context`,`socle-validate-module`,`socle-supabase`. **socle-validate-module flexible** + **socle-supabase aligné** + `AGENTS`. **NON `VALIDÉ`, `module_flags` `B-002` OFF, non prod, `validation_cas_reel` à renseigner.** Recherche `webfetch Traccar`; `websearch` HTTP 402. 
- migration `0006` + appliquée + types. `fms_camions` + `fms_citernes` MODULE 2 + statuts RG + `archived_at` + `set_updated_at` + FK + `fms.camions.*` + RLS `has_permission` + `module_flags`. audit `fms_*`. 
- `fms-camions.action` `createFmsCamion` admin/`can`, Zod, `has_permission`, audit. `/fleet`, `FmsCamionsBoard` (users-style + icônes + no-nested + modal + statuts + états). nav. 
- sécurité live opérateur/admin/anon + `has_permission` + RLS + check. 
- `lint`0 `build`OK `tests`13/13.

## 2026-12-02 — socle-security-review + socle-verify FMS + seed fms.camions.*

- `socle-security-review` + `socle-verify`. 
- seed `fms.camions.view/create/update/delete/manage` `role_permissions` admin. 
- re-test live opérateur/admin/anon RLS `has_permission`. 
- `lint`0 `build`OK `tests`13/13. 
- `socle-validate-module` NON VALIDÉ; `module_flags` `B-002` OFF; `fms.camions.*` `has_permission`. 

## 2026-12-02 — FMS Module 2.1 : affectation citerne ↔ camion + statuts citerne

### Données / sécurité
- Migration `0007_fms_citerne_affectations.sql` (appliquée + rejouable) :
  - `fms_citernes` : `statut` (`disponible`,`montee`,`en_maintenance`,`immobilisee`,`hors_service`), `numero_serie`, `pays_immatriculation`, `date_mise_en_service`.
  - `fms_citerne_affectations` : historique des périodes de montage (`date_debut`, `date_fin`, `motif`, `created_by`). **1 affectation active max par citerne et par camion** (index uniques partiels `where date_fin is null`).
  - RLS : lecture si `fms.camions.view` **ou** `fms.citernes.view` ; **aucune policy insert/update/delete** → écritures uniquement trigger/RPC `security definer`.
  - Trigger `fms_sync_citerne_affectation` sur `fms_camions.fms_citerne_id` : clôture l'affectation du camion, crée la nouvelle, synchronise `montee`/`disponible` sans écraser maintenance/immobilisation.
  - RPC `fms_affecter_citerne(p_citerne_id, p_camion_id, p_motif)` : `fms.camions.update`, déplacement de citerne, **refus si le camion cible porte déjà une autre citerne** (`Ce camion a déjà une citerne`), audit `fms_citerne_affect`.
  - RPC `fms_archiver_citerne` : soft delete (détache + `archived_at`), historique conservé (RG12), audit `fms_citerne_delete`.
  - Permissions `fms.citernes.*` + RLS citernes alignées dans le repo ; allowlist audit mise à jour.

### UI
- `/fleet/citernes` : page serveur qui prépare **côté serveur** `camionsLibres` (camions actifs, sans citerne et identifiables) + historique, puis `CiternesBoard`.
- `CiternesBoard` : recherche + filtre statut + pagination **côté serveur** via `getFmsCiternesPage` (seul le tableau se rafraîchit), colonne Statut/badge, modales créer/modifier/détail/supprimer (poubelle), historique sans tableau imbriqué.
- UI découpée pour rester maintenable : `citernes-board.tsx` (liste/filtres), `citernes-dialogs.tsx` (modales), `citernes-shared.tsx` (badge/format), `citernes-types.ts` (types).
- Modale « Affecter à un camion » : options = **camions actifs (disponible/affecte_mission/en_mission), sans citerne et identifiables**, calculées **côté serveur** ; le camion actuel reste affiché en information + bouton Détacher mais n'est **jamais proposé** ; message si aucun camion disponible ; erreurs affichées.
- Contrôle serveur en base (`fms_affecter_citerne`) : refus `Camion non actif ou non identifié` pour tout camion inactif ou sans immatriculation/identifiant interne, même en forgeant la requête.
- `/fleet` : les options « Citerne associée » ne proposent **que les citernes libres et disponibles** (calcul serveur) ; à l'édition, la citerne actuelle est rajoutée. Contrôle serveur équivalent dans `createFmsCamion`/`updateFmsCamion` (camion actif + identifié, citerne disponible). Erreurs de mise à jour désormais affichées (plus de fermeture silencieuse), modale de création fermée + tableau rafraîchi après succès.
- Formulaire citerne : **conformité en select** (`Conforme`, `Non conforme`, `À vérifier`, vide = non renseignée) et **équipements en cases à cocher** (catalogue `FMS_CITERNE_EQUIPEMENTS`, valeurs existantes conservées à l'édition). Stockage texte normalisé (`", "`).
- Nouveau composant `src/components/ui/select.tsx` : select natif aligné sur `Input` (même hauteur, focus, `text-foreground`) + chevron visible. Utilisé pour statut, conformité et choix du camion ; à la création, la conformité affiche « Sélectionner la conformité… » au lieu d'une valeur par défaut ambiguë.

### Preuves
- `pnpm lint` → 0 ; `pnpm build` → OK ; `pnpm test` → 13/13.
- Live admin : affectation, déplacement, clôture d'historique, unicité active, refus insert direct (`42501`), détachement, refus « camion déjà lié », filtrage serveur des camions libres.
- Live admin (contrôle actif) : camion `hors_service` sans nom absent des options ; affectation vers ce camion refusée (`Camion non actif ou non identifié`) ; camion actif **sans nom** temporairement passé `disponible` → affectation refusée ; camion actif identifié → affectation OK ; statut du camion sans nom restauré `hors_service`.
- Live opérateur : RPC affectation refusée (`Accès refusé`), historique illisible (RLS).
- Données de test nettoyées (affectations + audit de test supprimés, statuts remis à `disponible`).

### Limites / à faire
- `socle-validate-module` reste **NON VALIDÉ** ; `module_flags B-002` **OFF** ; non prod ; `validation_cas_reel` à renseigner.
- Pas encore : documents citerne/chauffeur + blocages (Module 4), BL/tournées (Module 5), tests navigateur complets.

## 2026-12-02 — Revue sécurité (injection / rôles / cookies / secrets) + durcissement `0008`

### Objectif
Demande explicite : vérifier les failles (injection, modification de rôle, cookies, clés présentes dans le code) **avant** de démarrer le module suivant.

### Failles corrigées
- **Forge d'audit (critique)** : `anon` **et** `authenticated` pouvaient exécuter `public.log_audit_event` → insertion arbitraire dans `audit_events` (fausse trace RG09, acteur nul). Preuve avant correctif : `anon log_audit_event` → `no-error`, ligne créée avec `actor_id = null`.
- **Exécution de fonctions internes par `anon`** : `has_permission` et `is_admin` étaient exécutables sans authentification (énumération de permissions, surface inutile).
- Correctif `supabase/migrations/0008_security_hardening.sql` (appliquée) :
  - `revoke all on function public.log_audit_event(...) from public, anon, authenticated` → réservé `postgres, service_role`.
  - Nouvelle `public.log_audit_event_as(p_actor, ...)` `security definer`, **réservée à `service_role`**, allowlist d'actions conservée.
  - `revoke all on function public.has_permission(uuid,text), public.is_admin() from public, anon`.
  - ACL vérifiées : `has_permission`/`is_admin` → `postgres, authenticated, service_role` ; `log_audit_event`/`log_audit_event_as` → `postgres, service_role`.
- `src/lib/audit/server.ts` : l'acteur est **résolu côté serveur** via `getUser()` puis écrit par `createAdminClient().rpc("log_audit_event_as")` ; plus aucun appel client à `log_audit_event`.
- `src/lib/actions/users.action.ts` : garde anti-takeover — un rôle délégué `users.manage` **non admin** ne peut ni modifier un compte `admin`, ni changer l'email d'un autre utilisateur (vecteur reset mot de passe).

### Preuves dynamiques (live, après correctif)
- `anon` : `has_permission`, `is_admin`, `log_audit_event` → `42501:permission denied for function …`.
- `operator` : forge audit → `42501` ; auto-promotion admin / auto-désactivation → bloquées `P0001:Champs privilegies non modifiables par cet utilisateur` (rôle/état inchangés) ; changement du rôle admin → 0 ligne ; insert `roles`/`fms_camions` → `42501` ; `set_role_permissions` → `P0001:Acces refuse`.
- `service_role` : `log_audit_event_as` → OK.
- `fms_affecter_citerne` après révocation : **OK**, historique d'affectation créé, audit interne `fms_citerne_affect` présent (chaîne `security definer` intacte).
- Routes : `anon /api/roles` → `401` ; `anon /fleet` → `307 /login?next=%2Ffleet`.

### Scan statique
- Aucun secret réel dans les fichiers suivis (`git grep` JWT `eyJ…`, `sb_secret_`, `sbp_`, `sk_live`, `AKIA`, `BEGIN …`) : 0 résultat ; `.env.local` jamais commité ; `.env.example` = placeholders only.
- Aucun `dangerouslySetInnerHTML`, `eval`, `new Function`, SQL brut ; appels Supabase paramétrés ; `.or()` FMS assaini.
- `getUser()` utilisé pour l'autorisation serveur (jamais `getSession()`).
- Headers vérifiés sur `/login` : CSP, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy, Permissions-Policy, COOP, CORP, HSTS.

### UI — vérification navigateur headless (Chrome CDP)
- Pages `/fleet`, `/fleet/citernes`, `/users`, `/settings` + modale « Nouveau camion » + mobile 390 px : aucun `<select>` natif hors `src/components/ui/select.tsx`.
- Dropdowns : `appearance:none`, texte sombre `lab(6.11…)`, fond clair `lab(99.42…)`, chevron visible, hauteur 44 px.
- Aucune erreur runtime ; mobile sans overflow horizontal (`scrollWidth = 390 = innerWidth`).
- Captures : `/private/var/folders/…/opencode/socle-sec/` (non lisibles par le modèle, vérifiées via mesures DOM).

### Findings non corrigés (à traiter avant prod)
- **Cookie auth** `sb-…-auth-token` : `httpOnly=false` (comportement standard `@supabase/ssr`), `secure=false` en dev http ; risque XSS résiduel → à durcir/documenter (candidat : session serveur ou rotation courte + CSP sans `unsafe-inline`).
- **CSP** : `script-src 'self' 'unsafe-inline' 'unsafe-eval'` → à resserrer avec nonces/hashes avant prod.
- `profiles_select_authenticated using(true)` : expose `phone/job_title/department` à tout authentifié.
- RLS `roles` exige `roles.manage` alors que `manager` possède `roles.read` → `getRoles()` renvoie 0 pour manager.
- `roles.manage` = superadmin de fait : `set_role_permissions` n'interdit pas d'accorder n'importe quelle permission à un rôle.
- `getUsersPage` s'appuie sur `listUsers()` non paginé (coût/limite à grande échelle).
- `deleteRole` sans audit.
- Pas de rate-limit login visible.

### Vérifications finales
- `pnpm lint` → 0 ; `pnpm test` → 13/13 ; `pnpm build` → OK (Turbopack, 14 pages).
- Scripts temporaires `.tmp-*.mjs` supprimés.
- `socle-validate-module` reste **NON VALIDÉ** ; `module_flags B-002` **OFF** ; non prod ; `validation_cas_reel` à renseigner.
