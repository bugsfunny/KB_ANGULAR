# 🏗️ Plugin Architecture Dynamique — Angular + Lazy Loaded Extensions

> Charger des modules ou composants tiers à runtime via API distante.

---

## 1. Architecture Pattern

```
┌─────────────┐
│  Core App   │
├─────────────┤
│ Plugin Host │──┐
└─────────────┘  │
                 ├─→ Plugin A (lazy loaded)
                 ├─→ Plugin B (remote bundle)
                 └─→ Plugin C (iframe sandbox)
```

---

## 2. Plugin Manifest (API)

```json
// GET /api/plugins
[
  {
    "id": "analytics",
    "name": "Analytics Dashboard",
    "version": "1.2.0",
    "url": "https://cdn.example.com/plugins/analytics.js",
    "component": "AnalyticsDashboardComponent",
    "permissions": ["read:analytics"],
    "routes": [
      { "path": "analytics", "outlet": "plugin" }
    ]
  }
]
```

---

## 3. Dynamic Component Loader

```typescript
// plugin-loader.service.ts
@Injectable({ providedIn: 'root' })
export class PluginLoaderService {
  private compiler = inject(Compiler);
  private http = inject(HttpClient);
  
  async loadPlugin(config: PluginConfig): Promise<Type<any>> {
    // 1. Fetch remote bundle
    const scriptUrl = config.url;
    await this.loadScript(scriptUrl);
    
    // 2. Récupérer le module du global scope
    const moduleFactory = (window as any)[config.module];
    
    // 3. Compiler et retourner le composant
    const moduleRef = await this.compiler.compileModuleAsync(moduleFactory);
    const componentFactory = moduleRef.instance.getComponent();
    
    return componentFactory;
  }
  
  private loadScript(url: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.onload = () => resolve();
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }
}
```

---

## 4. Plugin Host Component

```typescript
@Component({
  selector: 'app-plugin-host',
  template: `
    <ng-container #pluginContainer></ng-container>
  `,
  standalone: true
})
export class PluginHostComponent implements OnInit {
  @ViewChild('pluginContainer', { read: ViewContainerRef })
  container!: ViewContainerRef;
  
  private loader = inject(PluginLoaderService);
  
  async ngOnInit() {
    const plugins = await this.loader.getPlugins();
    
    for (const plugin of plugins) {
      const component = await this.loader.loadPlugin(plugin);
      this.container.createComponent(component);
    }
  }
}
```

---

## 5. Module Federation (Alternative)

```javascript
// webpack.config.js (Plugin Remote)
module.exports = {
  output: { publicPath: 'https://cdn.example.com/analytics/' },
  plugins: [
    new ModuleFederationPlugin({
      name: 'analytics',
      filename: 'remoteEntry.js',
      exposes: {
        './DashboardComponent': './src/app/dashboard.component.ts'
      },
      shared: ['@angular/core', '@angular/common']
    })
  ]
};
```

```typescript
// Host app
import { loadRemoteModule } from '@angular-architects/module-federation';

async loadAnalyticsPlugin() {
  const m = await loadRemoteModule({
    remoteEntry: 'https://cdn.example.com/analytics/remoteEntry.js',
    remoteName: 'analytics',
    exposedModule: './DashboardComponent'
  });
  
  this.container.createComponent(m.DashboardComponent);
}
```

---

## 6. Sandbox (iframe)

```typescript
@Component({
  selector: 'app-plugin-sandbox',
  template: `
    <iframe 
      [src]="pluginUrl | safe" 
      sandbox="allow-scripts allow-same-origin"
      (message)="onMessage($event)">
    </iframe>
  `,
  standalone: true
})
export class PluginSandboxComponent {
  pluginUrl = 'https://cdn.example.com/untrusted-plugin/';
  
  onMessage(event: MessageEvent) {
    if (event.origin === 'https://cdn.example.com') {
      console.log('Plugin message:', event.data);
    }
  }
}
```

---

## 7. Permission System

```typescript
@Injectable({ providedIn: 'root' })
export class PluginPermissionService {
  private grantedPermissions = new Map<string, string[]>();
  
  grantPermission(pluginId: string, permission: string): void {
    const perms = this.grantedPermissions.get(pluginId) || [];
    this.grantedPermissions.set(pluginId, [...perms, permission]);
  }
  
  hasPermission(pluginId: string, permission: string): boolean {
    return this.grantedPermissions.get(pluginId)?.includes(permission) ?? false;
  }
}
```

---

## 8. Plugin API (Host ↔ Plugin)

```typescript
// Host expose API
export interface PluginAPI {
  notify(message: string): void;
  navigate(path: string): void;
  getData<T>(key: string): T;
}

(window as any).HostAPI = {
  notify: (msg: string) => this.snackBar.open(msg),
  navigate: (path: string) => this.router.navigate([path]),
  getData: <T,>(key: string) => this.store.selectSignal(key)()
};
```

```typescript
// Plugin utilise API
const hostAPI = (window as any).HostAPI;
hostAPI.notify('Plugin loaded successfully');
const user = hostAPI.getData('currentUser');
```

---

## Checklist

- [ ] Manifest API (liste des plugins disponibles)
- [ ] Dynamic loader (script injection ou Module Federation)
- [ ] Permission system (ACL par plugin)
- [ ] Sandbox pour plugins non-fiables (iframe)
- [ ] Host API exposée (notify, navigate, getData)
- [ ] Versioning (compatibilité host ↔ plugin)
- [ ] Fallback si plugin fail (ErrorBoundary)

---

## Liens

- Module Federation: https://www.angulararchitects.io/en/aktuelles/the-microfrontend-revolution-module-federation-in-webpack-5/
- Dynamic Components: https://angular.io/guide/dynamic-component-loader

**Réf KB:** `11_ADVANCED_ARCHITECTURE/Micro_Frontends_Module_Federation.md`, `02_CORE_FEATURES/Components_Avances.md`.
