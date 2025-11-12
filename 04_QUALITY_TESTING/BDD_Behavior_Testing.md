# Behavior Driven Development (BDD) Angular + .NET

> Décrire comportements métier avec un langage partagé (Gherkin) et les automatiser.

---
## 1. Gherkin Syntaxe
```
Feature: Panier
  Scenario: Ajouter un produit au panier
    Given un utilisateur sur la page produit
    When il clique sur "Ajouter au panier"
    Then le panier affiche 1 article
```

---
## 2. Outils
| Front | Back |
|-------|------|
| Cypress + cypress-cucumber-preprocessor | SpecFlow (.NET) |
| Playwright + cucumber-js | ASP.NET Integration Tests + SpecFlow |

---
## 3. Intégration Cypress
```js
// cypress/e2e/add-to-cart.feature
Feature: Panier
  Scenario: Ajouter produit
    Given je suis sur "/produits/42"
    When je clique sur "Ajouter au panier"
    Then le compteur panier vaut "1"
```

```ts
// cypress/support/step_definitions/cart.steps.ts
import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';

Given('je suis sur {string}', (url: string) => { cy.visit(url); });
When('je clique sur {string}', (label: string) => { cy.contains(label).click(); });
Then('le compteur panier vaut {string}', (count: string) => { cy.get('[data-test=cart-count]').should('have.text', count); });
```

---
## 4. SpecFlow Exemple
```csharp
[Binding]
public class CartSteps {
  private readonly TestContext _ctx;
  public CartSteps(TestContext ctx) => _ctx = ctx;

  [Given("un panier vide")] public void GivenEmptyCart() { _ctx.Cart = new Cart(); }
  [When("j'ajoute un produit")] public void WhenAddProduct() { _ctx.Cart.Add(Product.Test()); }
  [Then("le panier contient (.*) article")] public void ThenCartHas(int expected) { Assert.Equal(expected, _ctx.Cart.Count); }
}
```

---
## 5. Valeur
- Alignement métier/technique
- Documentation vivante
- Tests lisibles par PO

---
## 6. BDD vs TDD
| TDD | BDD |
|-----|-----|
| Focus technique API/classe | Focus comportement métier |
| Tests plus granulaires | Scénarios end-to-end |
| Nomme intentions code | Nomme règles métier |

Approche hybride: BDD pour flux clés + TDD pour composants métiers.

---
## 7. Bonnes pratiques
- Scénarios courts (3-5 étapes)
- Pas de détails UI (abstraction sélecteurs)
- Réutilisation steps paramétriques
- Idempotence (état bien contrôlé)

---
## 8. Checklist
- [ ] Feature décrite du point de vue métier
- [ ] Steps réutilisables
- [ ] Orphelins (steps non utilisés) supprimés
- [ ] Exécution dans CI
- [ ] Rétro-documentation dans KB si règle nouvelle
