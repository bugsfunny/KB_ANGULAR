# 🎯 OKRs Engineering — Exemples

> Objectives & Key Results pour équipes engineering (performance, qualité, delivery).

---

## Q1 2026 — Exemples par thème

### 1. Performance & Scalabilité

**Objective:** Améliorer expérience utilisateur via performance web

**Key Results:**
- KR1: LCP P75 < 2s sur top 10 pages critiques (baseline: 3.2s)
- KR2: INP P75 < 150ms sur toutes interactions (baseline: 220ms)
- KR3: Réduire bundle size principal de 30% (1.2MB → 840KB gzip)
- KR4: 95% pages passent Lighthouse performance score > 90

**Initiatives:**
- Lazy loading modules non critiques
- NgOptimizedImage sur toutes images
- Code splitting agressif + preloading stratégique
- Audit bundle analyzer mensuel

---

### 2. Qualité & Fiabilité

**Objective:** Réduire incidents production et augmenter couverture tests

**Key Results:**
- KR1: Change Failure Rate < 10% (baseline: 18%)
- KR2: Code coverage > 85% (unit + integration, baseline: 72%)
- KR3: Zéro flaky tests en CI (baseline: 12 tests flaky)
- KR4: MTTR incidents < 30 min (baseline: 1h15)

**Initiatives:**
- Tests contrats Pact sur toutes APIs critiques
- Visual regression Chromatic sur 20 composants clés
- Runbook incidents automatisé
- Canary deployments (10% trafic 15 min)

---

### 3. Delivery Velocity

**Objective:** Accélérer time-to-market features

**Key Results:**
- KR1: Lead Time commit → prod P95 < 4h (baseline: 18h)
- KR2: Deployment Frequency ≥ 1/jour (baseline: 2/semaine)
- KR3: PR review time P95 < 4h (baseline: 24h)
- KR4: Build time CI < 5 min P95 (baseline: 8 min)

**Initiatives:**
- Incremental builds Angular (esbuild)
- Parallel jobs CI (lint, test, build)
- Automated PR checks (Lighthouse, Pact, a11y)
- Feature flags pour deploy découplé de release

---

### 4. Developer Experience

**Objective:** Améliorer productivité et satisfaction équipe

**Key Results:**
- KR1: eNPS dev ≥ +40 (baseline: +18)
- KR2: Onboarding nouveau dev < 3 jours (baseline: 7 jours)
- KR3: Temps setup local < 15 min (baseline: 2h)
- KR4: Réduire temps debugging incident -50% (baseline: 3h/incident)

**Initiatives:**
- Script init one-liner (Docker Compose + seed)
- Documentation interactive (Storybook + exemples)
- Observability avancée (tracing distribué, RUM)
- KB enrichie mensuellement (retours terrain)

---

### 5. Sécurité

**Objective:** Renforcer posture sécurité applicative

**Key Results:**
- KR1: Zéro CVE High/Critical non patchée > 7 jours
- KR2: 100% secrets scannés pre-commit (baseline: 60%)
- KR3: Audit OWASP Top 10 complet (10/10 mitigations)
- KR4: Réduire surface attaque -30% (endpoints exposés)

**Initiatives:**
- Dependabot + auto-merge patches
- gitleaks pre-commit hooks
- CSP headers + SRI sur CDN
- Rate limiting toutes APIs publiques

---

### 6. Accessibilité

**Objective:** Conformité WCAG 2.1 AA sur toute l'app

**Key Results:**
- KR1: Lighthouse a11y score ≥ 95 sur toutes pages (baseline: 78)
- KR2: Zéro issue axe-core bloquante (baseline: 23)
- KR3: Navigation clavier complète testée (checklist 100%)
- KR4: Lecteurs écran compatibles (NVDA, VoiceOver)

**Initiatives:**
- Audit RGAA complet
- Stories Storybook avec états focus/aria
- Tests a11y automatisés en CI (axe)
- Formation équipe (a11y patterns)

---

### 7. Architecture & Dette Technique

**Objective:** Moderniser stack et réduire dette technique

**Key Results:**
- KR1: Migration 100% composants vers Standalone (baseline: 40%)
- KR2: Refactor 50% services Class → Functional (inject())
- KR3: Migrer 80% state NgRx → Signals (baseline: 0%)
- KR4: Supprimer 100% code deprecated Angular < v16

**Initiatives:**
- Refactoring playbook (patterns migration)
- Tests préservés pendant migration (coverage stable)
- Feature flags pour rollout progressif
- Peer review systématique refactors

---

## Template OKR Vierge

### Objective: [Déclaration aspirationnelle]

**Key Results:**
- KR1: [Métrique mesurable + baseline + target]
- KR2: [Métrique mesurable + baseline + target]
- KR3: [Métrique mesurable + baseline + target]
- KR4: [Métrique mesurable + baseline + target]

**Initiatives:**
- [Action concrète 1]
- [Action concrète 2]
- [Action concrète 3]

**Tracking:**
- Dashboard: [Lien Grafana/Datadog]
- Review: [Fréquence, ex: bi-weekly]
- Owner: [Nom équipe/personne]

---

## Bonnes Pratiques OKRs Engineering

### Do ✅
- **Mesurables:** KRs avec métriques objectives (%, temps, score).
- **Ambitieux:** Stretch goals (70-80% atteint = succès).
- **Alignés:** Engineering OKRs ⟷ Product OKRs ⟷ Business OKRs.
- **Limités:** 3-5 Objectives max par trimestre.
- **Trackés:** Dashboards vivants, review hebdo.

### Don't ❌
- **Vagues:** "Améliorer qualité" → préciser métrique (coverage, MTTR, etc.).
- **Trop faciles:** KRs atteignables à 100% sans effort.
- **Tâches déguisées:** "Implémenter feature X" n'est pas un KR (c'est une initiative).
- **Trop nombreux:** > 5 Objectives = dilution focus.
- **Statiques:** Set & forget → review + ajuster si contexte change.

---

## Exemple Cascade OKRs

### Company OKR (CEO)
**O:** Doubler revenus SaaS en 2026  
**KR:** ARR passe de 5M€ à 10M€

### Product OKR (CPO)
**O:** Augmenter rétention utilisateurs  
**KR:** Churn mensuel < 3% (vs 5%)

### Engineering OKR (CTO)
**O:** Améliorer expérience utilisateur  
**KR1:** LCP P75 < 2s (contribue à rétention)  
**KR2:** Zéro incidents critiques > 1h (contribue à rétention)

### Team OKR (Frontend Lead)
**O:** Optimiser performance pages critiques  
**KR1:** Dashboard LCP 1.8s, Checkout 2.0s, Product 1.5s  
**KR2:** Budget perf Lighthouse CI enforced (fail si > seuils)

---

## Métriques Recommandées par Domaine

| Domaine | Métriques clés |
|---|---|
| **Performance** | LCP, INP, CLS, TTFB, bundle size |
| **Qualité** | Coverage, flaky tests, Change Failure Rate, MTTR |
| **Delivery** | Lead Time, Deploy Frequency, PR review time, build time |
| **Sécurité** | CVE count, secrets leaked, OWASP compliance, scan frequency |
| **DevEx** | eNPS, onboarding time, incident debug time, CI reliability |
| **A11y** | Lighthouse a11y score, axe violations, WCAG compliance % |

---

## Review Cadence

### Hebdomadaire (Team)
- Progress KRs (0-100%)
- Blockers
- Adjust initiatives si besoin

### Mensuel (Leadership)
- Trend métriques (dashboards)
- Risks
- Re-priorisation si contexte change

### Trimestriel (All-hands)
- Final score OKRs (% atteint)
- Retrospective (learnings)
- Setting next quarter OKRs

---

## Liens

- OKR Framework: https://www.whatmatters.com/
- DORA Metrics: https://dora.dev/
- SPACE Framework: https://queue.acm.org/detail.cfm?id=3454124

**Réf KB:** `06_PRODUCTION/Dashboard_Metrics_DORA_SPACE.md`, `.github/POSTMORTEM_TEMPLATE.md`.
