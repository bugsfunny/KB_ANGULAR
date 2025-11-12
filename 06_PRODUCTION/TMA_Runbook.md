# TMA Runbook (Tierce Maintenance Applicative)

> Objectif: Garantir la continuité de service, la qualité, et l'optimisation coûts pour l'application Angular + Backend .NET.

---
## 1. Périmètre
- Correctifs bugs (bloquants, majeurs, mineurs)
- Sécurité (patch CVE, dépendances vulnérables)
- Performance (régressions temps réponse, SLA Apdex)
- Montées de version (Angular, .NET, libs)
- Petites évolutions (< 2 jours dev)

---
## 2. SLA & Priorisation
| Criticité | Description | SLA Réponse | SLA Résolution |
|----------|-------------|-------------|----------------|
| P1 Bloquant | Service indisponible | 30 min | 4h |
| P2 Majeur | Fonction clé dégradée | 2h | 1j |
| P3 Standard | Bug non bloquant | 4h | 3j |
| P4 Mineur | Cosmetic / amélioration | 8h | 5j |

Escalade: P1 → Alerte équipe + canal #incident. 

---
## 3. Processus Incident
1. Détection (Monitoring, Ticket client, Alerting)
2. Qualification (reproductibilité, impact, criticité)
3. Assignation (Dev référent domaine)
4. Diagnostic (logs, traces, profiling)
5. Correctif (patch, tests, PR)
6. Validation (automated + QA smoke)
7. Déploiement (canary → prod)
8. Post-mortem (root cause, actions préventives)

Checklist Incident:
- [ ] Log corrélé (traceId)
- [ ] Test unitaire reproduisant bug
- [ ] PR avec description RCA
- [ ] Ajout monitoring si manquant

---
## 4. Outils & Monitoring
- Logs: Serilog + Seq / Azure App Insights
- Metrics: Response time, error rate, CPU, memory
- Front: Web Vitals (LCP, FID, CLS)
- Alerting: seuils error rate > 2%, LCP > 4s
- Dashboards hebdo + récap mensuel

---
## 5. Sécurité Continue
- Scan dépendances (GitHub Dependabot)
- Audit OWASP mensuel rapide (checklist)
- Rotation secrets (Azure Key Vault) 90j
- Vérification JWT + Refresh flow (anomalies fréquence)

---
## 6. Performance Continue
- Audit Lighthouse mensuel
- Profiling backend endpoints lents (p95)
- Review queries EF Core (Include, pagination)
- Front: bundle size tracking (source-map-explorer)

---
## 7. Backlog TMA
Catégories:
- Bugs
- Tech Debt
- Sécurité
- Perf
- Upgrade

Kanban WIP Limit: 2 par développeur.

Revue hebdo:
- Tri bugs récurrents
- Top 5 tâches valeur ROI

---
## 8. Montée de Version (Résumé)
- Voir `Upgrade_Angular_Guide.md`
- Planning semestriel (Angular major)
- Tests de non régression focale (domaines critiques)

---
## 9. Documentation & Connaissance
- KB mise à jour à chaque correctif majeur
- Ajout section "Known Issues" + workarounds
- Patterns récurrents factorisés

---
## 10. KPI & Reporting
Indicateurs:
- MTTR (Mean Time To Repair)
- TTR Médians par criticité
- % incidents récurrents (objectif <10%)
- Couverture tests (%)
- Débit évolutions / mois

Tableau mensuel PDF + synthèse décisionnelle (risques, recommandations).

---
## 11. Gouvernance
Rituels:
- Daily (suivi incidents)
- Weekly Ops Review
- Monthly Steering (KPI + roadmap évolutions)

Rôles:
- Lead Tech
- Ops/Monitoring
- QA
- Product Owner

---
## 12. Amélioration Continue
Boucle:
Incident → RCA → Action préventive → Validation → Standardisation.

Automatiser dès que possible (scripts upgrade, génération tests, lint autofix, sécurité).
