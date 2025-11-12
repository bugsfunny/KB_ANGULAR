# Patterns C#/.NET pour Applications Courantes

> Guide pratique des patterns et d'un squelette d'application .NET moderne (Web API).

---
## 1. Stack recommandée
- ASP.NET Core Minimal APIs ou Controllers
- EF Core (DbContext par module), Migrations
- MediatR (CQRS léger)
- FluentValidation (validation)
- Serilog (logs), OpenTelemetry (traces/metrics)
- AutoMapper (mapping optionnel)

---
## 2. Squelette Program.cs
```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Host.UseSerilog((ctx, lc) => lc.ReadFrom.Configuration(ctx.Configuration));

builder.Services
    .AddDbContext<AppDbContext>(o => o.UseSqlServer(builder.Configuration.GetConnectionString("db")))
    .AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(Program).Assembly))
    .AddValidatorsFromAssemblyContaining<Program>()
    .AddScoped(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>))
    .AddScoped(typeof(IPipelineBehavior<,>), typeof(LoggingBehavior<,>))
    .AddEndpointsApiExplorer().AddSwaggerGen();

var app = builder.Build();
app.UseSerilogRequestLogging();
app.MapSwagger(); app.UseSwaggerUI();
app.MapEndpoints(); // extension qui enregistre vos endpoints
app.Run();
```

---
## 3. Pipeline Behaviors
```csharp
public sealed class ValidationBehavior<TReq, TRes> : IPipelineBehavior<TReq, TRes>
{
  private readonly IValidator<TReq>? _validator;
  public ValidationBehavior(IValidator<TReq>? validator) => _validator = validator;
  public async Task<TRes> Handle(TReq request, RequestHandlerDelegate<TRes> next, CancellationToken ct)
  {
    if (_validator is not null)
    {
      var result = await _validator.ValidateAsync(request, ct);
      if (!result.IsValid) throw new ValidationException(result.Errors);
    }
    return await next();
  }
}
```

---
## 4. CQRS Minimal
```csharp
public record GetOrderQuery(Guid Id) : IRequest<OrderDto>;
public sealed class GetOrderHandler(AppDbContext db) : IRequestHandler<GetOrderQuery, OrderDto>
{
  public async Task<OrderDto> Handle(GetOrderQuery q, CancellationToken ct)
    => await db.Orders.AsNoTracking()
        .Where(o => o.Id == q.Id)
        .Select(o => new OrderDto(o.Id, o.CustomerId, o.Total))
        .SingleAsync(ct);
}
```

---
## 5. EF Core: Patterns
- DbContext par Bounded Context
- No Lazy Loading en prod (préférer projections/Include)
- Indexes (migrations) et pagination systématique
- Concurrency token (rowversion) pour updates optimistes

---
## 6. Endpoints: Minimal API
```csharp
public static class OrdersEndpoints
{
  public static IEndpointRouteBuilder MapEndpoints(this IEndpointRouteBuilder app)
  {
    var g = app.MapGroup("/api/orders").WithTags("Orders");
    g.MapGet("/{id}", async (Guid id, ISender sender) => Results.Ok(await sender.Send(new GetOrderQuery(id))));
    return app;
  }
}
```

---
## 7. Tests
- Unitaires: Handlers isolés (mock Db via InMemory/SQLite)
- Intégration: WebApplicationFactory + HttpClient
- BDD: SpecFlow sur scénarios clés

---
## 8. Sécurité
- JWT + scopes/claims, policies via handlers
- Validation entrée/sortie stricte (FluentValidation + DTO)
- Rate limiting middleware

---
## 9. Observabilité
- CorrelationId middleware
- Logs structurés (requestId, userId)
- Traces HTTP + DB via OpenTelemetry

---
## 10. Checklist
- [ ] Pipeline behaviors actifs
- [ ] Concurrency token pour agrégats
- [ ] Tests handlers et endpoints
- [ ] Health checks exposés
- [ ] Swagger filtré prod (protégé)
