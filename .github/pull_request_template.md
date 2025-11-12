## 📋 Description

<!-- Décrivez le changement et sa motivation -->

**Ticket:** JIRA-XXX  
**Type:** 🐛 Bug Fix | ✨ Feature | ♻️ Refactor | 📚 Docs | 🔒 Security

---

## 🎯 Objectifs

- [ ] Résout #issue-number
- [ ] Implémente [User Story](lien)
- [ ] Fix regression détectée en prod

---

## 🧪 Tests

### Coverage
- [ ] Unit tests ajoutés/modifiés
- [ ] Coverage >= 80% (lignes modifiées)
- [ ] E2E tests mis à jour (si UI change)

### Test Plan
<!-- Décrivez les scénarios testés manuellement -->

1. Scénario nominal: ...
2. Edge case: ...
3. Régression check: ...

**Screenshots (si UI):**
<!-- Ajouter before/after si changement visuel -->

---

## 🔐 Security

- [ ] Pas de secrets hardcodés (vérifier avec `gitleaks`)
- [ ] Input validation ajoutée
- [ ] OWASP Top 10 consulté (si feature sensible)
- [ ] Dépendances scannées (`npm audit`)

---

## 📊 Performance

- [ ] Pas de régression (Lighthouse score)
- [ ] Lazy loading appliqué (si nouvelle route)
- [ ] Images optimisées (WebP, srcset)
- [ ] Bundle size check (`npm run analyze`)

**Metrics:**
- LCP: ... ms
- FID: ... ms
- CLS: ...

---

## ♿ Accessibility

- [ ] Sémantique HTML correcte
- [ ] Attributs ARIA ajoutés
- [ ] Navigation clavier testée
- [ ] Lighthouse Accessibility >= 95

---

## 📖 Documentation

- [ ] README mis à jour
- [ ] CHANGELOG.md entrée ajoutée
- [ ] JSDoc/TSDoc commentaires
- [ ] Architecture Decision Record (ADR) créé si changement majeur

---

## 🚀 Déploiement

- [ ] Feature flag configuré (si rollout progressif)
- [ ] Migrations DB incluses (si schéma change)
- [ ] Rollback plan documenté
- [ ] Monitoring alerts configurés

**Env de test:** staging  
**Date de déploiement prévue:** YYYY-MM-DD

---

## ✅ Checklist Reviewer

### Code Quality
- [ ] Code lisible et idiomatique
- [ ] Pas de duplication (DRY)
- [ ] Nommage clair (variables, fonctions)
- [ ] Pas de console.log oubliés

### Architecture
- [ ] Respecte patterns du projet
- [ ] Pas de couplage fort
- [ ] Injection de dépendances correcte
- [ ] State management cohérent

### Tests
- [ ] Tests pertinents et maintenables
- [ ] Pas de tests flaky
- [ ] Mocks appropriés

---

## 🔗 Liens

- [Jira Ticket](https://jira.example.com/PROJ-XXX)
- [Design Figma](https://figma.com/...)
- [ADR](docs/adr/ADR-XXX-feature-name.md)

---

## 💬 Notes pour les reviewers

<!-- Contexte additionnel, trade-offs, décisions techniques -->

---

## 📚 Références KB

- [ ] `05_PERFORMANCE_SECURITY/Security_Scanning.md` - Security checks
- [ ] `07_TESTS/Tests_E2E_Playwright.md` - E2E testing strategy
- [ ] `06_PRODUCTION/Dashboard_Metrics_DORA_SPACE.md` - Metrics impact
