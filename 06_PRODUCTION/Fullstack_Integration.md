# Intégration Fullstack Angular + .NET

> Objectif: Configurer CORS, Auth (JWT + refresh), Interceptors, SignalR, gestion des erreurs

---

## CORS

```csharp
// Program.cs
app.UseCors(x => x
  .AllowAnyHeader()
  .AllowAnyMethod()
  .AllowCredentials()
  .WithOrigins("http://localhost:4200", "https://localhost:4200"));
```

Angular:
```ts
HttpClientModule.withRequestsMadeViaParent();
this.http.get(url, { withCredentials: true }); // pour refresh token cookie
```

---

## Auth Flow (recommandé)

- Token d'accès (JWT) stocké en mémoire/localStorage (court)
- Refresh token en cookie HttpOnly (sécurisé)
- Interceptor ajoute Authorization: Bearer {token}
- Si 401 + refresh cookie présent → appeler refresh-token

```ts
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const token = this.accountService.currentUser()?.token;
    const authReq = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` }, withCredentials: true }) : req;
    return next.handle(authReq).pipe(
      catchError(err => {
        if (err.status === 401) {
          return this.accountService.refreshToken().pipe(
            switchMap(() => next.handle(req))
          );
        }
        return throwError(() => err);
      })
    );
  }
}
```

Backend:
```csharp
[HttpPost("refresh-token")]
public async Task<ActionResult<UserDto>> RefreshToken() { /* voir Backend_DotNet.md */ }
```

---

## Error Handling global

Angular:
```ts
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler) {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        switch (error.status) {
          case 400: // validation
            // afficher messages
            break;
          case 401:
            // non autorisé
            break;
          case 404:
            // rediriger vers not-found
            break;
          case 500:
            // page erreur
            break;
        }
        return throwError(() => error);
      })
    );
  }
}
```

Backend:
```csharp
app.UseMiddleware<ExceptionMiddleware>();
```

---

## SignalR (presence & messages)

Angular:
```ts
import * as signalR from '@microsoft/signalr';

startHubConnection(token: string) {
  this.hubConnection = new signalR.HubConnectionBuilder()
    .withUrl(environment.hubUrl + 'presence', { accessTokenFactory: () => token })
    .withAutomaticReconnect()
    .build();

  this.hubConnection.start().catch(console.error);
}

stopHubConnection() {
  this.hubConnection?.stop().catch(console.error);
}
```

Backend:
```csharp
app.MapHub<PresenceHub>("hubs/presence");
app.MapHub<MessageHub>("hubs/messages");
```

---

## Sécurité

- Toujours utiliser HTTPS
- Cookies: `Secure` + `SameSite=None` pour refresh
- Valider côté serveur tous DTOs
- Sanitizer côté front (DomSanitizer) pour contenus externes

---

## Checklist
- [ ] CORS configuré
- [ ] Interceptors Auth + Error
- [ ] Refresh token flow
- [ ] SignalR configuré
- [ ] HTTPS forcé
