# 🔄 Migration Guides — AngularJS → Angular | Zones → Zoneless

> Guides pas-à-pas pour migrations majeures (legacy upgrade, zoneless adoption).

---

## 1. Migration AngularJS (1.x) → Angular (18+)

### Stratégie: Hybrid App (ngUpgrade)

#### Phase 1: Setup Hybrid

```bash
npm install @angular/upgrade
```

```typescript
// main.ts
import { UpgradeModule } from '@angular/upgrade/static';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

@NgModule({
  imports: [
    BrowserModule,
    UpgradeModule,
    // Vos modules Angular
  ]
})
export class AppModule {
  constructor(private upgrade: UpgradeModule) {}
  
  ngDoBootstrap() {
    this.upgrade.bootstrap(document.body, ['myAngularJsApp'], { strictDi: true });
  }
}

platformBrowserDynamic().bootstrapModule(AppModule);
```

#### Phase 2: Downgrade Angular Components

```typescript
// Angular → AngularJS
import { downgradeComponent } from '@angular/upgrade/static';

@Component({
  selector: 'app-user-profile',
  template: `<h1>{{ user.name }}</h1>`
})
export class UserProfileComponent {
  @Input() user: User;
}

// Dans AngularJS module
angular.module('myApp').directive(
  'appUserProfile',
  downgradeComponent({ component: UserProfileComponent })
);
```

```html
<!-- Usage dans template AngularJS -->
<app-user-profile [user]="$ctrl.currentUser"></app-user-profile>
```

#### Phase 3: Upgrade AngularJS Services

```typescript
// AngularJS → Angular
import { Inject } from '@angular/core';

@Injectable()
export class UserService {
  constructor(@Inject('legacyUserService') private legacy: any) {}
  
  getUser(id: string) {
    return this.legacy.getUser(id); // Appel legacy
  }
}

// Provider
{
  provide: 'legacyUserService',
  useFactory: (i: any) => i.get('UserService'),
  deps: ['$injector']
}
```

#### Phase 4: Migration Incrémentale

1. **Identifier composants à migrer** (leaf components en priorité)
2. **Créer Angular component** + downgrade
3. **Tester hybrid** (E2E coverage)
4. **Supprimer AngularJS directive** progressivement
5. **Répéter** jusqu'à 100% Angular
6. **Supprimer ngUpgrade** et AngularJS deps

---

## 2. Migration Zones → Zoneless

### Étape 1: Activer Zoneless Experimental

```typescript
// main.ts (Angular 18+)
import { provideExperimentalZonelessChangeDetection } from '@angular/core';

bootstrapApplication(AppComponent, {
  providers: [
    provideExperimentalZonelessChangeDetection()
  ]
});
```

### Étape 2: Remplacer Patterns Zone-dependent

#### Before (Zones)

```typescript
export class UserComponent {
  users: User[] = [];
  
  ngOnInit() {
    this.http.get<User[]>('/api/users').subscribe(data => {
      this.users = data; // ✅ Auto-détecté par Zone.js
    });
  }
}
```

#### After (Zoneless + Signals)

```typescript
export class UserComponent {
  private http = inject(HttpClient);
  
  users = toSignal(
    this.http.get<User[]>('/api/users'),
    { initialValue: [] }
  ); // ✅ Reactive automatique
}
```

```html
<!-- Template -->
<div *ngFor="let user of users()">{{ user.name }}</div>
```

### Étape 3: Migrer Event Handlers

#### Before

```typescript
onClick() {
  this.count++; // ✅ Zone détecte le click
}
```

#### After (manuel ChangeDetectorRef)

```typescript
private cdr = inject(ChangeDetectorRef);

onClick() {
  this.count++;
  this.cdr.markForCheck(); // ⚠️ Nécessaire en zoneless
}
```

#### Better: Signal-based

```typescript
count = signal(0);

onClick() {
  this.count.update(c => c + 1); // ✅ Auto-reactive
}
```

### Étape 4: Audit Third-party Libs

```typescript
// Libs qui triggent Zone.js:
// - setTimeout/setInterval global
// - XMLHttpRequest direct
// - WebSocket sans wrapper

// Solution: Wrapper avec Signals
export class WebSocketService {
  messages = signal<Message[]>([]);
  
  connect(url: string) {
    const ws = new WebSocket(url);
    ws.onmessage = (event) => {
      this.messages.update(msgs => [...msgs, JSON.parse(event.data)]);
      // ✅ Signal déclenche CD automatiquement
    };
  }
}
```

### Étape 5: Migration Checklist

- [ ] `provideExperimentalZonelessChangeDetection()` activé
- [ ] HttpClient → `toSignal()` ou `AsyncPipe`
- [ ] `ngOnInit` side-effects → `effect()` ou computed
- [ ] Event handlers → Signals
- [ ] Supprimer `zone.js` polyfill de `polyfills.ts`
- [ ] Tests E2E passent (vérifier CD)
- [ ] OnPush strategy gardée (performance)

---

## 3. Migration Class Components → Functional

#### Before (Class)

```typescript
@Component({...})
export class UserComponent implements OnInit {
  constructor(
    private http: HttpClient,
    private router: Router
  ) {}
  
  ngOnInit() {
    this.loadUsers();
  }
  
  loadUsers() {
    this.http.get('/users').subscribe(...)
  }
}
```

#### After (Functional + inject())

```typescript
@Component({...})
export class UserComponent {
  private http = inject(HttpClient);
  private router = inject(Router);
  
  users = toSignal(this.http.get<User[]>('/users'));
  
  constructor() {
    // Lifecycle hooks via effect()
    effect(() => {
      console.log('Users loaded:', this.users());
    });
  }
}
```

---

## 4. Migration Modules → Standalone

```bash
# Auto-migration schematic
ng generate @angular/core:standalone
```

#### Before

```typescript
@NgModule({
  declarations: [UserComponent],
  imports: [CommonModule, HttpClientModule],
  exports: [UserComponent]
})
export class UserModule {}
```

#### After

```typescript
@Component({
  selector: 'app-user',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './user.component.html'
})
export class UserComponent {}
```

---

## 5. Rollback Plan (Zoneless)

Si régression détectée:

1. **Réactiver Zone.js**
```typescript
// main.ts
import 'zone.js'; // Réimporter
bootstrapApplication(AppComponent); // Supprimer provideExperimental...
```

2. **Feature flag** (rollout progressif)
```typescript
const isZoneless = environment.features.zoneless && Math.random() < 0.1; // 10% users

if (isZoneless) {
  providers.push(provideExperimentalZonelessChangeDetection());
}
```

---

## Checklist Migration

- [ ] Plan de migration défini (phases)
- [ ] Feature flag pour rollout progressif
- [ ] Tests E2E coverage >= 80%
- [ ] Monitoring CD performance (flamegraph)
- [ ] Rollback plan documenté
- [ ] Team training (Signals, zoneless patterns)

---

## Liens

- ngUpgrade Guide: https://angular.io/guide/upgrade
- Zoneless Experimental: https://angular.dev/guide/experimental/zoneless
- Standalone Migration: https://angular.io/guide/standalone-migration

**Réf KB:** `02_CORE_FEATURES/Signals_Avances.md`, `12_DEVELOPER_EXPERIENCE/Refactoring_Playbook.md`.
