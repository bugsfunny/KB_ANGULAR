# 📄 Export PDF du Quick Reference One-Pager

Objectif: générer un PDF imprimable / partageable du `QUICK_REFERENCE_ONE_PAGER.md` pour emporter sans connexion.

---

## Option 1: Pandoc + LaTeX (qualité professionnelle)

### Prérequis
```bash
# macOS
brew install pandoc basictex

# Ou télécharger: https://pandoc.org/installing.html
```

### Commande
```bash
cd /Users/jeanseb/Desktop/angular\ books/KB_ANGULAR

pandoc QUICK_REFERENCE_ONE_PAGER.md \
  -o QUICK_REFERENCE_ONE_PAGER.pdf \
  --pdf-engine=pdflatex \
  -V geometry:margin=1in \
  -V fontsize=10pt \
  -V colorlinks=true
```

**Avantages:** Mise en page propre, tableaux bien rendus, portable.  
**Inconvénients:** Installation LaTeX lourde (~4 Go).

---

## Option 2: Markdown to PDF (npm, léger)

### Prérequis
```bash
npm install -g markdown-pdf
```

### Commande
```bash
cd /Users/jeanseb/Desktop/angular\ books/KB_ANGULAR

markdown-pdf QUICK_REFERENCE_ONE_PAGER.md -o QUICK_REFERENCE_ONE_PAGER.pdf
```

**Avantages:** Installation rapide, pas de dépendances lourdes.  
**Inconvénients:** Rendu basique, tableaux parfois mal formatés.

---

## Option 3: VS Code Extension (GUI)

### Setup
1. Installer extension: **Markdown PDF** (yzane.markdown-pdf)
2. Ouvrir `QUICK_REFERENCE_ONE_PAGER.md`
3. Cmd+Shift+P → "Markdown PDF: Export (pdf)"

**Avantages:** Interface graphique, prévisualisation immédiate.  
**Inconvénients:** Nécessite VS Code.

---

## Option 4: Script intégré (automation)

Ajouter dans `package.json` (si repo Node):
```json
{
  "scripts": {
    "export:pdf": "pandoc QUICK_REFERENCE_ONE_PAGER.md -o QUICK_REFERENCE_ONE_PAGER.pdf --pdf-engine=pdflatex -V geometry:margin=1in"
  },
  "devDependencies": {
    "markdown-pdf": "^10.0.0"
  }
}
```

Puis:
```bash
npm run export:pdf
```

---

## Personnalisation (styles, en-têtes)

### Pandoc avec CSS custom
Créer `styles/pdf-export.css`:
```css
body {
  font-family: 'SF Pro', -apple-system, sans-serif;
  font-size: 9pt;
  line-height: 1.4;
}

h1, h2 { color: #2563eb; }
table { font-size: 8pt; border-collapse: collapse; }
th { background: #e0e7ff; }
```

Commande:
```bash
pandoc QUICK_REFERENCE_ONE_PAGER.md \
  -o QUICK_REFERENCE_ONE_PAGER.pdf \
  --css=styles/pdf-export.css \
  --pdf-engine=wkhtmltopdf
```

---

## Recommandation

**Pour usage quotidien rapide:** Option 3 (VS Code extension).  
**Pour automation CI/partage équipe:** Option 1 (Pandoc) ou script npm.  
**Pour démo rapide sans install:** Exporter en HTML puis "Print to PDF" depuis navigateur.

---

## Export HTML simple (fallback)

```bash
pandoc QUICK_REFERENCE_ONE_PAGER.md -s -o QUICK_REFERENCE_ONE_PAGER.html

# Puis ouvrir dans navigateur et Cmd+P → Save as PDF
```

---

**Fichier généré:** `QUICK_REFERENCE_ONE_PAGER.pdf` (à la racine de KB_ANGULAR).
