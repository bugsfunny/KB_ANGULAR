# Templates et Prompts pour l'IA - Génération de Code Angular

> **Objectif:** Fournir des contextes et prompts structurés pour la génération de code Angular  
> **Usage:** Studio de développement augmenté par IA

---

## 🎯 Cas d'Usage de la KB avec l'IA

### 1. **Génération de Code** (Production)
L'IA utilise les templates pour générer du code conforme aux standards.

### 2. **Relecture & Validation** (Review) ⭐ **NOUVEAU**
L'IA utilise la KB pour **expliquer les concepts** du code généré lors de la validation humaine.

**Exemple de workflow:**
```
1. IA génère un composant avec RxJS
2. Vous relisez le code
3. Vous voyez switchMap() et demandez: "Pourquoi switchMap ici ?"
4. IA consulte KB_ANGULAR/03_REACTIVE_PROGRAMMING/RxJS_Patterns.md
5. IA explique: "switchMap annule les requêtes précédentes, adapté pour 
   l'autocomplete car on ne veut que le résultat de la dernière frappe"
6. IA cite la section avec marble diagram
```

---

## 🎯 Structure d'un Prompt Efficace

```markdown
1. CONTEXTE: Projet, architecture, contraintes
2. OBJECTIF: Ce qui doit être créé
3. CONTRAINTES: Standards, patterns à respecter
4. EXEMPLES: Code de référence si disponible
5. VALIDATION: Critères de succès
```

---

## 📦 TEMPLATE 1: Génération de Composant

### Prompt Structure

```markdown
# CONTEXTE
Projet Angular standalone avec:
- Change Detection: OnPush
- Architecture: [feature/ui/data-access]
- State Management: [NgRx/Signals/Service]

# OBJECTIF
Créer un composant [NOM] qui [DESCRIPTION]

# CONTRAINTES TECHNIQUES
- ✅ Standalone component
- ✅ ChangeDetectionStrategy.OnPush
- ✅ Signals OU Observables (préciser)
- ✅ TypeScript strict mode
- ✅ Pas de `any`
- ✅ Accessibility (ARIA labels)
- ✅ Responsive design

# STRUCTURE ATTENDUE
```typescript
@Component({
  selector: 'app-[nom]',
  standalone: true,
  imports: [CommonModule, ...],
  templateUrl: './[nom].component.html',
  styleUrl: './[nom].component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class [Nom]Component {
  // Signals ou Observables
  // Méthodes publiques
  // Méthodes privées
}
```

# FONCTIONNALITÉS
1. [Feature 1]
2. [Feature 2]
3. [Feature 3]

# VALIDATION
- [ ] Tests unitaires (>80% coverage)
- [ ] Pas d'erreur TypeScript
- [ ] ESLint conforme
- [ ] Accessible (WCAG 2.1 AA)
```

### Exemple Concret

```markdown
# CONTEXTE
Projet: Business Tools - Module Invoicing
Architecture: Feature library
State: NgRx Store

# OBJECTIF
Créer un composant InvoiceListComponent pour afficher la liste des factures avec:
- Pagination
- Tri par colonne
- Filtrage par statut
- Actions (Edit, Delete, Download PDF)

# CONTRAINTES TECHNIQUES
- ✅ Standalone component
- ✅ OnPush change detection
- ✅ Observables avec async pipe
- ✅ PrimeNG Table component
- ✅ TypeScript strict
- ✅ ARIA labels sur toutes actions

# CODE DE RÉFÉRENCE
Utiliser le pattern du fichier: KB_ANGULAR/07_PATTERNS_RECIPES/Common_Patterns.md#liste-avec-pagination

# VALIDATION
- [ ] Tri fonctionnel sur toutes colonnes
- [ ] Pagination avec 10/25/50 items
- [ ] Filtres appliqués en temps réel
- [ ] Actions accessibles au clavier
- [ ] Tests E2E avec Cypress
```

---

## 🔧 TEMPLATE 2: Génération de Service

### Prompt Structure

```markdown
# CONTEXTE
Service de type: [data-access/business-logic/utility]
Localisation: libs/[scope]/[type]-[name]

# OBJECTIF
Créer un service [NOM] pour [DESCRIPTION]

# CONTRAINTES
- ✅ providedIn: 'root' ou scope spécifique
- ✅ Méthodes retournent des Observables
- ✅ Gestion d'erreur avec catchError
- ✅ Retry logic pour HTTP
- ✅ Type safety complet
- ✅ JSDoc sur méthodes publiques

# STRUCTURE
```typescript
@Injectable({ providedIn: 'root' })
export class [Nom]Service {
  private http = inject(HttpClient);
  
  // Cache si nécessaire
  private cache$ = ...;
  
  /**
   * Description de la méthode
   * @param param Description
   * @returns Observable avec données
   */
  methodName(param: Type): Observable<ReturnType> {
    return this.http.get<ReturnType>('/api/endpoint')
      .pipe(
        retry({ count: 3, delay: 1000 }),
        catchError(this.handleError),
        shareReplay({ bufferSize: 1, refCount: true })
      );
  }
  
  private handleError(error: HttpErrorResponse): Observable<never> {
    // Log et rethrow
    return throwError(() => error);
  }
}
```

# MÉTHODES ATTENDUES
1. [Méthode 1]: Description
2. [Méthode 2]: Description

# VALIDATION
- [ ] Toutes méthodes retournent Observable
- [ ] Error handling implémenté
- [ ] Tests unitaires avec HttpTestingController
- [ ] JSDoc complet
```

### Exemple Concret

```markdown
# CONTEXTE
Service: InvoicesDataAccessService
Localisation: libs/invoicing/data-access-invoices
API Backend: /api/v1/invoices

# OBJECTIF
Service pour gérer les factures avec CRUD complet et recherche

# MÉTHODES ATTENDUES
1. getInvoices(filter?: InvoiceFilter): Observable<Invoice[]>
2. getInvoice(id: string): Observable<Invoice>
3. createInvoice(invoice: CreateInvoiceDto): Observable<Invoice>
4. updateInvoice(id: string, invoice: UpdateInvoiceDto): Observable<Invoice>
5. deleteInvoice(id: string): Observable<void>
6. searchInvoices(query: string): Observable<Invoice[]>
7. exportToPdf(id: string): Observable<Blob>

# CONTRAINTES SPÉCIFIQUES
- ✅ Cache pour getInvoices() avec shareReplay
- ✅ Retry automatique (3x) sur toutes requêtes GET
- ✅ Invalidation cache après create/update/delete
- ✅ searchInvoices() avec debounce 300ms
- ✅ exportToPdf() avec responseType: 'blob'

# VALIDATION
- [ ] Cache fonctionne correctement
- [ ] Invalidation cache après mutations
- [ ] Tests avec mock data
- [ ] Error handling testé
```

---

## 📋 TEMPLATE 3: Génération de Formulaire Réactif

### Prompt Structure

```markdown
# CONTEXTE
Type: [Simple/Complex/Multi-step]
Validation: [Sync/Async]
State: [Local/Store]

# OBJECTIF
Créer un formulaire pour [DESCRIPTION]

# STRUCTURE
```typescript
export class [Nom]FormComponent {
  private fb = inject(FormBuilder);
  
  form = this.fb.group({
    field1: ['', [Validators.required, Validators.email]],
    field2: this.fb.group({
      nested1: [''],
      nested2: ['']
    }),
    field3: this.fb.array([])
  });
  
  // Auto-save si nécessaire
  ngOnInit() {
    this.form.valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      switchMap(value => this.service.autoSave(value))
    ).subscribe();
  }
  
  onSubmit() {
    if (this.form.valid) {
      const value = this.form.getRawValue();
      // Submit logic
    }
  }
}
```

# CHAMPS
1. [Champ 1]: Type, Validation
2. [Champ 2]: Type, Validation

# FEATURES
- [ ] Validation en temps réel
- [ ] Messages d'erreur personnalisés
- [ ] Auto-save (optionnel)
- [ ] Disabled state management
- [ ] Reset functionality

# VALIDATION
- [ ] Validation sync fonctionnelle
- [ ] Validation async fonctionnelle
- [ ] Erreurs affichées correctement
- [ ] Accessibility labels
```

---

## 🧪 TEMPLATE 4: Génération de Tests

### Prompt Structure

```markdown
# CONTEXTE
Fichier à tester: [PATH]
Type de test: [Unit/Integration/E2E]
Framework: [Jasmine/Jest/Cypress]

# OBJECTIF
Créer des tests pour [COMPONENT/SERVICE/PIPE]

# STRUCTURE UNIT TEST
```typescript
describe('[ComponentName]', () => {
  let component: [ComponentName];
  let fixture: ComponentFixture<[ComponentName]>;
  let service: jasmine.SpyObj<[ServiceName]>;
  
  beforeEach(async () => {
    const serviceSpy = jasmine.createSpyObj('[ServiceName]', ['method1', 'method2']);
    
    await TestBed.configureTestingModule({
      imports: [[ComponentName]],
      providers: [
        { provide: [ServiceName], useValue: serviceSpy }
      ]
    }).compileComponents();
    
    fixture = TestBed.createComponent([ComponentName]);
    component = fixture.componentInstance;
    service = TestBed.inject([ServiceName]) as jasmine.SpyObj<[ServiceName]>;
  });
  
  it('should create', () => {
    expect(component).toBeTruthy();
  });
  
  // Tests spécifiques...
});
```

# CAS DE TEST
1. [Cas 1]: Description, Expected Result
2. [Cas 2]: Description, Expected Result

# COVERAGE REQUIS
- [ ] Toutes méthodes publiques testées
- [ ] Edge cases couverts
- [ ] Error handling testé
- [ ] > 80% coverage

# VALIDATION
- [ ] Tous tests passent
- [ ] Coverage > 80%
- [ ] Pas de warnings
```

---

## 🎨 TEMPLATE 5: Génération de Directive

### Prompt complet

```markdown
# CONTEXTE
Type: [Attribute/Structural]
Usage: Réutilisable dans [scope]

# OBJECTIF
Créer une directive [NOM] qui [COMPORTEMENT]

# CODE STRUCTURE
```typescript
@Directive({
  selector: '[app[Nom]]',
  standalone: true
})
export class [Nom]Directive {
  @Input() parameter?: Type;
  
  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {}
  
  @HostListener('event')
  onEvent() {
    // Logic
  }
}
```

# FEATURES
- [ ] Input parameters
- [ ] Host listeners
- [ ] Renderer usage (no direct DOM)

# VALIDATION
- [ ] Fonctionne sur tous navigateurs
- [ ] Pas de manipulation DOM directe
- [ ] Tests unitaires
```

---

## 🔐 TEMPLATE 6: Guard Generation

```markdown
# CONTEXTE
Type: [CanActivate/CanDeactivate/CanLoad]
Protection: [Auth/Role/Data]

# OBJECTIF
Créer un guard pour [PROTECTION]

# CODE
```typescript
export const [name]Guard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  return authService.isAuthenticated$.pipe(
    map(isAuth => {
      if (!isAuth) {
        router.navigate(['/login']);
        return false;
      }
      return true;
    })
  );
};
```

# VALIDATION
- [ ] Redirection si non autorisé
- [ ] Pas de memory leaks
- [ ] Tests E2E
```

---

## 🤖 Contexte Global pour l'IA

### À inclure dans CHAQUE prompt

```markdown
# STANDARDS DU PROJET

## TypeScript
- ✅ Strict mode activé
- ✅ Pas de `any` (utiliser `unknown` si nécessaire)
- ✅ Type safety complet
- ✅ Interfaces plutôt que types quand possible

## Angular
- ✅ Standalone components uniquement
- ✅ ChangeDetection.OnPush par défaut
- ✅ inject() plutôt que constructor DI
- ✅ Control flow (@if, @for) plutôt que directives structurelles
- ✅ Signals quand approprié

## RxJS
- ✅ async pipe dans templates
- ✅ takeUntilDestroyed() pour cleanup
- ✅ shareReplay() pour cache
- ✅ Error handling avec catchError
- ✅ Retry logic sur HTTP calls

## Tests
- ✅ Coverage minimum: 80%
- ✅ AAA pattern (Arrange, Act, Assert)
- ✅ Descriptive test names
- ✅ Mock external dependencies

## Accessibilité
- ✅ ARIA labels sur éléments interactifs
- ✅ Keyboard navigation
- ✅ Color contrast WCAG AA
- ✅ Focus management

## Performance
- ✅ Lazy loading pour routes
- ✅ trackBy pour *ngFor
- ✅ OnPush change detection
- ✅ Image optimization
```

---

## 📊 Validation Checklist Template

```markdown
# CHECKLIST DE VALIDATION CODE GÉNÉRÉ

## Qualité Code
- [ ] Pas d'erreur TypeScript
- [ ] Pas d'erreur ESLint
- [ ] Nommage cohérent avec conventions
- [ ] Code commenté (JSDoc)
- [ ] Pas de code dupliqué

## Performance
- [ ] Change Detection OnPush
- [ ] Lazy loading si applicable
- [ ] Pas de memory leaks
- [ ] Optimized bundle size

## Tests
- [ ] Tests unitaires présents
- [ ] Coverage > 80%
- [ ] Tests E2E si applicable
- [ ] Tous les tests passent

## Accessibilité
- [ ] ARIA labels présents
- [ ] Navigation clavier
- [ ] Contrast colors OK
- [ ] Screen reader friendly

## Sécurité
- [ ] Pas d'injection XSS
- [ ] Données sanitized
- [ ] Guards en place
- [ ] HTTPS only

## Documentation
- [ ] README mis à jour
- [ ] JSDoc sur fonctions publiques
- [ ] Exemples d'usage
- [ ] Changelog updated
```

---

## 🎯 Exemples de Prompts Complets

### Exemple 1: Dashboard Component

```
Tu es un expert Angular. Crée un DashboardComponent standalone avec les spécifications suivantes:

CONTEXTE:
- Projet: Business Tools Monorepo (Nx)
- Module: Invoicing
- Architecture: Feature library
- State: NgRx Store avec facades

OBJECTIF:
Dashboard affichant:
1. Total invoices (card avec icône)
2. Revenue this month (chart)
3. Pending payments (table)
4. Recent activity (timeline)

CONTRAINTES:
- Standalone component
- ChangeDetection.OnPush
- Observables avec async pipe
- PrimeNG components (Card, Chart, Table)
- Responsive (mobile-first)
- Skeleton loaders pendant chargement
- Error states gérés

STRUCTURE:
```typescript
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CardModule, ChartModule, TableModule, ...],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {
  private facade = inject(DashboardFacade);
  
  stats$ = this.facade.stats$;
  revenueData$ = this.facade.revenueData$;
  pendingPayments$ = this.facade.pendingPayments$;
  recentActivity$ = this.facade.recentActivity$;
  loading$ = this.facade.loading$;
  error$ = this.facade.error$;
}
```

VALIDATION:
- [ ] Données chargées au ngOnInit
- [ ] Loading states affichés
- [ ] Error states gérés avec retry
- [ ] Responsive sur mobile
- [ ] Accessible (WCAG AA)
- [ ] Tests unitaires > 80%

Génère le code complet avec template HTML et styles SCSS.
```

---

## � TEMPLATE 7: Relecture & Explication de Code ⭐ **NOUVEAU**

> **Usage:** L'IA explique les concepts du code généré pendant la phase de validation

### Prompt Structure

```markdown
# CONTEXTE
Code Angular généré pour [FEATURE]
Phase: Relecture et validation humaine

# OBJECTIF
Expliquer le code ligne par ligne en utilisant la Knowledge Base Angular

# INSTRUCTIONS POUR L'IA
1. Consulter la KB_ANGULAR pour chaque concept rencontré
2. Citer les sections pertinentes
3. Expliquer POURQUOI ce pattern/choix a été fait
4. Proposer des alternatives si pertinent
5. Indiquer les risques potentiels

# STRUCTURE D'EXPLICATION
Pour chaque concept:
- 📖 Définition (depuis la KB)
- 🎯 Raison du choix
- ⚠️ Points d'attention
- 🔗 Référence KB (fichier + section)
```

### Exemple d'Utilisation

**Développeur:** "Explique-moi ce code généré, je veux comprendre chaque choix"

**Code à reviewer:**
```typescript
@Component({
  selector: 'app-user-search',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserSearchComponent {
  private userService = inject(UserService);
  private destroyRef = inject(DestroyRef);
  
  searchControl = new FormControl('');
  users$ = this.searchControl.valueChanges.pipe(
    debounceTime(300),
    distinctUntilChanged(),
    switchMap(term => this.userService.search(term)),
    catchError(() => of([]))
  );
}
```

**Prompt pour l'IA:**
```markdown
CONTEXTE: Code de recherche utilisateur généré
OBJECTIF: Expliquer chaque ligne avec références KB

Analyse le code ci-dessus en consultant:
- KB_ANGULAR/03_REACTIVE_PROGRAMMING/RxJS_Patterns.md
- KB_ANGULAR/07_PATTERNS_RECIPES/Common_Patterns.md

Pour chaque opérateur RxJS, explique:
1. Ce qu'il fait
2. Pourquoi il est utilisé ici
3. Quelle alternative aurait pu être choisie
4. Cite le marble diagram de la KB si disponible
```

**Réponse attendue de l'IA:**

```markdown
## 🔍 Analyse du Code de Recherche

### 1. `debounceTime(300)` ⏱️

📖 **Définition** (KB: RxJS_Patterns.md#debounce)
Attend 300ms après la dernière frappe avant d'émettre la valeur.

🎯 **Raison du choix**
- Évite de surcharger le serveur avec une requête à chaque frappe
- UX: L'utilisateur tape vite, on attend qu'il finisse
- Performance: 300ms = sweet spot (ni trop rapide, ni trop lent)

⚠️ **Points d'attention**
- Si l'utilisateur a une connexion lente, envisager 500ms
- Pour une recherche locale, 150ms suffit

🔗 **Référence:** KB_ANGULAR/03_REACTIVE_PROGRAMMING/RxJS_Patterns.md 
Section "Pattern 5: Search avec Debounce"

---

### 2. `distinctUntilChanged()` 🔄

📖 **Définition** (KB: RxJS_Patterns.md#distinct)
N'émet que si la valeur a changé par rapport à la précédente.

🎯 **Raison du choix**
- L'utilisateur peut effacer et retaper la même chose
- Évite une requête HTTP inutile si le terme est identique
- Optimisation gratuite avec un impact minimal sur les performances

⚠️ **Points d'attention**
- Par défaut, compare avec === (primitive)
- Pour objets complexes, fournir une fonction de comparaison

🔗 **Référence:** KB_ANGULAR/03_REACTIVE_PROGRAMMING/RxJS_Patterns.md 
Section "Opérateurs de Filtrage"

---

### 3. `switchMap(term => ...)` 🔀

📖 **Définition** (KB: RxJS_Patterns.md#switchmap)
Annule la requête HTTP précédente si une nouvelle arrive.

🎯 **Raison du choix** ⭐ **CRITIQUE**
- L'utilisateur tape "ang" puis "angular"
- Sans switchMap: 2 requêtes en parallèle, risque de race condition
- Avec switchMap: Seule la requête "angular" aboutit
- **Marble Diagram** (voir KB):
  ```
  Input:  -a---ab---abc------|
  Output: ---A-----AB-----ABC|
  (Seuls les derniers résultats arrivent)
  ```

⚠️ **Alternative: concatMap**
- ❌ Pas adapté ici: attendrait que chaque requête finisse
- ❌ UX dégradée: latence cumulée

⚠️ **Alternative: mergeMap**
- ❌ Dangereux: toutes les requêtes aboutissent
- ❌ Risque: Résultats anciens affichés après les récents

✅ **switchMap est le bon choix pour l'autocomplete**

🔗 **Référence:** KB_ANGULAR/03_REACTIVE_PROGRAMMING/RxJS_Patterns.md 
Section "Pattern 4: Transforming Streams - Tableau Comparatif"

---

### 4. `catchError(() => of([]))` 🛡️

📖 **Définition** (KB: RxJS_Patterns.md#error-handling)
En cas d'erreur, retourne un tableau vide au lieu de casser le stream.

🎯 **Raison du choix**
- Résilience: L'utilisateur peut continuer à taper
- UX: Pas de crash, juste aucun résultat
- Le FormControl reste actif

⚠️ **Alternative: retry()**
- Utile si l'erreur est temporaire (timeout, 503)
- Mais ici, on préfère un fallback silencieux

🔗 **Référence:** KB_ANGULAR/03_REACTIVE_PROGRAMMING/RxJS_Patterns.md 
Section "Pattern 2: Error Handling"

---

## ✅ Validation Globale

✅ **OnPush Change Detection**: Optimal avec async pipe
✅ **inject()**: Modern DI (Angular 14+)
✅ **DestroyRef**: Gestion automatique des subscriptions (Angular 16+)
✅ **Standalone**: Architecture moderne

## 🎯 Recommandations

1. **Ajouter un loading state**
   ```typescript
   loading$ = this.searchControl.valueChanges.pipe(
     map(() => true),
     ...
   );
   ```

2. **Gérer le cas "terme vide"**
   ```typescript
   filter(term => term.length >= 3)
   ```

3. **Tests à ajouter** (voir KB: TDD_Methodology.md)
   - Test du debounce avec fakeAsync
   - Test de l'annulation avec switchMap
   - Test du error handling

🔗 **Pattern complet:** KB_ANGULAR/07_PATTERNS_RECIPES/Common_Patterns.md
Section "Pattern 5: Search avec Debounce et Autocomplete"
```

---

## �💡 Tips pour Prompts Efficaces

### Pour la Génération
1. **Sois spécifique** - Plus le contexte est précis, meilleur le code
2. **Fournis des exemples** - Référence des fichiers existants
3. **Définis les contraintes** - Standards, patterns, limites
4. **Demande la validation** - Tests, coverage, accessibility
5. **Itère** - Améliore le code généré progressivement

### Pour la Relecture ⭐ **NOUVEAU**
1. **Cite toujours la KB** - Chaque explication doit référencer un fichier
2. **Explique le POURQUOI** - Pas juste le QUOI
3. **Compare les alternatives** - Pourquoi ce choix et pas un autre
4. **Utilise les diagrammes** - Marble diagrams, architectures, etc.
5. **Propose des améliorations** - Tests, edge cases, optimisations

---

## 📚 Ressources

- [Prompt Engineering Guide](https://www.promptingguide.ai/)
- [Angular Style Guide](https://angular.io/guide/styleguide)
- KB_ANGULAR/07_PATTERNS_RECIPES/Common_Patterns.md

---

**Next:** [Code Generation Rules](./Code_Generation_Rules.md) | [Validation Checklists](./Validation_Checklists.md)
