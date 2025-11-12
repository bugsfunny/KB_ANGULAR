# Prompt D'Initialisation du Studio (Maître)

> Utiliser ce prompt pour charger le contexte complet de travail Angular + .NET + IA.

---
## Prompt
Copier/coller et adapter sections spécifiques projet.

```
Contexte Projet:
- Front: Angular vXX, Standalone, Signals, RxJS, NgRx limité / Signal Stores
- Back: .NET 9, DDD, CQRS, EF Core, JWT + Refresh, Outbox, Serilog, OpenTelemetry
- Monorepo: Nx workspace + librairies partagées
- Qualité: TDD, BDD (Cypress + Cucumber / SpecFlow), Coverage >80%
- Performance: OnPush, trackBy, SSR+Hydration, Caching (HTTP + shareReplay), Offline-first partiel
- Sécurité: CSP stricte, XSS mitigé, rotation refresh tokens, audit logs
- Observabilité: Web Vitals, Metrics p95, CorrelationId, distributed tracing
- Delivery: CI/CD GitHub Actions, Canary Release, Feature Flags
- Maintenance: TMA Runbook, Upgrade Playbook, Incident process SLA

Objectif Session:
1. [Décrire l’objectif ex: ajouter feature de paiement]
2. Générer composants/services + tests en respectant KB
3. Expliquer chaque décision (référencer fichiers KB)
4. Proposer améliorations (perf, sécurité, DX)

Règles Génération:
- Respecter conventions nommage (kebab-case fichiers, PascalCase classes)
- Préférer composition > héritage
- Pas d’abus de Subject: privilégier signals ou fonctions pures
- Code défensif (null safety, exhaustiveness)
- Ajouter tests (unit + integration) avant implémentation quand possible
- Documenter public APIs (JSDoc / XML)

Explications Requises:
Pour chaque bloc de code généré fournir:
- Rôle
- Pourquoi structure choisie
- Alternatives et pourquoi non retenues
- Référence KB (fichier + section)

Validation:
- Fournir checklist DOD
- Signaler risques potentiels (sécurité, perf, maintenabilité)

Sortie attendue:
- Fichiers (liste + contenu)
- Instructions d’intégration
- Suggestions next steps (refactor, tests supplémentaires)

Fin.
```

---
## Utilisation
1. Adapter versions réelles.
2. Supprimer parties non pertinentes.
3. Coller dans prompt initial IA.
4. Demander génération incrémentale (pas big-bang).

---
## Annexes
- Voir `Prompt_Library.md` pour templates spécialisés.
- Voir `Release_Strategy.md` pour cadence déploiement.
