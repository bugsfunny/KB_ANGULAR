# 📖 Index Complet - Knowledge Base Angular

> **Navigation rapide** vers tous les concepts et patterns de la KB

---

## 🎯 Par Thème

### 🏗️ ARCHITECTURE & FONDAMENTAUX

#### Architecture Scalable
- [Vue d'ensemble de l'architecture](./01_FONDAMENTAUX/Architecture_Scalable.md)
- Monorepo vs Polyrepo
- Patterns architecturaux (MVC, Hexagonal, Layered)
- Nx Workspaces
- Project Boundaries
- Structure des bibliothèques

#### Clean Architecture + CQRS
- [Clean Architecture + CQRS (Angular + .NET)](./01_FONDAMENTAUX/Clean_Architecture_CQRS.md)

#### Design Patterns
- Patterns créationnels
- Patterns comportementaux
- Patterns structurels
- Factory Pattern
- Observer Pattern
- Singleton Pattern

#### Conventions de Code
- Nommage (fichiers, composants, services)
- Structure des fichiers
- Standards TypeScript
- ESLint configuration
- Prettier configuration

---

### ⚡ CORE FEATURES ANGULAR

#### Composants Avancés
- Standalone Components
- Change Detection (OnPush)
- Lifecycle Hooks
- Component Communication (@Input, @Output)
- ViewChild / ContentChild
- Dynamic Components
- Content Projection

#### Directives & Pipes
- [Directives & Pipes](./02_CORE_FEATURES/Directives_Pipes.md)
- Attribute Directives
- Structural Directives
- Directive Composition
- Custom Pipes
- Pure vs Impure Pipes
- AsyncPipe

#### Formulaires
- [Guide Forms (Typed Forms)](./02_CORE_FEATURES/Forms.md)
- Template-Driven Forms
- Reactive Forms
- FormBuilder
- Custom Validators
- Async Validators
- Dynamic Forms
- Form Arrays

#### Routing
- Route Configuration
- Lazy Loading
- Route Guards (CanActivate, CanDeactivate)
- Route Resolvers
- Auxiliary Routes
- Route Parameters
- Query Parameters

#### Dependency Injection
- inject() Function
- Providers (useClass, useFactory, useValue, useExisting)
- Injection Tokens
- Hierarchical Injectors
- providedIn: 'root'
- Scoped Providers

---

### 🔄 PROGRAMMATION RÉACTIVE

#### RxJS Patterns
- [Vue d'ensemble RxJS](./03_REACTIVE_PROGRAMMING/RxJS_Patterns.md)
- Observables
- Operators (map, filter, tap, etc.)
- Higher-Order Mapping (switchMap, concatMap, mergeMap, exhaustMap)
- combineLatest / forkJoin
- Subject / BehaviorSubject / ReplaySubject
- shareReplay (Caching)
- Error Handling (catchError, retry, retryWhen)
- Unsubscription Management

#### Angular Signals
- [Guide complet Signals](./03_REACTIVE_PROGRAMMING/Signals.md)
 - [Signal Store Pattern](./03_REACTIVE_PROGRAMMING/Signal_Store_Pattern.md)
- Signal API
- Writable Signals
- Computed Signals
- Signal Effects
- toSignal() / toObservable()
- Signal Inputs
- Model Inputs
- Signal Queries

#### State Management
- [Vue d'ensemble State Management](./03_REACTIVE_PROGRAMMING/State_Management.md)
- NgRx Store
- Actions & Reducers
- Effects
- Selectors
- Facades Pattern
- Entity Adapter
- Router Store
- Dev Tools

#### Stream Operations
- Fetching Data as Streams
- Combining Streams
- Transforming Streams
- Filtering Streams
- Data Sharing Between Components
- Multicasting vs Unicasting
- Hot vs Cold Observables

---

### 🧪 QUALITÉ & TESTS

#### Méthodologie TDD
- [Guide TDD Complet](./04_QUALITY_TESTING/TDD_Methodology.md)
- Red-Green-Refactor Cycle
- Test-First Approach
- Benefits of TDD
- TDD Patterns (Outside-In, Inside-Out)

#### Tests Unitaires
- Jasmine Framework
- Karma Test Runner
- TestBed Configuration
- Component Testing
- Service Testing
- Pipe Testing
- Directive Testing
- Mocking & Stubbing
- Spy Objects
- fakeAsync / tick
- HttpClientTestingModule

#### Tests E2E
- Cypress Setup
- Cypress Commands
- Custom Commands
- Fixtures
- Intercepts
- Page Object Pattern
- Best Practices E2E

#### Best Practices Tests
- AAA Pattern (Arrange-Act-Assert)
- Test Coverage (>80%)
- Descriptive Test Names
- Test Isolation
- Avoiding Code Smells
- Continuous Improvement

#### Visual Regression
- [Chromatic + Storybook](./04_QUALITY_TESTING/Visual_Regression_Chromatic.md)

#### BDD (Behavior)
- [BDD Angular + .NET (Gherkin, Cypress/SpecFlow)](./04_QUALITY_TESTING/BDD_Behavior_Testing.md)

#### Accessibilité (RGAA / WCAG)
- [Guide Accessibilité RGAA (Angular)](./04_QUALITY_TESTING/Accessibilite_RGAA.md)
 - [Modales, Notifications & Feedback Temps Réel](./04_QUALITY_TESTING/Accessibility_Modals_Notifications.md)

---

### ⚡ PERFORMANCE & SÉCURITÉ

#### Optimisations
- Change Detection Optimization
- OnPush Strategy
- trackBy Functions
- Lazy Loading Modules
- Preloading Strategies
- Web Workers
- Zone.js Understanding
- NgOptimizedImage
- Tree Shaking
- [Audit Lighthouse CI](./05_PERFORMANCE_SECURITY/Performance_Audit_Lighthouse.md)

#### Sécurité
- [Sécurité (Guards, OWASP, JWT)](./05_PERFORMANCE_SECURITY/Security_Guards.md)
- [OWASP Top 10 Checklist — Angular/.NET](./05_PERFORMANCE_SECURITY/OWASP_Top10_Checklist.md)
- [Security Scanning — Dependabot, gitleaks, npm audit](./05_PERFORMANCE_SECURITY/Security_Scanning.md)
- Route Guards
- Authentication Guards
- Role-Based Guards
- XSS Prevention
- CSRF Protection
- Sanitization
- Content Security Policy
- HTTPS Only

#### Caching Strategies
- HTTP Caching
- shareReplay Operator
- Service Worker
- Local Storage
- Session Storage
- IndexedDB
- Cache Invalidation

#### Offline First
- [Offline First & Optimistic UI](./05_PERFORMANCE_SECURITY/Offline_First_Optimistic.md)

---

### 🚀 PRODUCTION & DÉPLOIEMENT

#### CI/CD Pipeline
- [CI/CD Azure - Angular + .NET](./06_PRODUCTION/CICD_Azure.md)
- [GitHub Actions Lighthouse & Pact](./06_PRODUCTION/GitHubActions_Lighthouse_Pact.md)
- GitHub Actions Workflows
- Automated Testing
- Build Optimization
- Deployment Strategies
- Environment Configuration
- Secrets Management

#### Deployment
- [Fullstack Integration (Angular + .NET)](./06_PRODUCTION/Fullstack_Integration.md)
- Build Production
- Bundle Analysis
- Code Splitting
- Compression (Gzip, Brotli)
- CDN Configuration
- Static Hosting
- Docker Containers

#### Backend .NET Core
- [Backend .NET pour Angular (EF Core, JWT, SignalR, Azure)](./06_PRODUCTION/Backend_DotNet.md)
- [Patterns .NET courants (CQRS/MediatR, EF Core, Behaviors)](./06_PRODUCTION/Backend_DotNet_Patterns.md)
- [Backend .NET — DDD appliqué](./06_PRODUCTION/Backend_DotNet_DDD.md)
- [Tests de Contrat (Pact)](./06_PRODUCTION/API_Contract_Pact_Tests.md)

#### Monitoring & Observabilité
- [Monitoring & Observabilité](./06_PRODUCTION/Monitoring.md)
- [Observabilité Avancée — Tracing, RUM, Feature Flags](./06_PRODUCTION/Observability_Advanced.md)
- Error Tracking
- Performance Monitoring
- Analytics Integration
- Logging Strategies
- Health Checks

#### Metrics & Dashboards
- [Dashboard Metrics DORA + SPACE + Web Vitals](./06_PRODUCTION/Dashboard_Metrics_DORA_SPACE.md)
- [OKRs Engineering Examples](./06_PRODUCTION/OKRs_Engineering_Examples.md)

#### Feature Flags
- [Stratégie Feature Flags](./06_PRODUCTION/Feature_Flags_Strategy.md)

#### Runbooks & Incidents
- [Runbooks Incidents — Playbooks Opérationnels](./06_PRODUCTION/Runbooks_Incidents.md)
- [Postmortem Template](./.github/POSTMORTEM_TEMPLATE.md)

#### Maintenance & ESN
- [Guide de Montée de Version Angular (Upgrade)](./06_PRODUCTION/Upgrade_Angular_Guide.md)
- [TMA Runbook (Maintenance Applicative)](./06_PRODUCTION/TMA_Runbook.md)
- [Processus de Développement de Fonctionnalité](./06_PRODUCTION/Feature_Development_Process.md)
- [ESN Sales Playbook](./ESN_Sales_Playbook.md)
- [Stratégie de Release](./06_PRODUCTION/Release_Strategy.md)
- [SLO / SLA Guide](./06_PRODUCTION/SLO_SLA_Guide.md)

---

### 🎨 PATTERNS & RECETTES

#### Patterns Communs
- [Common Patterns](./07_PATTERNS_RECIPES/Common_Patterns.md)
- Smart vs Presentational Components
- Facade Pattern
- Generic HTTP Service
- Dynamic Form Builder
- Search with Debounce
- Data Table (Pagination, Sort, Filter)
- Modal Dialog
- Auth Guards

#### Anti-Patterns
- Éviter les subscriptions imbriquées
- Pas de `any` type
- Éviter les mutations d'état
- Pas de DOM manipulation directe
- Memory Leaks
- Circular Dependencies

#### Code Recipes
- Snippets réutilisables
- Code generators
- Custom Schematics
- Workspace Generators

---

### 🤖 TEMPLATES IA

#### Prompts Library
- [Bibliothèque de Prompts](./08_AI_TEMPLATES/Prompt_Library.md)
- Component Generation
- Service Generation
- Form Generation
- Test Generation
- Directive Generation
- Guard Generation

#### Context Templates
- Global Context for AI
- Project Standards
- TypeScript Rules
- Angular Best Practices
- Accessibility Requirements
- Performance Guidelines

#### Code Generation Rules
- Naming Conventions
- File Structure
- Import Organization
- Type Safety
- Error Handling
- Documentation Standards

#### Validation Checklists
- Code Quality
- Performance
- Tests
- Accessibility
- Security
- Documentation
 - [Prompts A/B Testing](./08_AI_TEMPLATES/Prompt_Experiments_AB_Testing.md)

---

### 🧩 UX / UI

#### Fondations
- [Design System minimal](./09_UX_UI/UX_UI_Foundations.md)
- Tokens, Thèmes, Layouts

#### Stratégie & IA
- [Stratégie UX + IA](./09_UX_UI/UX_UI_Strategy_AI.md)
- Expérimentation A/B
- Outsourcing ciblé

---

### 🎨 STORYBOOK

#### Setup & Configuration
- [Storybook Setup Guide](./10_STORYBOOK_SKELETON/STORYBOOK_SETUP.md)
- [Installation Checklist](./10_STORYBOOK_SKELETON/README.md)
- Component Stories
- Visual Testing
- Chromatic Integration

---

### 🏗️ ARCHITECTURE AVANCÉE

#### Micro-Frontends
- [Micro-Frontends — Module Federation](./11_ADVANCED_ARCHITECTURE/Micro_Frontends_Module_Federation.md)
- Webpack Module Federation
- Shared State Patterns
- Communication Cross-Remotes

#### Web Components
- [Web Components — Angular Elements](./11_ADVANCED_ARCHITECTURE/Web_Components_Angular_Elements.md)
- Angular Elements Conversion
- Shadow DOM
- npm Publish Workflow

#### SSR & SSG
- [SSR/SSG Avancé — Universal + Prerendering](./11_ADVANCED_ARCHITECTURE/SSR_SSG_Advanced.md)
- Angular Universal Server Config
- Prerendering
- TransferState
- Hydration
- SEO Meta Tags

#### Plugin Architecture
- [Plugin Architecture Dynamique](./11_ADVANCED_ARCHITECTURE/Plugin_Architecture_Dynamic.md)
- Runtime Module Loading
- Module Federation
- Sandbox iframe
- Permission System

#### Multi-Tenancy
- [Multi-Tenancy Stratégies](./11_ADVANCED_ARCHITECTURE/Multi_Tenancy_Strategies.md)
- Row-Level Isolation (tenant_id)
- Schema per Tenant
- Database per Tenant
- Tenant Branding

#### Domain-Driven Design
- [DDD Bounded Contexts Map](./11_ADVANCED_ARCHITECTURE/DDD_Bounded_Contexts_Map.md)
- Context Mapping (Catalog, Ordering, Payment)
- Anti-Corruption Layer
- Domain Events
- Ubiquitous Language

---

### 🛠️ DEVELOPER EXPERIENCE

#### Setup & Tooling
- [Local Dev Setup — Docker Compose One-Liner](./12_DEVELOPER_EXPERIENCE/Local_Dev_Setup.md)
- dev-setup.sh Script
- PostgreSQL/Redis/MockServer
- Seed Data

#### Debugging
- [Debugging Recipes — Chrome/Angular DevTools](./12_DEVELOPER_EXPERIENCE/Debugging_Recipes.md)
- Conditional Breakpoints
- Angular DevTools Profiler
- RxJS Spy
- Memory Leak Detection

#### Refactoring
- [Refactoring Playbook — Migration Patterns](./12_DEVELOPER_EXPERIENCE/Refactoring_Playbook.md)
- NgRx → Signals
- Class → inject()
- Modules → Standalone
- OnPush + trackBy
- Typed Forms

---

### 🌍 INTERNATIONALIZATION

#### I18n & L10n
- [Internationalization Guide — Angular i18n + ngx-translate](./13_I18N_L10N/Internationalization_Guide.md)
- Angular i18n (Build-time)
- ngx-translate (Runtime)
- Formats Régionaux (dates, currency)
- RTL Support (Arabic, Hebrew)
- Language Switcher

---

### 🔄 MIGRATIONS

#### Legacy Upgrades
- [AngularJS → Angular Migration](./14_MIGRATIONS/AngularJS_to_Angular.md)
- ngUpgrade Hybrid App
- Downgrade Angular Components
- Upgrade AngularJS Services
- Incremental Migration

#### Modern Patterns
- Zones → Zoneless (Signals)
- Class Components → Functional
- Modules → Standalone
- Rollback Plans
- Feature Flags

---

### 🎯 CHOIX TECHNOLOGIQUES

#### Stack Moderne vs Legacy
- [Modern Stack Recommendations — Performance + Business Value](./15_TECH_CHOICES/Modern_Stack_Recommendations.md)
- Tailwind + daisyUI vs Bootstrap (-93% bundle, +40% dev velocity)
- Headless UI vs Angular Material (-90% bundle, full custom branding)
- Signals vs NgRx (-100% bundle, -80% boilerplate, ROI analysis)
- Typed Forms (Angular 14+) — Type safety, -60% bugs
- Playwright vs Cypress (-82% CI time, multi-browser)
- Nx vs Turborepo (Angular first-class support)
- .NET 8 vs NestJS (140x performance, -75% infra cost)
- Migration progressive (brownfield strategies)

---

## 🔍 Par Cas d'Usage

### Je veux créer...

#### Un nouveau composant
1. Consulter: [Prompts Library - Component](./08_AI_TEMPLATES/Prompt_Library.md#template-1-generation-de-composant)
2. Référence: [Composants Avancés](./02_CORE_FEATURES/Components_Avances.md)
3. Pattern: [Smart vs Presentational](./07_PATTERNS_RECIPES/Common_Patterns.md#pattern-smart-vs-presentational-components)
4. Tests: [TDD Methodology](./04_QUALITY_TESTING/TDD_Methodology.md)

#### Un service HTTP
1. Consulter: [Prompts Library - Service](./08_AI_TEMPLATES/Prompt_Library.md#template-2-generation-de-service)
2. Référence: [Generic HTTP Service](./07_PATTERNS_RECIPES/Common_Patterns.md#pattern-generic-http-service)
3. Pattern: [RxJS Patterns](./03_REACTIVE_PROGRAMMING/RxJS_Patterns.md)
4. Tests: [HttpClientTestingModule](./04_QUALITY_TESTING/TDD_Methodology.md#4-tests-avec-httpclient)

#### Un formulaire
1. Consulter: [Prompts Library - Form](./08_AI_TEMPLATES/Prompt_Library.md#template-3-generation-de-formulaire-reactif)
2. Référence: [Forms Guide](./02_CORE_FEATURES/Forms.md)
3. Pattern: [Dynamic Form Builder](./07_PATTERNS_RECIPES/Common_Patterns.md#pattern-dynamic-form-builder)
4. Tests: [Form Testing](./04_QUALITY_TESTING/Unit_Tests.md)

#### Une feature complète
1. Architecture: [Scalable Architecture](./01_FONDAMENTAUX/Architecture_Scalable.md)
2. State: [NgRx State Management](./03_REACTIVE_PROGRAMMING/State_Management.md)
3. Tests: [TDD Methodology](./04_QUALITY_TESTING/TDD_Methodology.md)
4. Deployment: [CI/CD Azure](./06_PRODUCTION/CICD_Azure.md)

---

### Je veux résoudre...

#### Problèmes de performance
1. [Optimisations](./05_PERFORMANCE_SECURITY/Optimisations.md)
2. [OnPush Change Detection](./02_CORE_FEATURES/Components_Avances.md#change-detection)
3. [Lazy Loading](./02_CORE_FEATURES/Routing.md#lazy-loading)
4. [Caching Strategies](./05_PERFORMANCE_SECURITY/Caching_Strategies.md)

#### Memory Leaks
1. [RxJS Unsubscription](./03_REACTIVE_PROGRAMMING/RxJS_Patterns.md#1-toujours-unsubscribe)
2. [AsyncPipe Usage](./03_REACTIVE_PROGRAMMING/RxJS_Patterns.md#pattern-1-fetching-data-as-streams)
3. [Component Lifecycle](./02_CORE_FEATURES/Components_Avances.md)

#### Gestion d'état complexe
1. [NgRx Setup](./03_REACTIVE_PROGRAMMING/State_Management.md)
2. [Facade Pattern](./07_PATTERNS_RECIPES/Common_Patterns.md#pattern-facade-service)
3. [Signals vs RxJS](./03_REACTIVE_PROGRAMMING/Signals.md)

#### Tests qui échouent
1. [TDD Methodology](./04_QUALITY_TESTING/TDD_Methodology.md)
2. [Mocking Guide](./04_QUALITY_TESTING/Unit_Tests.md)
3. [E2E Best Practices](./04_QUALITY_TESTING/E2E_Tests.md)

---

## 📊 Par Niveau de Compétence

### 🟢 Débutant
- [Architecture de base](./01_FONDAMENTAUX/Architecture_Scalable.md#quest-ce-que-la-scalabilite)
- [Composants simples](./02_CORE_FEATURES/Components_Avances.md)
- [Services de base](./07_PATTERNS_RECIPES/Common_Patterns.md#pattern-generic-http-service)
- [Tests unitaires simples](./04_QUALITY_TESTING/TDD_Methodology.md#exemple-pratique-tdd-calculator-component)

### 🟡 Intermédiaire
- [RxJS Operators](./03_REACTIVE_PROGRAMMING/RxJS_Patterns.md#pattern-4-transforming-streams)
- [State Management](./03_REACTIVE_PROGRAMMING/State_Management.md)
- [Advanced Forms](./02_CORE_FEATURES/Forms.md)
- [E2E Testing](./04_QUALITY_TESTING/E2E_Tests.md)

### 🔴 Avancé
- [Custom Nx Generators](./01_FONDAMENTAUX/Architecture_Scalable.md#custom-generators-nx)
- [Advanced Signals](./03_REACTIVE_PROGRAMMING/Signals.md)
- [Performance Optimization](./05_PERFORMANCE_SECURITY/Optimisations.md)
- [CI/CD Azure](./06_PRODUCTION/CICD_Azure.md)

---

## 🎓 Parcours d'Apprentissage

### Semaine 1-2: Fondamentaux
- [ ] Architecture Scalable
- [ ] Standalone Components
- [ ] Basic RxJS
- [ ] Unit Testing Basics

### Semaine 3-4: Intermédiaire
- [ ] Advanced Components
- [ ] RxJS Operators
- [ ] Forms & Validation
- [ ] E2E Testing

### Semaine 5-6: Avancé
- [ ] State Management (NgRx)
- [ ] Signals
- [ ] Performance Optimization
- [ ] CI/CD Setup

### Semaine 7-8: Production
- [ ] Security
- [ ] Monitoring
- [ ] Deployment
- [ ] Best Practices Review

---

## 🔖 Quick Links

### Documentation Officielle
- [Angular Docs](https://angular.io)
- [RxJS Docs](https://rxjs.dev)
- [Nx Docs](https://nx.dev)
- [Cypress Docs](https://docs.cypress.io)

### Outils
- [RxJS Marbles](https://rxmarbles.com)
- [StackBlitz](https://stackblitz.com)
- [Angular DevTools](https://angular.io/guide/devtools)

### Quick Reference
- [Quick Reference (détaillé)](./QUICK_REFERENCE.md)
- [Quick Reference — One Pager](./QUICK_REFERENCE_ONE_PAGER.md)

### Scripts & Automation
- [Audit Snapshot Script](./scripts/audit-snapshot.js) — Lighthouse + Pact + rapport MD
- [Export PDF Guide](./scripts/EXPORT_PDF_GUIDE.md) — Générer PDF du one-pager

### Storybook Skeleton
- [Storybook Setup Guide](./10_STORYBOOK_SKELETON/STORYBOOK_SETUP.md)
- [Installation Checklist](./10_STORYBOOK_SKELETON/README.md)

### Communauté
- [Angular Discord](https://discord.gg/angular)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/angular)
- [Reddit r/Angular2](https://reddit.com/r/Angular2)

---

## 📝 Notes

Cette Knowledge Base est un document vivant qui évolue avec:
- ✅ Nouveaux patterns découverts
- ✅ Retours d'expérience terrain
- ✅ Évolutions du framework Angular
- ✅ Best practices de l'industrie

---

**Dernière mise à jour:** Novembre 2025  
**Version:** 1.0  
**Contributeurs:** Studio de Développement Augmenté par IA
