# ⚡ Quick Reference Angular KB

> Objectif: Accéder immédiatement aux documents critiques par scénario (audit performance, release, incident / qualité de service) pour accélérer décision et action.

---
## 🟢 1. Audit Performance Rapide
Objectif: Mesurer, diagnostiquer, corriger et verrouiller les gains.

### Fichiers clés
- `05_PERFORMANCE_SECURITY/Optimisations.md` (Check liste change detection, assets, CI hints)
- `05_PERFORMANCE_SECURITY/Performance_Audit_Lighthouse.md` (Script Lighthouse, seuils Web Vitals, budgets)
- `05_PERFORMANCE_SECURITY/Caching_Strategies.md` (HTTP + RxJS + shareReplay + invalidation)
- `05_PERFORMANCE_SECURITY/Offline_First_Optimistic.md` (Stratégies réseau, latence perçue, fallback)
- `06_PRODUCTION/Monitoring.md` (Corrélation logs, Web Vitals runtime, alertes)
- `04_QUALITY_TESTING/Visual_Regression_Chromatic.md` (Détection régression UI post optimisation)

### Check rapide (≤ 15 min)
1. Lancer run Lighthouse CI / script local (mobile + desktop).
2. Vérifier LCP / INP / CLS contre objectifs (Performance_Audit_Lighthouse.md).
3. Scanner composants lourds (Optimisations.md) → profiler Change Detection.
4. Auditer caches HTTP/RxJS (Caching_Strategies.md) → inutiles / manquants.
5. Identifier latence réseau : offline / 3G slow (Offline_First_Optimistic.md).
6. Vérifier absence régression visuelle (Chromatic snapshot diff).
7. Créer mini plan d'action + PR(s) ciblées.

### Décisions à consigner
- Métriques avant/après (LCP, INP, CLS, TTI)
- Composants optimisés / patterns adoptés
- Budgets performance (Performance_Audit_Lighthouse.md) mis à jour

---
## 🚀 2. Préparation Release
Objectif: Minimiser risque, assurer traçabilité, activer feature flags & rollback.

### Fichiers clés
- `06_PRODUCTION/Release_Strategy.md` (Types de release, canary, rollback)
- `06_PRODUCTION/Feature_Flags_Strategy.md` (Segmentation, stratégie activation)
- `06_PRODUCTION/API_Contract_Pact_Tests.md` (Contrats provider/consumer green)
- `06_PRODUCTION/GitHubActions_Lighthouse_Pact.md` (Jobs CI critiques avant merge)
- `06_PRODUCTION/SLO_SLA_Guide.md` (Objectifs disponibilité & latence)
- `06_PRODUCTION/Upgrade_Angular_Guide.md` (Si release inclut montée de version)
- `04_QUALITY_TESTING/BDD_Behavior_Testing.md` (Cas métier critiques validés)
- `04_QUALITY_TESTING/Accessibility_Modals_Notifications.md` & `Accessibilite_RGAA.md` (A11y régression évitée)

### Check rapide (≤ 20 min)
1. Tous Pact tests verts (contrats inchangés ou versionnés proprement).
2. Lighthouse CI respecte budgets (Performance_Audit_Lighthouse.md référencé).
3. Feature flags: état, doc activation & fallback (Feature_Flags_Strategy.md).
4. Release notes / version semver rédigées (Release_Strategy.md).
5. Scénarios BDD critiques OK (BDD_Behavior_Testing.md).
6. A11y: axe / Lighthouse a11y score ≥ cible.
7. Monitoring: dashboards prêts (Monitoring.md).
8. Plan rollback clair (Release_Strategy.md).

### Décisions à consigner
- Version finale + changelog
- Flags activés / scopes / rollback plan
- SLO impact estimé (SLO_SLA_Guide.md)
- Contrats API versionnés / alignement consumers

---
## 🔧 3. Gestion Incident / Dégradation
Objectif: Réduire MTTR, protéger SLO, diagnostiquer vite.

### Fichiers clés
- `06_PRODUCTION/TMA_Runbook.md` (Process incident, rôles, SLA)
- `06_PRODUCTION/Monitoring.md` (Corrélation, traces, alertes)
- `06_PRODUCTION/SLO_SLA_Guide.md` (Budget erreur restant, priorité)
- `.github/INCIDENT_TEMPLATE.md` (Log structuré de l'incident)
- `06_PRODUCTION/API_Contract_Pact_Tests.md` (Bris de contrat ?)
- `05_PERFORMANCE_SECURITY/Optimisations.md` (Régression perf vs latence ?)
- `05_PERFORMANCE_SECURITY/Offline_First_Optimistic.md` (Gestion fallback / offline en cas de panne partielle)
- `04_QUALITY_TESTING/Visual_Regression_Chromatic.md` (Régression UI critique ?)

### Check rapide (≤ 10 min)
1. Identifier symptôme: perf, erreur API, UI cassée, latence.
2. Vérifier logs corrélés (Monitoring.md) + trace ID.
3. SLO impact: erreur budget restant (SLO_SLA_Guide.md).
4. Contrat API rompu ? (Pact tests rerun ciblé si doute).
5. UI: snapshot diff (Chromatic) si régression visuelle.
6. Activer fallback / dégrader fonctionnalité via flags (Feature_Flags_Strategy.md).
7. Documenter dans INCIDENT_TEMPLATE.md (heure, cause, mitigation).

### Décisions à consigner
- Cause racine confirmée ou hypothèse en cours
- Actions immédiates (flag off, rollback, patch hotfix)
- Impact SLO (latence, disponibilité, fonctionnelle)
- Actions préventives futures (ajout tests / alertes)

---
## 🧪 4. Validation Post-Changement (Smoke + Régression)
Objectif: Sécuriser merge important juste après déploiement.

### Fichiers clés
- `04_QUALITY_TESTING/TDD_Methodology.md` (Tests rapides ciblés)
- `04_QUALITY_TESTING/Visual_Regression_Chromatic.md` (Diff visuel)
- `05_PERFORMANCE_SECURITY/Performance_Audit_Lighthouse.md` (Mini audit post prod)
- `06_PRODUCTION/Monitoring.md` (Metrics live)
- `06_PRODUCTION/Feature_Flags_Strategy.md` (Status flags)

### Check rapide (≤ 10 min)
1. Smoke tests fonctionnels principaux.
2. Chromatic: aucune diff critique.
3. Mini run Lighthouse (desktop mobile).
4. Logs / erreurs → absence pics.
5. Flags dans état attendu.

---
## 🛡️ 5. Sécurité & Auth
Objectif: Vérifier surface d'attaque avant expo externe / audit.

### Fichiers clés
- `05_PERFORMANCE_SECURITY/Security_Guards.md` (AuthZ, JWT refresh)
- `06_PRODUCTION/Backend_DotNet_Patterns.md` (MediatR, validation pipeline)
- `06_PRODUCTION/Backend_DotNet_DDD.md` (Intégrité domaine)
- `06_PRODUCTION/Monitoring.md` (Alertes sécurité basiques)

### Check rapide (≤ 12 min)
1. Expiration / rotation refresh tokens.
2. Guards: parcours non authentifié ≠ accès zones protégées.
3. Validation commandes (Behaviors, anti bypass).
4. Logs: absence données sensibles.

---
## 🧩 6. UX / UI & Accessibilité
Objectif: Préserver cohérence design + a11y sur cycles rapides.

### Fichiers clés
- `09_UX_UI/UX_UI_Foundations.md` (Design tokens, composants base)
- `09_UX_UI/Design_Tokens_Sync.md` (Process sync Figma → code)
- `04_QUALITY_TESTING/Accessibility_Modals_Notifications.md` (Patterns focus, annonces)
- `04_QUALITY_TESTING/Accessibilite_RGAA.md` (Checklist RGAA/WCAG)
- `04_QUALITY_TESTING/Visual_Regression_Chromatic.md` (Diff UI)
- `09_UX_UI/Microcopy_Guide.md` (Ton, messages, erreurs)

### Check rapide (≤ 10 min)
1. Tokens à jour post design.
2. Focus trap modales & aria-live notifications OK.
3. Audit a11y rapide axe / Lighthouse score.
4. Diff Chromatic stable.
5. Microcopy conforme à guidelines.

---
## 🔁 7. Boucle Amélioration Continue
Objectif: Capitaliser sur apprentissages.

### Fichiers clés
- `README.md` (Vue d'ensemble pour nouveaux arrivants)
- `07_PATTERNS_RECIPES/Code_Recipes.md` (Snippets à enrichir)
- `08_AI_TEMPLATES/Studio_Startup_Prompt.md` (Contexte IA à mettre à jour)
- `08_AI_TEMPLATES/Prompt_Experiments_AB_Testing.md` (Prompts d'itération)

### Check rapide (Mensuel)
1. Patterns ajoutés dans Code_Recipes.md.
2. Prompt principal enrichi (nouveaux modules).
3. Retours incidents intégrés (TMA_Runbook.md).
4. Budgets performance révisés.

---
## 🛠 Format de Décision Standard
```
[Décision]
Contexte: (problème / métrique / risque)
Options évaluées: (liste brève)
Choix: (option retenue)
Raison: (pourquoi > alternatives)
Impact attendu: (perf / DX / sécurité)
Suivi: (métriques à revoir + date)
Fichiers référencés: [...]
```

---
## 📌 Notes Futures
- Ajout Storybook skeleton réel (voir note dans README).
- Automatisation génération Quick Report (scripts Lighthouse + Pact + a11y).

---
Dernière mise à jour: Novembre 2025
