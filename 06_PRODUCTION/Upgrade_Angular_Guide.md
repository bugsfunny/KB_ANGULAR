# Guide de Montée de Version Angular (Upgrade)

> Objectif: Mettre à jour Angular/CLI/RxJS/Deps sans régression, avec stratégie de rollback

---

## Pré-requis

- Branche dédiée: `chore/upgrade-angular-vXX`
- CI verte sur main
- E2E cover chemins critiques
- Budget de temps pour fix breaking changes

---

## Étapes standard

1) Nettoyage
- Supprimer warnings de dépréciation
- Mettre à jour ESLint, Typescript à la version compatible

2) Angular CLI
```bash
# depuis le workspace Angular
ng version
ng update @angular/cli @angular/core --force --allow-dirty
```

3) RxJS
```bash
ng update rxjs
# utiliser rxjs-tslint-to-eslint ou codemods si nécessaire
```

4) Librairies tierces
- Vérifier release notes (PrimeNG, ngx-translate, NgRx, etc.)
- Mettre à jour progressivement → commit par package

5) NgRx / Signals
- Vérifier API changées (createFeature, SignalStore, etc.)

6) Build & Tests
```bash
npm run build
npm test -- --watch=false
```

7) E2E & Lint
```bash
npm run e2e
npm run lint
```

8) SSR/Hydration (si présent)
- Vérifier compatibilité
- Corriger accès globaux (window/document)

---

## Stratégie de Release

- Release candidate sur environnement de staging
- Feature flags pour activer progressivement
- Monitoring (sentinel dashboard: erreurs, perf)
- Rollback: conserver build précédent (Azure Deployment Center)

---

## Checklists

### Technique
- [ ] CLI/Core/Compiler à jour
- [ ] RxJS à jour
- [ ] NgRx/Signals compatibles
- [ ] Lint sans warnings bloquants
- [ ] Tests unitaires >80%
- [ ] E2E verts

### Produit
- [ ] Features critiques testées (smoke tests)
- [ ] Pages SEO (SSR) OK
- [ ] Tracking analytics OK

---

## Notes de version & Changelog

- Tenir un CHANGELOG.md
- Utiliser Conventional Commits
- Générer releases GitHub

---

## Annexes

- Lien Angular Update Guide: https://update.angular.io/
- NgRx Migration: https://ngrx.io/guide/migration
