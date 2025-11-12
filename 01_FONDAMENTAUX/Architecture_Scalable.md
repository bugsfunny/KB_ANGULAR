# Architecture Scalable pour Applications Angular

> **Source:** Effective Angular - Chapter 1  
> **Niveau:** Fondamental  
> **Objectif:** Comprendre et implémenter une architecture scalable

---

## 📋 Qu'est-ce que la Scalabilité ?

### Définition
La scalabilité est la capacité d'une application à **croître sans perdre en performance** ni en maintenabilité.

### Indicateurs de scalabilité
- ✅ **Vitesse de développement** constante au fil du temps
- ✅ **Facilité d'ajout** de nouvelles fonctionnalités
- ✅ **Maintenabilité** du code sur le long terme
- ✅ **Collaboration** efficace entre équipes

---

## 🏗️ Approches d'Architecture

### 1. Monorepo vs Polyrepo

#### ✅ Monorepo (Recommandé pour Angular)

**Avantages:**
- 📦 Code partagé facilement accessible
- 🔄 Refactoring simplifié (cross-repository)
- 📊 Vue unifiée des dépendances
- 🎯 Cohérence des versions
- 🛠️ Tooling centralisé

**Inconvénients:**
- ⚠️ Complexité initiale plus élevée
- 🐌 Temps de build potentiellement long (résolu avec Nx)
- 🔐 Gestion des accès plus complexe

**Quand utiliser:**
- Plusieurs applications partageant du code
- Équipe(s) travaillant sur un écosystème cohérent
- Besoin de refactoring fréquent

#### Polyrepo

**Avantages:**
- 🎯 Isolation complète des projets
- 🚀 Simplicité initiale
- 🔒 Contrôle d'accès granulaire

**Inconvénients:**
- 🔗 Duplication de code
- 🔄 Synchronisation difficile des versions
- 🛠️ Tooling dupliqué

---

## 🎨 Patterns Architecturaux

### 1. MVC (Model-View-Controller)

```typescript
// Model
export interface Expense {
  id: string;
  amount: number;
  description: string;
}

// View (Component Template)
@Component({
  selector: 'app-expense-list',
  template: `
    <div *ngFor="let expense of expenses">
      {{ expense.description }}: {{ expense.amount }}
    </div>
  `
})

// Controller (Component Class)
export class ExpenseListComponent {
  expenses: Expense[] = [];
  
  constructor(private expenseService: ExpenseService) {}
  
  ngOnInit() {
    this.expenses = this.expenseService.getExpenses();
  }
}
```

**Utilisation:**
- Applications simples à moyennes
- Séparation claire des responsabilités
- Pattern natif d'Angular

---

### 2. Hexagonal Architecture (Ports & Adapters)

```typescript
// Port (Interface)
export interface PaymentGateway {
  processPayment(amount: number): Observable<PaymentResult>;
}

// Adapter 1 - Stripe
@Injectable()
export class StripePaymentAdapter implements PaymentGateway {
  processPayment(amount: number): Observable<PaymentResult> {
    return this.http.post<PaymentResult>('/stripe/pay', { amount });
  }
}

// Adapter 2 - PayPal
@Injectable()
export class PayPalPaymentAdapter implements PaymentGateway {
  processPayment(amount: number): Observable<PaymentResult> {
    return this.http.post<PaymentResult>('/paypal/pay', { amount });
  }
}

// Core Business Logic (reste inchangée)
@Injectable()
export class PaymentService {
  constructor(@Inject(PAYMENT_GATEWAY) private gateway: PaymentGateway) {}
  
  pay(amount: number) {
    return this.gateway.processPayment(amount);
  }
}
```

**Avantages:**
- 🔌 Flexibilité maximale
- 🧪 Testabilité excellente
- 🔄 Changement de providers facile

**Utilisation:**
- Applications complexes
- Intégrations multiples (APIs, services externes)
- Besoin de flexibilité

---

### 3. Layered Architecture (Architecture en Couches)

```
┌─────────────────────────────────────┐
│   PRESENTATION LAYER                │
│   (Components, Directives, Pipes)   │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│   APPLICATION LAYER                 │
│   (Services, State Management)      │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│   DOMAIN LAYER                      │
│   (Models, Business Logic)          │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│   INFRASTRUCTURE LAYER              │
│   (HTTP, Storage, External APIs)    │
└─────────────────────────────────────┘
```

**Structure dans Nx:**
```
apps/
  └── invoicing/
      └── src/
libs/
  ├── invoicing/
  │   ├── feature-dashboard/          # Presentation
  │   ├── data-access-invoices/       # Application
  │   ├── domain/                     # Domain
  │   └── infrastructure-api/         # Infrastructure
  └── shared/
      ├── ui/                         # Components réutilisables
      └── utils/                      # Utilitaires
```

---

## 🚀 Nx - Le Tool pour Monorepos Angular

### Pourquoi Nx ?

#### 1. **Computational Caching**
```bash
# Premier build
nx build invoicing
# Cache créé ✓

# Modification d'un seul fichier
nx build invoicing
# Utilise le cache pour les fichiers non modifiés
# Build 10x plus rapide ⚡
```

#### 2. **Affected Commands**
```bash
# Test uniquement ce qui a changé
nx affected:test

# Build uniquement les projets impactés
nx affected:build

# Lint uniquement le code modifié
nx affected:lint
```

#### 3. **Dependency Graph**
```bash
# Visualiser les dépendances
nx graph
```

#### 4. **Code Generators**
```bash
# Générer une bibliothèque avec standards
nx g @nx/angular:library data-access-users \
  --directory=libs/invoicing \
  --standalone
```

---

## 📁 Structure de Workspace Recommandée

### Création du Workspace
```bash
npx create-nx-workspace@latest business-tools-monorepo \
  --preset=angular-monorepo \
  --appName=invoicing \
  --bundler=esbuild \
  --style=scss \
  --e2eTestRunner=cypress \
  --standaloneApi=true
```

### Organisation des Librairies

#### Types de Bibliothèques

1. **Feature Libraries** - Fonctionnalités spécifiques
```
libs/invoicing/feature-dashboard/
libs/invoicing/feature-invoice-list/
libs/invoicing/feature-create-invoice/
```

2. **Data Access Libraries** - Gestion des données
```
libs/invoicing/data-access-invoices/
libs/invoicing/data-access-customers/
```

3. **UI Libraries** - Composants UI réutilisables
```
libs/shared/ui-button/
libs/shared/ui-form-fields/
libs/shared/ui-modal/
```

4. **Utility Libraries** - Utilitaires
```
libs/shared/utils-formatters/
libs/shared/utils-validators/
```

5. **Domain Libraries** - Modèles et logique métier
```
libs/invoicing/domain/
```

---

## 🛡️ Project Boundaries (Contraintes de Dépendances)

### Configuration dans `.eslintrc.json`
```json
{
  "@nx/enforce-module-boundaries": [
    "error",
    {
      "allow": [],
      "depConstraints": [
        {
          "sourceTag": "type:feature",
          "onlyDependOnLibsWithTags": [
            "type:data-access",
            "type:ui",
            "type:util",
            "type:domain"
          ]
        },
        {
          "sourceTag": "type:data-access",
          "onlyDependOnLibsWithTags": [
            "type:util",
            "type:domain"
          ]
        },
        {
          "sourceTag": "type:ui",
          "onlyDependOnLibsWithTags": [
            "type:util"
          ]
        }
      ]
    }
  ]
}
```

### Tags dans `project.json`
```json
{
  "tags": ["type:feature", "scope:invoicing"]
}
```

---

## 🎯 Règles de Décision

### Créer une nouvelle bibliothèque SI:
- ✅ Code réutilisable dans plusieurs features
- ✅ Responsabilité bien définie
- ✅ Testable indépendamment
- ✅ Potentiel de croissance

### Réutiliser une bibliothèque existante SI:
- ✅ Même domaine fonctionnel
- ✅ Responsabilité cohérente
- ✅ Pas de création de couplage fort

---

## 🔧 Custom Generators Nx

### Créer un générateur personnalisé
```typescript
// libs/workspace-generators/src/generators/library/generator.ts
export async function generateAngularLibraryGenerator(
  tree: Tree,
  options: GenerateAngularLibraryGeneratorSchema
) {
  const { name, directory, type } = options;
  
  // Générer la bibliothèque
  await libraryGenerator(tree, {
    name,
    directory,
    standalone: true,
    tags: `type:${type}`,
    // ... autres options
  });
  
  // Personnalisations supplémentaires
  // ...
}
```

### Utilisation
```bash
nx g @my-org/workspace-generators:library my-feature \
  --type=feature \
  --directory=libs/invoicing
```

---

## 📊 Comparaison des Patterns

| Pattern | Complexité | Flexibilité | Testabilité | Use Case |
|---------|------------|-------------|-------------|----------|
| MVC | Faible | Moyenne | Bonne | Apps simples |
| Hexagonal | Élevée | Excellente | Excellente | Apps complexes |
| Layered | Moyenne | Bonne | Bonne | Apps moyennes |

---

## ✅ Checklist Architecture

- [ ] Workspace Nx créé avec preset Angular
- [ ] ESLint configuré avec règles custom
- [ ] Project boundaries définis
- [ ] Custom generators créés
- [ ] Structure de librairies organisée
- [ ] Dependency graph validé (`nx graph`)
- [ ] Documentation architecture créée
- [ ] Équipe formée sur les standards

---

## 🎓 Bonnes Pratiques

1. **Commencer simple** - Ne pas sur-architecturer
2. **Itérer** - Améliorer au fur et à mesure
3. **Documenter** - Architecture et décisions
4. **Automatiser** - Générateurs pour la cohérence
5. **Mesurer** - Temps de build, taille des bundles
6. **Former** - Équipe aux standards

---

## 📚 Ressources

- [Nx Documentation](https://nx.dev)
- [Angular Architecture Guide](https://angular.io/guide/architecture)
- [Effective Angular - Chapter 1](../MD/effective%20angular.md)

---

**Prochaines étapes:** [Design Patterns](./Design_Patterns.md) | [Conventions Code](./Conventions_Code.md)
