# Tests de Contrat API (Pact)

> Détecter les ruptures entre consommateurs (front) et fournisseur (backend) avant l’intégration.

---
## 1. Concepts
- Consumer-Driven Contracts (CDC): le front définit ses attentes, le back s’y conforme
- Pact Broker: partage des contrats et états de validation
- Provider verification: exécuter les contrats côté API

---
## 2. Stack suggérée
- Front: Pact JS (consommateur)
- Back .NET: PactNet (provider)
- CI: publication des pacts + vérification provider sur branche

---
## 3. Workflow
1) Front écrit tests de contrat → génère pact.json
2) Publier pact vers Broker (ou artefact build)
3) Back exécute verification tests contre son API locale/stub
4) Gate: si rupture → PR échouée

---
## 4. Exemple (schéma minimal)
- Interaction: GET /api/orders/42 → 200 avec body { id, total }
- Pact côté front définit expectation: status, headers, body shape
- Verification côté back lance l’API et compare les interactions

---
## 5. Bonnes pratiques
- Versionner les schémas (semver contrats)
- Champs optionnels vs requis explicités
- Fixtures de données stables pour provider
- Intégrer dans pipeline PR (consumer) et sur main (provider)

---
## 6. Intégration CI
- Job front: pack + publish pact
- Job back: pull pacts + run provider verification
- Badge statut sur README

---
## 7. Annexes
- pact-js, pact-broker, pactnet
- Alternative: OpenAPI + Dredd (contract testing)
