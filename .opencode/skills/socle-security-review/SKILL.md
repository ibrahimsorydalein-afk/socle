---
name: Socle Security Review
description: Utiliser pour une revue de sécurité sur Socle — auth, permissions, RLS, isolation multi-instance, secrets, uploads, redirections, OWASP et anti-piratage opérationnel. Déclencheur : tout changement touchant auth, accès, données sensibles ou sécurité des comptes.
---

# Socle Security Review

## Quand utiliser

- Ajout/modification d’auth, rôles, permissions, RLS ou Server Actions sensibles.
- Upload/téléchargement de fichiers, redirections, webhooks, API routes.
- Nouveau secret, nouvelle clé, nouveau prestataire, nouveau domaine.
- Revue sécurité demandée explicitement.

## Étapes

1. Lire `resources/securite.md` (section 12 incluse) et `resources/specialisations/05-securite-anti-piratage.md`.
2. Identifier la surface d’attaque : points d’entrée, données, acteurs, privilèges.
3. Passer la checklist technique puis la checklist opérationnelle.
4. Classer chaque finding par **sévérité** : critique / élevée / moyenne / faible, selon l’exploitabilité et l’impact.
5. Proposer un correctif concret et vérifiable. Ne jamais affirmer « 100 % sécurisé ».

## Checklist technique

### Auth et autorisation

- [ ] `supabase.auth.getUser()` utilisé côté serveur (pas `getSession()` pour l’autorisation).
- [ ] Authentification **et** permission métier vérifiées.
- [ ] Owner / périmètre vérifié sur chaque ressource par ID (anti-IDOR).
- [ ] Isolation inter-instance prouvée par un test avec deux comptes.
- [ ] Rôle minimal par défaut ; élévation de privilège explicite et tracée.

### Données et RLS

- [ ] RLS activée sur chaque table métier.
- [ ] Policies `select` / `insert` / `update` / `delete` distinctes et cohérentes.
- [ ] Aucune policy `using (true)` sans justification documentée.
- [ ] `auth.uid()` utilisé ; aucune confiance dans un ID fourni par le client.
- [ ] `service_role` serveur uniquement (`server-only`), jamais exposé au client.

### Entrées et sorties

- [ ] Validation Zod de toute entrée externe (actions, routes, webhooks, query params).
- [ ] Uploads : type MIME, taille, extension, nom et destination contrôlés ; pas de chemin exécutable.
- [ ] URLs signées courtes pour les fichiers privés.
- [ ] Redirections validées avec `isSafeRedirectPath`.
- [ ] Pas de `dangerouslySetInnerHTML` sans sanitization stricte.
- [ ] Messages d’erreur sans détail interne ni donnée personnelle.

### Secrets et configuration

- [ ] Aucun secret dans le code, Git, logs ou `NEXT_PUBLIC_*`.
- [ ] Clés séparées par environnement (dev / staging / prod).
- [ ] Dépendances vérifiées (mainteneur, release, scripts postinstall).

## Checklist opérationnelle

- [ ] Comptes critiques au nom de l’entreprise / du fondateur.
- [ ] MFA activée sur tous les comptes critiques.
- [ ] Mots de passe uniques dans un gestionnaire.
- [ ] Accès prestataires nominatifs, minimaux, expirants, révoqués en fin de mission.
- [ ] Backups chiffrés, séparés et **restauration testée**.
- [ ] Double validation pour argent, domaine/DNS, super-admin.
- [ ] Aucune promesse de conformité ou d’inviolabilité non prouvée.

## Règles

- Ne pas contourner la RLS avec `service_role` dans les tests d’autorisation.
- Ne pas inventer une preuve de MFA, backup ou vérification : exiger la preuve ou marquer « Non vérifié ».
- Toute faille critique ou secret exposé = blocage immédiat + rotation des secrets.
- Ne pas stocker de données réelles de client dans les tests ou exemples.

## Sortie attendue

```md
## Revue sécurité
- Périmètre : …
- Décision : sûr / réserves / bloqué

### Critique
- fichier:ligne — risque concret — correctif — preuve attendue

### Élevée / moyenne / faible
…

### Non vérifié
- Point — raison — action pour obtenir la preuve

### Vérifications exécutées
- commandes et résultats
```
