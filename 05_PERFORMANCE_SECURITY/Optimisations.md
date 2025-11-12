# Optimisations de Performance Angular

> Objectif: Obtenir une UI fluide et scalable avec des techniques mesurables et reproductibles

---

## Mesurer avant d’optimiser

- Angular DevTools: Profiler, Change Detection
- Chrome DevTools: Performance, Lighthouse
- Web Vitals: LCP, FID/INP, CLS, TTFB
- KPIs cibles:
  - LCP < 2.5s (mobile)
  - INP < 200ms
  - CLS < 0.1

---

## Change Detection

### OnPush partout (par défaut)
```ts
@Component({ changeDetection: ChangeDetectionStrategy.OnPush })
export class AnyComponent {}
```

Effets:
- Détecte uniquement quand: inputs changent, event handler, async pipe, signal()
- Éviter les mutations: recréer des références

### track dans @for (Angular 17+)
```html
@for (item of items(); track item.id) {
  <app-row [item]="item" />
}
```

### Memoization avec computed()
```ts
total = computed(() => this.items().reduce((s, i) => s + i.price, 0));
```

---

## RxJS: Patterns performants

- Éviter mergeMap si annulation souhaitée → switchMap
- shareReplay({bufferSize:1, refCount:true}) pour éviter les requêtes multiples
- debounceTime pour limiter la charge backend
- distinctUntilChanged pour éviter rerenders inutiles

```ts
results$ = term$.pipe(
  debounceTime(300),
  distinctUntilChanged(),
  switchMap(t => this.http.get(...)),
  shareReplay({ bufferSize: 1, refCount: true })
);
```

---

## Rendering & Template

- Pas de fonctions lourdes dans le template: calculer en TS
- Eviter *ngFor sur grosses listes → Virtual Scroll (CDK)

```html
<cdk-virtual-scroll-viewport itemSize="48" class="list">
  <div *cdkVirtualFor="let item of items">{{ item.name }}</div>
</cdk-virtual-scroll-viewport>
```

- Skeleton loaders plutôt que spinners
- Eviter les images non optimisées: ngOptimizedImage

```html
<img ngSrc="/assets/photo.jpg" width="600" height="400" priority />
```

---

## Network & Bundles

- Split par routes (lazy loaded standalone components)
- PreloadingStrategy personnalisée pour routes critiques
- Polyfills only-if-needed
- Compression: Gzip + Brotli (serveur)
- HTTP/2, HTTP/3 si possible

---

## SSR & Hydration

- Angular Universal pour LCP
- Hydration pour réactivité post-rendu

Checklist SSR:
- [ ] Pas d’accès direct à window/document côté serveur
- [ ] Guards compatibles SSR
- [ ] Pré-rendu des pages marketing/SEO

---

## Images & Assets

- Formats modernes: WebP/AVIF
- Responsive images (srcset, sizes)
- Lazy-loading: loading="lazy"

---

## Performances backend (impact front)

- Pagination côté serveur (limiter payload)
- ETag/Cache-Control pour statiques
- Index BDD sur colonnes filtrées/triées

---

## Checklists rapides

### Par composant
- [ ] OnPush activé
- [ ] Pas de mutation
- [ ] @for avec track
- [ ] Pas de fonction lourde dans le template
- [ ] Signals/computed pour dérivés

### Par feature
- [ ] Lazy load
- [ ] Data partagée via shareReplay
- [ ] Virtual scroll si >1000 items
- [ ] Debounce sur filtres/recherche

### Global
- [ ] SSR/Hydration pour pages critiques
- [ ] Images optimisées (ngOptimizedImage)
- [ ] Compression et HTTP/2
- [ ] Monitoring Web Vitals
