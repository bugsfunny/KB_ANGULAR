# 📝 Template Postmortem Incident

> Structure standardisée pour documenter incidents, identifier causes racines, prévenir récurrence.

---

## Métadonnées

**Incident ID:** INC-2025-XXX  
**Titre:** [Description courte]  
**Date incident:** YYYY-MM-DD HH:MM UTC  
**Durée:** XXh XXmin  
**Sévérité:** 🔴 P1 (Critical) / 🟡 P2 (Major) / 🟢 P3 (Minor)  
**Services impactés:** [Angular App, API .NET, DB, CDN, etc.]  
**Auteur postmortem:** [Nom]  
**Date postmortem:** YYYY-MM-DD  
**Reviewers:** [Noms]

---

## Résumé Exécutif (2-3 phrases)

[Décrire ce qui s'est passé, impact utilisateurs, temps résolution]

**Exemple:**  
> Le 12 novembre 2025 à 14:32 UTC, l'API de checkout est devenue indisponible (500 errors) suite à un déploiement de la version 2.4.0. Les utilisateurs ne pouvaient plus finaliser leurs achats. Le service a été restauré à 15:17 UTC via rollback, affectant ~450 utilisateurs sur une fenêtre de 45 minutes.

---

## Impact

### Utilisateurs
- **Nombre affecté:** ~450 utilisateurs  
- **Géographies:** EU, US  
- **Fonctionnalités cassées:** Checkout (paiement bloqué), historique commandes (lent)

### Business
- **Revenue perdu:** ~15k€ (estimation)  
- **Transactions échouées:** 87  
- **SLA breach:** Oui (availability 99.9% → 99.7% ce mois)

### Métriques techniques
- **Taux d'erreur:** 42% (vs < 1% baseline)  
- **Latence P95:** 8.2s (vs 350ms baseline)  
- **Availability:** 87% pendant incident

---

## Timeline (UTC)

| Heure | Événement | Acteur |
|---|---|---|
| 14:30 | Déploiement v2.4.0 démarré (CI/CD auto) | GitHub Actions |
| 14:32 | Première erreur 500 détectée (logs) | Datadog Alert |
| 14:33 | Spike taux erreur checkout API (30% → 42%) | - |
| 14:35 | Alerte PagerDuty déclenchée | Monitoring |
| 14:37 | Incident créé, escalade équipe on-call | Engineer A |
| 14:40 | Investigation logs: NullReferenceException dans PaymentService | Engineer A |
| 14:45 | Tentative hotfix (désactivation feature flag `new-payment-flow`) | Engineer A |
| 14:48 | Feature flag OFF, taux erreur stable à 40% (pas d'amélioration) | - |
| 14:52 | Décision rollback v2.4.0 → v2.3.5 | Tech Lead |
| 14:55 | Rollback déployé | CI/CD |
| 15:02 | Taux erreur chute à 5% | - |
| 15:10 | Taux erreur < 1% (normal) | - |
| 15:17 | Incident résolu, monitoring 30 min supplémentaires | - |
| 15:45 | Postmortem meeting schedulé | Team |

---

## Cause Racine (5 Whys)

### Problème observé
API checkout retourne 500 errors (NullReferenceException dans PaymentService).

### 5 Whys

1. **Pourquoi l'API retournait 500?**  
   → NullReferenceException lors de l'accès à `paymentMethod.Provider`.

2. **Pourquoi `paymentMethod.Provider` était null?**  
   → La migration DB v2.4.0 n'avait pas rempli la colonne `Provider` pour les anciennes méthodes de paiement.

3. **Pourquoi la migration n'a pas rempli cette colonne?**  
   → Script de migration incomplet (seules les nouvelles lignes avaient Provider = 'Stripe' par défaut).

4. **Pourquoi le script était incomplet?**  
   → Développeur n'a pas considéré les données existantes (focus sur nouveaux enregistrements uniquement).

5. **Pourquoi ce problème n'a pas été détecté avant prod?**  
   → Base de données de staging vide (seed data récent uniquement, pas de données legacy).

### Cause racine finale
Migration DB incomplète + seed data staging non représentatif de prod.

---

## Résolution

### Actions immédiates (pendant incident)
1. **14:45** - Tentative feature flag OFF (échec, car problème DB pas feature).
2. **14:52** - Décision rollback v2.4.0 → v2.3.5.
3. **14:55** - Rollback exécuté via CI/CD (GitHub Actions workflow manual).
4. **15:10** - Service restauré, monitoring intensif 30 min.

### Fix permanent (post-incident)
1. **15/11** - Correction migration: `UPDATE PaymentMethods SET Provider = 'Stripe' WHERE Provider IS NULL;`
2. **16/11** - Tests E2E ajoutés couvrant ancien + nouveau payment flow.
3. **17/11** - Seed staging avec snapshot anonymisé prod (1000 lignes legacy).

---

## Actions Correctives (Prévention)

### Court terme (< 1 semaine)

| Action | Responsable | Deadline | Status |
|---|---|---|---|
| Corriger migration DB (backfill Provider) | Engineer A | 15/11 | ✅ Done |
| Déployer fix v2.4.1 en staging | Engineer A | 16/11 | ✅ Done |
| Tests E2E anciens payment methods | QA Lead | 17/11 | ✅ Done |
| Seed staging avec données legacy | DevOps | 17/11 | ✅ Done |

### Moyen terme (< 1 mois)

| Action | Responsable | Deadline | Status |
|---|---|---|---|
| Checklist PR migrations DB (review data impact) | Tech Lead | 25/11 | 🟡 In Progress |
| Alerte Datadog sur spike NullRef exceptions | DevOps | 30/11 | 🔵 Planned |
| Runbook rollback automatisé (< 2 min) | DevOps | 05/12 | 🔵 Planned |
| Formation équipe: debugging prod incidents | Tech Lead | 15/12 | 🔵 Planned |

### Long terme (> 1 mois)

| Action | Responsable | Deadline | Status |
|---|---|---|---|
| Canary deploys (10% trafic 15 min avant full) | DevOps | Q1 2026 | 🔵 Planned |
| Automated rollback si error rate > 5% | DevOps | Q1 2026 | 🔵 Planned |
| Smoke tests post-deploy automatiques | QA | Q1 2026 | 🔵 Planned |

---

## Leçons Apprises

### Ce qui a bien fonctionné ✅
- Alertes Datadog déclenchées rapidement (2 min après spike).
- Équipe on-call réactive (7 min pour investigation).
- Rollback process fonctionnel (3 min exec).
- Communication interne fluide (Slack #incidents).

### Ce qui doit s'améliorer ❌
- Seed data staging pas représentatif prod → **Action:** anonymiser + importer subset prod.
- Pas de tests E2E couvrant legacy data → **Action:** enrichir suite tests.
- Décision rollback prise 15 min après début incident → **Action:** runbook + seuils auto-rollback.
- Feature flag essayé alors que problème DB (perte temps) → **Action:** mieux diagnostiquer avant action.

### Risques résiduels
- Autres colonnes nullable non testées sur anciennes données → **Action:** audit schema complet.
- Rollback manuel (humain dans la boucle) → **Action:** automatiser si metrics dégradées.

---

## Métriques Incident

### SLO Impact
- **Availability SLO:** 99.95% (mensuel)  
- **Availability réelle ce mois:** 99.88% (breach -0.07%)  
- **Error budget restant:** 23 min sur 217 min mensuels

### MTTR (Mean Time To Recovery)
- **Temps détection:** 2 min (alerte auto)  
- **Temps diagnostic:** 18 min (investigation logs + feature flag test)  
- **Temps résolution:** 25 min (décision rollback + deploy)  
- **MTTR total:** **45 min** (vs objectif < 1h ✅)

### Coûts
- **Engineering time:** 4 personnes × 2h = 8h  
- **Revenue perdu:** ~15k€  
- **Crédit clients:** 2k€ (geste commercial)

---

## Appendices

### A. Logs clés

```
[2025-11-12 14:32:15 UTC] ERROR PaymentService: NullReferenceException at PaymentService.ProcessPayment(PaymentMethod method)
   at method.Provider.GetApiKey() in PaymentService.cs:line 142
   StackTrace: ...
   
[2025-11-12 14:33:42 UTC] ERROR CheckoutController: 500 Internal Server Error
   TraceId: abc-def-123
   UserId: user-456
```

### B. Migration DB v2.4.0 (problématique)

```sql
-- Migration incomplète
ALTER TABLE PaymentMethods ADD COLUMN Provider VARCHAR(50) DEFAULT 'Stripe';

-- ❌ Manquant: UPDATE anciennes lignes
-- ✅ Fix:
UPDATE PaymentMethods SET Provider = 'Stripe' WHERE Provider IS NULL;
```

### C. Graphiques

[Insérer capture Datadog: spike error rate 14:32-15:10]  
[Insérer capture latency P95 pendant incident]

---

## Sign-off

**Postmortem approuvé par:**
- Tech Lead: [Nom] - [Date]
- Engineering Manager: [Nom] - [Date]
- Product Owner: [Nom] - [Date]

**Actions trackées dans:** [Jira Epic INCIDENT-XXX]  
**Prochaine review:** 2025-12-12 (1 mois post-incident)

---

**Template version:** 1.0  
**Dernière mise à jour:** Novembre 2025  
**Réf KB:** `06_PRODUCTION/TMA_Runbook.md`, `06_PRODUCTION/SLO_SLA_Guide.md`
