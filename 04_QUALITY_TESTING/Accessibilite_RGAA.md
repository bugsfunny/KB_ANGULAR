# Accessibilité RGAA / WCAG 2.1 AA (Angular)

> Référentiel pratique pour construire des interfaces accessibles et testables.

---
## 1. Principes clés
- Perceptible: alternatives textuelles, contrastes, structure sémantique
- Utilisable: navigation clavier, focus visible, gestures alternatives
- Compréhensible: labels clairs, messages d’erreur utiles
- Robuste: ARIA correcte, compatible lecteurs d’écran, SSR/hydratation fiable

---
## 2. Pattern généraux Angular
- Structure: titres hiérarchisés (h1-h6), landmarks (header, main, nav)
- Templates: éviter `div` pour tout, préférer éléments sémantiques
- Liens vs boutons: `<a>` pour navigation, `<button>` pour action
- Images: `alt` descriptif, `role=presentation` si pure déco
- Listes: `<ul>/<ol>` correctes; tables pour données tabulaires

---
## 3. Formulaires
- Labels explicites reliés via `for`/`id`
- `aria-describedby` pour aides/erreurs
- Groupes logique via `fieldset` + `legend`
- Erreurs contextualisées et globales (récap au focus)
- Validation côté client + serveur; messages non-cryptiques

---
## 4. Focus & Clavier
- Ordre de tabulation naturel, pas d’abus de `tabindex`
- Focus visible (outline suffisant)
- Eviter pièges focus (modales: trap + retour focus)
- Raccourcis clavier documentés et non bloquants

---
## 5. ARIA & Live Regions
- Utiliser ARIA pour compléter, pas remplacer le sémantique
- Rôles: `alert`, `status`, `dialog`, `navigation`, `main`
- Live regions: `aria-live=polite/assertive` pour mises à jour (ex: sync offline)
- `aria-busy` pendant chargements

---
## 6. Modales & Notifications
- Modale: `role="dialog"`, `aria-modal="true"`, trap focus, close via Esc et bouton
- Notifications: `role="status"` (polite) ou `role="alert"` (assertive)
- Toasts: non bloquants, lisibles au lecteur d’écran

---
## 7. SSR & Hydration
- Eviter contenu instable au moment d’hydratation (sauts de focus)
- `aria-live` initialisé côté serveur si message attendu
- Vérifier IDs stables entre SSR et client

---
## 8. Tests accessibilité
- Unitaires: presence des roles/labels/aria-attributes (Testing Library)
- Intégration: axe-core (cypress-axe) sur pages clés
- E2E: parcours clavier uniquement, checks focus visible
- Outillage: Lighthouse a11y, axe DevTools, pa11y-ci

### Cypress-axe exemple
```ts
import 'cypress-axe';

describe('A11y home', () => {
  it('should have no detectable a11y violations', () => {
    cy.visit('/');
    cy.injectAxe();
    cy.checkA11y(undefined, { runOnly: ['wcag2a', 'wcag2aa'] });
  });
});
```

---
## 9. Checklist rapide
- [ ] Contrastes conformes (AA)
- [ ] Navigation clavier complète
- [ ] Focus visible et cohérent
- [ ] Libellés et aides de formulaire complets
- [ ] Live regions pour updates dynamiques
- [ ] Modales conformes (dialog ARIA)
- [ ] Tests axe/Lighthouse sans erreurs majeures

---
## 10. Annexes
- RGAA: https://www.numerique.gouv.fr/publications/rgaa-accessibilite
- WCAG: https://www.w3.org/TR/WCAG21/
- axe-core: https://github.com/dequelabs/axe-core
