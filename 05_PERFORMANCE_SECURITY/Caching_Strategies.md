# Stratégies de Caching (Front + Back)

> Objectif: Réduire la latence, la charge backend et améliorer la résilience

---

## HTTP Caching (Back)

- Cache-Control pour les assets statiques (1 an, immutable)
- ETag/Last-Modified pour APIs idempotentes
- 304 Not Modified

```csharp
// ASP.NET: ajouter ETag via middleware/custom header (exemple indicatif)
context.Response.Headers.ETag = $"W/\"{hash}\"";
```

---

## Caching RxJS (Front)

### shareReplay pour cache mémoire
```ts
getMembersCached(): Observable<Member[]> {
  if (!this.members$) {
    this.members$ = this.http.get<Member[]>(`${this.baseUrl}members`).pipe(
      shareReplay({ bufferSize: 1, refCount: true })
    );
  }
  return this.members$;
}
```

Rafraichir le cache:
```ts
refreshMembers() {
  this.members$ = null;
}
```

### Cache par clé (paramètres)
```ts
private cache = new Map<string, Observable<Member[]>>();
queryMembers(params: Query): Observable<Member[]> {
  const key = JSON.stringify(params);
  if (this.cache.has(key)) return this.cache.get(key)!;
  const req$ = this.http.get<Member[]>(`${this.baseUrl}members`, { params }).pipe(
    shareReplay({ bufferSize: 1, refCount: true })
  );
  this.cache.set(key, req$);
  return req$;
}
```

---

## Service Worker / PWA

- ng add @angular/pwa
- Cache des assets + routes API stratégiques
- Stratégies:
  - cache-first (assets)
  - network-first (API)
  - stale-while-revalidate (listes)

---

## IndexedDB (offline)

- Stocker snapshots via `idb` ou `dexie`
- Synchroniser à la reconnexion

---

## Invalidation

- Invalider sur mutation (POST/PUT/DELETE)
- Invalider via timers (TTL)
- Invalider par tag/namespace

---

## Checklist Caching

- [ ] Assets statiques avec Cache-Control
- [ ] APIs avec ETag/Last-Modified
- [ ] Cache mémoire shareReplay
- [ ] Cache par clé (params)
- [ ] SW/PWA configuré si besoin offline
- [ ] Invalidation sur mutations
