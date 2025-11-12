# Composants Angular Avancés

> **Source:** Effective Angular + DatingApp (TryCatchLearn)  
> **Focus:** Standalone, Signals, Input/Output, Lifecycle, Performance

---

## 📚 Table des Matières

1. [Composants Standalone](#composants-standalone)
2. [Signals - Nouvel API](#signals-nouvel-api)
3. [Input/Output Modernes](#inputoutput-modernes)
4. [Lifecycle Hooks](#lifecycle-hooks)
5. [Change Detection](#change-detection)
6. [Templates Avancés](#templates-avancés)
7. [Patterns de Composants](#patterns-de-composants)

---

## 🎯 Composants Standalone

### Qu'est-ce qu'un Standalone Component ?

**Depuis Angular 14+**, les composants standalone **n'ont plus besoin de NgModule**.

**Avant (NgModule):**
```typescript
// ❌ Old way
@NgModule({
  declarations: [UserListComponent],
  imports: [CommonModule],
  exports: [UserListComponent]
})
export class UserModule {}
```

**Maintenant (Standalone):**
```typescript
// ✅ Modern way
@Component({
  selector: 'app-user-list',
  standalone: true,  // 🚀 Pas besoin de NgModule
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './user-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserListComponent {}
```

### Avantages Standalone

| Aspect | NgModule | Standalone |
|--------|----------|------------|
| **Imports** | Centralisés dans module | Déclarés dans composant |
| **Réutilisabilité** | Dépend du module | Autonome |
| **Lazy Loading** | Via modules | Direct avec routes |
| **Bundle size** | Peut inclure du non-utilisé | Tree-shaking optimal |
| **Simplicité** | Complexe (3 fichiers) | Simple (1 fichier) |

### Exemple Complet: Standalone Component

```typescript
// user-card.component.ts
import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface User {
  id: string;
  displayName: string;
  email: string;
  imageUrl?: string;
}

@Component({
  selector: 'app-user-card',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  template: `
    <div class="user-card" [class.selected]="selected()">
      <img 
        [src]="user().imageUrl || '/assets/default-avatar.png'" 
        [alt]="user().displayName"
        class="avatar"
      />
      <div class="info">
        <h3>{{ user().displayName }}</h3>
        <p>{{ user().email }}</p>
      </div>
      <button 
        (click)="userSelected.emit(user())"
        class="btn-primary"
      >
        Sélectionner
      </button>
    </div>
  `,
  styles: [`
    .user-card {
      display: flex;
      gap: 1rem;
      padding: 1rem;
      border: 1px solid #ddd;
      border-radius: 8px;
      transition: all 0.3s;
    }
    
    .user-card.selected {
      border-color: #007bff;
      background: #f0f8ff;
    }
    
    .avatar {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      object-fit: cover;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserCardComponent {
  // ✅ Nouvel API Input (Angular 17+)
  user = input.required<User>();
  selected = input<boolean>(false);
  
  // ✅ Nouvel API Output (Angular 17+)
  userSelected = output<User>();
}
```

### Lazy Loading avec Standalone

**Route Configuration:**
```typescript
// app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'users',
    loadComponent: () => import('./features/users/user-list.component')
      .then(m => m.UserListComponent)
  },
  {
    path: 'profile/:id',
    loadComponent: () => import('./features/profile/profile.component')
      .then(m => m.ProfileComponent)
  }
];
```

**Pas besoin de `loadChildren` et modules !**

---

## 🎯 Signals - Nouvel API

### Qu'est-ce qu'un Signal ?

Un **Signal** est une primitive réactive introduite dans **Angular 16+**.

**Problème avec les Observables:**
```typescript
// ❌ Complexe pour des cas simples
count$ = new BehaviorSubject<number>(0);

increment() {
  this.count$.next(this.count$.value + 1);
}

// Template nécessite async pipe
// {{ count$ | async }}
```

**Solution avec Signals:**
```typescript
// ✅ Simple et réactif
count = signal(0);

increment() {
  this.count.update(value => value + 1);
}

// Template: pas d'async pipe
// {{ count() }}
```

### Signals vs Observables

| Critère | Observables (RxJS) | Signals |
|---------|-------------------|---------|
| **Complexité** | Moyenne/Haute | Faible |
| **Use case** | Asynchrone, streams | Synchrone, state |
| **Subscription** | Manuelle (ou async pipe) | Automatique |
| **Operators** | +100 (map, filter, etc.) | Limités (computed, effect) |
| **Memory leaks** | Risque si mal géré | Non |
| **Performance** | Bon avec OnPush | Excellent (fine-grained) |

### API Signals Complète

#### 1. `signal()` - Créer un Signal

```typescript
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-counter',
  standalone: true,
  template: `
    <div>
      <p>Count: {{ count() }}</p>
      <button (click)="increment()">+1</button>
      <button (click)="reset()">Reset</button>
    </div>
  `
})
export class CounterComponent {
  count = signal(0);
  
  increment() {
    this.count.update(value => value + 1);
  }
  
  reset() {
    this.count.set(0);
  }
}
```

#### 2. `computed()` - Signal Dérivé

```typescript
import { Component, signal, computed } from '@angular/core';

@Component({
  selector: 'app-cart',
  standalone: true,
  template: `
    <p>Items: {{ items().length }}</p>
    <p>Total: {{ total() }} €</p>
    <p>TVA (20%): {{ tva() }} €</p>
    <p>TTC: {{ totalTTC() }} €</p>
  `
})
export class CartComponent {
  items = signal([
    { name: 'Laptop', price: 1000 },
    { name: 'Mouse', price: 50 }
  ]);
  
  // ✅ computed() se met à jour automatiquement
  total = computed(() => 
    this.items().reduce((sum, item) => sum + item.price, 0)
  );
  
  tva = computed(() => this.total() * 0.20);
  
  totalTTC = computed(() => this.total() + this.tva());
  
  addItem(item: { name: string, price: number }) {
    this.items.update(current => [...current, item]);
    // total, tva, totalTTC se mettent à jour automatiquement ! 🚀
  }
}
```

#### 3. `effect()` - Side Effects

```typescript
import { Component, signal, effect } from '@angular/core';

@Component({
  selector: 'app-theme',
  standalone: true,
  template: `
    <button (click)="toggleTheme()">
      Theme: {{ theme() }}
    </button>
  `
})
export class ThemeComponent {
  theme = signal<'light' | 'dark'>('light');
  
  constructor() {
    // ✅ Effect s'exécute quand theme() change
    effect(() => {
      const currentTheme = this.theme();
      document.body.classList.remove('light', 'dark');
      document.body.classList.add(currentTheme);
      localStorage.setItem('theme', currentTheme);
      console.log('Theme changed to:', currentTheme);
    });
  }
  
  toggleTheme() {
    this.theme.update(current => 
      current === 'light' ? 'dark' : 'light'
    );
  }
}
```

### Exemple Réel: Liste de Users avec Signals

```typescript
// user-list.component.ts
import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from './user.service';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="filters">
      <input 
        [(ngModel)]="searchTerm"
        (ngModelChange)="onSearchChange($event)"
        placeholder="Search users..."
      />
      <select [(ngModel)]="selectedRole" (ngModelChange)="onRoleChange($event)">
        <option value="">All roles</option>
        <option value="Admin">Admin</option>
        <option value="Member">Member</option>
      </select>
    </div>
    
    <div class="stats">
      <p>Total: {{ totalUsers() }}</p>
      <p>Filtered: {{ filteredUsers().length }}</p>
    </div>
    
    @if (loading()) {
      <p>Loading...</p>
    } @else if (filteredUsers().length === 0) {
      <p>No users found</p>
    } @else {
      <ul>
        @for (user of filteredUsers(); track user.id) {
          <li>{{ user.displayName }} - {{ user.email }}</li>
        }
      </ul>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserListComponent {
  private userService = inject(UserService);
  
  // State with Signals
  users = signal<User[]>([]);
  searchTerm = signal('');
  selectedRole = signal('');
  loading = signal(false);
  
  // Computed values
  filteredUsers = computed(() => {
    const term = this.searchTerm().toLowerCase();
    const role = this.selectedRole();
    
    return this.users().filter(user => {
      const matchesSearch = user.displayName.toLowerCase().includes(term) ||
                           user.email.toLowerCase().includes(term);
      const matchesRole = !role || user.roles?.includes(role);
      return matchesSearch && matchesRole;
    });
  });
  
  totalUsers = computed(() => this.users().length);
  
  constructor() {
    this.loadUsers();
  }
  
  async loadUsers() {
    this.loading.set(true);
    const data = await this.userService.getUsers();
    this.users.set(data);
    this.loading.set(false);
  }
  
  onSearchChange(term: string) {
    this.searchTerm.set(term);
  }
  
  onRoleChange(role: string) {
    this.selectedRole.set(role);
  }
}
```

**Avantages:**
- ✅ Pas d'async pipe
- ✅ Change detection optimale
- ✅ Filtrage réactif automatique
- ✅ Code plus simple et lisible

---

## 🎯 Input/Output Modernes

### Ancien API (@Input/@Output)

```typescript
// ❌ Old way (Angular <17)
export class UserCardComponent {
  @Input() user!: User;
  @Input() selected = false;
  @Output() userSelected = new EventEmitter<User>();
}
```

### Nouvel API (input/output)

```typescript
// ✅ New way (Angular 17+)
export class UserCardComponent {
  user = input.required<User>();
  selected = input<boolean>(false);
  userSelected = output<User>();
}
```

### Différences Clés

| Feature | @Input() | input() |
|---------|----------|---------|
| **Type** | Decorator | Function |
| **Required** | `@Input({ required: true })` | `input.required<T>()` |
| **Default** | `@Input() value = 10` | `input(10)` |
| **Transform** | `@Input({ transform: booleanAttribute })` | `input(false, { transform: booleanAttribute })` |
| **Alias** | `@Input('userName')` | `input<string>({ alias: 'userName' })` |
| **Signal** | Non | Oui ! |

### input() avec Transform

```typescript
import { Component, input, booleanAttribute, numberAttribute } from '@angular/core';

@Component({
  selector: 'app-widget',
  standalone: true,
  template: `
    <div [class.active]="active()">
      <p>Count: {{ count() }}</p>
      <p>Max: {{ max() }}</p>
    </div>
  `
})
export class WidgetComponent {
  // Transform string to boolean
  active = input(false, { transform: booleanAttribute });
  
  // Transform string to number
  count = input(0, { transform: numberAttribute });
  max = input(100, { transform: numberAttribute });
}
```

**Usage:**
```html
<!-- Les attributs HTML sont des strings -->
<app-widget active="true" count="42" max="200" />
<!-- Transformés automatiquement en boolean/number -->
```

### output() - Type-Safe Events

```typescript
import { Component, output } from '@angular/core';

interface FormData {
  name: string;
  email: string;
}

@Component({
  selector: 'app-form',
  standalone: true,
  template: `
    <form (submit)="onSubmit()">
      <button type="submit">Submit</button>
      <button type="button" (click)="cancel.emit()">Cancel</button>
    </form>
  `
})
export class FormComponent {
  // ✅ Type-safe outputs
  submitted = output<FormData>();
  cancel = output<void>();
  
  onSubmit() {
    const data: FormData = {
      name: 'John',
      email: 'john@example.com'
    };
    this.submitted.emit(data);
  }
}
```

**Parent Component:**
```typescript
@Component({
  template: `
    <app-form 
      (submitted)="handleSubmit($event)"
      (cancel)="handleCancel()"
    />
  `
})
export class ParentComponent {
  handleSubmit(data: FormData) {
    // TypeScript sait que data est FormData !
    console.log(data.name, data.email);
  }
  
  handleCancel() {
    console.log('Cancelled');
  }
}
```

---

## 🔄 Lifecycle Hooks

### Hooks Disponibles

| Hook | Quand | Usage |
|------|-------|-------|
| `ngOnInit` | 1x après création | Initialisation, API calls |
| `ngOnChanges` | À chaque @Input change | Réagir aux inputs |
| `ngDoCheck` | À chaque change detection | Custom change detection |
| `ngAfterViewInit` | 1x après view initialisée | Accès ViewChild/DOM |
| `ngAfterViewChecked` | Après chaque view check | Rarement utilisé |
| `ngOnDestroy` | Avant destruction | Cleanup, unsubscribe |

### Exemple Complet

```typescript
import { 
  Component, 
  OnInit, 
  OnChanges, 
  OnDestroy, 
  AfterViewInit,
  SimpleChanges,
  ViewChild,
  ElementRef,
  input,
  DestroyRef,
  inject
} from '@angular/core';
import { Subject, interval, takeUntil } from 'rxjs';

@Component({
  selector: 'app-lifecycle-demo',
  standalone: true,
  template: `
    <div #container>
      <p>User: {{ userId() }}</p>
      <p>Tick: {{ tick }}</p>
    </div>
  `
})
export class LifecycleDemoComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  // Modern DestroyRef (Angular 16+)
  private destroyRef = inject(DestroyRef);
  
  // Input
  userId = input.required<string>();
  
  // ViewChild
  @ViewChild('container') container!: ElementRef;
  
  // State
  tick = 0;
  private destroy$ = new Subject<void>();
  
  // 1️⃣ ngOnChanges - Appelé AVANT ngOnInit
  ngOnChanges(changes: SimpleChanges): void {
    console.log('ngOnChanges', changes);
    
    if (changes['userId']) {
      const current = changes['userId'].currentValue;
      const previous = changes['userId'].previousValue;
      console.log(`userId changed from ${previous} to ${current}`);
    }
  }
  
  // 2️⃣ ngOnInit - Initialisation
  ngOnInit(): void {
    console.log('ngOnInit');
    
    // API call
    this.loadUserData();
    
    // Subscribe to interval
    interval(1000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => this.tick = value);
      
    // Alternative moderne avec DestroyRef
    this.destroyRef.onDestroy(() => {
      console.log('Component destroyed (via DestroyRef)');
    });
  }
  
  // 3️⃣ ngAfterViewInit - Accès au DOM
  ngAfterViewInit(): void {
    console.log('ngAfterViewInit');
    console.log('Container width:', this.container.nativeElement.offsetWidth);
    
    // ⚠️ Attention: Pas de changement de state ici sans setTimeout
    // this.someState = 'value'; // ❌ ExpressionChangedAfterItHasBeenCheckedError
    
    // ✅ OK avec setTimeout
    setTimeout(() => {
      // this.someState = 'value';
    });
  }
  
  // 4️⃣ ngOnDestroy - Cleanup
  ngOnDestroy(): void {
    console.log('ngOnDestroy');
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  private loadUserData(): void {
    console.log('Loading user:', this.userId());
  }
}
```

### DestroyRef - Alternative Moderne (Angular 16+)

**Avant:**
```typescript
// ❌ Old way
export class Component implements OnDestroy {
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
}
```

**Maintenant:**
```typescript
// ✅ New way
export class Component {
  private destroyRef = inject(DestroyRef);
  
  ngOnInit() {
    this.service.getData()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }
  
  // Pas besoin de ngOnDestroy !
}
```

---

## ⚡ Change Detection

### Stratégies

| Stratégie | Quand | Performance |
|-----------|-------|-------------|
| `Default` | À chaque événement | 🐢 Lent |
| `OnPush` | Inputs changent OU événement dans component | 🚀 Rapide |

### OnPush - Best Practice

```typescript
import { Component, ChangeDetectionStrategy, input } from '@angular/core';

@Component({
  selector: 'app-user-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush, // 🚀
  template: `
    <ul>
      @for (user of users(); track user.id) {
        <li>{{ user.name }}</li>
      }
    </ul>
  `
})
export class UserListComponent {
  users = input.required<User[]>();
}
```

**Change detection se déclenche quand:**
1. ✅ Input reference change: `users = [...newUsers]`
2. ✅ Événement dans le template: `(click)="..."`
3. ✅ async pipe reçoit nouvelle valeur
4. ✅ Signal change (avec Signals)
5. ❌ Mutation interne: `users[0].name = 'New'` (OnPush ne détecte PAS)

### Forcer Change Detection

```typescript
import { Component, ChangeDetectorRef, inject } from '@angular/core';

@Component({
  selector: 'app-manual-cd',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ManualCDComponent {
  private cdr = inject(ChangeDetectorRef);
  
  data = { count: 0 };
  
  increment() {
    // ❌ OnPush ne détecte pas cette mutation
    this.data.count++;
    
    // ✅ Force la détection
    this.cdr.markForCheck();
  }
  
  // 🎯 Meilleure solution: Créer nouvelle référence
  incrementBetter() {
    this.data = { count: this.data.count + 1 };
    // OnPush détecte automatiquement !
  }
}
```

---

## 🎨 Templates Avancés

### Control Flow (@if, @for, @switch) - Angular 17+

**Ancien:**
```html
<!-- ❌ Old way -->
<div *ngIf="user">{{ user.name }}</div>
<div *ngFor="let item of items; trackBy: trackById">{{ item }}</div>
<div [ngSwitch]="role">
  <div *ngSwitchCase="'admin'">Admin</div>
  <div *ngSwitchDefault>User</div>
</div>
```

**Nouveau:**
```html
<!-- ✅ New way -->
@if (user()) {
  <div>{{ user().name }}</div>
} @else {
  <div>No user</div>
}

@for (item of items(); track item.id) {
  <div>{{ item.name }}</div>
} @empty {
  <div>No items</div>
}

@switch (role()) {
  @case ('admin') {
    <div>Admin Panel</div>
  }
  @case ('moderator') {
    <div>Moderator Tools</div>
  }
  @default {
    <div>User View</div>
  }
}
```

### ng-template & ViewContainerRef

```typescript
import { Component, ViewChild, ViewContainerRef, TemplateRef, AfterViewInit } from '@angular/core';

@Component({
  selector: 'app-dynamic',
  standalone: true,
  template: `
    <div #container></div>
    
    <ng-template #userTemplate let-user>
      <div class="user">{{ user.name }}</div>
    </ng-template>
  `
})
export class DynamicComponent implements AfterViewInit {
  @ViewChild('container', { read: ViewContainerRef }) 
  container!: ViewContainerRef;
  
  @ViewChild('userTemplate') 
  userTemplate!: TemplateRef<any>;
  
  ngAfterViewInit() {
    // Créer vue dynamiquement
    const view = this.container.createEmbeddedView(this.userTemplate, {
      $implicit: { name: 'John' }
    });
  }
}
```

---

## 🏗️ Patterns de Composants

### 1. Smart vs Presentational (Déjà vu dans Common_Patterns.md)

### 2. Component Composition

```typescript
// parent.component.ts
@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [UserHeaderComponent, UserStatsComponent, UserPhotosComponent],
  template: `
    <div class="profile">
      <app-user-header [user]="user()" />
      <app-user-stats [stats]="userStats()" />
      <app-user-photos [photos]="user().photos" />
    </div>
  `
})
export class UserProfileComponent {
  user = input.required<User>();
  userStats = computed(() => ({
    likes: this.user().likedMembers?.length || 0,
    photos: this.user().photos?.length || 0
  }));
}
```

### 3. Content Projection (ng-content)

```typescript
// card.component.ts
@Component({
  selector: 'app-card',
  standalone: true,
  template: `
    <div class="card">
      <div class="card-header">
        <ng-content select="[header]"></ng-content>
      </div>
      <div class="card-body">
        <ng-content></ng-content>
      </div>
      <div class="card-footer">
        <ng-content select="[footer]"></ng-content>
      </div>
    </div>
  `
})
export class CardComponent {}
```

**Usage:**
```html
<app-card>
  <h2 header>User Profile</h2>
  <p>This is the main content</p>
  <button footer>Save</button>
</app-card>
```

---

## ✅ Checklist Composant

### Architecture
- [ ] Composant standalone avec `standalone: true`
- [ ] Change detection `OnPush`
- [ ] Imports minimal (seulement ce qui est utilisé)
- [ ] Pas de logique métier (déléguer au service)

### Inputs/Outputs
- [ ] Utiliser `input()` au lieu de `@Input()`
- [ ] Utiliser `input.required()` pour inputs obligatoires
- [ ] Utiliser `output()` au lieu de `@Output()`
- [ ] Validation des inputs si nécessaire

### Signals
- [ ] Préférer Signals aux Observables pour l'état local
- [ ] Utiliser `computed()` pour valeurs dérivées
- [ ] `effect()` uniquement pour side effects

### Performance
- [ ] `track` dans `@for` (trackBy function)
- [ ] OnPush change detection
- [ ] Pas de fonctions dans templates
- [ ] Lazy loading pour routes

### Accessibilité
- [ ] ARIA labels sur éléments interactifs
- [ ] `alt` text sur images
- [ ] Navigation clavier fonctionnelle
- [ ] Contrastes respectés (WCAG AA)

### Tests
- [ ] Tests unitaires >80% coverage
- [ ] Tests des inputs/outputs
- [ ] Tests des computed signals
- [ ] Tests d'intégration si composant complexe

---

## 📚 Références

- **KB:** `07_PATTERNS_RECIPES/Common_Patterns.md` - Patterns réutilisables
- **KB:** `03_REACTIVE_PROGRAMMING/Signals.md` - Signals en détail
- **KB:** `04_QUALITY_TESTING/TDD_Methodology.md` - Tests composants
- **Repo:** TryCatchLearn/DatingApp - Exemples réels

---

**Les composants standalone + Signals sont le futur d'Angular ! 🚀**
