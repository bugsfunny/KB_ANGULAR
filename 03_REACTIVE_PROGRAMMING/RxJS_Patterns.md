# RxJS Patterns - Programmation Réactive avec Angular

> **Sources:** Reactive Patterns with RxJS and Angular Signals - Chapters 3-7  
> **Niveau:** Intermédiaire à Avancé  
> **Objectif:** Maîtriser les patterns réactifs avec RxJS

---

## 🎯 Les Piliers de la Programmation Réactive

### 1. Data Streams (Flux de Données)
Tout est un flux : données utilisateur, événements, requêtes HTTP, timers...

### 2. Observer Pattern
Un Observable émet des valeurs, des Observers s'y abonnent.

### 3. Opérateurs RxJS
Transforment, filtrent, combinent les flux de données.

---

## 📊 Marble Diagrams - Notre Arme Secrète

```
Input:  ──a──b──c──d──|
         map(x => x * 2)
Output: ──2──4──6──8──|

Légende:
─  : Timeline
a,b: Valeurs émises
|  : Complétion
X  : Erreur
```

---

## 🔄 Pattern 1: Fetching Data as Streams

### ❌ Approche Impérative (à éviter)

```typescript
export class RecipesListComponent implements OnInit, OnDestroy {
  recipes: Recipe[] = [];
  private destroy$ = new Subject<void>();
  
  constructor(private recipesService: RecipesService) {}
  
  ngOnInit() {
    this.recipesService.getRecipes()
      .pipe(takeUntil(this.destroy$))
      .subscribe(recipes => {
        this.recipes = recipes; // ❌ Mutation
      });
  }
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

**Problèmes:**
- ❌ Gestion manuelle des unsubscriptions
- ❌ Mutations d'état
- ❌ Pas de change detection OnPush
- ❌ Code verbeux

---

### ✅ Approche Réactive (Recommandée)

```typescript
@Component({
  selector: 'app-recipes-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush, // ✅ Performance
  template: `
    @if (recipes$ | async; as recipes) {
      @for (recipe of recipes; track recipe.id) {
        <app-recipe-card [recipe]="recipe" />
      }
    } @else {
      <p>Loading...</p>
    }
  `
})
export class RecipesListComponent {
  // ✅ Observable directement exposé
  recipes$ = inject(RecipesService).getRecipes();
}
```

**Avantages:**
- ✅ Pas de subscription manuelle
- ✅ `async` pipe gère l'unsubscription automatiquement
- ✅ Change Detection OnPush optimisé
- ✅ Code déclaratif et concis
- ✅ Immutabilité garantie

---

## 🛡️ Pattern 2: Error Handling Réactif

### Stratégies de Gestion d'Erreur

#### 1. **Replace Strategy** - Remplacer par une valeur par défaut

```typescript
getRecipes(): Observable<Recipe[]> {
  return this.http.get<Recipe[]>('/api/recipes')
    .pipe(
      catchError(error => {
        console.error('Error loading recipes:', error);
        return of([]); // ✅ Retourne tableau vide
      })
    );
}
```

**Usage:** Quand l'application doit continuer avec des données par défaut

---

#### 2. **Rethrow Strategy** - Relancer l'erreur

```typescript
getRecipes(): Observable<Recipe[]> {
  return this.http.get<Recipe[]>('/api/recipes')
    .pipe(
      catchError(error => {
        console.error('Critical error:', error);
        this.notificationService.showError('Failed to load recipes');
        return throwError(() => error); // ✅ Relance l'erreur
      })
    );
}
```

**Usage:** Erreurs critiques qui doivent être propagées

---

#### 3. **Retry Strategy** - Réessayer automatiquement

```typescript
getRecipes(): Observable<Recipe[]> {
  return this.http.get<Recipe[]>('/api/recipes')
    .pipe(
      retry({
        count: 3,
        delay: 1000 // Délai entre les tentatives
      }),
      catchError(error => {
        return of([]); // Après 3 échecs, retourne []
      })
    );
}
```

**Avec Backoff Exponentiel:**
```typescript
getRecipes(): Observable<Recipe[]> {
  return this.http.get<Recipe[]>('/api/recipes')
    .pipe(
      retryWhen(errors =>
        errors.pipe(
          delayWhen((error, index) => 
            timer(Math.pow(2, index) * 1000) // 1s, 2s, 4s, 8s...
          ),
          take(5) // Maximum 5 tentatives
        )
      )
    );
}
```

**Usage:** Problèmes réseau temporaires, API instables

---

## 🔗 Pattern 3: Combining Streams

### combineLatest - Combiner plusieurs flux

```typescript
@Component({
  selector: 'app-recipes-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RecipesListComponent {
  private recipesService = inject(RecipesService);
  
  // Stream 1: Toutes les recettes
  private allRecipes$ = this.recipesService.getRecipes();
  
  // Stream 2: Filtre utilisateur
  private filter$ = new BehaviorSubject<RecipeFilter>({ title: '' });
  
  // ✅ Combinaison des streams
  filteredRecipes$ = combineLatest([
    this.allRecipes$,
    this.filter$
  ]).pipe(
    map(([recipes, filter]) => 
      recipes.filter(recipe => 
        recipe.title.toLowerCase().includes(filter.title.toLowerCase())
      )
    )
  );
  
  // Méthode appelée par le composant de filtre
  updateFilter(filter: RecipeFilter) {
    this.filter$.next(filter);
  }
}
```

**Marble Diagram:**
```
allRecipes$: ──[R1,R2,R3]────────────────|
filter$:     ──{title:''}──{title:'Pasta'}─|
                    combineLatest + map
filtered$:   ──[R1,R2,R3]──[R2]──────────|
```

**Quand utiliser:**
- ✅ Besoin de la dernière valeur de TOUS les streams
- ✅ Filtering, sorting, searching
- ✅ Formulaires avec plusieurs champs

---

### forkJoin - Attendre plusieurs requêtes

```typescript
loadDashboardData(): Observable<DashboardData> {
  return forkJoin({
    recipes: this.recipesService.getRecipes(),
    favorites: this.favoritesService.getFavorites(),
    stats: this.statsService.getStats()
  }).pipe(
    map(({ recipes, favorites, stats }) => ({
      recipes,
      favorites,
      stats,
      loading: false
    }))
  );
}
```

**Usage:** Charger plusieurs données au démarrage

---

## 🔄 Pattern 4: Transforming Streams (Higher-Order Mapping)

### Les 4 Opérateurs Principaux

#### 1. **switchMap** - Annule les requêtes précédentes

```typescript
// ✅ Pour AUTOSAVE
@Component({
  selector: 'app-recipe-form',
  standalone: true
})
export class RecipeFormComponent {
  recipeForm = new FormGroup({
    title: new FormControl(''),
    description: new FormControl('')
  });
  
  ngOnInit() {
    this.recipeForm.valueChanges.pipe(
      debounceTime(500), // Attendre 500ms
      distinctUntilChanged(),
      switchMap(formValue => 
        this.recipesService.autoSave(formValue) // ✅ Annule la requête précédente
      )
    ).subscribe();
  }
}
```

**Marble Diagram:**
```
valueChanges: ──a───b─c──────d────|
                switchMap(save)
saveRequests: ──────X─X──────✓────|
              (a,b annulés, seul d aboutit)
```

**Quand utiliser:**
- ✅ Autocompletion / Search
- ✅ Autosave
- ✅ Navigation / Routing
- ✅ Quand seule la DERNIÈRE requête compte

---

#### 2. **concatMap** - Maintient l'ordre des requêtes

```typescript
// ✅ Pour PAGINATION ordonnée
loadNextPages(): Observable<Recipe[]> {
  return from([1, 2, 3, 4, 5]).pipe(
    concatMap(page => 
      this.recipesService.getPage(page) // ✅ Attend la fin avant la suivante
    )
  );
}
```

**Marble Diagram:**
```
pages$:      ──1───2───3──|
              concatMap(load)
recipes$:    ────[R1]────[R2]────[R3]──|
             (ordre préservé, séquentiel)
```

**Quand utiliser:**
- ✅ L'ORDRE des requêtes est important
- ✅ Opérations séquentielles (créer puis uploader)
- ✅ Éviter race conditions

---

#### 3. **mergeMap** - Exécution parallèle

```typescript
// ✅ Pour charger depuis PLUSIEURS sources
loadRecipesFromSources(): Observable<Recipe> {
  const sources = ['/source1/recipes', '/source2/recipes', '/source3/recipes'];
  
  return from(sources).pipe(
    mergeMap(url => 
      this.http.get<Recipe[]>(url).pipe(
        mergeAll() // ✅ Toutes les requêtes en parallèle
      )
    )
  );
}
```

**Quand utiliser:**
- ✅ Performances maximales (parallèle)
- ✅ L'ordre n'a pas d'importance
- ✅ Opérations indépendantes

---

#### 4. **exhaustMap** - Ignore pendant l'exécution

```typescript
// ✅ Pour BUTTON CLICK (éviter double-click)
@Component({
  selector: 'app-recipe-form',
  template: `
    <button (click)="save$.next()">Save Recipe</button>
  `
})
export class RecipeFormComponent {
  save$ = new Subject<void>();
  
  ngOnInit() {
    this.save$.pipe(
      exhaustMap(() => 
        this.recipesService.saveRecipe(this.recipe) // ✅ Ignore clics pendant save
      )
    ).subscribe();
  }
}
```

**Quand utiliser:**
- ✅ Éviter double-submit de formulaires
- ✅ Login/Logout buttons
- ✅ Une seule exécution à la fois

---

## 📋 Tableau Comparatif des Opérateurs

| Opérateur | Stratégie | Use Case | Exemple |
|-----------|-----------|----------|---------|
| **switchMap** | Annule précédent | Search, Autosave | Autocomplete |
| **concatMap** | File d'attente | Ordre important | Pagination |
| **mergeMap** | Parallèle | Performance max | Multi-sources |
| **exhaustMap** | Ignore nouveau | Prevent double-click | Submit button |

---

## 🎨 Pattern 5: Sharing Data Between Components

### Service avec BehaviorSubject

```typescript
@Injectable({ providedIn: 'root' })
export class SharedDataService {
  // ❌ Privé pour encapsulation
  private selectedRecipeSubject = new BehaviorSubject<Recipe | undefined>(undefined);
  
  // ✅ Public Observable (read-only)
  selectedRecipe$ = this.selectedRecipeSubject.asObservable();
  
  // ✅ Méthode pour mettre à jour
  selectRecipe(recipe: Recipe) {
    this.selectedRecipeSubject.next(recipe);
  }
  
  // ✅ Méthode pour clear
  clearSelection() {
    this.selectedRecipeSubject.next(undefined);
  }
}
```

### Composant Émetteur

```typescript
@Component({
  selector: 'app-recipes-list'
})
export class RecipesListComponent {
  private sharedData = inject(SharedDataService);
  
  editRecipe(recipe: Recipe) {
    this.sharedData.selectRecipe(recipe); // ✅ Émet la recette
    this.router.navigate(['/recipes', recipe.id, 'edit']);
  }
}
```

### Composant Consommateur

```typescript
@Component({
  selector: 'app-recipe-edit',
  template: `
    @if (recipe$ | async; as recipe) {
      <app-recipe-form [recipe]="recipe" />
    }
  `
})
export class RecipeEditComponent {
  private sharedData = inject(SharedDataService);
  
  recipe$ = this.sharedData.selectedRecipe$; // ✅ Consomme le stream
}
```

**Avantages:**
- ✅ Découplage total entre composants
- ✅ Pas de @Input/@Output complexes
- ✅ Réactivité automatique
- ✅ Testabilité excellente

---

## 🚀 Best Practices RxJS

### 1. Toujours unsubscribe (ou utiliser async pipe)

```typescript
// ✅ OPTION 1: async pipe (recommandé)
template: `{{ data$ | async }}`

// ✅ OPTION 2: takeUntilDestroyed (Angular 16+)
data$ = this.service.getData()
  .pipe(takeUntilDestroyed());

// ✅ OPTION 3: takeUntil + destroy$
private destroy$ = new Subject<void>();

ngOnInit() {
  this.service.getData()
    .pipe(takeUntil(this.destroy$))
    .subscribe();
}

ngOnDestroy() {
  this.destroy$.next();
  this.destroy$.complete();
}
```

---

### 2. Utiliser shareReplay pour le caching

```typescript
@Injectable({ providedIn: 'root' })
export class RecipesService {
  private http = inject(HttpClient);
  
  // ✅ Cache les résultats
  recipes$ = this.http.get<Recipe[]>('/api/recipes').pipe(
    shareReplay({ bufferSize: 1, refCount: true })
  );
}
```

---

### 3. Éviter les subscriptions imbriquées

```typescript
// ❌ MAL - Callback hell
this.service1.getData().subscribe(data1 => {
  this.service2.getData(data1.id).subscribe(data2 => {
    this.service3.save(data2).subscribe();
  });
});

// ✅ BIEN - Operators chaînés
this.service1.getData().pipe(
  switchMap(data1 => this.service2.getData(data1.id)),
  switchMap(data2 => this.service3.save(data2))
).subscribe();
```

---

### 4. Typage fort des Observables

```typescript
// ✅ BIEN
recipes$: Observable<Recipe[]> = this.service.getRecipes();

// ❌ MAL
recipes$ = this.service.getRecipes(); // Type implicite
```

---

### 5. Utiliser des opérateurs de filtrage

```typescript
// ✅ Filter null/undefined
recipe$ = this.route.params.pipe(
  map(params => params['id']),
  filter((id): id is string => !!id), // Type guard
  switchMap(id => this.service.getRecipe(id))
);
```

---

## 🎯 Checklist RxJS

- [ ] Utiliser `async` pipe dans les templates
- [ ] `changeDetection: OnPush` sur tous les composants
- [ ] Pas de subscriptions manuelles (sauf exception)
- [ ] `shareReplay` pour les observables partagés
- [ ] Gestion d'erreur avec `catchError`
- [ ] Retry logic pour les requêtes HTTP
- [ ] `debounceTime` pour les inputs utilisateur
- [ ] `distinctUntilChanged` pour éviter doublons
- [ ] Typage fort de tous les Observables
- [ ] Documentation des opérateurs complexes

---

## 📚 Ressources

- [RxJS Official Docs](https://rxjs.dev)
- [RxJS Marbles](https://rxmarbles.com)
- [Learn RxJS](https://www.learnrxjs.io)
- Reactive Patterns Book - Chapters 3-7

---

**Prochaines étapes:** [Angular Signals](./Signals.md) | [State Management](./State_Management.md)
