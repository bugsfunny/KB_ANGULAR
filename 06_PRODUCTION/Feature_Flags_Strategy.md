# Stratégie Feature Flags

> Activer/désactiver fonctionnalités sans redeploy, faciliter canary/rollback.

---
## 1. Types de flags
- Release flags (activer nouvelle feature)
- Ops flags (bypass, mode dégradé)
- Expérimentation (A/B testing)

---
## 2. Stockage des flags
- Backend (DB + cache) exposé via API `/flags`
- Front: cache mémoire + refresh interval (1-5 min)
- Surcharge par utilisateur/tenant

---
## 3. SDK Front (Angular)
```ts
@Injectable({ providedIn: 'root' })
export class FlagsService {
  private readonly flags = signal<Record<string, boolean>>({});
  isOn = (key: string) => computed(() => !!this.flags()[key]);
  async refresh() { this.flags.update(_ => await this.http.get<Record<string, boolean>>('/api/flags').toPromise()); }
}
```

Usage:
```ts
@if (flags.isOn('newCheckout')()) { <app-new-checkout/> } @else { <app-old-checkout/> }
```

---
## 4. Règles
- Tous les flags ont une date d’expiration
- Flags temporaires seulement (supprimer après généralisation)
- Flags testés en CI (cases on/off)

---
## 5. Gouvernance
- Propriété (owner)
- Description + scope + plan de retrait
- Journal des changements

---
## 6. Checklist
- [ ] API flags protégée et cache-able
- [ ] UI admin (optionnelle)
- [ ] Tests combinatoires essentiels
- [ ] Nettoyage flags expirés
