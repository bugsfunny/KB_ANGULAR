# DDD + TDD Synergy

> Combiner Domain-Driven Design et Test-Driven Development pour un code centré métier, robuste et évolutif.

---
## 1. Objectif
- Capturer langage ubiquiste
- Faire émerger modèle via tests
- Réduire risque régression

---
## 2. Cycle
1. Conversation métier → Termes & invariants
2. Définir test domaine (règle) → échoue
3. Implémenter minimum → passe
4. Refactor (nommage, invariants explicites)
5. Ajouter cas bord → renforcer modèle

---
## 3. Exemples Invariant
```csharp
// Test invariant montant non négatif
[Fact]
public void Total_Negatif_Interdit() {
  var order = new Order();
  Assert.Throws<DomainException>(() => order.ApplyDiscount(-10));
}
```

Test force création exception spécifique => clarifie domaine.

---
## 4. Avantages
| Aspect | DDD+TDD |
|--------|---------|
| Clarté | Modèle reflète parlé métier |
| Évolution | Changements guidés par règles testées |
| Robustesse | Invariants testés empêchent dérives |
| Documentation | Tests = spécifications exécutables |

---
## 5. Anti-Patterns
- Sur-spécifier tôt (modèle trop rigide)
- Ignorer vocabulaire métier (termes techniques internes)
- Tests UI confondus avec tests domaine

---
## 6. Checklist
- [ ] Langage ubiquiste consigné
- [ ] Invariants listés
- [ ] Tests domaine couvrent invariants
- [ ] Exceptions métier explicites
- [ ] Refactor régulier du modèle

---
## 7. Intégration CI
- Domain tests rapides (fail fast)
- Coverage invariants monitoré
- Rapport sur modifications modèle (diff types)
