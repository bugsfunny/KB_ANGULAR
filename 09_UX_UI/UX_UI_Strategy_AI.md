# Stratégie UX avec IA (exécution sans réinventer)

> Approche pragmatique: tirer parti de bibliothèques existantes + prompts pour couvrir 80% des besoins UI sans expert dédié.

---
## 1. Principe
- S’appuyer sur Angular Material/PrimeNG + tokens pour branding
- L’IA génère les écrans en respectant les composants standards
- Compléter avec un(e) UX externe pour les parcours complexes

---
## 2. A/B Testing & Expérimentation
- Feature flags pour exposer variante A/B
- Métriques: conversion, temps de tâche, taux d’abandon
- Cycle: Idée → Hypothèse → Variante → Déploiement partiel → Analyse → Décision

---
## 3. Prompts utiles (exemples)
- "Propose 3 variantes d’un formulaire d’inscription en respectant Material, avec états d’erreur explicites et labels clairs."
- "Génère un composant Angular Material pour un checkout en 3 étapes, accessible RGAA AA, avec tests d’accessibilité." 
- "Suggère 5 microcopies pour un CTA d’activation payante, en justifiant le ton."

---
## 4. Outils
- Storybook + Chromatic pour tests visuels
- Analytics (GA4, PostHog) + Events custom
- Heatmaps (Hotjar) optionnel

---
## 5. Quand sous-traiter
- Parcours critiques multi-personas
- Recherche utilisateur, tests modérés
- Design de marque (charte complète)

---
## 6. Gouvernance
- Documenter décisions (Design Rationale)
- Library de composants interne + versioning
- Revue a11y systématique

---
## 7. Checklist mise en place
- [ ] Choisir lib UI (Material/PrimeNG)
- [ ] Définir tokens (couleurs, typo, espacements)
- [ ] Installer Storybook et écrire 10 stories clés
- [ ] Brancher analytics + events
- [ ] Mettre en place flags pour A/B

---
## 8. Annexes
- Storybook docs
- Angular Material guidelines
