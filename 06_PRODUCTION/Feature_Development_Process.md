# Processus de Développement de Fonctionnalité

> Cadre opératoire pour livrer vite, bien, et sans régression.

---
## 1. Discovery & Scoping
- User story (INVEST) + critères d’acceptation (Gherkin)
- Design technique bref (sequence, données, contrats API)
- Risques/assomptions documentés
- Definition of Ready (DOR) validée

---
## 2. Stratégie Technique
- Découpage vertical (front+back)
- Feature Flag (config/toggle)
- Contrats API en premier (OpenAPI)
- Données: migration scriptée (EF Core migrations)

---
## 3. TDD & Qualité
- Tests d’abord: unitaires (front/back) + component tests
- Mocks vs integration: privilégier intégration pour flux critiques
- Coverage minimal: 80% sur modules touchés
- Lint + format + commit hooks (conventional commits)

---
## 4. Implémentation Angular
- Standalone components + OnPush
- State local (signals) ou facade store si nécessaire
- RxJS: switchMap par défaut, gérer cancelations
- Accessibilité (ARIA), i18n si exposé

---
## 5. Implémentation Backend .NET
- CQRS (médiation), validations FluentValidation
- Endpoints REST typés + pagination/filtrage
- Sécurité: scopes, claims, autorisations par handler
- Logs + métriques spécifiques à la feature

---
## 6. Revue & Explication (AI + Humain)
- PR template: contexte, décisions, risques
- Passage par l’AI Review (guide + prompts)
- Revue humaine focalisée sur design, sécurité, perf
- Demo courte en fin de PR

---
## 7. Déploiement Progressif
- Canary: 5-10% trafic
- Observabilité: erreurs, latence, web vitals
- Rollback via feature flag ou déploiement précédent

---
## 8. DOD (Definition of Done)
- [ ] Tests verts (unit, component, e2e ciblés)
- [ ] Docs KB mises à jour
- [ ] Observabilité en place (logs/metrics)
- [ ] Feature flag par défaut OFF en prod (si sensible)
- [ ] Perf: pas de régression > 10% sur p95

---
## 9. Checklist Sécurité & Perf
- [ ] Validations côté serveur
- [ ] XSS/CSRF mitigées + CSP
- [ ] Secrets en vault
- [ ] Lazy loading + code-splitting
- [ ] Images optimisées + cache headers

---
## 10. KPI Delivery
- Lead Time (commit → prod)
- Change Failure Rate
- MTTR
- Deployment Frequency

---
## 11. Modèles
- PR Template, Issue Template (bug/feature)
- Exemple de Feature Flag
- Exemple de test d’acceptation Gherkin
