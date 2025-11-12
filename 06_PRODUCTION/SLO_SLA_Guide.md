# SLO / SLA / Error Budget

> Définir des objectifs de service mesurables, aligner produit et opérations, et piloter la fiabilité.

---
## 1. Définitions
- SLI: indicateur (ex: disponibilité mensuelle, latence p95)
- SLO: objectif (ex: 99.9% de disponibilité mensuelle)
- SLA: engagement contractuel (ex: crédits si SLO non atteint)
- Error Budget: 1 - SLO (marge d’erreur acceptable)

---
## 2. Choisir ses SLI/SLO
- Disponibilité (uptime) par fonctionnalité critique
- Latence p95 endpoints principaux
- Taux d’erreur (5xx, 4xx sélectionnés) < 1%
- Front: LCP médian, INP p95, taux d’erreur JS

---
## 3. Mesure & Source de vérité
- Backend: App Insights/Prometheus → Grafana
- Front: RUM (Web Vitals, Sentry)
- Corrélation via CorrelationId

---
## 4. Gouvernance Error Budget
- Si budget consommé > 50%: geler features risquées, prioriser fiabilité
- Si consommé 100%: freeze des déploiements non fixes
- Revue hebdo: consommation, causes, actions

---
## 5. Dashboards & Alerting
- SLO burn rate (consommation budget)
- Disponibilité par service/feature
- Alertes multi-niveaux (warning/critical)

---
## 6. Mise en place
1. Définir SLI/SLO par service/feature
2. Implémenter collecte (metrics/traces)
3. Configurer dashboards et alertes
4. Documenter SLA (contrat)
5. Boucle d’amélioration continue (post-mortems)

---
## 7. Annexes
- SRE Workbook (Google)
- Calcul burn rate (multi fenêtres)
