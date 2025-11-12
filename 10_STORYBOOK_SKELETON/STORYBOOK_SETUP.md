# 📘 Storybook Skeleton — Setup & Usage

> Squelette Storybook pour Angular avec Chromatic (visual regression).  
> À installer dans le **repo applicatif** (non fourni ici, juste la config de référence).

---

## 1. Installation initiale

### Prérequis
- Angular 17+ (standalone components recommandés)
- Node 18+

### Commande
```bash
# Dans le repo Angular applicatif
npx storybook@latest init

# Sélectionner: Angular / TypeScript
# Accepter installation automatique des dépendances
```

Résultat: dossier `.storybook/` + exemples dans `src/stories/`.

---

## 2. Configuration Storybook (`.storybook/main.ts`)

```typescript
import type { StorybookConfig } from '@storybook/angular';

const config: StorybookConfig = {
  stories: [
    '../src/**/*.stories.@(js|jsx|ts|tsx|mdx)',
  ],
  addons: [
    '@storybook/addon-links',
    '@storybook/addon-essentials',
    '@storybook/addon-interactions',
    '@storybook/addon-a11y', // A11y audit dans Storybook UI
  ],
  framework: {
    name: '@storybook/angular',
    options: {},
  },
  docs: {
    autodocs: 'tag',
  },
  staticDirs: ['../src/assets'], // Assets Angular accessibles
};

export default config;
```

---

## 3. Preview config (`.storybook/preview.ts`)

```typescript
import type { Preview } from '@storybook/angular';
import { setCompodocJson } from '@storybook/addon-docs/angular';
import docJson from '../documentation.json';

// Si Compodoc activé (optionnel, pour meilleure doc auto)
setCompodocJson(docJson);

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    // Chromatic: désactiver animations pour snapshots stables
    chromatic: { 
      disableSnapshot: false,
      pauseAnimationAtEnd: true,
    },
  },
};

export default preview;
```

---

## 4. Exemple de Story: Button Component

### Fichier: `src/app/components/button/button.component.ts`

```typescript
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button 
      [class]="'btn btn-' + variant + ' btn-' + size"
      [disabled]="disabled"
      (click)="onClick.emit($event)">
      {{ label }}
    </button>
  `,
  styles: [`
    .btn {
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s;
    }
    .btn-primary { background: #2563eb; color: white; }
    .btn-secondary { background: #6b7280; color: white; }
    .btn-small { padding: 8px 12px; font-size: 12px; }
    .btn-medium { padding: 12px 20px; font-size: 14px; }
    .btn-large { padding: 16px 28px; font-size: 16px; }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }
  `]
})
export class ButtonComponent {
  @Input() label = 'Button';
  @Input() variant: 'primary' | 'secondary' = 'primary';
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  @Input() disabled = false;
  @Output() onClick = new EventEmitter<Event>();
}
```

### Story: `src/app/components/button/button.stories.ts`

```typescript
import type { Meta, StoryObj } from '@storybook/angular';
import { ButtonComponent } from './button.component';

const meta: Meta<ButtonComponent> = {
  title: 'Components/Button',
  component: ButtonComponent,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary'],
    },
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
  },
};

export default meta;
type Story = StoryObj<ButtonComponent>;

export const Primary: Story = {
  args: {
    label: 'Primary Button',
    variant: 'primary',
    size: 'medium',
  },
};

export const Secondary: Story = {
  args: {
    label: 'Secondary Button',
    variant: 'secondary',
    size: 'medium',
  },
};

export const Small: Story = {
  args: {
    label: 'Small',
    size: 'small',
  },
};

export const Large: Story = {
  args: {
    label: 'Large',
    size: 'large',
  },
};

export const Disabled: Story = {
  args: {
    label: 'Disabled',
    disabled: true,
  },
};
```

---

## 5. Setup Chromatic (Visual Regression)

### Installation
```bash
npm install --save-dev chromatic
```

### Créer compte Chromatic
1. Aller sur https://www.chromatic.com
2. Connecter repo GitHub/GitLab
3. Récupérer `PROJECT_TOKEN`

### Publier baseline initiale
```bash
npx chromatic --project-token=YOUR_PROJECT_TOKEN
```

Résultat: snapshots initiaux pris, URL review générée.

---

## 6. GitHub Actions (CI Visual Regression)

### Fichier: `.github/workflows/chromatic.yml`

```yaml
name: Chromatic Visual Regression

on:
  push:
    branches: [main, develop]
  pull_request:

jobs:
  chromatic:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0 # Historique complet pour Chromatic

      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run Chromatic
        uses: chromaui/action@v1
        with:
          projectToken: ${{ secrets.CHROMATIC_PROJECT_TOKEN }}
          exitZeroOnChanges: true # Ne pas fail la CI sur changements UI
          autoAcceptChanges: main # Auto-accept sur main (baseline)
```

### Secrets GitHub
Ajouter dans repo Settings > Secrets:
- `CHROMATIC_PROJECT_TOKEN`: token récupéré sur chromatic.com

---

## 7. Commandes utiles

```bash
# Lancer Storybook localement
npm run storybook

# Build Storybook statique (pour déploiement)
npm run build-storybook

# Publier sur Chromatic (manuel)
npx chromatic --project-token=YOUR_TOKEN

# Build Storybook + test a11y
npm run storybook -- --test-runner
```

---

## 8. Bonnes pratiques stories

### Do ✅
- Une story par état visuel (primary, disabled, error, etc.)
- Utiliser `argTypes` pour contrôles interactifs
- Désactiver animations via `chromatic.pauseAnimationAtEnd`
- Tester états accessibles (focus, aria-*)

### Don't ❌
- Stories dépendant d'API externes (mocker services)
- Animations infinies (bloquer Chromatic)
- États non reproductibles (random data sans seed)

---

## 9. Exemple Story avancée (Form)

```typescript
import type { Meta, StoryObj } from '@storybook/angular';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { InputComponent } from './input.component';

const meta: Meta<InputComponent> = {
  title: 'Forms/Input',
  component: InputComponent,
  decorators: [
    moduleMetadata({
      imports: [ReactiveFormsModule],
    }),
  ],
};

export default meta;
type Story = StoryObj<InputComponent>;

export const Default: Story = {
  args: {
    control: new FormControl(''),
    label: 'Username',
    placeholder: 'Enter your username',
  },
};

export const WithError: Story = {
  args: {
    control: new FormControl('', { validators: [Validators.required] }),
    label: 'Email',
    errorMessage: 'Email is required',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox');
    
    // Trigger validation
    await userEvent.click(input);
    await userEvent.tab();
    
    // Assertion (optionnel, pour tests interaction)
    expect(canvas.getByText('Email is required')).toBeInTheDocument();
  },
};
```

---

## 10. Intégration Design Tokens

Si tokens synchronisés (voir `09_UX_UI/Design_Tokens_Sync.md`):

```typescript
// .storybook/preview.ts
import '../src/styles/tokens.css'; // CSS vars générées

const preview: Preview = {
  parameters: {
    backgrounds: {
      values: [
        { name: 'Light', value: 'var(--color-background-primary)' },
        { name: 'Dark', value: 'var(--color-background-dark)' },
      ],
    },
  },
};
```

---

## 11. Checklist déploiement

- [ ] `.storybook/main.ts` et `preview.ts` configurés
- [ ] Au moins 3 composants avec stories (Button, Input, Card)
- [ ] Chromatic project créé + token en secrets GitHub
- [ ] CI job Chromatic déployé (`.github/workflows/chromatic.yml`)
- [ ] Baseline initiale publiée (`npx chromatic`)
- [ ] Stories testées en local (`npm run storybook`)
- [ ] Addon a11y activé et audité

---

## 12. Liens & Ressources

- Storybook Angular: https://storybook.js.org/docs/angular
- Chromatic Docs: https://www.chromatic.com/docs
- Addon a11y: https://storybook.js.org/addons/@storybook/addon-a11y
- KB ref: `04_QUALITY_TESTING/Visual_Regression_Chromatic.md`

---

**Note finale:** Ce skeleton est à adapter selon votre design system (Angular Material, PrimeNG, custom). Démarrer avec 5-10 composants critiques puis étendre progressivement.
