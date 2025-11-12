# 🔍 Security Scanning — Dependency & Secrets

> Automatisation scans vulnérabilités (npm audit, Dependabot) + détection secrets dans code.

---

## 1. Dependency Scanning (npm audit + Dependabot)

### npm audit (built-in)

#### CI Integration (GitHub Actions)
```yaml
name: Security Audit

on:
  push:
    branches: [main, develop]
  pull_request:
  schedule:
    - cron: '0 2 * * 1' # Tous les lundis 2h

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run npm audit
        run: npm audit --audit-level=high
        continue-on-error: false # Fail si high/critical
      
      - name: Generate audit report
        if: failure()
        run: |
          npm audit --json > audit-report.json
          echo "::warning::Security vulnerabilities found. Check audit-report.json"
      
      - name: Upload audit report
        if: failure()
        uses: actions/upload-artifact@v3
        with:
          name: npm-audit-report
          path: audit-report.json
```

#### Script local
```json
// package.json
{
  "scripts": {
    "audit": "npm audit",
    "audit:fix": "npm audit fix",
    "audit:report": "npm audit --json > npm-audit-$(date +%Y%m%d).json"
  }
}
```

### Dependabot (GitHub)

#### Config `.github/dependabot.yml`
```yaml
version: 2
updates:
  # Frontend (Angular)
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
      day: "monday"
      time: "02:00"
    open-pull-requests-limit: 10
    reviewers:
      - "security-team"
    labels:
      - "dependencies"
      - "security"
    # Grouper mises à jour mineures
    groups:
      angular:
        patterns:
          - "@angular/*"
      dev-dependencies:
        dependency-type: "development"
    # Auto-merge patch versions (optionnel)
    allow:
      - dependency-type: "direct"
    commit-message:
      prefix: "chore(deps)"
    
  # Backend (.NET)
  - package-ecosystem: "nuget"
    directory: "/backend"
    schedule:
      interval: "weekly"
    reviewers:
      - "backend-team"
    labels:
      - "dependencies"
      - "dotnet"

  # GitHub Actions
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "monthly"
```

#### Auto-merge Dependabot PRs (sécurité patches)
```yaml
# .github/workflows/dependabot-auto-merge.yml
name: Dependabot Auto-Merge

on: pull_request

permissions:
  contents: write
  pull-requests: write

jobs:
  auto-merge:
    runs-on: ubuntu-latest
    if: github.actor == 'dependabot[bot]'
    steps:
      - name: Dependabot metadata
        id: metadata
        uses: dependabot/fetch-metadata@v1
        with:
          github-token: "${{ secrets.GITHUB_TOKEN }}"
      
      - name: Auto-merge patch updates
        if: steps.metadata.outputs.update-type == 'version-update:semver-patch'
        run: gh pr merge --auto --squash "$PR_URL"
        env:
          PR_URL: ${{ github.event.pull_request.html_url }}
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### Snyk (alternative premium)
```bash
# Installation
npm install -g snyk

# Auth
snyk auth

# Scan
snyk test # CLI
snyk monitor # Monitoring continu

# CI
snyk test --severity-threshold=high
```

---

## 2. Secret Scanning (pre-commit + CI)

### git-secrets (AWS)

#### Installation
```bash
# macOS
brew install git-secrets

# Autres
git clone https://github.com/awslabs/git-secrets
cd git-secrets && make install
```

#### Setup repo
```bash
cd /path/to/your/repo

# Installer hooks
git secrets --install

# Ajouter patterns AWS
git secrets --register-aws

# Patterns custom
git secrets --add 'api[_-]?key[[:space:]]*[:=][[:space:]]*["\047]?[a-zA-Z0-9]{32,}["\047]?'
git secrets --add 'password[[:space:]]*[:=][[:space:]]*["\047]?[^"\047\s]{8,}["\047]?'

# Scan historique (optionnel, lent)
git secrets --scan-history
```

### gitleaks (alternative moderne)

#### Installation
```bash
# macOS
brew install gitleaks

# Ou binaire direct
curl -sSfL https://raw.githubusercontent.com/gitleaks/gitleaks/master/scripts/install.sh | sh
```

#### Config `.gitleaks.toml`
```toml
title = "Gitleaks Config"

[extend]
useDefault = true

[[rules]]
id = "angular-api-key"
description = "Angular API key in environment files"
regex = '''apiKey[[:space:]]*[:=][[:space:]]*["\']([a-zA-Z0-9_\-]{20,})["\']'''
path = '''environment\..*\.ts$'''

[[rules]]
id = "jwt-secret"
description = "JWT secret"
regex = '''jwt[_-]?secret[[:space:]]*[:=][[:space:]]*["\']([a-zA-Z0-9_\-]{16,})["\']'''

[[rules]]
id = "connection-string"
description = "Connection string with password"
regex = '''(?i)server=.+;.*password=([^;]+)'''
```

#### Pre-commit hook (Husky)
```bash
npm install --save-dev husky

# Init husky
npx husky init

# .husky/pre-commit
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

echo "🔍 Scanning for secrets..."
gitleaks protect --staged --verbose

if [ $? -ne 0 ]; then
  echo "❌ Secrets detected! Commit aborted."
  exit 1
fi

echo "✅ No secrets found"
```

#### CI Integration
```yaml
# .github/workflows/gitleaks.yml
name: Gitleaks

on: [push, pull_request]

jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0 # Full history for gitleaks
      
      - name: Run Gitleaks
        uses: gitleaks/gitleaks-action@v2
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          GITLEAKS_LICENSE: ${{ secrets.GITLEAKS_LICENSE }} # Optionnel
```

### TruffleHog (scan deep)
```bash
# Docker
docker run -it -v "$PWD:/pwd" trufflesecurity/trufflehog:latest github --repo https://github.com/yourorg/yourrepo

# CI
- name: TruffleHog
  uses: trufflesecurity/trufflehog@main
  with:
    path: ./
    base: main
    head: HEAD
```

---

## 3. SBOM (Software Bill of Materials)

### Génération SBOM (CycloneDX)

#### Installation
```bash
npm install -g @cyclonedx/cyclonedx-npm
```

#### Génération
```bash
# SBOM au format JSON
cyclonedx-npm --output-file sbom.json

# SBOM au format XML
cyclonedx-npm --output-format XML --output-file sbom.xml
```

#### CI Integration
```yaml
- name: Generate SBOM
  run: |
    npm install -g @cyclonedx/cyclonedx-npm
    cyclonedx-npm --output-file sbom-$(date +%Y%m%d).json

- name: Upload SBOM
  uses: actions/upload-artifact@v3
  with:
    name: sbom
    path: sbom-*.json
```

### Analyse SBOM (OWASP Dependency-Check)
```bash
# Docker
docker run -v $(pwd):/src owasp/dependency-check \
  --scan /src \
  --format JSON \
  --out /src/dependency-check-report.json
```

---

## 4. Secrets Management (ne pas commit)

### Azure Key Vault (production)
```typescript
// Angular: récupérer secrets via API backend
@Injectable({ providedIn: 'root' })
export class ConfigService {
  private http = inject(HttpClient);
  
  async loadConfig(): Promise<void> {
    const config = await firstValueFrom(
      this.http.get<AppConfig>('/api/config')
    );
    // Config contient secrets récupérés depuis Key Vault par backend
  }
}

// Backend (.NET)
builder.Configuration.AddAzureKeyVault(
  new Uri($"https://{vaultName}.vault.azure.net/"),
  new DefaultAzureCredential()
);

var apiKey = builder.Configuration["ExternalApiKey"]; // Depuis Key Vault
```

### Env vars (CI/CD)
```yaml
# GitHub Actions
env:
  API_KEY: ${{ secrets.API_KEY }}
  DB_PASSWORD: ${{ secrets.DB_PASSWORD }}

# Inject dans build Angular
- name: Build
  run: |
    export API_URL=${{ secrets.API_URL }}
    npm run build:prod
```

---

## 5. Checklist Complète

### Dependency Scanning
- [ ] npm audit dans CI (fail si high/critical)
- [ ] Dependabot activé et configuré
- [ ] PRs Dependabot reviewées hebdo (ou auto-merge patches)
- [ ] SBOM généré à chaque release
- [ ] Scan Snyk ou équivalent (optionnel)

### Secret Scanning
- [ ] gitleaks ou git-secrets installé en pre-commit
- [ ] CI scan secrets sur chaque PR
- [ ] Historique git scanné une fois (gitleaks --scan-history)
- [ ] Patterns custom ajoutés (API keys, JWT secrets)
- [ ] .gitignore contient environment.*.ts (sauf template)

### Secrets Management
- [ ] Pas de secrets hardcodés dans code
- [ ] Env vars injectées via CI/CD
- [ ] Secrets en prod via vault (Azure Key Vault, AWS Secrets Manager)
- [ ] Rotation secrets critique (DB passwords, API keys) trimestrielle
- [ ] Logs ne loggent jamais secrets (sanitization)

---

## 6. Réponse à incident (secret leaked)

### Procédure
1. **Révoquer immédiatement** le secret exposé (API key, token, password).
2. **Supprimer du git history:**
   ```bash
   # BFG Repo-Cleaner
   java -jar bfg.jar --replace-text passwords.txt repo.git
   git reflog expire --expire=now --all
   git gc --prune=now --aggressive
   git push --force
   ```
3. **Audit impact:** vérifier logs si secret utilisé malicieusement.
4. **Notifier équipe** + postmortem (comment éviter).
5. **Renforcer pre-commit hooks** (ajouter pattern manqué).

---

## 7. Dashboards & Alertes

### Métriques à suivre
- Nombre CVEs ouvertes (High/Critical)
- Âge moyen PRs Dependabot non mergées
- Temps moyen fix vulnérabilité (MTTF)
- Secrets détectés en CI (trend)

### Alertes
- Nouvelle CVE critique → Slack #security
- Secret détecté en CI → Block merge + alerte
- SBOM diff majeure → Review avant release

---

## 8. Liens

- npm audit: https://docs.npmjs.com/cli/v9/commands/npm-audit
- Dependabot: https://docs.github.com/en/code-security/dependabot
- gitleaks: https://github.com/gitleaks/gitleaks
- git-secrets: https://github.com/awslabs/git-secrets
- CycloneDX: https://cyclonedx.org/
- OWASP Dependency-Check: https://owasp.org/www-project-dependency-check/

**Réf KB:** `05_PERFORMANCE_SECURITY/OWASP_Top10_Checklist.md`, `06_PRODUCTION/CICD_Azure.md`.
