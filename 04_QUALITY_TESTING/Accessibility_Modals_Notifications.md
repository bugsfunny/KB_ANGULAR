# Accessibilité: Modales, Notifications & Feedback Temps Réel

> Patterns ARIA/WCAG pour dialogues, alertes, toasts, spinners et mises à jour dynamiques.

---
## 1. Objectifs
- Garantir que les interactions critiques (confirmation, erreurs, succès) sont perçues par tous (lecteur d'écran, clavier).
- Prévenir la perte de focus ou les pièges clavier.
- Offrir des messages compréhensibles, non seulement visuels.

---
## 2. Modales (Dialog)
### Recommandations
- `role="dialog"` + `aria-modal="true"`
- Titre du dialogue associé via `aria-labelledby`.
- Focus initial placé sur élément pertinent (titre ou premier champ).
- Trap focus: tabulation reste dans la modale tant qu'elle est ouverte.
- Fermeture: bouton explicite + touche `Esc`.
- Restauration focus: renvoyer le focus sur l'élément déclencheur à fermeture.

### Structure Exemple
```html
<div class="backdrop" aria-hidden="true"></div>
<div role="dialog" aria-modal="true" aria-labelledby="dlgTitle" class="modal" tabindex="-1">
  <h2 id="dlgTitle">Confirmer suppression</h2>
  <p>Êtes-vous sûr de vouloir supprimer cet élément ?</p>
  <button type="button" class="primary">Supprimer</button>
  <button type="button" class="secondary" data-close>Annuler</button>
</div>
```

### Focus Trap (Principe)
- Capturer `focusin`: si cible hors modale → renvoyer à premier/dernier focusable.
- Liste focusable recalculée à ouverture.

---
## 3. Notifications
### Types
| Type | Rôle ARIA | Usage |
|------|-----------|-------|
| Info non critique | `status` (polite) | Mise à jour ordinaire |
| Erreur bloquante | `alert` (assertive) | Interrompre pour prévenir utilisateur |
| Confirmation | `status` | Succès d'action |

### Exemples
```html
<div role="status" aria-live="polite" class="sr-only" id="liveStatus"></div>
<div role="alert" class="sr-only" id="liveErrors"></div>
```

JavaScript: injecter message texte plutôt que HTML complexe.

---
## 4. Toasts
### Bonnes Pratiques
- Ne pas forcer le focus (laisser utilisateur poursuivre).
- Fournir `role="status"` ou `alert` selon criticité.
- Durée visible suffisante (≥ 5s) ou persistante jusqu'à action.
- Bouton "Fermer" focusable pour contrôle clavier.

---
## 5. Spinners & Chargements
### Règles
- Indiquer état avec `aria-busy="true"` sur container.
- Spinner décoratif: `role="presentation"` + `aria-hidden="true"`.
- Fournir texte associé (ex: `<span class="sr-only">Chargement…</span>`).

---
## 6. Contenu Dynamique (Live Updates)
### Live Regions
- Polite: petites mises à jour (compteur, statut synchro).
- Assertive: erreurs critiques.
- Éviter spam: regrouper messages, throttling.

---
## 7. Erreurs Formulaires dans Modale
### Pattern
- Afficher résumé erreurs en haut (list `<ul>`), focus sur première erreur.
- Champs: associer message via `aria-describedby`.
- Bouton "Aller au champ" optionnel pour navigation rapide.

---
## 8. Tests
| Type | Vérifications |
|------|--------------|
| Unitaire | Présence rôles/attributs (`dialog`, `aria-modal`, `aria-labelledby`) |
| Intégration | Trap focus fonctionne, Esc ferme, restoration focus mémoire |
| E2E | Navigation clavier complète, lecture des messages live par axe/lighthouse |
| Accessibilité outillée | `cypress-axe` aucune violation majeures (contrast, roles) |

### Exemple pseudo Cypress
```ts
cy.get('[data-open-modal]').focus().type('{enter}');
cy.focused().should('have.attr','role','dialog');
cy.tab(); // cycle
cy.get('.modal').type('{esc}');
cy.focused().should('have.attr','data-open-modal');
```

---
## 9. Checklist Modale
- [ ] `role="dialog"` + `aria-modal`
- [ ] Titre associé
- [ ] Trap focus
- [ ] Esc + bouton fermeture
- [ ] Focus restauré

### Checklist Notifications
- [ ] Rôle correct (status/alert)
- [ ] Durée suffisante ou dismiss
- [ ] Texte clair, non couleur‑dépendant
- [ ] Clavier peut fermer toast

### Checklist Spinners
- [ ] Texte accessible "Chargement…"
- [ ] Spinner masqué aux lecteurs (`aria-hidden`)
- [ ] Indicateur `aria-busy` sur container

---
## 10. Anti‑Patterns
- Modale sans focus trap (perte navigation)
- Fermeture uniquement icône sans label
- Toast animé retiré avant lecture screen reader
- Empilement de live regions déclenchant avalanche d'annonces

---
## 11. Intégration avec Offline/Optimistic
- Conflit synchronisation: afficher modale `dialog` avec options (garder local / appliquer serveur) + résumé des différences.
- Succès synchro: toast `status` silencieux.
- Erreur critique (échec flush queue): `alert` assertive + lien vers détails.

---
## 12. Ressources
- WAI-ARIA Authoring Practices (Dialog, Alert)
- WCAG Techniques PDF
- axe DevTools
