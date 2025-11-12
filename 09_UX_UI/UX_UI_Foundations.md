# Fondations UX/UI (Design System minimal)

> Objectif: crédibiliser l’expertise front sans réinventer la roue, et permettre l’IA d’exécuter les missions courantes.

---
## 1. Design Tokens
- Couleurs (palette, sémantique: primary, success, danger)
- Typographie (échelles, line-height, weights)
- Spacings (8px scale)
- Radius, ombres
- Stockage: JSON/SCSS, export Figma si dispo

---
## 2. Grille & Layout
- Grid responsive (12 colonnes, gutters 16px)
- Breakpoints (sm/md/lg/xl)
- Containers max-width (lecture confortable)

---
## 3. Composants de base
- Boutons (variantes, tailles, états, icônes)
- Form Controls (input, select, textarea, validation)
- Cards, Modals, Toasts (voir guide a11y)
- NavBar, Tabs, Accordions

---
## 4. Accessibilité by default
- Rôles/labels ARIA intégrés
- Focus visible et contrastes AA
- Modales conformes (trap focus)
- Formulaires avec aides/erreurs

---
## 5. Théming
- CSS variables (tokens)
- Mode sombre/clair
- Overrides par tenant (B2B)

---
## 6. Outils et Libs
- Angular Material ou PrimeNG pour starter
- Tailwind CSS (optionnel) pour productivité
- Storybook pour docs vivantes + tests visuels

---
## 7. Process UI
- Starter Figma ou Material baseline
- Storybook: composants documentés + controls
- Visual Regression (Chromatic/Storybook) optionnel

---
## 8. Checklists
- [ ] Tokens définis + documentés
- [ ] Composants de base présents
- [ ] Storybook up-to-date
- [ ] A11y validée (axe)
- [ ] Thèmes testés (clair/sombre)

---
## 9. Annexes
- Material Design
- Primer Design System
