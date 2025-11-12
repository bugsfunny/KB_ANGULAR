# .NET Backend — DDD appliqué

> Structurer le backend selon Domain-Driven Design: clarté métier, évolutivité, testabilité.

---
## 1. Couches & Dépendances
- Domain (Entities, ValueObjects, Domain Events, Services de domaine)
- Application (Use Cases, DTO, Mappers, Ports)
- Infrastructure (EF Core, Repositories, Outbox, Providers)
- API (Controllers, Auth)

Règle: Dépendances vers l'intérieur seulement.

---
## 2. Entités & VO
```csharp
public sealed class Order : AggregateRoot {
  private readonly List<OrderLine> _lines = new();
  public OrderId Id { get; }
  public CustomerId CustomerId { get; }
  public Money Total => _lines.Sum(l => l.Subtotal);
  public IReadOnlyCollection<OrderLine> Lines => _lines.AsReadOnly();

  public void AddLine(ProductId product, int qty, Money price) {
    _lines.Add(new OrderLine(product, qty, price));
    Raise(new OrderUpdatedEvent(Id));
  }
}
```

---
## 3. Repositories (Ports)
```csharp
public interface IOrderRepository {
  Task<Order?> Get(OrderId id, CancellationToken ct);
  Task Add(Order order, CancellationToken ct);
  Task Save(Order order, CancellationToken ct);
}
```

---
## 4. Application Services (Use Cases)
```csharp
public record AddOrderLineCommand(OrderId OrderId, ProductId ProductId, int Qty, Money Price);

public sealed class AddOrderLineHandler {
  private readonly IOrderRepository _repo;
  public AddOrderLineHandler(IOrderRepository repo) => _repo = repo;

  public async Task Handle(AddOrderLineCommand cmd, CancellationToken ct) {
    var order = await _repo.Get(cmd.OrderId, ct) ?? throw new NotFoundException();
    order.AddLine(cmd.ProductId, cmd.Qty, cmd.Price);
    await _repo.Save(order, ct);
  }
}
```

---
## 5. Infrastructure (EF Core)
- Mapping fluent par Aggregate
- Optimistic concurrency (row version)
- Outbox pattern pour events
- Repos implémentent ports

---
## 6. Domain Events & Outbox
- Publier events en base (table Outbox)
- Worker qui expédie vers broker (Kafka/ServiceBus)
- Idempotence assurée

---
## 7. Tests
- Unitaires: Domain pur (sans EF)
- Intégration: Repos + DB in-memory
- End-to-end: API + scénario BDD (SpecFlow)

---
## 8. Contrats & Versioning
- API versioning (URL/headers)
- Consumer-driven contracts (Pact)
- Backward compatibility pour clients mobiles/web

---
## 9. Sécurité
- Claims/Policies fines
- Validation en profondeur (FluentValidation)
- Logs d’audit (lecture/écriture sensibles)

---
## 10. Checklist DDD
- [ ] Limites de contexte identifiées
- [ ] Agrégats avec invariants clairs
- [ ] VO immuables
- [ ] Repos = ports
- [ ] Outbox pour intégration
- [ ] Tests domain-first
