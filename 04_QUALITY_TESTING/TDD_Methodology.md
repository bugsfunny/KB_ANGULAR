# Méthodologie TDD (Test-Driven Development) pour Angular

> **Source:** Mastering Angular Test-Driven Development  
> **Niveau:** Essentiel  
> **Objectif:** Maîtriser le TDD pour produire du code Angular de qualité

---

## 🎯 Qu'est-ce que le TDD ?

**Test-Driven Development (TDD)** est une méthodologie de développement où:
1. ✍️ On écrit le TEST en premier
2. ❌ On exécute le test (il échoue - RED)
3. ✅ On écrit le code minimum pour que le test passe (GREEN)
4. 🔄 On refactorise le code (REFACTOR)
5. 🔁 On répète le cycle

---

## 🔴🟢🔄 Le Cycle Red-Green-Refactor

```
┌─────────────────────────────────────────┐
│  1. RED - Écrire un test qui échoue    │
│     ❌ Test: should add two numbers     │
│     ❌ Error: Method not implemented    │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│  2. GREEN - Code minimum qui passe      │
│     ✅ Test: should add two numbers     │
│     Code: return a + b;                 │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│  3. REFACTOR - Améliorer le code        │
│     ✅ Tous les tests passent           │
│     Code optimisé, nettoyé, documenté   │
└─────────────────────────────────────────┘
              ↓
        🔁 Répéter pour la feature suivante
```

---

## ✅ Bénéfices du TDD

### Pour le Code
- ✅ **Moins de bugs** en production
- ✅ **Design émergent** - Architecture naturellement découplée
- ✅ **Documentation vivante** - Les tests documentent le comportement
- ✅ **Refactoring sûr** - Modifier sans casser

### Pour l'Équipe
- ✅ **Confiance accrue** dans les changements
- ✅ **Vitesse de développement** constante
- ✅ **Onboarding facilité** - Tests comme documentation
- ✅ **Moins de dette technique**

### Pour le Business
- ✅ **Qualité prévisible**
- ✅ **Coûts de maintenance réduits**
- ✅ **Déploiements plus fréquents**
- ✅ **ROI sur le long terme**

---

## 🛠️ Setup Angular pour TDD

### Configuration Jasmine & Karma

```typescript
// karma.conf.js
module.exports = function(config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', '@angular-devkit/build-angular'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('karma-jasmine-html-reporter'),
      require('karma-coverage')
    ],
    client: {
      clearContext: false,
      jasmine: {
        random: false // ✅ Tests déterministes
      }
    },
    coverageReporter: {
      dir: require('path').join(__dirname, './coverage'),
      subdir: '.',
      reporters: [
        { type: 'html' },
        { type: 'text-summary' },
        { type: 'lcovonly' }
      ],
      check: {
        global: {
          statements: 80, // ✅ Minimum 80%
          branches: 80,
          functions: 80,
          lines: 80
        }
      }
    },
    reporters: ['progress', 'kjhtml', 'coverage'],
    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    autoWatch: true,
    browsers: ['Chrome'],
    singleRun: false
  });
};
```

### Configuration pour CI/CD

```typescript
// karma.conf.ci.js
module.exports = function(config) {
  require('./karma.conf')(config);
  
  config.set({
    browsers: ['ChromeHeadlessCI'],
    customLaunchers: {
      ChromeHeadlessCI: {
        base: 'ChromeHeadless',
        flags: [
          '--no-sandbox',
          '--disable-gpu',
          '--disable-dev-shm-usage'
        ]
      }
    },
    singleRun: true, // ✅ Pour CI
    autoWatch: false
  });
};
```

---

## 📝 Exemple Pratique TDD: Calculator Component

### ÉTAPE 1: RED - Test qui échoue

```typescript
// calculator.component.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CalculatorComponent } from './calculator.component';

describe('CalculatorComponent', () => {
  let component: CalculatorComponent;
  let fixture: ComponentFixture<CalculatorComponent>;
  
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CalculatorComponent] // ✅ Standalone component
    }).compileComponents();
    
    fixture = TestBed.createComponent(CalculatorComponent);
    component = fixture.componentInstance;
  });
  
  it('should create', () => {
    expect(component).toBeTruthy();
  });
  
  // ❌ RED - Ce test va échouer
  describe('Addition', () => {
    it('should add two positive numbers correctly', () => {
      const result = component.add(2, 3);
      expect(result).toBe(5);
    });
    
    it('should add two negative numbers correctly', () => {
      const result = component.add(-2, -3);
      expect(result).toBe(-5);
    });
    
    it('should add one positive and one negative number', () => {
      const result = component.add(5, -3);
      expect(result).toBe(2);
    });
  });
});
```

**Résultat:** ❌ `Error: component.add is not a function`

---

### ÉTAPE 2: GREEN - Code minimum qui passe

```typescript
// calculator.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-calculator',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './calculator.component.html',
  styleUrl: './calculator.component.scss'
})
export class CalculatorComponent {
  // ✅ GREEN - Implémentation minimale
  add(a: number, b: number): number {
    return a + b;
  }
}
```

**Résultat:** ✅ `3 specs, 0 failures`

---

### ÉTAPE 3: REFACTOR - Améliorer

```typescript
// calculator.component.ts
export class CalculatorComponent {
  /**
   * Additionne deux nombres
   * @param a Premier nombre
   * @param b Deuxième nombre
   * @returns La somme de a et b
   */
  add(a: number, b: number): number {
    // ✅ Validation des inputs
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      throw new Error('Inputs must be finite numbers');
    }
    return a + b;
  }
  
  /**
   * Soustrait deux nombres
   */
  subtract(a: number, b: number): number {
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      throw new Error('Inputs must be finite numbers');
    }
    return a - b;
  }
  
  /**
   * Multiplie deux nombres
   */
  multiply(a: number, b: number): number {
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      throw new Error('Inputs must be finite numbers');
    }
    return a * b;
  }
  
  /**
   * Divise deux nombres
   */
  divide(a: number, b: number): number {
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      throw new Error('Inputs must be finite numbers');
    }
    if (b === 0) {
      throw new Error('Cannot divide by zero');
    }
    return a / b;
  }
}
```

---

## 🧪 Best Practices pour Tests Angular

### 1. Pattern AAA (Arrange-Act-Assert)

```typescript
it('should filter recipes by title', () => {
  // ARRANGE - Préparer les données
  const recipes: Recipe[] = [
    { id: '1', title: 'Pasta Carbonara', ... },
    { id: '2', title: 'Chocolate Cake', ... },
    { id: '3', title: 'Pasta Bolognese', ... }
  ];
  component.recipes = recipes;
  
  // ACT - Exécuter l'action
  component.filterByTitle('Pasta');
  
  // ASSERT - Vérifier le résultat
  expect(component.filteredRecipes.length).toBe(2);
  expect(component.filteredRecipes[0].title).toContain('Pasta');
  expect(component.filteredRecipes[1].title).toContain('Pasta');
});
```

---

### 2. Mocking des Dépendances

```typescript
describe('InvoiceListComponent', () => {
  let component: InvoiceListComponent;
  let fixture: ComponentFixture<InvoiceListComponent>;
  let invoiceService: jasmine.SpyObj<InvoiceService>;
  
  beforeEach(async () => {
    // ✅ Créer un spy pour le service
    const invoiceServiceSpy = jasmine.createSpyObj('InvoiceService', [
      'getInvoices',
      'deleteInvoice'
    ]);
    
    await TestBed.configureTestingModule({
      imports: [InvoiceListComponent],
      providers: [
        { provide: InvoiceService, useValue: invoiceServiceSpy }
      ]
    }).compileComponents();
    
    fixture = TestBed.createComponent(InvoiceListComponent);
    component = fixture.componentInstance;
    invoiceService = TestBed.inject(InvoiceService) as jasmine.SpyObj<InvoiceService>;
  });
  
  it('should load invoices on init', () => {
    // ARRANGE
    const mockInvoices: Invoice[] = [
      { id: '1', number: 'INV-001', amount: 1000 }
    ];
    invoiceService.getInvoices.and.returnValue(of(mockInvoices));
    
    // ACT
    component.ngOnInit();
    
    // ASSERT
    expect(invoiceService.getInvoices).toHaveBeenCalled();
    expect(component.invoices).toEqual(mockInvoices);
  });
});
```

---

### 3. Tests Asynchrones

```typescript
it('should handle async data loading', fakeAsync(() => {
  // ARRANGE
  const mockData = [{ id: 1, name: 'Test' }];
  service.getData.and.returnValue(of(mockData).pipe(delay(1000)));
  
  // ACT
  component.loadData();
  
  // Pas encore de données
  expect(component.data).toBeUndefined();
  expect(component.loading).toBe(true);
  
  // Avancer le temps de 1000ms
  tick(1000);
  
  // ASSERT
  expect(component.data).toEqual(mockData);
  expect(component.loading).toBe(false);
}));

// Alternative avec async/await
it('should load data async', async () => {
  // ARRANGE
  const mockData = [{ id: 1, name: 'Test' }];
  service.getData.and.returnValue(of(mockData));
  
  // ACT
  await component.loadDataAsync();
  
  // ASSERT
  expect(component.data).toEqual(mockData);
});
```

---

### 4. Tests avec HttpClient

```typescript
describe('InvoiceService', () => {
  let service: InvoiceService;
  let httpMock: HttpTestingController;
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [InvoiceService]
    });
    
    service = TestBed.inject(InvoiceService);
    httpMock = TestBed.inject(HttpTestingController);
  });
  
  afterEach(() => {
    // ✅ Vérifier qu'il n'y a pas de requêtes en attente
    httpMock.verify();
  });
  
  it('should fetch invoices', () => {
    const mockInvoices: Invoice[] = [
      { id: '1', number: 'INV-001', amount: 1000 }
    ];
    
    // ACT
    service.getInvoices().subscribe(invoices => {
      // ASSERT
      expect(invoices).toEqual(mockInvoices);
    });
    
    // Intercepter la requête HTTP
    const req = httpMock.expectOne('/api/invoices');
    expect(req.request.method).toBe('GET');
    
    // Répondre avec les données mockées
    req.flush(mockInvoices);
  });
  
  it('should handle HTTP errors', () => {
    // ACT
    service.getInvoices().subscribe({
      next: () => fail('Should have failed'),
      error: (error) => {
        // ASSERT
        expect(error.status).toBe(500);
      }
    });
    
    const req = httpMock.expectOne('/api/invoices');
    req.flush('Server error', { status: 500, statusText: 'Server Error' });
  });
});
```

---

## 🎯 Tests E2E avec Cypress

### Setup Cypress

```bash
# Installer Cypress
npm install --save-dev cypress

# Ouvrir Cypress
npx cypress open
```

### Exemple E2E: Calculator

```typescript
// cypress/e2e/calculator.cy.ts
describe('Calculator E2E Tests', () => {
  beforeEach(() => {
    cy.visit('/calculator');
  });
  
  describe('Addition', () => {
    it('should add two positive numbers correctly', () => {
      // ARRANGE
      cy.get('[data-cy="input-a"]').type('5');
      cy.get('[data-cy="input-b"]').type('3');
      
      // ACT
      cy.get('[data-cy="btn-add"]').click();
      
      // ASSERT
      cy.get('[data-cy="result"]').should('contain', '8');
    });
    
    it('should add two negative numbers correctly', () => {
      cy.get('[data-cy="input-a"]').type('-5');
      cy.get('[data-cy="input-b"]').type('-3');
      cy.get('[data-cy="btn-add"]').click();
      cy.get('[data-cy="result"]').should('contain', '-8');
    });
  });
  
  describe('Division', () => {
    it('should handle division by zero', () => {
      cy.get('[data-cy="input-a"]').type('10');
      cy.get('[data-cy="input-b"]').type('0');
      cy.get('[data-cy="btn-divide"]').click();
      cy.get('[data-cy="error"]').should('be.visible')
        .and('contain', 'Cannot divide by zero');
    });
  });
});
```

### Custom Commands Cypress

```typescript
// cypress/support/commands.ts
declare global {
  namespace Cypress {
    interface Chainable {
      performCalculation(a: number, b: number, operation: string): Chainable<void>;
    }
  }
}

Cypress.Commands.add('performCalculation', (a, b, operation) => {
  cy.get('[data-cy="input-a"]').clear().type(a.toString());
  cy.get('[data-cy="input-b"]').clear().type(b.toString());
  cy.get(`[data-cy="btn-${operation}"]`).click();
});

// Usage
cy.performCalculation(5, 3, 'add');
cy.get('[data-cy="result"]').should('contain', '8');
```

---

## 📊 Coverage et Métriques

### Configuration Coverage

```json
// package.json
{
  "scripts": {
    "test": "ng test",
    "test:coverage": "ng test --code-coverage",
    "test:ci": "ng test --no-watch --code-coverage --browsers=ChromeHeadlessCI"
  }
}
```

### Seuils de Coverage Recommandés

```javascript
// karma.conf.js
coverageReporter: {
  check: {
    global: {
      statements: 80,  // ✅ Minimum 80%
      branches: 75,    // ✅ Minimum 75%
      functions: 80,   // ✅ Minimum 80%
      lines: 80        // ✅ Minimum 80%
    }
  }
}
```

---

## 🔄 CI/CD avec GitHub Actions

### Workflow de Test

```yaml
# .github/workflows/test.yml
name: Test Angular Application

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '20'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run unit tests
      run: npm run test:ci
    
    - name: Run E2E tests
      run: npm run e2e:ci
    
    - name: Upload coverage
      uses: codecov/codecov-action@v3
      with:
        files: ./coverage/lcov.info
```

---

## ✅ Checklist TDD

### Avant d'écrire du code
- [ ] Test écrit et qui échoue (RED)
- [ ] Test descriptif et compréhensible
- [ ] Test isolé (pas de dépendances externes)

### Pendant le développement
- [ ] Code minimum pour passer le test (GREEN)
- [ ] Tous les tests passent
- [ ] Pas de régression

### Après le code
- [ ] Refactoring effectué (REFACTOR)
- [ ] Code review
- [ ] Coverage > 80%
- [ ] Documentation mise à jour

---

## 🎯 Patterns TDD Recommandés

### 1. Outside-In TDD
Commencer par les tests E2E, puis descendre vers les tests unitaires.

### 2. Inside-Out TDD  
Commencer par les tests unitaires, puis monter vers l'intégration.

### 3. London School (Mockist)
Mocker toutes les dépendances, tester en isolation complète.

### 4. Chicago School (Classicist)
Utiliser les vraies dépendances quand possible.

---

## 🚫 Code Smells à Éviter

1. **Tests fragiles** - Se cassent au moindre changement
2. **Tests lents** - Prennent trop de temps
3. **Tests obscurs** - Difficiles à comprendre
4. **Duplication** - Copy/paste entre tests
5. **Dépendances cachées** - Tests interdépendants

---

## 📚 Ressources

- [Angular Testing Guide](https://angular.io/guide/testing)
- [Jasmine Documentation](https://jasmine.github.io/)
- [Cypress Documentation](https://docs.cypress.io/)
- Mastering Angular Test-Driven Development - Ezéchiel Amen AGBLA

---

**Prochaines étapes:** [Unit Tests](./Unit_Tests.md) | [E2E Tests](./E2E_Tests.md) | [Best Practices](./Best_Practices_Tests.md)
