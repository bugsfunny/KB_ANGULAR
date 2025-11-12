# Stratégie de Release

> Cadencer les livraisons avec sécurité: versioning, canary, rollback.

---
## 1. Versioning
- SemVer: MAJOR.MINOR.PATCH
- Conventional commits → release notes automatiques
- Tags Git + changelog généré

---
## 2. Environnements
- Dev → Staging → Production
- Parité de config (12-factor)

---
## 3. Déploiement Progressif
- Canary 5-10% trafic pendant 30-60 min
- Gate automatique: error rate <2%, latence p95 <800ms
- Si OK → 100%, sinon rollback

---
## 4. Rollback
- Conserver n-2 builds prêts
- Feature flags pour désactiver feature isolée
- Base de données: migrations forward-only + scripts de safe-guard

---
## 5. Quality Gates
- Tests unitaires + intégration verts
- E2E critiques
- Lint/typecheck sans erreurs
- Lighthouse pas de régression >10%

---
## 6. Communication
- Change log lisible
- Message de release (impact, risques, steps de vérification)
- Runbook post-release (vérifs 15 min)

---
## 7. Checklist
- [ ] Release notes préparés
- [ ] Gate metrics configurés
- [ ] Plan de rollback prêt
- [ ] Feature flags testés
- [ ] Observabilité vérifiée
