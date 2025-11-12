# ⚡ Quick Reference — One Pager

Objectif: agir vite par scénario clé. Chaque ligne pointe vers 1-2 docs critiques maximum.

## Table récap (scénario → docs + checks)

| Scénario | Docs essentiels | Checks rapides |
|---|---|---|
| Audit performance | 05_PERFORMANCE_SECURITY/Optimisations.md • 05_PERFORMANCE_SECURITY/Performance_Audit_Lighthouse.md | LCP/INP/CLS ≥ objectifs • Assets lourds • CD OnPush/trackBy • Budgets perf OK |
| Release | 06_PRODUCTION/Release_Strategy.md • 06_PRODUCTION/GitHubActions_Lighthouse_Pact.md | Pact green • Budgets Lighthouse OK • Flags plan + rollback |
| Incident | 06_PRODUCTION/TMA_Runbook.md • 06_PRODUCTION/Monitoring.md | SLO impact • Logs corrélés • Mitigation (flag off/rollback) |
| Contrats API | 06_PRODUCTION/API_Contract_Pact_Tests.md | Versions contrats alignées • CI passée |
| Post-déploiement | 04_QUALITY_TESTING/Visual_Regression_Chromatic.md • 05_PERFORMANCE_SECURITY/Performance_Audit_Lighthouse.md | Chromatic clean • Mini Lighthouse • Erreurs runtime faibles |
| Sécurité | 05_PERFORMANCE_SECURITY/Security_Guards.md | JWT/refresh rotation • CSP/XSS/CSRF basiques |
| UX/A11y | 09_UX_UI/UX_UI_Foundations.md • 04_QUALITY_TESTING/Accessibilite_RGAA.md | Focus/funnel OK • Score a11y cible |
| Tokens design | 09_UX_UI/Design_Tokens_Sync.md | Tokens synchronisés Figma → code |


## 1) Audit Perf (≤ 10 min)
- Lancer Lighthouse (mobile+desktop) et comparer budgets.
- Scanner composants lourds: OnPush, trackBy, images (NgOptimizedImage).
- Vérifier caches HTTP/RxJS (shareReplay + invalidation).
- Diff UI: Chromatic sur pages critiques.

Réfs: Optimisations.md • Performance_Audit_Lighthouse.md • Visual_Regression_Chromatic.md

## 2) Release (≤ 12 min)
- Contrats Pact: verts et versionnés si breaking.
- Budgets Lighthouse dans la CI OK.
- Feature flags: plan d’activation + rollback (documenté).

Réfs: Release_Strategy.md • GitHubActions_Lighthouse_Pact.md • API_Contract_Pact_Tests.md

## 3) Incident (≤ 8 min)
- Identifier symptôme (perf, 5xx, UI cassée).
- Vérifier logs/trace + SLO impact (error budget restant).
- Mitigation: feature flag off, rollback, hotfix minimum.

Réfs: TMA_Runbook.md • Monitoring.md • SLO_SLA_Guide.md

## 4) Post-déploiement (≤ 7 min)
- Smoke + Chromatic (aucune diff critique).
- Mini run Lighthouse.
- Dashboards + erreurs: stables.

Réfs: Visual_Regression_Chromatic.md • Performance_Audit_Lighthouse.md • Monitoring.md

## 5) Sécurité (≤ 8 min)
- Vérifier rotation refresh tokens, scopes.
- CSP/XSS/CSRF: protections actives.
- Pas de données sensibles en logs.

Réfs: Security_Guards.md

## 6) UX / A11y (≤ 7 min)
- Tokens/DS à jour, contrastes et focus.
- Modales/notifications: focus trap, aria-live.
- Score a11y axe/Lighthouse ≥ cible.

Réfs: UX_UI_Foundations.md • Accessibility_Modals_Notifications.md • Accessibilite_RGAA.md

## 7) Décision rapide — template (copier-coller)

[Décision]
Contexte: …  
Options: A / B / C  
Choix: … (raison > alternatives)  
Impact attendu: (perf / DX / sécurité / UX)  
Suivi: métriques + date  
Docs: …


Note: Storybook skeleton à créer dans le repo applicatif pour activer Chromatic/visual regression.
