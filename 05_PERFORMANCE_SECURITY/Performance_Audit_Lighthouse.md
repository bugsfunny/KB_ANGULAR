# Audit de Performance avec Lighthouse

> Objectif: Mesurer, comprendre et améliorer LCP/FID/INP/CLS, intégrable en CI.

---
## 1. Indicateurs clés
- LCP (Largest Contentful Paint)
- INP (Interaction to Next Paint)
- CLS (Cumulative Layout Shift)
- TTFB, TTI, TBT (secondaires)

Seuils recommandés (Web Vitals):
- LCP < 2.5s (bon), 2.5–4s (à améliorer), >4s (mauvais)
- INP < 200ms (bon)
- CLS < 0.1 (bon)

---
## 2. Méthodes d’audit
- Lighthouse (Chrome/Node)
- WebPageTest (optionnel)
- CrUX (field data)

---
## 3. Script Node (CI)
Exécuter Lighthouse Headless et échouer la CI si seuils non respectés.

```js
// scripts/lh-ci.js
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';

const url = process.env.LH_URL || 'https://example.com';
const thresholds = { performance: 0.9, accessibility: 0.9, bestPractices: 0.9, seo: 0.9 };

const chrome = await launch({ chromeFlags: ['--headless'] });
const opts = { logLevel: 'info', output: 'json', onlyCategories: ['performance'], port: chrome.port };
const runnerResult = await lighthouse(url, opts);

const lcp = runnerResult.lhr.audits['largest-contentful-paint'].numericValue;
const cls = runnerResult.lhr.audits['cumulative-layout-shift'].numericValue;
const inp = runnerResult.lhr.audits['interaction-to-next-paint'].numericValue;
const score = runnerResult.lhr.categories.performance.score;

console.log({ score, lcp, cls, inp });
await chrome.kill();

if (score < thresholds.performance) {
  console.error('Lighthouse score below threshold');
  process.exit(1);
}
```

---
## 4. Intégration CI
- GitHub Actions: job nightly + sur PRs majeures
- Artefacts: rapport HTML/JSON téléchargeable
- Gate: bloquer merge si régression > 10%

---
## 5. Checklists d’action
- Assets: compression (Brotli), cache headers, images (`ngOptimizedImage`)
- Render: OnPush, trackBy, virtual scroll, hydration
- Code: tree-shaking, split par routes, éviter polyfills inutiles
- Back: CDN static, TTFB (profiling API), pagination

---
## 6. Analyser et prioriser
- Ordonner par impact sur LCP/INP
- Corriger CLS (tailles, fonts swap)
- Mesures terrain (CrUX) avant/après

---
## 7. Annexes
- Lighthouse CI
- Web Vitals JS
- PageSpeed Insights API
