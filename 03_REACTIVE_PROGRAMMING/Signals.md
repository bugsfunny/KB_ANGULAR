# Angular Signals - Guide Complet

> Objectif: Comprendre signal(), computed(), effect(), interop RxJS, patterns et pièges

---

## Sommaire
- Concepts et API
- computed et memoization
- effect et side effects
- Interop RxJS (toSignal, toObservable)
- Data fetching avec Signals
- State local vs global
- Bonnes pratiques et pièges

---

## Concepts et API

```ts
import { signal, computed, effect } from '@angular/core';

const count = signal(0);
const doubled = computed(() => count() * 2);

const log = effect(() => {
  console.log('count:', count(), 'doubled:', doubled());
});

count.set(1); // effect déclenché
```

- signal<T>(initial): état observable synchronement
- computed(() => expr): calcul dérivé, cache/memo
- effect(() => { ... }): effet secondaire déclenché sur lecture de signals

---

## Interop RxJS

```ts
import { toSignal, toObservable } from '@angular/core/rxjs-interop';

// Stream HTTP → Signal
users = toSignal(this.http.get<User[]>('/api/members'), { initialValue: [] });

// Signal → Observable
selectedId = signal<string | null>(null);
selectedId$ = toObservable(this.selectedId);
```

Patrons utiles:
- toSignal(http$) pour templating sans async pipe
- toObservable(signal) pour composer avec RxJS operators

---

## Data Fetching avec Signals

```ts
@Component({ ... })
export class MemberListComponent {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  query = signal('');
  page = signal(1);

  members = resource({
    request: () => ({ q: this.query(), page: this.page() }),
    loader: ({ request }) => this.http.get<Member[]>(`${this.baseUrl}members`, { params: request }),
  });
}
```

Dans le template:
```html
@if (members.isLoading()) { <p>Loading...</p> }
@else if (members.error()) { <p>Error</p> }
@else { @for (m of members.value(); track m.id) { <div>{{ m.displayName }}</div> } }
```

---

## State local vs global

- Signals: parfait pour l’état local de composant
- Service with Signals: petit state global (ex: UI, filtres)
- NgRx/ComponentStore: domaines complexes, effets, re-jeu, devtools

---

## Bonnes pratiques

- Préférer computed pour dérivés; ne pas recalculer manuellement
- Pas de side effects dans computed (lire/écrire uniquement)
- Nettoyer les subscriptions si utilisation conjointe RxJS
- Utiliser OnPush; Signals déclenchent finement CD

Pièges:
- Ne pas appeler set() dans effect synchronement en boucle
- Ne pas muter les objets; créer nouvelles références
- Attention aux lectures conditionnelles dans effect

---

## Exemple complet: Cart avec Signals

```ts
export class CartService {
  items = signal<Item[]>([]);
  total = computed(() => this.items().reduce((s, i) => s + i.price * i.qty, 0));

  add(item: Item) { this.items.update(list => [...list, item]); }
  remove(id: string) { this.items.update(list => list.filter(i => i.id !== id)); }
  clear() { this.items.set([]); }
}
```

Tests:
```ts
it('updates total when items change', () => {
  const s = new CartService();
  s.add({ id: '1', price: 10, qty: 2 });
  expect(s.total()).toBe(20);
});
```
