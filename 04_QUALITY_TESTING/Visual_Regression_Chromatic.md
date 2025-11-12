# Visual Regression Testing avec Chromatic + Storybook

> Fiabiliser l’UI à chaque PR via des captures visuelles et une revue des diffs.

---
## 1. Principe
- Storybook génère des stories isolées de composants/écrans.
- Chromatic capture les rendus et détecte les diffs visuels entre PR et baseline.
- La PR est bloquée tant que les changements visuels ne sont pas approuvés.

---
## 2. Prérequis
- Storybook installé et des stories écrites.
- Remarque: le squelette Storybook doit être créé dans le projet (à faire dans le repo). Ce document décrit l’intégration, pas la création du projet d’exemple.

---
## 3. Mise en place Chromatic
1) Installer Chromatic (dev dependency) et créer un compte (projet token)
2) Ajouter le token chiffré dans les secrets du repo (ex: `CHROMATIC_PROJECT_TOKEN`)
3) Configurer le job CI (voir ci-dessous)

---
## 4. GitHub Actions (exemple)
```yaml
name: ui-visual-regression
on:
  pull_request:
    paths:
      - 'apps/**'
      - 'libs/**'
      - '.storybook/**'
      - 'package.json'

jobs:
  chromatic:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - name: Build Storybook
        run: npx storybook build --quiet
      - name: Publish to Chromatic
        uses: chromaui/action@v1
        with:
          projectToken: ${{ secrets.CHROMATIC_PROJECT_TOKEN }}
          autoAcceptChanges: false
          exitZeroOnChanges: false
          onlyChanged: true
```

---
## 5. Bonnes pratiques
- Écrire des stories "controllees" (données déterministes, dates figées)
- Couvrir états clés: hover, focus, disabled, loading, error
- Regrouper per composant/feature; nommer clairement
- Gérer le flake: fonts chargées, delays stabilisés

---
## 6. Flux d’approbation
- Sur la PR, l’output Chromatic liste les diffs.
- L’équipe approuve/refuse diff par diff (UI web Chromatic) → met à jour la baseline.
- La PR passe quand tous les diffs sont approuvés.

---
## 7. A11y + Visual
- Storybook + axe plugin pour a11y
- Coupler vérifications visuelles et a11y pour plus de robustesse

---
## 8. Checklist
- [ ] Token Chromatic secreté
- [ ] Job CI actif sur PR
- [ ] Stories déterministes (no random)
- [ ] États critiques couverts
- [ ] Process d’approbation défini
