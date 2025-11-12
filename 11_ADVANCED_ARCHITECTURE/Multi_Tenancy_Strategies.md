# 🏢 Multi-Tenancy Stratégies — Angular + .NET Backend

> Isoler les données et UX par tenant (client, organisation, workspace).

---

## 1. Patterns de Multi-Tenancy

| Pattern                | Isolation          | Complexité | Use Case                        |
|------------------------|--------------------|------------|---------------------------------|
| **Shared DB + Row**    | tenant_id column   | ⭐         | SaaS B2B (milliers de tenants)  |
| **Shared DB + Schema** | PostgreSQL schemas | ⭐⭐       | Compliance stricte par tenant   |
| **DB par Tenant**      | Bases séparées     | ⭐⭐⭐     | Enterprise (dizaines de clients)|
| **Infra par Tenant**   | Cluster dédié      | ⭐⭐⭐⭐   | Secteur réglementé (santé, etc.)|

---

## 2. Shared DB + Row-Level (tenant_id)

### Backend (.NET)

```csharp
// TenantDbContext.cs
public class TenantDbContext : DbContext
{
    private readonly IHttpContextAccessor _httpContext;

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.Entity<Order>().HasQueryFilter(
            o => o.TenantId == GetCurrentTenantId()
        );
    }

    private Guid GetCurrentTenantId()
    {
        return _httpContext.HttpContext.User
            .FindFirst("tenant_id")?.Value;
    }
}
```

### Middleware tenant resolver

```csharp
app.Use(async (context, next) =>
{
    var tenantId = context.Request.Headers["X-Tenant-ID"].FirstOrDefault()
                ?? context.Request.Query["tenant"];
    
    context.Items["TenantId"] = tenantId;
    await next();
});
```

### Angular interceptor

```typescript
export const tenantInterceptor: HttpInterceptorFn = (req, next) => {
  const tenantId = inject(TenantService).currentTenantId();
  
  const cloned = req.clone({
    setHeaders: { 'X-Tenant-ID': tenantId }
  });
  
  return next(cloned);
};
```

---

## 3. Schema par Tenant (PostgreSQL)

```sql
-- Migrations
CREATE SCHEMA tenant_acme;
CREATE SCHEMA tenant_globex;

CREATE TABLE tenant_acme.orders (...);
CREATE TABLE tenant_globex.orders (...);
```

```csharp
// Runtime schema switch
var tenantSchema = context.Items["TenantId"];
await _db.Database.ExecuteSqlRawAsync($"SET search_path TO {tenantSchema}");
```

---

## 4. DB par Tenant

### Connection string resolver

```csharp
public interface ITenantConnectionResolver
{
    string GetConnectionString(string tenantId);
}

public class TenantConnectionResolver : ITenantConnectionResolver
{
    public string GetConnectionString(string tenantId)
    {
        return _config[$"ConnectionStrings:Tenant_{tenantId}"];
    }
}
```

### Dynamic DbContext

```csharp
public class TenantDbContextFactory
{
    public TenantDbContext Create(string tenantId)
    {
        var connStr = _resolver.GetConnectionString(tenantId);
        var options = new DbContextOptionsBuilder<TenantDbContext>()
            .UseNpgsql(connStr)
            .Options;
        
        return new TenantDbContext(options);
    }
}
```

---

## 5. Frontend: Tenant Branding

### Theme dynamique

```typescript
@Injectable({ providedIn: 'root' })
export class TenantThemeService {
  private theme = signal<TenantTheme | null>(null);
  
  async loadTheme(tenantId: string): Promise<void> {
    const config = await this.http.get<TenantTheme>(`/api/tenants/${tenantId}/theme`).toPromise();
    this.theme.set(config);
    this.applyTheme(config);
  }
  
  private applyTheme(theme: TenantTheme): void {
    document.documentElement.style.setProperty('--primary-color', theme.primaryColor);
    document.documentElement.style.setProperty('--logo-url', `url(${theme.logoUrl})`);
  }
}
```

### CSS variables

```scss
:root {
  --primary-color: #007bff; // default
  --logo-url: url('/assets/default-logo.png');
}

.header {
  background-color: var(--primary-color);
}

.logo {
  content: var(--logo-url);
}
```

---

## 6. Tenant Resolver (URL-based)

### Subdomain strategy

```
https://acme.app.com   → tenant = acme
https://globex.app.com → tenant = globex
```

```typescript
export class TenantService {
  currentTenantId = computed(() => {
    const hostname = window.location.hostname;
    const subdomain = hostname.split('.')[0];
    return subdomain !== 'www' ? subdomain : 'default';
  });
}
```

### Path-based strategy

```
https://app.com/acme   → tenant = acme
https://app.com/globex → tenant = globex
```

```typescript
// Route config
const routes: Routes = [
  {
    path: ':tenantId',
    component: TenantShellComponent,
    children: [
      { path: 'dashboard', component: DashboardComponent }
    ]
  }
];
```

---

## 7. Isolation de Cache

```typescript
@Injectable({ providedIn: 'root' })
export class TenantCacheService {
  private cache = new Map<string, Map<string, any>>();
  
  get(tenantId: string, key: string): any {
    return this.cache.get(tenantId)?.get(key);
  }
  
  set(tenantId: string, key: string, value: any): void {
    if (!this.cache.has(tenantId)) {
      this.cache.set(tenantId, new Map());
    }
    this.cache.get(tenantId)!.set(key, value);
  }
}
```

---

## 8. Security: Cross-Tenant Access Prevention

### Backend guard

```csharp
[Authorize]
[TenantAuthorize] // Custom attribute
public class OrdersController : ControllerBase
{
    [HttpGet("{id}")]
    public async Task<Order> Get(Guid id)
    {
        var order = await _db.Orders.FindAsync(id);
        
        // Query filter garantit order.TenantId == CurrentTenantId
        return order;
    }
}
```

### Test anti-fuite

```csharp
[Fact]
public async Task GetOrder_DifferentTenant_Returns404()
{
    // Arrange
    var orderId = CreateOrderForTenant("acme");
    
    // Act (avec tenant=globex)
    var response = await _client.GetAsync($"/orders/{orderId}");
    
    // Assert
    Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
}
```

---

## Checklist

- [ ] Pattern choisi (row/schema/db/infra)
- [ ] Tenant resolver (subdomain/path/header)
- [ ] Backend: query filters automatiques
- [ ] Frontend: interceptor tenant header
- [ ] Branding dynamique (theme, logo)
- [ ] Cache isolé par tenant
- [ ] Tests cross-tenant access prevention
- [ ] Migrations multi-tenant (si DB partagée)

---

## Liens

- Multi-Tenancy Patterns: https://docs.microsoft.com/en-us/azure/architecture/guide/multitenant/overview
- EF Core Query Filters: https://learn.microsoft.com/en-us/ef/core/querying/filters

**Réf KB:** `01_BASICS/Setup_Project.md`, `05_PERFORMANCE_SECURITY/OWASP_Top10_Checklist.md`.
