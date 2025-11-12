# Code Recipes (Snippets utiles)

> Petits extraits prêts à l'emploi pour accélérer le quotidien.

---
## 1) NetworkStatusService (Angular + Signals)
```ts
import { Injectable, effect, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NetworkStatusService {
  private readonly _online = signal<boolean>(navigator.onLine);
  readonly online = this._online.asReadonly();

  constructor() {
    window.addEventListener('online', () => this._online.set(true));
    window.addEventListener('offline', () => this._online.set(false));
  }
}
```

### Annonce ARIA (live region)
```html
<!-- component.html -->
<div role="status" aria-live="polite" class="sr-only" [hidden]="true">
  {{ (net.online() ? 'Connexion rétablie' : 'Hors-ligne') }}
</div>
```

---
## 2) Cypress: simuler offline (deux approches)

### A) Interception des appels API (simple)
```ts
// cypress/support/commands.ts
Cypress.Commands.add('goOffline', () => {
  cy.intercept('/api/**', { forceNetworkError: true }).as('offline');
});
Cypress.Commands.add('goOnline', () => {
  cy.intercept('/api/**', (req) => req.reply());
});
```

### B) Chrome DevTools Protocol (réseau offline)
```ts
// cypress/plugins/index.ts
// nécessite Chrome/Chromium
const setNetwork = (client, offline: boolean) => client.send('Network.enable').then(() => client.send('Network.emulateNetworkConditions', {
  offline,
  latency: 0,
  downloadThroughput: 0,
  uploadThroughput: 0,
}));

module.exports = (on, config) => {
  on('task', {
    async setOffline() {
      const client = await (global as any).cdp();
      await setNetwork(client, true); return null;
    },
    async setOnline() {
      const client = await (global as any).cdp();
      await setNetwork(client, false); return null;
    }
  });
};
```

---
## 3) Live Region utilitaire (Angular)
```ts
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LiveAnnouncer {
  private el = document.createElement('div');
  constructor() {
    this.el.setAttribute('role', 'status');
    this.el.setAttribute('aria-live', 'polite');
    this.el.style.position = 'absolute';
    this.el.style.width = '1px';
    this.el.style.height = '1px';
    this.el.style.overflow = 'hidden';
    this.el.style.clip = 'rect(1px, 1px, 1px, 1px)';
    document.body.appendChild(this.el);
  }
  announce(msg: string) { this.el.textContent = ''; setTimeout(() => this.el.textContent = msg, 50); }
}
```

---
## 4) Feature Flag guard (Angular)
```ts
import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { FlagsService } from '../services/flags.service';

export const flagGuard = (key: string): CanActivateFn => () => {
  const flags = inject(FlagsService);
  return flags.isOn(key)();
};
```

---
## 5) Test d’accessibilité rapide (Testing Library)
```ts
import { screen } from '@testing-library/angular';

it('inputs have labels', async () => {
  const inputs = screen.getAllByRole('textbox');
  for (const input of inputs) {
    expect(input.getAttribute('aria-label') || input.id).toBeTruthy();
  }
});
```
