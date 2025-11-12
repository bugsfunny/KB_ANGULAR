# Gestion d'État: Signals, NgRx, ComponentStore

> Objectif: Choisir et implémenter la bonne stratégie d’état selon la complexité

---

## Panorama

- Signals Service: simple, local/global léger
- NgRx Store: domaines complexes, effets, devtools, entités
- NgRx ComponentStore: state par feature, moins cérémonieux

---

## Choisir la bonne approche

| Contexte | Recommandation |
|----------|-----------------|
| UI local, préférences | Signals dans composant/service |
| CRUD simple | Signals Service + HttpClient |
| Domaine complexe, effets, offline | NgRx Store |
| Feature isolée avec effets | ComponentStore |

---

## Signals Store (Service)

```ts
@Injectable({ providedIn: 'root' })
export class MembersStore {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  members = signal<Member[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  load() {
    this.loading.set(true);
    this.http.get<Member[]>(`${this.baseUrl}members`).subscribe({
      next: data => this.members.set(data),
      error: err => this.error.set('Failed to load members'),
      complete: () => this.loading.set(false)
    });
  }
}
```

---

## NgRx Store (minimal)

```ts
// members.actions.ts
export const loadMembers = createAction('[Members] Load');
export const loadMembersSuccess = createAction('[Members] Load Success', props<{ members: Member[] }>());
export const loadMembersFailure = createAction('[Members] Load Failure');

// members.reducer.ts
export interface MembersState { members: Member[]; loading: boolean; }
const initialState: MembersState = { members: [], loading: false };
export const membersReducer = createReducer(initialState,
  on(loadMembers, state => ({ ...state, loading: true })),
  on(loadMembersSuccess, (state, { members }) => ({ ...state, members, loading: false })),
  on(loadMembersFailure, state => ({ ...state, loading: false }))
);

// members.effects.ts
@Injectable()
export class MembersEffects {
  load$ = createEffect(() => this.actions$.pipe(
    ofType(loadMembers),
    switchMap(() => this.http.get<Member[]>(`${this.baseUrl}members`).pipe(
      map(members => loadMembersSuccess({ members })),
      catchError(() => of(loadMembersFailure()))
    ))
  ));
  constructor(private actions$: Actions, private http: HttpClient, @Inject(API_URL) private baseUrl: string) {}
}
```

Selectors et Facade:
```ts
export const selectMembers = createSelector(selectMembersState, s => s.members);
@Injectable({ providedIn: 'root' })
export class MembersFacade {
  members$ = this.store.select(selectMembers);
  load() { this.store.dispatch(loadMembers()); }
  constructor(private store: Store) {}
}
```

---

## ComponentStore

```ts
@Injectable()
export class MembersComponentStore extends ComponentStore<{ members: Member[]; loading: boolean }> {
  constructor(private http: HttpClient, @Inject(API_URL) private baseUrl: string) {
    super({ members: [], loading: false });
  }

  readonly members$ = this.select(s => s.members);

  readonly load = this.effect<void>(trigger$ => trigger$.pipe(
    tap(() => this.patchState({ loading: true })),
    switchMap(() => this.http.get<Member[]>(`${this.baseUrl}members`).pipe(
      tapResponse({
        next: members => this.patchState({ members, loading: false }),
        error: () => this.patchState({ loading: false })
      })
    ))
  ));
}
```

---

## Migration & Comparaison

- Commencer Signals → passer à ComponentStore quand effets apparaissent
- Passer à NgRx quand besoins: time-travel, devtools, entités, cross-feature

Checklist:
- [ ] Définir la source de vérité
- [ ] Séparer UI state vs server state
- [ ] Effets pour side-effects (HTTP, navigation)
- [ ] Facade pour isoler les composants
