# Identité visuelle de SOCLE — direction artistique

> **Statut** : référence design
> **Date** : 2026-12-01
> **Direction artistique** : **HYBRID PREMIUM — D**

## 1. Direction artistique

HYBRID PREMIUM — D : fusion d’une exigence **premium** (élégance, sobriété, qualité) et d’une exigence **pragmatique** (efficacité opérationnelle claire et lisible).

## 2. Personnalité

SOCLE se veut :

- **fiable** : solidité, professionnalisme ;
- **moderne** : interface sobre, épurée ;
- **simple** : actionnalisable terrain, mobile-first ;
- **maîtrisé** : hiérarchie claire, pas de surcharge.

## 3. Identité visuelle

- Palette : Midnight Navy `#14243A`, Electric Blue `#3478F6`, Emerald `#16A68A`, background clair `#F4F6FA`, surfaces `#FFFFFF`, texte `#172033`, bordures `#E2E8F0`.
- Typographie : Inter.
- Ton visuel : épuré, contraste fort, composants répétés, pas de dégradés décoratifs inutiles.

## 4. Personnalisation par entreprise

- Logo, nom, couleurs secondaires, paramètres visuels.
- Contraintes : préserver l’identité générale (contraste, lisibilité, professionnalisme).
- Personnalisation limitée, jamais au détriment de la lisibilité/accessibilité.

## 5. États et composants visuels

- Notifications, alertes, chargements, états vides, messages d’erreur : clés du design system (`02_identite_visuelle_et_design_system.md`).

## 6. Responsive

Desktop / tablette / mobile ; thème clair par défaut, sombre disponible.

## 7. Références

- `resources/02_identite_visuelle_et_design_system.md`
- `resources/design_system.md`

---

## 8. Implémentation réelle + combinaison (non réduite)

- **DA inchangée : HYBRID PREMIUM — D.** Rien ici ne diminue la fondation.
- **Implémentation** : `src/styles/globals.css` `@theme inline` + `:root/.dark`, **`oklch`**, `--sidebar`, `Inter`, `cn()`, `@base-ui`+shadcn. **Pas de hex dur composant.**
- **Honnête écart** : doc `#hex` vs `oklch`, `--sidebar #14243a`, `APP_PRIMARY_COLOR #3478F6`. Ne pas masquer.
- **Combiné SOCLE + FMS** : voir `resources/11_fms_hydrocarbure.md`. FMS **priorisé**, socle conservé.
- **Tableaux** : riches, **aucun nesting**, `DataTable`/`UsersTable`, responsive. 
- **Sécurité/design** `socle-security-review` + `socle-design-review`. 
