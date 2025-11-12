#!/usr/bin/env node
/**
 * Snapshot d'audits rapides
 * Lance Lighthouse, vérifie badges Pact, génère rapport Markdown
 * 
 * Prérequis:
 * - npm install -g @lhci/cli lighthouse
 * - Pact broker accessible (URL dans env PACT_BROKER_URL)
 * 
 * Usage:
 *   node scripts/audit-snapshot.js --url=http://localhost:4200 --output=./audit-report.md
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Config
const args = process.argv.slice(2).reduce((acc, arg) => {
  const [key, value] = arg.split('=');
  acc[key.replace('--', '')] = value;
  return acc;
}, {});

const TARGET_URL = args.url || 'http://localhost:4200';
const OUTPUT_FILE = args.output || './audit-snapshot.md';
const PACT_BROKER_URL = process.env.PACT_BROKER_URL || 'https://your-pact-broker.com';

console.log('🔍 Snapshot Audit - Démarrage...\n');

// 1. Lighthouse rapide (mobile preset)
console.log('📊 Lighthouse audit...');
let lighthouseScore = { performance: 0, accessibility: 0, bestPractices: 0 };
let webVitals = { lcp: 0, inp: 0, cls: 0 };

try {
  const lhResult = execSync(
    `lighthouse ${TARGET_URL} --preset=desktop --quiet --output=json --output-path=./lh-result.json`,
    { encoding: 'utf8', stdio: 'pipe' }
  );
  const lhData = JSON.parse(fs.readFileSync('./lh-result.json', 'utf8'));
  
  lighthouseScore = {
    performance: Math.round(lhData.categories.performance.score * 100),
    accessibility: Math.round(lhData.categories.accessibility.score * 100),
    bestPractices: Math.round(lhData.categories['best-practices'].score * 100)
  };
  
  webVitals = {
    lcp: lhData.audits['largest-contentful-paint']?.numericValue || 0,
    inp: lhData.audits['max-potential-fid']?.numericValue || 0, // approximation
    cls: lhData.audits['cumulative-layout-shift']?.numericValue || 0
  };
  
  fs.unlinkSync('./lh-result.json');
  console.log('✅ Lighthouse OK');
} catch (err) {
  console.warn('⚠️  Lighthouse skip (erreur ou non accessible):', err.message);
}

// 2. Vérification Pact (mock si broker non dispo)
console.log('🔗 Vérification Pact...');
let pactStatus = 'UNKNOWN';
try {
  // Exemple: curl vers Pact Broker pour récupérer statut matrix (adapter selon votre API)
  const pactCheck = execSync(
    `curl -s "${PACT_BROKER_URL}/matrix?q[][pacticipant]=YourConsumer&latestby=cvp" || echo '{"summary":{"deployable":"unknown"}}'`,
    { encoding: 'utf8', stdio: 'pipe' }
  );
  const pactData = JSON.parse(pactCheck);
  pactStatus = pactData.summary?.deployable === 'true' ? 'PASS' : 'FAIL';
  console.log(`✅ Pact status: ${pactStatus}`);
} catch (err) {
  console.warn('⚠️  Pact skip (broker non accessible)');
}

// 3. Génération rapport Markdown
console.log('📝 Génération rapport...');
const timestamp = new Date().toISOString();
const report = `# 📊 Audit Snapshot Report

**Date:** ${timestamp}  
**Target:** ${TARGET_URL}

---

## Lighthouse Scores

| Catégorie | Score |
|---|---|
| Performance | ${lighthouseScore.performance}% |
| Accessibility | ${lighthouseScore.accessibility}% |
| Best Practices | ${lighthouseScore.bestPractices}% |

## Web Vitals

| Métrique | Valeur | Objectif |
|---|---|---|
| LCP | ${(webVitals.lcp / 1000).toFixed(2)}s | < 2.5s |
| INP (approx) | ${(webVitals.inp).toFixed(0)}ms | < 200ms |
| CLS | ${webVitals.cls.toFixed(3)} | < 0.1 |

## Pact Contract Tests

**Status:** ${pactStatus}

${pactStatus === 'PASS' ? '✅ Tous les contrats consumer/provider sont verts.' : '❌ Vérifier les contrats rompus sur le Pact Broker.'}

---

## Actions recommandées

${lighthouseScore.performance < 90 ? '- 🔴 Performance < 90: vérifier Optimisations.md + budgets Lighthouse' : ''}
${lighthouseScore.accessibility < 90 ? '- 🔴 Accessibilité < 90: auditer avec axe-core + Accessibilite_RGAA.md' : ''}
${webVitals.lcp > 2500 ? '- 🔴 LCP > 2.5s: lazy loading, images, critical CSS' : ''}
${webVitals.cls > 0.1 ? '- 🔴 CLS > 0.1: dimensions explicites, réserver espace contenu dynamique' : ''}
${pactStatus === 'FAIL' ? '- 🔴 Pact FAIL: synchroniser versions API ou corriger breaking changes' : ''}

---

**Réf docs:**
- Performance: \`05_PERFORMANCE_SECURITY/Performance_Audit_Lighthouse.md\`
- Accessibilité: \`04_QUALITY_TESTING/Accessibilite_RGAA.md\`
- Contrats: \`06_PRODUCTION/API_Contract_Pact_Tests.md\`
`;

fs.writeFileSync(OUTPUT_FILE, report, 'utf8');
console.log(`✅ Rapport généré: ${OUTPUT_FILE}\n`);

// 4. Afficher résumé console
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('📊 RÉSUMÉ');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(`Performance: ${lighthouseScore.performance}% | A11y: ${lighthouseScore.accessibility}% | Pact: ${pactStatus}`);
console.log(`LCP: ${(webVitals.lcp / 1000).toFixed(2)}s | CLS: ${webVitals.cls.toFixed(3)}`);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
