# Signal Store Pattern (Angular)

> Un store minimaliste basé sur Signals: state, selectors, effects, persistence.

---
## 1. Contrat
- State immuable (structuré)
- Selectors: computed() dérivés
- Effects: effets IO (HTTP, sync)
- Persistence: hydrater/sauvegarder optionnellement

---
## 2. API Minimaliste
```ts
export type Updater<S> = (state: S) => S;
export interface Store<S> {
  state: Signal<S>;
  patch(update: Partial<S> | Updater<S>): void;
  reset(): void;
}
```

---
## 3. Exemple TodoStore
```ts
import { signal, computed, effect } from '@angular/core';

interface Todo { id: string; title: string; done: boolean; pending?: boolean; }
interface State { items: Todo[]; filter: 'all'|'open'|'done'; version: number; }

export class TodoStore {
  private readonly _state = signal<State>({ items: [], filter: 'all', version: 1 });
  readonly state = this._state.asReadonly();

  readonly open = computed(() => this.state().items.filter(t => !t.done));
  readonly done = computed(() => this.state().items.filter(t => t.done));
  readonly visible = computed(() => {
    const s = this.state();
    if (s.filter === 'open') return s.items.filter(t => !t.done);
    if (s.filter === 'done') return s.items.filter(t => t.done);
    return s.items;
  });

  patch(u: Partial<State> | ((s: State) => State)) {
    this._state.update(s => typeof u === 'function' ? (u as any)(s) : ({ ...s, ...u }));
  }

  reset() { this._state.set({ items: [], filter: 'all', version: 1 }); }

  add(title: string) {
    const todo: Todo = { id: crypto.randomUUID(), title, done: false, pending: true };
    this.patch(s => ({ ...s, items: [...s.items, todo] }));
    // Effect: HTTP + clear pending on success
    this.save(todo).then(() => this.markSynced(todo.id)).catch(() => this.rollback(todo.id));
  }

  private markSynced(id: string) {
    this.patch(s => ({ ...s, items: s.items.map(t => t.id === id ? { ...t, pending: false } : t) }));
  }

  private rollback(id: string) {
    this.patch(s => ({ ...s, items: s.items.filter(t => t.id !== id) }));
  }

  private async save(todo: Todo) {
    // placeholder: POST /api/todos
  }
}
```

---
## 4. Persistence (Hydrate)
```ts
const KEY = 'todo-state-v1';

export function persist(store: TodoStore) {
  effect(() => localStorage.setItem(KEY, JSON.stringify(store.state())));
}

export function hydrate(store: TodoStore) {
  const raw = localStorage.getItem(KEY);
  if (raw) store.patch(JSON.parse(raw));
}
```

---
## 5. Composition & Facade
- Les stores restent locaux par domaine
- Exposer une Facade pour lier UI/HTTP
- Eviter mega-store global

---
## 6. Tests
- Tester patch/reset/derived selectors
- Mocker IO dans effects
- Mesurer absence de glitchs (no extra renders)

---
## 7. Extensions utiles
- History/Undo (pile snapshots)
- Entity adapters (normalize by id)
- Queue offline (voir Offline_First_Optimistic)
