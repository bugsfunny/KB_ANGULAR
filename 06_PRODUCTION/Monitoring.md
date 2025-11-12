# Monitoring & Observabilité (Angular + .NET)

> Objectif: Détecter problèmes tôt, réduire MTTR, améliorer fiabilité.

---
## 1. Piliers
- Logs (texte structuré, corrélation)
- Metrics (latence, taux erreur, Web Vitals)
- Traces distribuées (OpenTelemetry)
- Alerting (seuils / anomalies)
- Dashboards (tendance, capacité)

---
## 2. Front (Angular)
- Web Vitals: LCP, FID, CLS (library web-vitals)
- Error Boundary / Global Error Handler
- Custom Events (UI interactions clés)
- Performance Marks (User timing API)
- Session correlation id (injecté dans headers)

---
## 3. Backend (.NET)
- Serilog + enrichers (CorrelationId, UserId)
- OpenTelemetry traces (HTTP, DB, external calls)
- Health Checks `/health` liveness + readiness
- Metrics Prometheus (histogram latence, counters erreurs)

---
## 4. Corrélation
- Header `X-Correlation-Id` généré côté frontend
- Propagé à chaque requête
- Associé à traceId (OpenTelemetry) + logs Serilog

---
## 5. Alerting
| Signal | Seuil | Action |
|--------|-------|--------|
| Error Rate API | >2% 5m | Escalade P2 |
| LCP | >4s médian | Audit perf ciblé |
| Latence p95 | >800ms | Profiling backend |
| Incidents P1 | >1 semaine | Revue architecture |

Alertes cumulatives et suppression du bruit (debounce).

---
## 6. Dashboards
- Performance (LCP, TTFB, API p95)
- Fiabilité (error rate, incidents)
- Capacité (CPU, mémoire, DB connections)
- Business (feature adoption events)

---
## 7. Sécurité Monitoring
- Fréquence refresh token anormale
- Tentatives login échouées rapides (bruteforce)
- Variation taille payload suspecte

---
## 8. Pipeline Observabilité
1. Collecte (agents, SDK)
2. Agrégation (App Insights / Prometheus + Grafana)
3. Analyse (logs + traces corrélées)
4. Alerting (règles dynamiques)
5. Feedback (Runbook TMA)

---
## 9. Tests Observabilité
- Test que logs importants émis (startup, erreurs)
- Trace end-to-end (feature critique)
- Simuler panne pour vérifier alerte

---
## 10. Checklist
- [ ] CorrelationId en place
- [ ] Web Vitals collectés
- [ ] Traces backend + DB
- [ ] Metrics latence + erreur
- [ ] Health checks exposés
- [ ] Dashboards partagés
- [ ] Alertes seuils définies
- [ ] Revue mensuelle KPI

---
## 11. Annexes
- Voir `TMA_Runbook.md` pour processus incident
- Voir `Release_Strategy.md` pour canary & rollback
