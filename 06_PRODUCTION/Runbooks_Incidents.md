# 🚨 Runbooks Incidents — Playbooks Opérationnels (API/DB/CDN/Auth)

> Procédures de diagnostic et résolution rapide pour incidents production.

---

## 1. Runbook: API Down / 5xx Errors

### Symptômes
- Health check `/health` retourne 503
- Logs backend: `System.Exception`, `TimeoutException`
- Sentry spike errors

### Diagnostic

```bash
# 1. Vérifier status API
curl -I https://api.example.com/health

# 2. Logs récents (Kubernetes)
kubectl logs -l app=api --tail=100

# 3. Métriques CPU/Mem
kubectl top pods -l app=api

# 4. Connexions DB actives
psql -c "SELECT count(*) FROM pg_stat_activity WHERE state = 'active';"
```

### Résolution

| Cause                  | Action                                                |
|------------------------|-------------------------------------------------------|
| **OOM (Out of Memory)**| `kubectl scale deployment api --replicas=5`           |
| **DB connection pool** | Augmenter max connections dans `appsettings.json`     |
| **Deadlock SQL**       | Identifier query lente: `SELECT * FROM pg_stat_activity WHERE wait_event_type IS NOT NULL;` |
| **Code bug déployé**   | Rollback: `kubectl rollout undo deployment/api`       |

### Escalation
- Si résolution > 15min → Escalate to on-call backend lead
- Créer incident Slack: `/incident api-down`

---

## 2. Runbook: Database Slow Queries

### Symptômes
- API latency > 2s (P95)
- Logs: `Npgsql.NpgsqlException: timeout`

### Diagnostic

```sql
-- Top 10 queries lentes
SELECT 
  query, 
  calls, 
  mean_exec_time, 
  total_exec_time 
FROM pg_stat_statements 
ORDER BY mean_exec_time DESC 
LIMIT 10;

-- Locks actifs
SELECT * FROM pg_locks WHERE NOT granted;

-- Table bloat
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Résolution

| Cause               | Action                                           |
|---------------------|--------------------------------------------------|
| **Missing index**   | `CREATE INDEX CONCURRENTLY idx_name ON table(col);` |
| **Table bloat**     | `VACUUM FULL table_name;` (fenêtre maintenance)  |
| **Lock contention** | Identifier blocker: `SELECT pg_cancel_backend(pid);` |
| **Connection leak** | Restart API pods: `kubectl rollout restart deployment/api` |

---

## 3. Runbook: CDN Cache Issues (404 / Stale Content)

### Symptômes
- Users signalent assets 404
- Angular app charge ancienne version après déploiement
- CloudFront errors spike

### Diagnostic

```bash
# 1. Vérifier cache status
curl -I https://cdn.example.com/main.js | grep -i x-cache

# 2. Tester origin direct
curl -I https://origin.example.com/main.js

# 3. CloudFront distribution status
aws cloudfront get-distribution --id E123456 --query 'Distribution.Status'
```

### Résolution

| Cause                     | Action                                                         |
|---------------------------|----------------------------------------------------------------|
| **Cache non invalidé**    | `aws cloudfront create-invalidation --distribution-id E123456 --paths "/*"` |
| **Origin inaccessible**   | Vérifier S3 bucket policy / ALB health                         |
| **index.html cached**     | Forcer `Cache-Control: no-cache` header sur index.html        |
| **Déploiement incomplet** | Redéployer: `npm run deploy`                                   |

---

## 4. Runbook: Authentication Failures (401/403)

### Symptômes
- Users ne peuvent plus se logger
- Logs: `Invalid JWT signature`
- Auth0 dashboard errors spike

### Diagnostic

```bash
# 1. Tester login flow
curl -X POST https://auth.example.com/oauth/token \
  -d grant_type=password \
  -d username=test@example.com \
  -d password=xxx

# 2. Vérifier JWT secret (backend)
kubectl get secret api-secrets -o jsonpath='{.data.JWT_SECRET}' | base64 -d

# 3. Auth0 logs
# → Dashboard > Monitoring > Logs
```

### Résolution

| Cause                   | Action                                                   |
|-------------------------|----------------------------------------------------------|
| **Token expiré**        | Vérifier `exp` claim: `jwt.io` decode                    |
| **Secret rotation**     | Rollback ou redéployer avec nouveau secret               |
| **Auth0 downtime**      | Check status: https://status.auth0.com                   |
| **CORS misconfigured**  | Ajouter origin dans Auth0 allowed callbacks              |

---

## 5. Runbook: Frontend Deploy Rollback

### Symptômes
- Sentry error spike après deploy
- Users signalent écran blanc
- `main.js` errors in console

### Diagnostic

```bash
# 1. Identifier version déployée
curl https://app.example.com/version.json

# 2. Comparer avec version précédente
git diff v1.2.3 v1.2.4 -- src/

# 3. Vérifier source maps
curl https://app.example.com/main.js.map
```

### Résolution

```bash
# Rollback CDN (CloudFront)
aws s3 sync s3://backup-bucket/v1.2.3/ s3://prod-bucket/ --delete
aws cloudfront create-invalidation --distribution-id E123456 --paths "/*"

# Ou rollback tag Git
git checkout v1.2.3
npm run build
npm run deploy
```

---

## 6. Template Incident Report

```markdown
# Incident: [Titre court]

**Date:** YYYY-MM-DD HH:MM UTC  
**Durée:** 45min  
**Severité:** Critical | High | Medium  

## Impact
- Users affectés: 1,200 (15%)
- Revenue loss: $X,XXX
- SLO breach: API uptime 99.5% → 98.2%

## Timeline
| Time  | Event                                   |
|-------|-----------------------------------------|
| 14:00 | Deploy v2.3.0                           |
| 14:05 | Sentry errors spike (+500%)             |
| 14:10 | On-call notified                        |
| 14:25 | Rollback initiated                      |
| 14:45 | Service restored                        |

## Root Cause
Missing index on `orders.customer_id` → query timeout → API 503.

## Resolution
1. Rollback deploy
2. CREATE INDEX CONCURRENTLY idx_orders_customer_id
3. Re-deploy v2.3.1 with index migration

## Action Items
- [ ] Add pre-deploy DB query analysis (owner: @backend-lead, due: 2025-12-20)
- [ ] Implement canary deploy (10% traffic) (owner: @devops, due: 2025-12-31)
- [ ] Add alert: query latency P95 > 1s (owner: @sre, due: 2025-12-15)

## Postmortem
Link: [POSTMORTEM_2025-11-12.md](.github/POSTMORTEM_2025-11-12.md)
```

---

## Checklist Runbook

- [ ] Runbooks documentés (API, DB, CDN, Auth)
- [ ] Commandes de diagnostic testées
- [ ] Escalation paths définis (Slack, PagerDuty)
- [ ] Playbooks accessibles 24/7 (wiki, Notion)
- [ ] Game day simulés (chaos engineering)

---

## Liens

- Incident Management: https://www.pagerduty.com/resources/learn/incident-response-process/
- Postmortem Template: `.github/POSTMORTEM_TEMPLATE.md`

**Réf KB:** `06_PRODUCTION/Observability_Advanced.md`, `06_PRODUCTION/Dashboard_Metrics_DORA_SPACE.md`.
