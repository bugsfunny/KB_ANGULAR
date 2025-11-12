# 🌐 Web Components & Angular Elements

> Publier composants Angular comme Web Components standalone (réutilisables hors Angular).

---

## Cas d'usage

- **Widget embeddable** (chat support, calculator) sur site tiers
- **Design system cross-framework** (Angular → React/Vue/Vanilla)
- **Micro-frontends** (alternative Module Federation)
- **CMS integration** (WordPress, Drupal)

---

## 1. Angular Elements Setup

### Installation
```bash
ng add @angular/elements
```

### Composant à exporter

```typescript
// widget.component.ts
import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-calculator',
  standalone: true,
  template: `
    <div class="calculator">
      <input type="number" [(ngModel)]="value" />
      <button (click)="calculate()">Calculate</button>
      <p>Result: {{ result }}</p>
    </div>
  `,
  styles: [`:host { display: block; }`]
})
export class CalculatorComponent {
  @Input() initialValue = 0;
  @Output() calculated = new EventEmitter<number>();
  
  value = 0;
  result = 0;
  
  ngOnInit(): void {
    this.value = this.initialValue;
  }
  
  calculate(): void {
    this.result = this.value * 2;
    this.calculated.emit(this.result);
  }
}
```

### Conversion Web Component

```typescript
// app.config.ts (ou main.ts standalone)
import { createCustomElement } from '@angular/elements';
import { createApplication } from '@angular/platform-browser';
import { CalculatorComponent } from './calculator.component';

(async () => {
  const app = await createApplication({
    providers: [/* si besoin HTTP, etc. */]
  });
  
  const calculatorElement = createCustomElement(CalculatorComponent, {
    injector: app.injector
  });
  
  customElements.define('app-calculator', calculatorElement);
})();
```

### Build standalone

```json
// angular.json
{
  "projects": {
    "calculator-widget": {
      "architect": {
        "build": {
          "options": {
            "outputHashing": "none",
            "scripts": [],
            "styles": ["src/styles.css"],
            "main": "src/main.ts",
            "polyfills": ["zone.js"],
            "optimization": true,
            "budgets": []
          }
        }
      }
    }
  }
}
```

### Concat bundles (single file)

```bash
# Après build
cat dist/calculator-widget/*.js > dist/calculator-widget.js
```

---

## 2. Usage dans HTML vanilla

```html
<!DOCTYPE html>
<html>
<head>
  <script src="https://cdn.example.com/calculator-widget.js"></script>
</head>
<body>
  <app-calculator initial-value="10"></app-calculator>
  
  <script>
    const calc = document.querySelector('app-calculator');
    calc.addEventListener('calculated', (event) => {
      console.log('Result:', event.detail);
    });
  </script>
</body>
</html>
```

---

## 3. Attributs & Events

### Inputs → Attributes
```html
<app-calculator initial-value="42"></app-calculator>
```

### Outputs → Custom Events
```javascript
calc.addEventListener('calculated', (e) => {
  console.log(e.detail); // Output value
});
```

---

## 4. Styling (Shadow DOM)

### Encapsulation
```typescript
@Component({
  selector: 'app-calculator',
  encapsulation: ViewEncapsulation.ShadowDom, // Isolation CSS
  styles: [`
    :host {
      display: block;
      font-family: Arial, sans-serif;
    }
    button { background: blue; color: white; }
  `]
})
```

---

## 5. Publish npm

```json
// package.json
{
  "name": "@myorg/calculator-widget",
  "version": "1.0.0",
  "main": "dist/calculator-widget.js",
  "files": ["dist"],
  "scripts": {
    "build": "ng build --configuration production",
    "package": "npm run build && cat dist/calculator-widget/*.js > dist/calculator-widget.js"
  }
}
```

```bash
npm run package
npm publish
```

---

## 6. Bonnes pratiques

### Do ✅
- Shadow DOM pour isolation CSS
- Attributs kebab-case (HTML standard)
- Polyfills pour navigateurs anciens
- Version minifiée + source map

### Don't ❌
- Dépendre de Zone.js si possible (overhead)
- Bundle trop lourd (lazy load modules)
- Pas de versioning (breaking changes)

---

## Liens

- Angular Elements: https://angular.io/guide/elements
- Web Components: https://developer.mozilla.org/en-US/docs/Web/Web_Components

**Réf KB:** `11_ADVANCED_ARCHITECTURE/Micro_Frontends_Module_Federation.md`.
