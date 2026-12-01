# Design System — Socle

> **Statut** : brouillon de référence v0.1  
> **Date** : 2026-11-29  
> **Direction** : moderne, élégant, sobre, attractif — adapté aux outils B2B/entreprise.

## 1. Intentions visuelles

Socle doit donner l’impression d’un produit **fiable, professionnel et premium**, capable de convaincre des entreprises de l’adopter. L’inspiration est la clarté et la modularité des bons ERP/SaaS B2B (ex. lisibilité type Odoo), **sans copier** une identité visuelle existante.

### Principes

- **Sobriété** : peu de couleurs, beaucoup de structure.
- **Clarté** : hiérarchie visuelle forte, information dense mais lisible.
- **Confiance** : rendu stable, cohérent, prévisible.
- **Modernité** : espacements généreux, rayons doux, typographie nette, micro-interactions discrètes.
- **Personnalisable** : base neutre, thèmes client via tokens.

## 2. Tokens de base (neutres, personnalisables)

> Les valeurs ci-dessous sont une **base par défaut**. Chaque client peut surcharger les tokens de marque (primary, accent, logo, sidebar) dans des limites de contraste/accessibilité.

### 2.1 Couleurs

| Token | Rôle | Valeur par défaut (suggestion) | Usage |
|---|---|---:|---|
| `--background` | Fond app | `#F7F8FA` | Fond général |
| `--surface` | Surface | `#FFFFFF` | Cartes, panneaux |
| `--surface-muted` | Surface secondaire | `#F1F4F8` | Zones secondaires |
| `--foreground` | Texte principal | `#182230` | Titres, texte |
| `--muted-foreground` | Texte secondaire | `#5F6B7A` | Libellés, aide |
| `--border` | Bordure | `#E3E8EF` | Séparateurs, inputs |
| `--primary` | Marque/action | `#1F6FEB` | CTA, liens actifs |
| `--primary-foreground` | Texte sur primary | `#FFFFFF` | Bouton primary |
| `--accent` | Accent doux | `#EAF2FF` | Fond sélection |
| `--success` | Succès | `#1A9A5A` | Validé |
| `--warning` | Avertissement | `#C77700` | Attention |
| `--danger` | Erreur | `#D64545` | Erreur/destructif |
| `--info` | Information | `#2B7FFF` | Info neutre |

### 2.2 États métier (badges/statuts)

| Statut | Couleur | Exemple |
|---|---|---|
| Brouillon | Gris | Demande non soumise |
| En attente | Ambre | Validation requise |
| Validé | Vert | Approuvé |
| Rejeté | Rouge | Refusé |
| En cours | Bleu | Traitement |
| Archivé | Gris foncé | Clôturé |

### 2.3 Typographie

- **Police principale** : **Inter** (définitif, `next/font/google`, `--font-inter`, `--font-sans`). Plus « Geist/Sora » à valider.
- **Hiérarchie** :
  - H1: 32/40, semibold
  - H2: 24/32, semibold
  - H3: 20/28, semibold
  - Body: 14/20 ou 16/24
  - Small: 12/16
- **Règle** : privilégier la lisibilité et la densité maîtrisée. Pas de typographie décorative.

### 2.4 Espacements & layout

- Base 4px (4, 8, 12, 16, 24, 32, 48, 64).
- Conteneur max : 1280–1440px selon vue.
- Grilles : 12 colonnes desktop, 4 colonnes mobile.
- Densité : confortable par défaut, option compacte pour tableaux avancés (plus tard).

### 2.5 Rayons, bordures, ombres

| Token | Valeur | Usage |
|---|---:|---|
| `--radius-sm` | 6px | Badges, petits inputs |
| `--radius-md` | 10px | Boutons, inputs |
| `--radius-lg` | 14px | Cartes, modales |
| Bordure | 1px `--border` | Défaut |
| Ombre carte | légère, douce | Élévation faible |
| Ombre modale | moyenne | Focus |

## 3. Composants de base

| Composant | Règles |
|---|---|
| **Bouton** | Variantes: primary, secondary, ghost, destructive. États: default, hover, focus, disabled, loading. Un seul primary par zone. |
| **Input** | Label visible, aide optionnelle, erreur explicite, hauteur confortable, focus ring visible. |
| **Select/Combobox** | Recherche si liste longue, état vide clair. |
| **Table** | En-tête sticky possible, tri/filtre, pagination, état vide, sélection, actions ligne. Lisible sur mobile (cards ou scroll maîtrisé). |
| **Badge** | Statut métier clair, couleur + texte (jamais couleur seule). |
| **Card** | Conteneur d’info/action, titre, contenu, actions secondaires. |
| **Modal/Drawer** | Usage pour tâches focalisées; drawer pour détail rapide; modal pour confirmation/form court. |
| **Alert/Toast** | Success/info/warning/error; toast pour feedback éphémère, alert pour message persistant. |
| **Navigation** | Sidebar claire, icônes + labels, état actif visible, collapse desktop. |
| **Formulaire** | Sections, regroupement logique, validation inline, CTA clair, sauvegarde/annulation. |

## 4. Patterns UI

- **Dashboard** : KPIs en haut, filtres visibles, tableaux/listes dessous, actions principales évidentes.
- **Liste** : filtres, recherche, table/cards, pagination, empty state actionnable.
- **Détail** : en-tête avec statut/actions, contenu en sections/tabs, historique/audit en panneau.
- **Création/édition** : formulaire structuré, validation progressive, confirmation claire.
- **Empty state** : expliquer + proposer l’action suivante.
- **Loading** : skeletons sobres (pas de spinners partout).
- **Erreur** : message humain, action de récupération.

## 5. Responsive & mobile-first

- Concevoir d’abord mobile, enrichir desktop.
- Navigation mobile : bottom nav ou drawer selon contexte.
- Tables complexes : transformer en cartes ou vue détail sur mobile.
- Touch targets >= 44px.
- Éviter les actions critiques trop proches.

## 6. Accessibilité

- Contraste conforme WCAG AA minimum.
- Focus clavier visible sur tous les éléments interactifs.
- Labels explicites, `aria-*` quand nécessaire.
- Pas de couleur seule pour transmettre un état.
- Messages d’erreur liés aux champs.
- Navigation clavier complète pour modales, menus, formulaires.

## 7. Personnalisation par client (theming)

- Le thème client surcharge uniquement des **tokens autorisés** (primary, accent, logo, sidebar brand, éventuellement radius).
- Ne pas autoriser des couleurs qui cassent le contraste.
- Prévoir un mode clair par défaut ; mode sombre optionnel plus tard.
- Le branding client ne doit pas casser la hiérarchie ni la lisibilité.

## 8. Do / Don’t

| Do | Don’t |
|---|---|
| Utiliser les tokens CSS/Tailwind | Mettre des hex en dur dans les composants |
| Un CTA primary par zone | Multiplier les boutons primaires |
| Texte + icône + couleur pour les statuts | Couleur seule pour le sens |
| États vides/utiles | Écran vide sans action |
| Densité lisible | Surcharger les écrans de bordures/couleurs |
| Composants réutilisables | Styles ad hoc par page |

## 9. Points à valider

- [x] Police finale : **Inter**.
- [ ] Couleur primary par défaut de Socle.
- [ ] Niveau de densité (confort/compact) pour écrans opérationnels.
- [ ] Mode sombre : prioritaire ou plus tard.
- [ ] Logo/identité Socle définitive.

---

## 9. Direction combinée (SOCLE socle + FMS hydrocarbure)

- **Direction inchangée : HYBRID PREMIUM — D.** On **ne diminue pas** la fondation DA.
- **SOCLE socle** + **module hydrocarbure FMS** (camions-citernes, transport hydrocarbure). FMS **priorisé** mais **sans remplacer le socle**.
- **Tokens** (`oklch`, pas de hex dur composant), **Inter**, FR, responsive, WCAG AA, clair+sombre, 1 CTA, états, modal, tableaux, sidebar navy, no-nesting.
- Voir `resources/11_fms_hydrocarbure.md` + `resources/03_identite_visuelle_et_design_system.md`.

### Implémentation réelle (honnête)
- Doc palette `#hex`, **implémentation `oklch`** + `--sidebar #14243a` + tokens. `APP_PRIMARY_COLOR` aligné `#3478F6`.
- `src/styles/globals.css`, `src/app/layout.tsx`, `src/components/ui/*`. 
- `cn()`, `rounded-*`, tokens `sidebar-*`, `motion`, `tw-animate-css`. 
