# Identité visuelle et design system de SOCLE

> **Statut** : référence design
> **Date** : 2026-12-01
> **Direction artistique** : **HYBRID PREMIUM — D**

## 1. Direction artistique

HYBRID PREMIUM — D : fusion d’une exigence premium (élégance, sobriété, qualité) et d’une exigence pragmatique (efficacité opérationnelle claire).

Le thème **clair** est activé par défaut. Le thème **sombre** est disponible.

## 2. Palette de référence

| Token | Valeur | Usage |
|---|---|---|
| Midnight Navy | `#14243A` | Couleur de fond/marine principale |
| Electric Blue | `#3478F6` | Action, accent principal |
| Emerald | `#16A68A` | Succès / information |
| Background clair | `#F4F6FA` | Fond clair |
| Surfaces | `#FFFFFF` | Cartes, champs |
| Texte principal | `#172033` | Contenu |
| Bordures | `#E2E8F0` | Séparateurs |

## 3. Typographie

- Police : **Inter**.
- Titres : hiérarchie claire (H1 → H2 → H3), gras modéré.
- Corps : texte lisible, interligne aéré, taille mobile-first.

## 4. Règles visuelles

### 4.1 Couleurs et usages

- Actions principales : Electric Blue.
- Succès : Emerald.
- Erreur : rouge sémantique (destructive).
- Neutres : Navy / ardoise / blanc / bordures claires.

### 4.2 Typographie et tailles

- Titres : H1 ~2rem mobile / ~2.5rem desktop ; H2 ~1.5rem ; H3 ~1.25rem.
- Texte : 14–16px mobile, 16px desktop.
- Libellés secondaires : 12–14px.

### 4.3 Espacements, arrondis, ombres

- Espacements : écart standard 8/16/24/32.
- Arrondis : 6–12px (modérés).
- Ombres : subtiles, pour profondeur (cartes, popovers).

### 4.4 Composants

- **Boutons** : primaire (Electric Blue), secondaire (neutre), ghost, destructive. Hauteur touch target ≥ 44px mobile. Focus visible.
- **Champs de formulaire** : label explicite, helper, erreur, état disabled.
- **Tableaux** : en-tête neutre, lignes hover, mobile : scroll horizontal ou cartes.
- **Cartes** : KPI sobres, une information principale par carte.
- **Fenêtres modales** : overlay + focus trap + fermeture clavier.
- **Menus** : navigation latérale rétractable sur desktop, défilante sur mobile.
- **Icônes** : Lucide, taille 16/20, `aria-hidden` quand décoratif.
- **Notifications** : types info/success/warning/error, non ambiguïs.
- **Alertes** : variant + titre + description; texte, pas que couleur.
- **États de chargement** : indicateur (spinner) + texte.
- **Pages vides** : message clair + action proposée.
- **Messages d’erreur** : français utilisateur, action de récupération.

### 4.5 Responsive et thème

- Desktop / tablette / mobile : layouts adaptés (mobile-first).
- Thème clair par défaut, sombre disponible.
- Personnalisation par entreprise (logo, nom, couleurs secondaires, paramètres) dans les limites du design system.

### 4.6 Qualité attendue

- Interface moderne, élégante, sobre, lisible, professionnelle.
- Éviter : couleurs excessives, dégradés décoratifs inutiles, cartes surchargées, interfaces désordonnées.

## 5. Références

- `resources/design_system.md`
- `resources/01_identite_et_positionnement.md`
