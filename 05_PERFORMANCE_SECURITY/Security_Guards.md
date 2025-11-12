# Sécurité et Guards Angular + .NET

> Objectif: Protéger l’application côté front et back contre XSS/CSRF, protéger les routes, sécuriser l’auth

---

## Principes OWASP

- Moindre privilège (Least Privilege)
- Defence in Depth (multi-couches)
- Valider côté serveur (toujours)
- Ne jamais faire confiance au client

---

## Authentification & Autorisation

### JWT + Refresh Token (recommandé)

- Access token: court (15 min), stocké mémoire/localStorage
- Refresh token: cookie HttpOnly, Secure, SameSite=None
- Rotation des refresh tokens

Backend (.NET): voir `Backend_DotNet.md` → AccountController

Angular Interceptor:
```ts
if (token) req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` }, withCredentials: true });
```

---

## Guards Angular

```ts
export const authGuard: CanActivateFn = () => {
  const account = inject(AccountService);
  const router = inject(Router);
  if (account.currentUser()) return true;
  router.navigateByUrl('/login');
  return false;
};

export const adminGuard: CanActivateFn = () => {
  const account = inject(AccountService);
  return account.currentUser()?.roles.includes('Admin') ?? false;
};
```

Route usage:
```ts
{ path: 'admin', canActivate: [authGuard, adminGuard], loadComponent: ... }
```

---

## XSS (Cross Site Scripting)

- angular template est auto-échappé
- Ne jamais binder [innerHTML] avec du contenu non-sanitized
- Utiliser DomSanitizer pour HTML de confiance uniquement

```ts
trustedHtml = this.sanitizer.bypassSecurityTrustHtml(html);
```

---

## CSRF

- Avec JWT Bearer, pas de CSRF par défaut (header Authorization)
- Si cookies utilisés pour l’access token: activer anti-forgery token
- Pour Refresh token seulement en HttpOnly: faible risque car pas utilisé dans Authorization header

---

## CSP (Content Security Policy)

Configurer CSP côté serveur pour bloquer scripts inline:
```
Content-Security-Policy: default-src 'self'; img-src 'self' https: data:; script-src 'self'; style-src 'self' 'unsafe-inline'
```

---

## Sécurité API (.NET)

- Identity + Roles + Policies (RequireAdminRole)
- Rate limiting (ex: AspNetCoreRateLimit)
- Logging et audit (contexte utilisateur)
- Validation DTOs (FluentValidation / DataAnnotations)
- Exceptions masquées (ExceptionMiddleware)

---

## Sécurité Transport & Stockage

- HTTPS partout
- Ne jamais logguer de tokens/MDP
- Chiffrer secrets (Azure Key Vault / GitHub Secrets)
- Cookies: Secure + HttpOnly + SameSite=None (cross-site)

---

## Checklist Sécurité

- [ ] Interceptors Auth + Error en place
- [ ] Guards role-based
- [ ] Pas de [innerHTML] sans sanitizer
- [ ] CSP configurée
- [ ] Refresh token HttpOnly + rotation
- [ ] DTOs validés côté serveur
- [ ] Logs et audit activés
- [ ] HTTPS + HSTS activés
