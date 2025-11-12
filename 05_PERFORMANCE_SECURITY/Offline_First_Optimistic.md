# Offline First & Optimistic UI (Angular + Signals)

> Objectif: Continuer à fonctionner sans réseau, améliorer la perception de vitesse via mises à jour optimistes.

---
## 1. Concepts et définitions

### Offline-first (indépendant)
- L’application reste utile sans réseau. Les écritures/lectures s’appuient d’abord sur un stockage local et se synchronisent plus tard.
- Nécessite une stratégie de synchronisation, une file d’attente durable, la détection de conflits et une re‑hydratation au démarrage.

### Optimistic UI (indépendant)
- L’UI est mise à jour immédiatement en supposant que l’opération serveur va réussir.
- Améliore la perception de vitesse même en ligne. Peut s’utiliser sans offline-first (aucune persistance ni resynchronisation requise).

### Recouvrement (peuvent se croiser)
- Un produit offline-first peut utiliser des mises à jour optimistes pour masquer la latence et enregistrer l’intention d’action tant que le réseau est indisponible.
- Les deux restent des concepts distincts: offline-first vise la résilience hors ligne; optimistic UI vise la perception de réactivité.

---
## 2. Indépendance et recouvrement (guides de choix)
- Utiliser Optimistic UI seul quand: réseau fiable, besoin de feedback instantané, pas d’exigence hors-ligne.
- Utiliser Offline-first seul quand: usage terrain sans réseau, mais où l’UI peut attendre la synchro avant d’afficher l’état final (pas d’optimisme nécessaire).
- Combiner les deux quand: UX hautement réactive + continuité de service hors-ligne sont toutes deux critiques.

Exemples rapides:
- Optimistic seul: bouton « Like » qui incrémente localement puis confirme serveur; en cas d’échec, on revient à l’état précédent.
- Offline-first seul: saisie d’un formulaire stockée localement et synchronisée au retour réseau; l’UI n’affiche « synchronisé » qu’après confirmation.
- Croisement: création de tâche ajoutée instantanément (optimistic) et enregistrée dans une queue persistante (offline-first) pour envoi ultérieur.

---
## 3. Architecture de stockage [Offline-first]
| Couche | Tech | Usage |
|--------|------|-------|
| Mémoire (RAM) | Signals Store | State immédiat réactif |
| Persistant léger | IndexedDB (localforage) | Collections volumineuses |
| Persistant clé/valeur | localStorage | Petits flags, version cache |
| File d’attente | IndexedDB table queue | Opérations offline à rejouer |

---
## 4. Flux Optimistic [Optimistic]
```ts
interface Entity { id: string; title: string; pending?: boolean; }
const entities = signal<Entity[]>([]);
const loading = signal(false);

function optimisticAdd(input: Omit<Entity,'id'>) {
  const temp: Entity = { id: crypto.randomUUID(), ...input, pending: true };
  entities.update(list => [...list, temp]);
  // Cas Optimistic seul (en ligne): on appelle l’API et on confirme/rollback
  api.create(temp).then(() => markSynced(temp.id)).catch(() => rollback(temp.id));
}
```

Pending marquée → UI badge.

---
## 5. File d’attente & replay [Offline-first]
- Queue operations: {id, type, payload, retries, lastAttempt}
- Retry Backoff: 1s, 5s, 30s, stop après n tentatives
- Flush déclenchée: regain connexion (online event), focus window, interval watchdog

Croisement avec Optimistic: au lieu d’appeler l’API immédiatement, on ajoute aussi
`enqueueOperation({ type: 'ADD', payload: temp })` et `syncIfOnline()`.

---
## 6. Stratégies Optimistic [Optimistic]
| Type | Usage | Rollback |
|------|-------|----------|
| Insert | Création entité | Retirer item si échec |
| Update | Changement champs | Restaurer snapshot précédent |
| Delete | Suppression | Réinsérer item supprimé |

Snapshot avant opération pour rollback.

---
## 7. Détection conflits [Croisement]
- Versioning entité (version int)
- Serveur renvoie 409 + version actuelle
- Comparer diff local vs distant → stratégie merge ou override

Resolution: marquer conflit visuel + demander action utilisateur si critique.

---
## 8. Synchronisation progressive [Offline-first]
1. Flush queue ADD / UPDATE / DELETE
2. Re-fetch diff (If-None-Match / ETag)
3. Re-hydrate store signals
4. Purger opérations réussies

---
## 9. Performance
- Batch envoi opérations (chunk 20)
- Compression JSON (optionnel)
- Minimiser ré-renders: regrouper updates (batch scheduler)

---
## 10. QA approfondie (tests)

### Matrice de tests (extraits)
- Unitaires: queue (enqueue/dequeue/backoff), reducers/patch du store, rollback optimistic.
- Intégration: 
  - Optimistic seul: succès/échec API (200/500), latence élevée.
  - Offline-first: offline → enfile; retour online → flush; conflits 409.
- E2E (Cypress/Playwright):
  - Simuler offline/online, refresh page, fermeture/réouverture onglet.
  - Tester cohérence UI (badges pending, compteurs), conservation des actions après reload.

### Exemple Gherkin (comportement)
```
Feature: Création de tâche offline-first avec UI optimiste
  Scenario: L’utilisateur crée une tâche sans réseau
    Given l’application est hors-ligne
    When je crée une tâche "Acheter du lait"
    Then la tâche apparaît immédiatement avec un badge "en attente"
    And lorsque la connexion revient
    Then la tâche est synchronisée et le badge disparaît
```

### Critères QA complémentaires
- Couvrir transitions d’état: online → offline → online, et abandon (onglet fermé) puis reprise.
- Tests de persistance: données présentes en IndexedDB après reload.
- Tests de réconciliation: lors d’un 409, UI propose une résolution claire.

---
## 11. RGAA / Accessibilité (a11y)
- Signaler l’état réseau et de synchronisation via ARIA live regions (ex: `role="status"` + `aria-live="polite"`).
- Fournir un texte clair et non‑couleur‑dépendant pour les statuts (ex: « en attente de synchronisation »).
- Gestion du focus: après action optimiste, conserver le focus ou annoncer le changement pour lecteurs d’écran.
- Clavier: toutes les actions (annuler/retenter synchronisation) accessibles au clavier.
- Contraste suffisant pour badges/indicateurs; éviter les micro-indicateurs uniquement visuels.
- Messages d’erreur explicites lors de conflits; proposer options avec boutons labellisés.

Checklist RGAA:
- [ ] État réseau annoncé (texte + `aria-live`).
- [ ] Badge « pending » compréhensible au lecteur d’écran.
- [ ] Actions de résolution accessibles clavier.
- [ ] Focus management cohérent post‑action.
- [ ] Contraste conforme (WCAG AA).

---
## 12. Sécurité
- Ne jamais stocker tokens sensibles en IndexedDB
- Chiffrer données sensibles si nécessaire (AES local)
- Validation serveur autoritaire (server wins)

---
## 13. Checklists

### Offline-first
- [ ] File d’attente persistante (IndexedDB)
- [ ] Stratégie de backoff/flush
- [ ] Rehydratation au chargement
- [ ] Détection/resolution 409
- [ ] Re-fetch + ETag

### Optimistic UI
- [ ] Snapshot avant mutation
- [ ] Rollback fiable (insert/update/delete)
- [ ] Marqueurs visuels `pending`
- [ ] Tests succès/échec + latence

### QA & RGAA
- [ ] Matrice de tests en ligne/hors‑ligne
- [ ] Gherkin scénarios clés
- [ ] Annonces ARIA + focus management
- [ ] Contraste et clavier OK

---
## 14. Annexes
- Service Worker possible mais ici accent sur logique application
- Voir `Signal_Store_Pattern.md` pour store complet
