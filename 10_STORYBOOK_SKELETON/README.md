# Storybook Skeleton — Checklist d'installation

Copier cette structure dans votre **repo applicatif Angular**.

## Fichiers fournis
```
10_STORYBOOK_SKELETON/
├── .storybook/
│   ├── main.ts              # Config Storybook + addons
│   └── preview.ts           # Paramètres globaux + Chromatic
├── .github/workflows/
│   └── chromatic.yml        # CI visual regression
├── stories/
│   ├── button.component.ts  # Composant exemple
│   └── button.stories.ts    # Stories exemple
├── package.json.example     # Dependencies à ajouter
└── STORYBOOK_SETUP.md       # Guide complet
```

## Installation dans le repo applicatif

### 1. Copier les fichiers
```bash
# Depuis le repo applicatif Angular
cp -r KB_ANGULAR/10_STORYBOOK_SKELETON/.storybook .
cp -r KB_ANGULAR/10_STORYBOOK_SKELETON/.github/workflows/chromatic.yml .github/workflows/
cp -r KB_ANGULAR/10_STORYBOOK_SKELETON/stories src/stories
```

### 2. Installer dépendances
```bash
npm install --save-dev \
  @storybook/angular@^7.6.0 \
  @storybook/addon-essentials@^7.6.0 \
  @storybook/addon-a11y@^7.6.0 \
  @storybook/addon-interactions@^7.6.0 \
  @storybook/test@^7.6.0 \
  chromatic@^10.0.0 \
  storybook@^7.6.0
```

### 3. Ajouter scripts dans package.json
```json
{
  "scripts": {
    "storybook": "storybook dev -p 6006",
    "build-storybook": "storybook build",
    "chromatic": "chromatic --exit-zero-on-changes"
  }
}
```

### 4. Setup Chromatic
1. Créer compte sur https://www.chromatic.com
2. Connecter repo GitHub/GitLab
3. Récupérer `PROJECT_TOKEN`
4. Ajouter secret GitHub: `CHROMATIC_PROJECT_TOKEN`

### 5. Publier baseline initiale
```bash
npm run storybook  # Vérifier que Storybook fonctionne
npx chromatic --project-token=YOUR_TOKEN
```

### 6. Tester CI
1. Push sur branche
2. Vérifier job "Chromatic Visual Regression" dans Actions
3. Review link apparaît dans PR

## Commandes quotidiennes
```bash
# Dev local
npm run storybook

# Publier sur Chromatic (manuel)
npm run chromatic

# Build statique
npm run build-storybook
```

## Prochaines étapes
- [ ] Créer stories pour 5-10 composants critiques
- [ ] Intégrer design tokens (si applicable)
- [ ] Configurer viewports mobiles/desktop
- [ ] Activer tests a11y dans CI
- [ ] Documenter process review visuel dans équipe

## Ressources
- Guide complet: `STORYBOOK_SETUP.md`
- Visual Regression KB: `04_QUALITY_TESTING/Visual_Regression_Chromatic.md`
- Design Tokens: `09_UX_UI/Design_Tokens_Sync.md`
