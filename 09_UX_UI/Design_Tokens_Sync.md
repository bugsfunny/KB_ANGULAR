# Synchronisation Design Tokens (Figma → Code)

> Pipeline pour aligner Figma, Storybook et Angular via Tokens Studio / Style Dictionary.

---
## 1. Objectif
- Single source of truth des tailles, couleurs, typographies
- Génération automatique des variables CSS / SCSS / TypeScript
- Réduction erreurs manuelles et divergences UI

---
## 2. Outils
- Figma + plugin Tokens Studio (export JSON)
- Style Dictionary (transformation + build)
- Scripts Node pour mise à jour

---
## 3. Flux général
1) Designer modifie token dans Figma (couleur, spacing…)
2) Export JSON (Tokens Studio) → `design-tokens.json`
3) Script build Style Dictionary → `dist/tokens.css`, `dist/tokens.scss`, `dist/tokens.ts`
4) Angular importe `tokens.css` (global styles) ou SCSS
5) Storybook utilise les mêmes sources

---
## 4. Exemple configuration Style Dictionary
```json
{
  "source": ["design-tokens.json"],
  "platforms": {
    "css": {
      "transformGroup": "css",
      "buildPath": "dist/",
      "files": [{ "destination": "tokens.css", "format": "css/variables" }]
    },
    "scss": {
      "transformGroup": "scss",
      "buildPath": "dist/",
      "files": [{ "destination": "tokens.scss", "format": "scss/variables" }]
    }
  }
}
```

---
## 5. Intégration Angular
- Import global: `@import 'dist/tokens.css';`
- Utilisation: `var(--color-primary)`, `var(--spacing-4)`
- Mappage vers classes utilitaires (optionnel)

---
## 6. Versioning
- Commit du fichier source tokens + build artefacts
- Diff PR = suivi changes design
- Tag release pour changements majeurs brand

---
## 7. Automatisation
- Script: `npm run build:tokens` (lance Style Dictionary)
- Job CI: vérifier que tokens compilés sont à jour (fail si diff)

---
## 8. Checklist
- [ ] Fichier JSON exporté
- [ ] Build Style Dictionary ok
- [ ] Variables CSS chargées
- [ ] Storybook aligné
- [ ] Process de review changements tokens

---
## 9. Annexes
- Tokens Studio docs
- Style Dictionary docs
