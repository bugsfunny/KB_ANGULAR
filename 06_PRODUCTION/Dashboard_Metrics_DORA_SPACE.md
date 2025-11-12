# 📊 Dashboard Métriques — DORA + SPACE + Web Vitals

> Template dashboards pour suivre performance delivery, qualité code, expérience utilisateur.

---

## 1. DORA Metrics (DevOps Research & Assessment)

### 4 métriques clés

| Métrique | Définition | Objectif Elite | Source données |
|---|---|---|---|
| **Deployment Frequency** | Fréquence déploiements prod | Multiple/jour | CI/CD logs (GitHub Actions, Azure DevOps) |
| **Lead Time for Changes** | Temps commit → prod | < 1 heure | Git commits + deploy timestamps |
| **Change Failure Rate** | % déploiements causant incident | < 15% | Incidents / Déploiements totaux |
| **Time to Restore Service** | Temps résolution incident (MTTR) | < 1 heure | Incident tickets (Jira, PagerDuty) |

### Implémentation (Grafana + Prometheus)

#### Queries Prometheus

**Deployment Frequency:**
```promql
# Nombre de déploiements / jour
increase(deployments_total{env="production"}[24h])

# Par équipe
sum by (team) (increase(deployments_total{env="production"}[7d]))
```

**Lead Time for Changes:**
```promql
# P50 / P95 temps commit → deploy
histogram_quantile(0.50, 
  sum(rate(lead_time_seconds_bucket[7d])) by (le)
)

histogram_quantile(0.95, 
  sum(rate(lead_time_seconds_bucket[7d])) by (le)
)
```

**Change Failure Rate:**
```promql
# % incidents causés par déploiements
(sum(increase(incidents_total{cause="deployment"}[30d])) /
 sum(increase(deployments_total{env="production"}[30d]))) * 100
```

**MTTR (Time to Restore):**
```promql
# P95 durée incidents
histogram_quantile(0.95,
  sum(rate(incident_duration_seconds_bucket[30d])) by (le)
)
```

#### Dashboard Grafana JSON (extrait)

```json
{
  "dashboard": {
    "title": "DORA Metrics",
    "panels": [
      {
        "title": "Deployment Frequency (7d)",
        "targets": [
          {
            "expr": "sum(increase(deployments_total{env=\"production\"}[7d]))"
          }
        ],
        "type": "stat",
        "fieldConfig": {
          "defaults": {
            "thresholds": {
              "steps": [
                { "value": 0, "color": "red" },
                { "value": 7, "color": "yellow" },
                { "value": 30, "color": "green" }
              ]
            }
          }
        }
      },
      {
        "title": "Lead Time (P95)",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, sum(rate(lead_time_seconds_bucket[7d])) by (le)) / 60"
          }
        ],
        "type": "graph",
        "yaxes": [{ "format": "minutes" }]
      }
    ]
  }
}
```

#### Instrumentation (backend .NET)

```csharp
// Middleware tracking deploy metrics
public class DeploymentMetricsMiddleware
{
    private static readonly Counter DeploymentsCounter = Metrics.CreateCounter(
        "deployments_total", 
        "Total deployments",
        new CounterConfiguration { LabelNames = new[] { "env", "version" } }
    );
    
    private static readonly Histogram LeadTimeHistogram = Metrics.CreateHistogram(
        "lead_time_seconds",
        "Time from commit to production",
        new HistogramConfiguration { Buckets = Histogram.ExponentialBuckets(60, 2, 10) }
    );
    
    public async Task InvokeAsync(HttpContext context)
    {
        // Incrémenter au startup (appelé via health check post-deploy)
        if (context.Request.Path == "/metrics/deployment")
        {
            var version = context.Request.Headers["X-Deploy-Version"];
            var commitTime = context.Request.Headers["X-Commit-Timestamp"];
            
            DeploymentsCounter.WithLabels("production", version).Inc();
            
            if (long.TryParse(commitTime, out var timestamp))
            {
                var leadTime = DateTimeOffset.UtcNow.ToUnixTimeSeconds() - timestamp;
                LeadTimeHistogram.Observe(leadTime);
            }
        }
        
        await _next(context);
    }
}
```

---

## 2. SPACE Framework (Developer Productivity)

### 5 dimensions

| Dimension | Métriques exemple | Outil |
|---|---|---|
| **Satisfaction** | eNPS dev, satisfaction tooling | Survey trimestriel |
| **Performance** | Velocity (story points), code review time | Jira, GitHub |
| **Activity** | Commits, PRs, code churn | Git analytics |
| **Communication** | Temps review, réunions | Calendar, Slack |
| **Efficiency** | Build time, flaky tests % | CI/CD logs |

### Dashboard (exemple Metabase SQL)

**Code Review Time:**
```sql
-- Temps moyen review PR (création → merge)
SELECT 
  DATE_TRUNC('week', pr.created_at) AS week,
  AVG(EXTRACT(EPOCH FROM (pr.merged_at - pr.created_at)) / 3600) AS avg_review_hours
FROM pull_requests pr
WHERE pr.merged_at IS NOT NULL
  AND pr.created_at > NOW() - INTERVAL '90 days'
GROUP BY week
ORDER BY week DESC;
```

**Build Time Trend:**
```sql
SELECT 
  DATE(build.started_at) AS date,
  PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY build.duration_seconds) AS p95_duration
FROM ci_builds build
WHERE build.branch = 'main'
  AND build.status = 'success'
GROUP BY date
ORDER BY date DESC
LIMIT 30;
```

**Flaky Tests Rate:**
```sql
SELECT 
  test.name,
  COUNT(*) AS total_runs,
  SUM(CASE WHEN test.status = 'flaky' THEN 1 ELSE 0 END) AS flaky_count,
  (SUM(CASE WHEN test.status = 'flaky' THEN 1 ELSE 0 END)::FLOAT / COUNT(*)) * 100 AS flaky_rate
FROM test_runs test
WHERE test.created_at > NOW() - INTERVAL '30 days'
GROUP BY test.name
HAVING SUM(CASE WHEN test.status = 'flaky' THEN 1 ELSE 0 END) > 0
ORDER BY flaky_rate DESC
LIMIT 20;
```

---

## 3. Web Vitals (User Experience)

### Core Web Vitals

| Métrique | Bon | À améliorer | Mauvais | Source |
|---|---|---|---|---|
| **LCP** (Largest Contentful Paint) | ≤ 2.5s | 2.5s - 4s | > 4s | RUM, Lighthouse |
| **INP** (Interaction to Next Paint) | ≤ 200ms | 200ms - 500ms | > 500ms | RUM |
| **CLS** (Cumulative Layout Shift) | ≤ 0.1 | 0.1 - 0.25 | > 0.25 | RUM |

### Dashboard Web Vitals (Google Analytics 4)

**Query BigQuery (GA4 export):**
```sql
-- LCP P75 par page
SELECT 
  event_params.value.string_value AS page_path,
  APPROX_QUANTILES(event_params.value.int_value / 1000, 100)[OFFSET(75)] AS lcp_p75_seconds
FROM `project.analytics_XXX.events_*`,
  UNNEST(event_params) AS event_params
WHERE _TABLE_SUFFIX BETWEEN FORMAT_DATE('%Y%m%d', DATE_SUB(CURRENT_DATE(), INTERVAL 30 DAY))
                         AND FORMAT_DATE('%Y%m%d', CURRENT_DATE())
  AND event_name = 'web_vitals'
  AND event_params.key = 'metric_name'
  AND event_params.value.string_value = 'LCP'
GROUP BY page_path
ORDER BY lcp_p75_seconds DESC
LIMIT 20;
```

### Datadog RUM Dashboard (API)

**Widgets clés:**
```json
{
  "widgets": [
    {
      "definition": {
        "type": "timeseries",
        "title": "LCP P75 Trend (7d)",
        "requests": [
          {
            "q": "p75:rum.largest_contentful_paint{env:production} by {page.url_path}",
            "display_type": "line"
          }
        ],
        "yaxis": { "max": 4000, "label": "ms" }
      }
    },
    {
      "definition": {
        "type": "query_value",
        "title": "CLS P75 (Last 24h)",
        "requests": [
          {
            "q": "p75:rum.cumulative_layout_shift{env:production}",
            "aggregator": "last"
          }
        ],
        "custom_unit": "score",
        "precision": 3
      }
    }
  ]
}
```

---

## 4. Template Dashboard Unifié (Grafana)

### Variables
```yaml
# datasources/prometheus.yml
apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    url: http://prometheus:9090
    isDefault: true
  
  - name: PostgreSQL
    type: postgres
    url: postgres:5432
    database: analytics
```

### Panels Layout

```
┌─────────────────────────────────────────┐
│ DORA Metrics (Last 30 Days)             │
├──────────┬──────────┬──────────┬────────┤
│ Deploy   │ Lead     │ Change   │ MTTR   │
│ Freq     │ Time     │ Failure  │        │
│ 45 /7d   │ 2.3h P95 │ 8%       │ 45min  │
└──────────┴──────────┴──────────┴────────┘

┌─────────────────────────────────────────┐
│ Web Vitals P75 (Last 7 Days)            │
├──────────┬──────────┬──────────────────┤
│ LCP      │ INP      │ CLS              │
│ 2.1s ✅  │ 180ms ✅ │ 0.08 ✅          │
└──────────┴──────────┴──────────────────┘

┌─────────────────────────────────────────┐
│ Build Performance                        │
│ [Graph: Build time P95 last 30 days]    │
│ Current: 4m 32s  Target: < 5min         │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Top 10 Slowest Pages (LCP)              │
│ /checkout       3.8s                    │
│ /product/123    3.2s                    │
│ /dashboard      2.9s                    │
└─────────────────────────────────────────┘
```

---

## 5. Alertes Recommandées

### Grafana Alerts

**DORA — Change Failure Rate spike:**
```yaml
alert: HighChangeFailureRate
expr: |
  (sum(increase(incidents_total{cause="deployment"}[7d])) / 
   sum(increase(deployments_total[7d]))) > 0.15
for: 1h
labels:
  severity: warning
annotations:
  summary: "Change failure rate above 15%"
  description: "{{ $value | humanizePercentage }} of deployments causing incidents"
```

**Web Vitals — LCP dégradé:**
```yaml
alert: LCPDegraded
expr: |
  histogram_quantile(0.75, 
    sum(rate(web_vitals_lcp_bucket{env="production"}[1h])) by (le)
  ) > 2500
for: 15m
labels:
  severity: warning
annotations:
  summary: "LCP P75 > 2.5s"
  description: "User experience degraded on production"
```

**Build Time — trop long:**
```yaml
alert: SlowBuildTime
expr: |
  histogram_quantile(0.95, 
    sum(rate(ci_build_duration_seconds_bucket{branch="main"}[24h])) by (le)
  ) > 600
for: 3h
labels:
  severity: info
annotations:
  summary: "Build time P95 > 10 minutes"
```

---

## 6. Collecte Données (instrumentations manquantes)

### GitHub Actions → Prometheus

**Workflow instrumentation:**
```yaml
# .github/workflows/metrics.yml
name: Push Metrics

on:
  workflow_run:
    workflows: ["CI"]
    types: [completed]

jobs:
  push-metrics:
    runs-on: ubuntu-latest
    steps:
      - name: Extract metrics
        id: metrics
        run: |
          DURATION=${{ github.event.workflow_run.updated_at }} - ${{ github.event.workflow_run.created_at }}
          echo "duration=$DURATION" >> $GITHUB_OUTPUT
      
      - name: Push to Prometheus Pushgateway
        run: |
          cat <<EOF | curl --data-binary @- http://pushgateway:9091/metrics/job/github_actions
          ci_build_duration_seconds{branch="${{ github.ref_name }}"} ${{ steps.metrics.outputs.duration }}
          deployments_total{env="production",version="${{ github.sha }}"} 1
          EOF
```

### Frontend (Angular) → Datadog RUM

Voir: `06_PRODUCTION/Observability_Advanced.md`

---

## 7. Checklist Dashboard Prod-Ready

- [ ] DORA 4 metrics trackées et visibles
- [ ] Web Vitals (LCP, INP, CLS) P75 affichées
- [ ] Alertes configurées (seuils dégradation)
- [ ] Historique 90j minimum (retention)
- [ ] Dashboards partagés équipe (lien Slack/wiki)
- [ ] Review hebdo métriques (stand-up / rétrospective)
- [ ] OKRs liés aux métriques (ex: LCP < 2s sur 95% pages)

---

## 8. Exemple OKRs Engineering

**Objective:** Améliorer vitesse delivery et qualité  
**Key Results Q1 2026:**
- KR1: Deployment Frequency passe de 2/semaine à 1/jour (DORA)
- KR2: Lead Time P95 < 4h (vs 12h actuellement)
- KR3: LCP P75 < 2s sur top 10 pages critiques (vs 3.2s)
- KR4: Change Failure Rate < 10% (vs 15%)

---

## 9. Liens

- DORA Metrics: https://dora.dev/
- SPACE Framework: https://queue.acm.org/detail.cfm?id=3454124
- Web Vitals: https://web.dev/vitals/
- Grafana Dashboards: https://grafana.com/grafana/dashboards/

**Réf KB:** `06_PRODUCTION/Observability_Advanced.md`, `05_PERFORMANCE_SECURITY/Performance_Audit_Lighthouse.md`.
