# Prompts d’Expérimentations UI (A/B Testing)

> Utiliser l’IA pour accélérer l’idéation, la génération de variantes, et l’analyse des résultats.

---
## 1. Idéation de variantes
```
Contexte: Formulaire d’inscription SaaS B2B. Cible: décideurs.
Contraintes: Angular Material, RGAA AA, tokens existants.
Tâche: Propose 3 variantes d’écran avec :
- structure
- microcopy (+ ton)
- validation et messages d’erreur
- mesures à instrumenter
Justifie le choix de chaque variante.
```

---
## 2. Génération d’écran
```
Génère un composant Angular (Material) pour [écran], en respectant:
- accessibilité RGAA (labels, aria, focus)
- responsive (grid)
- analytics (events: submit_success/failed)
- tests (unit + a11y)
Explique les choix et alternatives, référence KB.
```

---
## 3. Plan d’expérimentation A/B
```
Feature: [objectif]
Hypothèse: [attendu]
Variante A: [description]
Variante B: [description]
Métriques: [conversion, temps de tâche, drop]
Plan: flags + canary
Durée: [x] jours ou [n] conversions min
Critère d’arrêt: [stat sig ou borne pratique]
Actions post-test: [généraliser/supprimer]
```

---
## 4. Analyse de résultats
```
Données: [tableau conversions par variante, segments]
Calcule: uplift, p-value (approx), intervalle de confiance
Interprète: risques/effets de bord
Propose: next test ou généralisation
```

---
## 5. Annexes
- Guide Feature Flags
- UX Strategy + Foundations
