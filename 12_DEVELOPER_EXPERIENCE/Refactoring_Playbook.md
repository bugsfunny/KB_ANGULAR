# 🔄 Refactoring Playbook — NgRx → Signals, Class → Functional

> Patterns migration code Angular moderne (Signals, standalone, inject()).

---

## 1. NgRx Store → Signals

### Avant (NgRx)
```typescript
// State
export interface AppState {
  users: User[];
  loading: boolean;
}

// Reducer
export const userReducer = createReducer(
  initialState,
  on(loadUsers, state => ({ ...state, loading: true })),
  on(loadUsersSuccess, (state, { users }) => ({ ...state, users, loading: false }))
);

// Selector
export const selectUsers = createSelector(
  (state: AppState) => state.users
);

// Component
export class UsersComponent {
  users$ = this.store.select(selectUsers);
  
  constructor(private store: Store) {}
  
  ngOnInit(): void {
    this.store.dispatch(loadUsers());
  }
}
```

### Après (Signals)
```typescript
// Store (Signal-based)
@Injectable({ providedIn: 'root' })
export class UsersStore {
  private state = signal<{ users: User[]; loading: boolean }>({
    users: [],
    loading: false
  });
  
  users = computed(() => this.state().users);
  loading = computed(() => this.state().loading);
  
  async loadUsers(): Promise<void> {
    this.state.update(s => ({ ...s, loading: true }));
    const users = await firstValueFrom(this.http.get<User[]>('/api/users'));
    this.state.update(s => ({ users, loading: false }));
  }
}

// Component
export class UsersComponent {
  private store = inject(UsersStore);
  
  users = this.store.users;
  loading = this.store.loading;
  
  ngOnInit(): void {
    this.store.loadUsers();
  }
}
```

---

## 2. Class Components → Functional inject()

### Avant (Constructor DI)
```typescript
export class ProductComponent {
  product$: Observable<Product>;
  
  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private meta: Meta
  ) {
    this.product$ = this.route.params.pipe(
      switchMap(params => this.productService.getById(params['id']))
    );
  }
  
  ngOnInit(): void {
    this.product$.subscribe(product => {
      this.meta.updateTag({ name: 'description', content: product.description });
    });
  }
}
```

### Après (inject() + Signals)
```typescript
export class ProductComponent {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private meta = inject(Meta);
  
  productId = toSignal(
    this.route.params.pipe(map(p => p['id']))
  );
  
  product = toSignal(
    toObservable(this.productId).pipe(
      switchMap(id => this.productService.getById(id!))
    )
  );
  
  constructor() {
    effect(() => {
      const product = this.product();
      if (product) {
        this.meta.updateTag({ name: 'description', content: product.description });
      }
    });
  }
}
```

---

## 3. Modules → Standalone

### Avant (NgModule)
```typescript
@NgModule({
  declarations: [UserListComponent, UserDetailComponent],
  imports: [CommonModule, HttpClientModule, RouterModule],
  exports: [UserListComponent]
})
export class UsersModule {}
```

### Après (Standalone)
```typescript
// user-list.component.ts
@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `...`
})
export class UserListComponent {}

// Routes
export const USER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./user-list.component').then(m => m.UserListComponent)
  }
];
```

---

## 4. FormControl (Typed Forms)

### Avant (untyped)
```typescript
form = new FormGroup({
  name: new FormControl(''),
  email: new FormControl('')
});

// Type unsafe
const name = this.form.value.name; // any
```

### Après (typed)
```typescript
form = new FormGroup({
  name: new FormControl<string>('', { nonNullable: true }),
  email: new FormControl<string>('', { nonNullable: true })
});

// Type safe
const name = this.form.value.name; // string
```

---

## 5. OnPush + trackBy

### Avant
```typescript
@Component({
  selector: 'app-users',
  template: `
    <div *ngFor="let user of users">{{ user.name }}</div>
  `
})
export class UsersComponent {
  users: User[] = [];
}
```

### Après
```typescript
@Component({
  selector: 'app-users',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *ngFor="let user of users; trackBy: trackById">{{ user.name }}</div>
  `
})
export class UsersComponent {
  users: User[] = [];
  
  trackById(index: number, user: User): number {
    return user.id;
  }
}
```

---

## 6. Migration Checklist

### NgRx → Signals
- [ ] Identifier stores simples (< 5 actions)
- [ ] Créer Signal Store équivalent
- [ ] Migrer selectors → computed()
- [ ] Migrer effects → async methods
- [ ] Tests préservés (mocks adaptés)

### Class → inject()
- [ ] Remplacer constructor DI par inject()
- [ ] Migrer logique ngOnInit → constructor + effect()
- [ ] toSignal() pour Observables
- [ ] Tests: pas de changement (TestBed.inject marche)

### Modules → Standalone
- [ ] Activer standalone: true
- [ ] Imports locaux (CommonModule, etc.)
- [ ] Routes: loadComponent() au lieu de loadChildren()
- [ ] Supprimer NgModule une fois tous components migrated

---

## 7. Outils Migration

### Angular CLI Schematics
```bash
# Migrate to standalone
ng generate @angular/core:standalone

# Migrate to typed forms
ng update @angular/forms --migrate-only
```

### Custom script (bulk refactor)
```bash
# Remplacer constructor DI par inject()
find src -name "*.ts" -exec sed -i '' 's/constructor(private /private /g' {} \;
```

---

## Liens

- Angular Signals: https://angular.io/guide/signals
- Standalone Migration: https://angular.io/guide/standalone-migration

**Réf KB:** `03_REACTIVE_PROGRAMMING/Signal_Store_Pattern.md`, `02_CORE_FEATURES/Components_Avances.md`.
