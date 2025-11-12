# 🧩 Micro-Frontends — Module Federation Angular

> Architecture distribuée : équipes autonomes, déploiements indépendants, partage de code.

---

## Vue d'ensemble

**Micro-frontends =** Application découpée en modules frontend indépendants, déployables séparément, intégrés à runtime.

### Avantages
- Équipes autonomes (domain ownership)
- Déploiements découplés
- Stack tech hétérogène possible (Angular + React + Vue)
- Scalabilité organisationnelle

### Trade-offs
- Complexité orchestration
- Duplication dépendances (bundle size)
- Routing complexe
- Shared state délicat

---

## 1. Module Federation (Webpack 5)

### Architecture

```
┌─────────────────────────────────────────┐
│ Shell App (Host)                        │
│ ├─ Router                               │
│ ├─ Auth                                 │
│ └─ Layout                               │
└─────────────────────────────────────────┘
         ↓ Charge dynamiquement
┌──────────────┬──────────────┬──────────┐
│ Dashboard    │ Orders       │ Admin    │
│ (Remote 1)   │ (Remote 2)   │ (Remote 3)│
│ Port 4201    │ Port 4202    │ Port 4203 │
└──────────────┴──────────────┴──────────┘
```

### Setup Webpack Module Federation

#### Installation
```bash
ng add @angular-architects/module-federation
```

#### Shell App (Host) — `webpack.config.js`
```javascript
const ModuleFederationPlugin = require("webpack/lib/container/ModuleFederationPlugin");
const mf = require("@angular-architects/module-federation/webpack");
const path = require("path");

module.exports = {
  output: {
    uniqueName: "shell",
    publicPath: "auto"
  },
  optimization: {
    runtimeChunk: false
  },
  plugins: [
    new ModuleFederationPlugin({
      remotes: {
        dashboard: "dashboard@http://localhost:4201/remoteEntry.js",
        orders: "orders@http://localhost:4202/remoteEntry.js",
        admin: "admin@http://localhost:4203/remoteEntry.js",
      },
      shared: mf.share({
        "@angular/core": { singleton: true, strictVersion: true, requiredVersion: 'auto' },
        "@angular/common": { singleton: true, strictVersion: true, requiredVersion: 'auto' },
        "@angular/router": { singleton: true, strictVersion: true, requiredVersion: 'auto' },
      })
    }),
  ],
};
```

#### Remote App (ex: Dashboard) — `webpack.config.js`
```javascript
const ModuleFederationPlugin = require("webpack/lib/container/ModuleFederationPlugin");
const mf = require("@angular-architects/module-federation/webpack");

module.exports = {
  output: {
    uniqueName: "dashboard",
    publicPath: "auto"
  },
  optimization: {
    runtimeChunk: false
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "dashboard",
      filename: "remoteEntry.js",
      exposes: {
        './Module': './src/app/dashboard/dashboard.module.ts',
      },
      shared: mf.share({
        "@angular/core": { singleton: true, strictVersion: true, requiredVersion: 'auto' },
        "@angular/common": { singleton: true, strictVersion: true, requiredVersion: 'auto' },
        "@angular/router": { singleton: true, strictVersion: true, requiredVersion: 'auto' },
      })
    }),
  ],
};
```

### Routing dynamique (Shell)

```typescript
// app.routes.ts
import { loadRemoteModule } from '@angular-architects/module-federation';

export const routes: Routes = [
  {
    path: 'dashboard',
    loadChildren: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:4201/remoteEntry.js',
        exposedModule: './Module'
      }).then(m => m.DashboardModule)
  },
  {
    path: 'orders',
    loadChildren: () =>
      loadRemoteModule({
        type: 'module',
        remoteEntry: 'http://localhost:4202/remoteEntry.js',
        exposedModule: './Module'
      }).then(m => m.OrdersModule)
  },
];
```

---

## 2. Shared State (Cross-Micro-Frontend)

### Option 1: Custom Events (découplé)

**Remote émet:**
```typescript
// Dashboard micro-frontend
export class DashboardComponent {
  notifyShell(data: any): void {
    window.dispatchEvent(new CustomEvent('dashboard:action', { detail: data }));
  }
}
```

**Shell écoute:**
```typescript
// Shell app
export class ShellComponent implements OnInit {
  ngOnInit(): void {
    window.addEventListener('dashboard:action', (event: any) => {
      console.log('Received from dashboard:', event.detail);
    });
  }
}
```

### Option 2: Shared Service (singleton)

**Shared library (npm package ou monorepo):**
```typescript
// libs/shared-state/src/lib/auth.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' }) // Singleton cross-apps si shared correctly
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();
  
  login(user: User): void {
    this.userSubject.next(user);
  }
  
  logout(): void {
    this.userSubject.next(null);
  }
}
```

**Webpack shared config:**
```javascript
shared: {
  '@myorg/shared-state': { singleton: true, strictVersion: false },
}
```

### Option 3: State Management Distribué (NgRx Global Store)

**Shell expose store:**
```typescript
// Shell: main store
@Injectable({ providedIn: 'root' })
export class GlobalStore {
  private store = new BehaviorSubject<AppState>({});
  state$ = this.store.asObservable();
  
  dispatch(action: Action): void {
    // Reducer logic
  }
}

// Expose via window (communication cross-origin possible)
(window as any).__GLOBAL_STORE__ = inject(GlobalStore);
```

**Remote consomme:**
```typescript
// Dashboard
const globalStore = (window as any).__GLOBAL_STORE__;
globalStore.state$.subscribe(state => {
  // React to global state changes
});
```

---

## 3. Communication Patterns

### Parent → Child (Shell → Remote)

**Injection de config:**
```typescript
// Shell route avec data
{
  path: 'dashboard',
  loadChildren: () => loadRemoteModule(...),
  data: { tenantId: '123', theme: 'dark' }
}

// Remote récupère
export class DashboardComponent {
  private route = inject(ActivatedRoute);
  
  ngOnInit(): void {
    const tenantId = this.route.snapshot.data['tenantId'];
  }
}
```

### Child → Parent (Remote → Shell)

**Custom Events (recommandé, découplé):**
```typescript
// Remote
window.dispatchEvent(new CustomEvent('remote:navigate', { 
  detail: { path: '/orders/123' } 
}));

// Shell
window.addEventListener('remote:navigate', (e: any) => {
  this.router.navigate([e.detail.path]);
});
```

### Peer-to-Peer (Remote ↔ Remote)

**Via Shell proxy:**
```typescript
// Shell expose bus
export class EventBus {
  private bus = new Subject<AppEvent>();
  events$ = this.bus.asObservable();
  
  emit(event: AppEvent): void {
    this.bus.next(event);
  }
}

(window as any).__EVENT_BUS__ = inject(EventBus);

// Remote A
const bus = (window as any).__EVENT_BUS__;
bus.emit({ type: 'ORDER_CREATED', payload: {...} });

// Remote B
bus.events$.subscribe(event => {
  if (event.type === 'ORDER_CREATED') {
    // React
  }
});
```

---

## 4. Deployment

### CI/CD (indépendant par remote)

```yaml
# .github/workflows/dashboard.yml
name: Deploy Dashboard

on:
  push:
    paths:
      - 'apps/dashboard/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      
      - name: Build Dashboard
        run: |
          cd apps/dashboard
          npm ci
          npm run build:prod
      
      - name: Deploy to CDN
        run: |
          aws s3 sync dist/dashboard s3://mfe-dashboard/ --delete
          aws cloudfront create-invalidation --distribution-id XXX
```

### Versioning Remote Entries

**Stratégie 1: URL versionnée:**
```
https://cdn.example.com/dashboard/v1.2.3/remoteEntry.js
```

**Stratégie 2: Dynamic manifest:**
```typescript
// Shell récupère manifest
const manifest = await fetch('https://cdn.example.com/mfe-manifest.json').then(r => r.json());

// manifest.json
{
  "dashboard": "https://cdn.example.com/dashboard/v1.2.3/remoteEntry.js",
  "orders": "https://cdn.example.com/orders/v2.0.1/remoteEntry.js"
}

// Load dynamically
loadRemoteModule({
  remoteEntry: manifest.dashboard,
  exposedModule: './Module'
});
```

---

## 5. Bonnes Pratiques

### Do ✅
- **Version Angular alignée** sur tous micro-frontends (singleton shared).
- **Shared libs versionnées** (semantic versioning strict).
- **Error boundaries** (Remote fail → Shell affiche fallback).
- **Lazy load** remotes (ne pas charger tous au boot).
- **Monitoring distribué** (trace ID cross-remotes).

### Don't ❌
- **Coupling tight** (Remote accède directement à internals Shell).
- **Shared state mutable** (préférer events unidirectionnels).
- **Déploiements synchrones** (défait le bénéfice micro-frontends).
- **Duplication excessive** (shared libs trop lourdes → bundle bloat).

---

## 6. Alternatives Module Federation

### Iframe (old-school)
```html
<iframe src="https://dashboard.example.com" frameborder="0"></iframe>
```
✅ Isolation totale  
❌ Communication complexe (postMessage), SEO, UX

### Web Components (Angular Elements)
Voir: `11_ADVANCED_ARCHITECTURE/Web_Components_Angular_Elements.md`

---

## 7. Exemple Architecture Nx Monorepo

```
apps/
├── shell/           # Host app
├── dashboard-mfe/   # Remote 1
├── orders-mfe/      # Remote 2
└── admin-mfe/       # Remote 3

libs/
├── shared-ui/       # Composants communs
├── shared-state/    # Services state
└── shared-utils/    # Utilitaires

# nx.json
{
  "affected": {
    "defaultBase": "main"
  }
}

# Build only affected
nx affected:build --base=main
```

---

## 8. Checklist Déploiement

- [ ] Webpack Module Federation configuré (shell + remotes)
- [ ] Shared dependencies (Angular, RxJS) en singleton
- [ ] Routing dynamique testé (lazy load remotes)
- [ ] Communication cross-remotes définie (events/store)
- [ ] CI/CD indépendant par remote
- [ ] Versioning remoteEntry.js (manifest ou URL)
- [ ] Error handling (remote unavailable → fallback)
- [ ] Monitoring trace ID propagé (observability)

---

## Liens

- Module Federation: https://webpack.js.org/concepts/module-federation/
- Angular Architects: https://github.com/angular-architects/module-federation-plugin
- Nx Micro-Frontends: https://nx.dev/concepts/module-federation

**Réf KB:** `01_FONDAMENTAUX/Architecture_Scalable.md`, `11_ADVANCED_ARCHITECTURE/Web_Components_Angular_Elements.md`.
