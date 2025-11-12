# 🔐 OWASP Top 10 — Checklist Angular

> Mapping OWASP Top 10 (2021) avec patterns Angular + .NET pour sécuriser applications web.

---

## Vue d'ensemble OWASP Top 10 (2021)

| Rang | Risque | Impact Angular | Mitigations |
|---|---|---|---|
| A01 | Broken Access Control | Guards, interceptors | AuthGuard, RoleGuard, backend validation |
| A02 | Cryptographic Failures | Tokens, HTTPS | JWT, refresh tokens, CSP, HSTS |
| A03 | Injection | XSS, SQL injection | DomSanitizer, parameterized queries |
| A04 | Insecure Design | Architecture faible | Clean Architecture, CQRS, validation layers |
| A05 | Security Misconfiguration | Configs par défaut | Env vars, secrets vault, CSP headers |
| A06 | Vulnerable Components | Dépendances | npm audit, Dependabot, SBOM |
| A07 | Auth & Session Failures | JWT faibles | Refresh rotation, httpOnly cookies, MFA |
| A08 | Software & Data Integrity | Supply chain | SRI, lock files, signed packages |
| A09 | Logging & Monitoring Failures | Pas de traces | Structured logs, alertes, SIEM |
| A10 | SSRF | Appels serveur non validés | URL allowlist, proxy interne |

---

## A01 — Broken Access Control

### Risque
Utilisateurs accèdent à ressources non autorisées (routes admin, données autres users).

### Mitigations Angular

#### Route Guards
```typescript
import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login'], {
      queryParams: { returnUrl: state.url }
    });
  }
  return true;
};

export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    
    const userRoles = authService.getUserRoles();
    const hasRole = allowedRoles.some(role => userRoles.includes(role));
    
    if (!hasRole) {
      return router.createUrlTree(['/forbidden']);
    }
    return true;
  };
};

// Routes
const routes: Routes = [
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['admin'])],
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
  },
];
```

#### Backend validation (.NET)
```csharp
[Authorize(Roles = "Admin")]
[HttpGet("users/{id}")]
public async Task<IActionResult> GetUser(int id)
{
    // Vérifier que user connecté peut accéder à cette ressource
    var currentUserId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    
    if (id.ToString() != currentUserId && !User.IsInRole("Admin"))
    {
        return Forbid(); // 403
    }
    
    var user = await _userService.GetByIdAsync(id);
    return Ok(user);
}
```

### Checklist
- [ ] Toutes routes protégées via guards (authGuard minimum)
- [ ] Rôles/permissions vérifiés côté serveur (jamais juste front)
- [ ] Objets sensibles (userId, orderId) validés backend
- [ ] Logs des tentatives accès non autorisés

---

## A02 — Cryptographic Failures

### Risque
Données sensibles (tokens, passwords, PII) exposées en clair.

### Mitigations

#### Tokens JWT sécurisés
```typescript
// Service auth
export class AuthService {
  private readonly TOKEN_KEY = 'access_token';
  private readonly REFRESH_KEY = 'refresh_token';
  
  storeTokens(access: string, refresh: string): void {
    // Access token en memory (XSS protection)
    sessionStorage.setItem(this.TOKEN_KEY, access);
    
    // Refresh token httpOnly cookie (set by backend)
    // Pas stocké côté Angular, géré par backend
  }
  
  getAccessToken(): string | null {
    return sessionStorage.getItem(this.TOKEN_KEY);
  }
  
  clearTokens(): void {
    sessionStorage.removeItem(this.TOKEN_KEY);
    // Backend invalide refresh cookie
  }
}
```

#### HTTPS obligatoire
```typescript
// Angular: forcer HTTPS en prod
if (environment.production && location.protocol !== 'https:') {
  location.href = 'https:' + window.location.href.substring(window.location.protocol.length);
}
```

#### Backend: HSTS + Secure Cookies
```csharp
// Program.cs
app.UseHsts(); // HTTP Strict Transport Security
app.UseHttpsRedirection();

// Cookie settings
services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.HttpOnly = true;
        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        options.Cookie.SameSite = SameSiteMode.Strict;
    });
```

### Checklist
- [ ] HTTPS partout (prod + staging)
- [ ] JWT avec expiration courte (15 min) + refresh long (7j)
- [ ] Refresh tokens rotation (nouveau à chaque usage)
- [ ] Cookies httpOnly + Secure + SameSite=Strict
- [ ] Pas de données sensibles en localStorage (préférer sessionStorage ou memory)

---

## A03 — Injection (XSS, SQLi)

### Risque
Code malveillant injecté via inputs (scripts XSS, SQL queries).

### Mitigations Angular — XSS

#### Sanitization automatique
Angular sanitize par défaut dans templates. **Ne jamais** bypasser sauf besoin justifié.

```typescript
// ❌ DANGEREUX
@Component({
  template: `<div [innerHTML]="userInput"></div>` // XSS si userInput contient <script>
})
export class UnsafeComponent {
  userInput = '<img src=x onerror="alert(1)">';
}

// ✅ SAFE (sanitized by Angular)
@Component({
  template: `<div>{{ userInput }}</div>` // Échappé automatiquement
})
export class SafeComponent {
  userInput = '<script>alert(1)</script>'; // Affiché comme texte
}

// Si vraiment besoin de HTML custom (éditeur rich text)
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

export class RichTextComponent {
  private sanitizer = inject(DomSanitizer);
  
  getSafeHtml(html: string): SafeHtml {
    // Utiliser lib DOMPurify en amont
    const clean = DOMPurify.sanitize(html, { ALLOWED_TAGS: ['b', 'i', 'u', 'p'] });
    return this.sanitizer.sanitize(SecurityContext.HTML, clean) || '';
  }
}
```

#### Content Security Policy (CSP)
```html
<!-- index.html -->
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self'; 
               style-src 'self' 'unsafe-inline'; 
               img-src 'self' data: https:; 
               font-src 'self' data:;">
```

#### Backend — SQL Injection (.NET)
```csharp
// ❌ DANGEREUX
var query = $"SELECT * FROM Users WHERE Username = '{username}'"; // SQLi vulnerable

// ✅ SAFE — Parameterized queries
var user = await _context.Users
    .Where(u => u.Username == username) // EF Core parameterize automatiquement
    .FirstOrDefaultAsync();

// Ou ADO.NET
using var cmd = new SqlCommand("SELECT * FROM Users WHERE Username = @username", conn);
cmd.Parameters.AddWithValue("@username", username);
```

### Checklist
- [ ] Jamais `bypassSecurityTrust*` sans validation stricte
- [ ] CSP headers configurés (backend)
- [ ] Inputs validés côté serveur (regex, whitelist)
- [ ] EF Core ou parameterized queries (pas de string concat SQL)
- [ ] DOMPurify si rich text custom

---

## A04 — Insecure Design

### Risque
Architecture manque de séparation responsabilités, validation faible.

### Mitigations

#### Clean Architecture + CQRS
Voir: `01_FONDAMENTAUX/Clean_Architecture_CQRS.md`

#### Validation layers
```typescript
// Frontend: validation formulaire
export class UserFormComponent {
  form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(12),
      this.strongPasswordValidator,
    ]),
  });
  
  strongPasswordValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) return null;
    
    const hasUpper = /[A-Z]/.test(value);
    const hasLower = /[a-z]/.test(value);
    const hasNumber = /\d/.test(value);
    const hasSpecial = /[!@#$%^&*]/.test(value);
    
    const valid = hasUpper && hasLower && hasNumber && hasSpecial;
    return valid ? null : { weakPassword: true };
  }
}

// Backend: re-valider (JAMAIS faire confiance au front)
public class CreateUserCommand : IRequest<Result>
{
    public string Email { get; set; }
    public string Password { get; set; }
}

public class CreateUserValidator : AbstractValidator<CreateUserCommand>
{
    public CreateUserValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.Password)
            .NotEmpty()
            .MinimumLength(12)
            .Matches(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])")
            .WithMessage("Password must contain upper, lower, digit, special char");
    }
}
```

### Checklist
- [ ] Validation côté serveur (jamais juste frontend)
- [ ] Séparation smart/presentational components
- [ ] Commands/Queries validées via FluentValidation ou équivalent
- [ ] Rate limiting API (Throttle/Debounce + backend)

---

## A05 — Security Misconfiguration

### Risque
Configs par défaut non sécurisées, secrets exposés.

### Mitigations

#### Env variables (Angular)
```typescript
// environment.prod.ts (ne jamais commit secrets ici)
export const environment = {
  production: true,
  apiUrl: 'https://api.example.com', // OK
  // ❌ NE JAMAIS: apiKey: 'secret123'
};

// Secrets injectés via CI/CD env vars
// GitHub Actions:
# .github/workflows/deploy.yml
env:
  API_KEY: ${{ secrets.API_KEY }}
```

#### Backend: Secrets Manager
```csharp
// appsettings.json (ne pas commit secrets)
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=...;Database=...;" // OK en dev
  }
}

// Program.cs: Azure Key Vault en prod
builder.Configuration.AddAzureKeyVault(
    new Uri($"https://{keyVaultName}.vault.azure.net/"),
    new DefaultAzureCredential()
);

// Usage
var connString = builder.Configuration["ConnectionStrings:DefaultConnection"];
```

#### Disable debug en prod
```typescript
// main.ts
if (environment.production) {
  enableProdMode(); // Désactive assertions Angular
}
```

### Checklist
- [ ] Pas de secrets dans code source (git-secrets scan)
- [ ] Variables env via CI/CD ou secrets manager
- [ ] CORS restrictif (pas `*` en prod)
- [ ] Headers sécurité: CSP, X-Frame-Options, X-Content-Type-Options
- [ ] Logs ne contiennent pas tokens/passwords

---

## A06 — Vulnerable and Outdated Components

### Risque
Dépendances avec CVEs exploitables.

### Mitigations

Voir: `05_PERFORMANCE_SECURITY/Security_Scanning.md` (à créer)

Quick:
```bash
# Audit npm
npm audit
npm audit fix

# Dependabot (GitHub)
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
```

### Checklist
- [ ] `npm audit` dans CI (fail si high/critical)
- [ ] Dependabot activé
- [ ] SBOM (Software Bill of Materials) généré
- [ ] Versions Angular/RxJS/etc à jour (N-1 minimum)

---

## A07 — Identification and Authentication Failures

### Risque
Sessions faibles, credentials brute-forcables.

### Mitigations

Voir: `05_PERFORMANCE_SECURITY/Security_Guards.md`

Quick:
- JWT expiration courte + refresh rotation
- Rate limiting login (5 tentatives / 15 min)
- MFA (TOTP, SMS)
- Blocage compte après X échecs

### Checklist
- [ ] Passwords hashed (bcrypt, Argon2) côté backend
- [ ] Refresh tokens rotation
- [ ] Login rate limited
- [ ] Session timeout configuré (idle 30 min)

---

## A08 — Software and Data Integrity Failures

### Risque
Supply chain compromis (packages malveillants, build altéré).

### Mitigations

#### Subresource Integrity (SRI)
```html
<!-- CDN scripts avec SRI -->
<script src="https://cdn.example.com/lib.js" 
        integrity="sha384-abc123..." 
        crossorigin="anonymous"></script>
```

#### Lock files
```bash
# Utiliser package-lock.json (commit dans git)
npm ci # En CI (respecte lock file strictement)
```

### Checklist
- [ ] package-lock.json committé
- [ ] npm ci en CI (pas npm install)
- [ ] Scan Snyk/Sonar sur PRs
- [ ] Artifacts signés (optionnel: Sigstore)

---

## A09 — Security Logging and Monitoring Failures

### Risque
Attaques non détectées, pas de forensics.

### Mitigations

Voir: `06_PRODUCTION/Observability_Advanced.md`

Quick:
- Logs structurés (JSON) avec niveaux
- Alertes sur patterns suspects (brute force, scan vulns)
- Retention logs 90j minimum
- SIEM intégration (Splunk, ELK)

### Checklist
- [ ] Tentatives login failed loggées
- [ ] Access control violations loggées
- [ ] Alertes sur spikes erreurs/403/401
- [ ] Logs corrélés via trace ID

---

## A10 — Server-Side Request Forgery (SSRF)

### Risque
Backend fait requêtes vers URLs contrôlées par attaquant (AWS metadata, intranet).

### Mitigations

#### URL allowlist
```csharp
public class SafeHttpClient
{
    private static readonly string[] AllowedHosts = { "api.trusted.com", "cdn.trusted.com" };
    
    public async Task<HttpResponseMessage> GetAsync(string url)
    {
        var uri = new Uri(url);
        
        if (!AllowedHosts.Contains(uri.Host))
        {
            throw new SecurityException($"Host {uri.Host} not allowed");
        }
        
        // Bloquer IP privées
        var ip = Dns.GetHostAddresses(uri.Host).FirstOrDefault();
        if (IsPrivateIP(ip))
        {
            throw new SecurityException("Private IP ranges blocked");
        }
        
        using var client = new HttpClient();
        return await client.GetAsync(url);
    }
    
    private bool IsPrivateIP(IPAddress ip) =>
        ip.ToString().StartsWith("10.") ||
        ip.ToString().StartsWith("192.168.") ||
        ip.ToString().StartsWith("172.16.");
}
```

### Checklist
- [ ] URLs externes allowlistées
- [ ] IP privées bloquées (127.0.0.1, 169.254.*, 10.*, etc.)
- [ ] Timeouts courts (5s) sur HTTP externes
- [ ] Logs requêtes externes suspectes

---

## Résumé — Quick Wins

| Action | Impact | Effort |
|---|---|---|
| Ajouter authGuard sur toutes routes | 🔴 Haut | 🟢 Faible |
| CSP headers basiques | 🔴 Haut | 🟢 Faible |
| npm audit dans CI | 🟡 Moyen | 🟢 Faible |
| HTTPS + HSTS | 🔴 Haut | 🟢 Faible |
| Rate limiting login | 🟡 Moyen | 🟡 Moyen |
| Secrets → env vars | 🔴 Haut | 🟡 Moyen |
| JWT refresh rotation | 🟡 Moyen | 🔴 Élevé |

---

## Liens

- OWASP Top 10 2021: https://owasp.org/Top10/
- Angular Security Guide: https://angular.io/guide/security
- OWASP Cheat Sheets: https://cheatsheetseries.owasp.org/

**Réf KB:** `05_PERFORMANCE_SECURITY/Security_Guards.md`, `06_PRODUCTION/Observability_Advanced.md`.
