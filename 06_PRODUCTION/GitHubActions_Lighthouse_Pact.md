# GitHub Actions: Lighthouse CI & Pact Tests

> Intégrer audits performance et vérification contrats API dans la pipeline.

---
## 1. Secrets
- `LH_URL` (url staging ou production à auditer)
- `PACT_BROKER_BASE_URL` (si broker)
- `PACT_BROKER_TOKEN` (auth)

---
## 2. Job Lighthouse
```yaml
name: lighthouse-audit
on:
  workflow_dispatch:
  schedule:
    - cron: '0 2 * * *'
  pull_request:
    paths:
      - 'apps/**'
      - 'packages/**'
jobs:
  lh:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - name: Run Lighthouse
        run: node scripts/lh-ci.js
      - name: Upload Report
        uses: actions/upload-artifact@v4
        with:
          name: lighthouse-report
          path: ./lighthouse-report.json
```

Gate: le script `lh-ci.js` exit(1) si score < seuil.

---
## 3. Job Pact Consumer
```yaml
name: pact-consumer
on: [pull_request]
jobs:
  consumer:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - name: Run consumer tests
        run: npm test -- --pact
      - name: Publish pacts
        if: success()
        run: npx pact-broker publish ./pacts --broker-base-url ${{ secrets.PACT_BROKER_BASE_URL }} --broker-token ${{ secrets.PACT_BROKER_TOKEN }} --consumer-app-version ${{ github.sha }}
```

---
## 4. Job Pact Provider
```yaml
name: pact-provider
on:
  workflow_dispatch:
  push:
    branches: [main]
jobs:
  provider:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with: { dotnet-version: '9.0.x' }
      - run: dotnet restore
      - name: Run provider verification
        run: dotnet test --filter TestCategory=PactProvider
      - name: Fetch pacts & verify
        run: dotnet run --project tests/ProviderPactVerify -- --broker ${{ secrets.PACT_BROKER_BASE_URL }} --token ${{ secrets.PACT_BROKER_TOKEN }}
```

---
## 5. Bonnes pratiques
- Exécuter Lighthouse sur contexte stable (après déploiement staging)
- Versionner les pacts (consumer version = git sha)
- Filtres: exécuter provider verification uniquement si pacts changés (optimisation)
- Conservation artefacts (audits, pacts) pendant 30 jours pour analyse régression

---
## 6. Checklist
- [ ] Script Lighthouse prêt
- [ ] Seuils définis
- [ ] Consumer tests génèrent pacts
- [ ] Provider verify sur main
- [ ] Artefacts stockés
- [ ] Alertes régression performance/contrats
