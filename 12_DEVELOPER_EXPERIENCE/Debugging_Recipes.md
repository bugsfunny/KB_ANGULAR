# 🔧 Debugging Recipes — Chrome/Angular DevTools + RxJS

> Techniques debug production-grade : Chrome DevTools, Angular DevTools, RxJS spy.

---

## 1. Chrome DevTools

### Sources + Breakpoints
```typescript
// Component
export class UserComponent {
  loadUsers(): void {
    debugger; // Force breakpoint
    this.http.get('/api/users').subscribe(...)
  }
}
```

### Conditional breakpoints
1. Clic droit ligne → Add conditional breakpoint
2. Condition: `userId === 123`

### Logpoints (no code change)
1. Clic droit ligne → Add logpoint
2. Message: `User loaded: {user.name}`

---

## 2. Angular DevTools

### Installation
Chrome Web Store: "Angular DevTools"

### Features
- **Component tree:** Inspect props, outputs, change detection
- **Profiler:** Detect slow components (OnPush violations)
- **Injector tree:** Debug DI issues

### Profiler usage
1. Ouvrir Angular DevTools
2. Profiler tab → Start recording
3. Interagir avec app
4. Stop → analyser flame graph

---

## 3. RxJS Debugging

### tap() operator
```typescript
this.http.get('/api/users').pipe(
  tap(users => console.log('Users fetched:', users)),
  tap(() => console.log('Before map')),
  map(users => users.filter(u => u.active)),
  tap(filtered => console.log('After filter:', filtered)),
).subscribe();
```

### rxjs-spy (advanced)
```bash
npm install rxjs-spy
```

```typescript
// main.ts
import { create } from 'rxjs-spy';
const spy = create();

// Tag observables
this.users$ = this.http.get('/api/users').pipe(
  tag('users-http-call')
);

// Console
spy.show('users-http-call'); // Log emissions
spy.log('users-http-call');  // Structured log
spy.pause('users-http-call'); // Pause emissions
```

---

## 4. Network Debugging

### Throttling (simulate slow 3G)
1. Chrome DevTools → Network
2. Throttling: "Slow 3G"

### Block requests
1. Network → Filter → Request blocking
2. Add pattern: `*/analytics/*`

---

## 5. Memory Leaks

### Heap snapshot
1. Performance → Memory
2. Take heap snapshot
3. Interact with app
4. Take 2nd snapshot
5. Compare → identifier leaks

### Detached DOM nodes
Filter heap snapshot: "Detached"

---

## 6. Errors Production

### Sentry breadcrumbs
```typescript
import * as Sentry from '@sentry/angular';

Sentry.addBreadcrumb({
  message: 'User clicked button',
  category: 'ui',
  level: 'info',
});
```

### Source maps
```bash
# Upload source maps to Sentry
sentry-cli releases files VERSION upload-sourcemaps dist/
```

---

## 7. Change Detection Debug

### Visualiser CD cycles
```typescript
import { ApplicationRef } from '@angular/core';

const appRef = inject(ApplicationRef);
appRef.tick = () => {
  console.log('Change detection triggered');
  (appRef as any)._tick();
};
```

### NgZone debug
```typescript
import { NgZone } from '@angular/core';

const zone = inject(NgZone);
zone.onStable.subscribe(() => console.log('Zone stable'));
```

---

## Checklist

- [ ] Breakpoints conditionnels maîtrisés
- [ ] Angular DevTools profiler utilisé
- [ ] RxJS tap() pour log pipelines
- [ ] Sentry breadcrumbs en prod
- [ ] Heap snapshots pour memory leaks

---

**Réf KB:** `03_REACTIVE_PROGRAMMING/RxJS_Patterns.md`, `06_PRODUCTION/Observability_Advanced.md`.
