# 🚀 SSR/SSG Avancé — Angular Universal + Prerendering

> Server-Side Rendering + Static Site Generation pour SEO, performance, crawlers.

---

## 1. Angular Universal (SSR)

### Installation
```bash
ng add @angular/ssr
```

### Server config (`server.ts`)
```typescript
import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import bootstrap from './src/main.server';

export function app(): express.Express {
  const server = express();
  const serverDistFolder = dirname(fileURLToPath(import.meta.url));
  const browserDistFolder = resolve(serverDistFolder, '../browser');
  const indexHtml = join(serverDistFolder, 'index.server.html');

  const commonEngine = new CommonEngine();

  server.set('view engine', 'html');
  server.set('views', browserDistFolder);

  // Serve static files
  server.get('*.*', express.static(browserDistFolder, {
    maxAge: '1y'
  }));

  // All regular routes use the Angular engine
  server.get('*', (req, res, next) => {
    const { protocol, originalUrl, baseUrl, headers } = req;

    commonEngine
      .render({
        bootstrap,
        documentFilePath: indexHtml,
        url: `${protocol}://${headers.host}${originalUrl}`,
        publicPath: browserDistFolder,
        providers: [{ provide: APP_BASE_HREF, useValue: baseUrl }],
      })
      .then((html) => res.send(html))
      .catch((err) => next(err));
  });

  return server;
}

function run(): void {
  const port = process.env['PORT'] || 4000;
  const server = app();
  server.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

run();
```

---

## 2. Prerendering (SSG)

### Config `angular.json`
```json
{
  "projects": {
    "my-app": {
      "architect": {
        "prerender": {
          "builder": "@angular-devkit/build-angular:prerender",
          "options": {
            "routes": [
              "/",
              "/about",
              "/products",
              "/contact"
            ]
          },
          "configurations": {
            "production": {
              "browserTarget": "my-app:build:production",
              "serverTarget": "my-app:server:production"
            }
          }
        }
      }
    }
  }
}
```

### Prerender dynamique (routes from API)

```typescript
// prerender-routes.ts
import { readFile, writeFile } from 'fs/promises';

async function generateRoutes(): Promise<string[]> {
  const products = await fetch('https://api.example.com/products').then(r => r.json());
  const routes = [
    '/',
    '/about',
    ...products.map(p => `/product/${p.id}`)
  ];
  
  await writeFile('routes.txt', routes.join('\n'));
  return routes;
}

generateRoutes();
```

```json
// angular.json
{
  "prerender": {
    "options": {
      "routesFile": "routes.txt"
    }
  }
}
```

---

## 3. Transfert State (éviter double-fetch)

### Server injecte data
```typescript
// app.component.ts
import { Component, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, isPlatformServer } from '@angular/common';
import { TransferState, makeStateKey } from '@angular/platform-browser';

const PRODUCTS_KEY = makeStateKey<Product[]>('products');

@Component({
  selector: 'app-root',
  template: `<ul><li *ngFor="let p of products">{{ p.name }}</li></ul>`
})
export class AppComponent {
  private transferState = inject(TransferState);
  private platformId = inject(PLATFORM_ID);
  private http = inject(HttpClient);
  
  products: Product[] = [];
  
  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      // Browser: récupérer depuis TransferState
      this.products = this.transferState.get(PRODUCTS_KEY, []);
      this.transferState.remove(PRODUCTS_KEY); // Clean up
    }
    
    if (isPlatformServer(this.platformId)) {
      // Server: fetch + store
      this.http.get<Product[]>('/api/products').subscribe(products => {
        this.products = products;
        this.transferState.set(PRODUCTS_KEY, products);
      });
    }
  }
}
```

---

## 4. Hydration (Angular 16+)

### Activer
```typescript
// app.config.ts
import { provideClientHydration } from '@angular/platform-browser';

export const appConfig = {
  providers: [
    provideClientHydration(), // Enable hydration
  ]
};
```

### EventReplay (v17+)
```typescript
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';

export const appConfig = {
  providers: [
    provideClientHydration(withEventReplay()),
  ]
};
```

---

## 5. Optimisations SSR

### Cache responses
```typescript
// server.ts
import { LRUCache } from 'lru-cache';

const cache = new LRUCache<string, string>({
  max: 500,
  ttl: 1000 * 60 * 5, // 5 min
});

server.get('*', (req, res, next) => {
  const url = req.url;
  const cached = cache.get(url);
  
  if (cached) {
    return res.send(cached);
  }
  
  commonEngine.render({...}).then(html => {
    cache.set(url, html);
    res.send(html);
  });
});
```

### Limiter timeout
```typescript
commonEngine.render({
  ...
  inlineCriticalCss: true,
  timeout: 5000, // 5s max rendering
})
```

---

## 6. SEO Meta Tags

```typescript
import { Meta, Title } from '@angular/platform-browser';

export class ProductComponent {
  private meta = inject(Meta);
  private title = inject(Title);
  
  ngOnInit(): void {
    this.title.setTitle('Product Name - My Store');
    this.meta.updateTag({ name: 'description', content: 'Product description...' });
    this.meta.updateTag({ property: 'og:title', content: 'Product Name' });
    this.meta.updateTag({ property: 'og:image', content: 'https://...' });
  }
}
```

---

## 7. Déploiement

### Node.js server
```bash
npm run build:ssr
node dist/my-app/server/server.mjs
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY dist/my-app ./
EXPOSE 4000
CMD ["node", "server/server.mjs"]
```

### Serverless (AWS Lambda + API Gateway)
```typescript
// lambda.ts
import { app } from './server';
import serverless from 'serverless-http';

export const handler = serverless(app());
```

---

## 8. Checklist

- [ ] SSR activé (`ng add @angular/ssr`)
- [ ] TransferState pour éviter double-fetch
- [ ] Hydration enabled (v16+)
- [ ] Meta tags dynamiques (SEO)
- [ ] Prerendering routes critiques (SSG)
- [ ] Cache server responses (LRU)
- [ ] Monitoring SSR errors (timeouts, crashes)

---

## Liens

- Angular Universal: https://angular.io/guide/ssr
- Hydration: https://angular.io/guide/hydration

**Réf KB:** `05_PERFORMANCE_SECURITY/Optimisations.md`.
