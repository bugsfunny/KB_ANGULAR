# 📐 Bounded Contexts DDD Map — Découpage Architecture .NET + Angular

> Cartographier les domaines métier et leurs frontières (Context Mapping DDD).

---

## 1. Exemple: E-Commerce Platform

```
┌──────────────────────────────────────────────────────────────┐
│                      E-Commerce Platform                      │
├──────────────┬──────────────┬──────────────┬─────────────────┤
│   Catalog    │  Ordering    │   Payment    │   Shipping      │
│  (Upstream)  │              │  (External)  │   (Downstream)  │
└──────────────┴──────────────┴──────────────┴─────────────────┘
```

---

## 2. Bounded Context: Catalog

### Ubiquitous Language
- **Product**: SKU, title, price, inventory
- **Category**: Taxonomy hiérarchique
- **Search**: Filtres, tri, pagination

### Backend (.NET)
```csharp
// Catalog.Domain/Product.cs
public class Product : AggregateRoot
{
    public Sku Sku { get; private set; }
    public Money Price { get; private set; }
    public Stock Stock { get; private set; }
    
    public void AdjustPrice(Money newPrice) { ... }
    public void ReserveStock(Quantity qty) { ... }
}
```

### Frontend (Angular)
```typescript
// catalog/domain/product.model.ts
export interface Product {
  sku: string;
  title: string;
  price: Money;
  stock: number;
}
```

### API Contract
```http
GET  /api/catalog/products
POST /api/catalog/products/{sku}/reserve-stock
```

---

## 3. Bounded Context: Ordering

### Ubiquitous Language
- **Order**: Cart → Checkout → Placed → Confirmed
- **OrderLine**: Product reference (sku), quantity, subtotal
- **Customer**: Buyer info (distinct du User Identity)

### Backend
```csharp
// Ordering.Domain/Order.cs
public class Order : AggregateRoot
{
    public OrderId Id { get; private set; }
    public CustomerId CustomerId { get; private set; }
    public List<OrderLine> Lines { get; private set; }
    public OrderStatus Status { get; private set; }
    
    public void PlaceOrder() { ... }
    public void ConfirmPayment() { ... }
}
```

### Integration Event
```csharp
// Shared.Events/OrderPlacedEvent.cs
public record OrderPlacedEvent(Guid OrderId, List<OrderLineDto> Lines);
```

### Frontend
```typescript
// ordering/domain/order.model.ts
export interface Order {
  id: string;
  customerId: string;
  lines: OrderLine[];
  status: 'Cart' | 'Placed' | 'Confirmed' | 'Shipped';
}
```

---

## 4. Context Relationships (Context Map)

| Relationship         | Description                                 | Exemple                           |
|----------------------|---------------------------------------------|-----------------------------------|
| **Shared Kernel**    | Code partagé (models, events)               | `Shared.Events` (OrderPlaced)     |
| **Customer/Supplier**| Upstream → Downstream (ACL)                 | Catalog → Ordering                |
| **Conformist**       | Downstream accepte modèle upstream          | Ordering accepte Product SKU      |
| **Anti-Corruption**  | Traduction via ACL (Adapter)                | Payment (Stripe) → Internal Money |
| **Published Lang.**  | Event bus (Kafka, RabbitMQ)                 | OrderPlaced → Shipping            |

---

## 5. Anti-Corruption Layer (ACL)

### Payment Context (External: Stripe)

```csharp
// Payment.Infrastructure/StripeAdapter.cs
public class StripePaymentAdapter : IPaymentGateway
{
    public async Task<PaymentResult> Charge(Money amount, PaymentMethod method)
    {
        // Traduction Internal → Stripe
        var stripeCharge = new ChargeCreateOptions
        {
            Amount = (long)(amount.Value * 100), // Cents
            Currency = amount.Currency.ToLower()
        };
        
        var result = await _stripeClient.Charges.CreateAsync(stripeCharge);
        
        // Traduction Stripe → Internal
        return new PaymentResult(
            result.Id,
            result.Status == "succeeded" ? PaymentStatus.Completed : PaymentStatus.Failed
        );
    }
}
```

---

## 6. Domain Events (Pub/Sub)

### Backend event bus

```csharp
// Ordering → Shipping
public class OrderPlacedHandler : INotificationHandler<OrderPlacedEvent>
{
    public async Task Handle(OrderPlacedEvent evt, CancellationToken ct)
    {
        await _shippingService.CreateShipment(new Shipment
        {
            OrderId = evt.OrderId,
            Address = evt.ShippingAddress
        });
    }
}
```

### Frontend event bus (RxJS)

```typescript
@Injectable({ providedIn: 'root' })
export class DomainEventBus {
  private events$ = new Subject<DomainEvent>();
  
  publish(event: DomainEvent): void {
    this.events$.next(event);
  }
  
  on<T extends DomainEvent>(type: string): Observable<T> {
    return this.events$.pipe(
      filter(e => e.type === type)
    ) as Observable<T>;
  }
}

// Usage
this.eventBus.on<OrderPlacedEvent>('OrderPlaced').subscribe(evt => {
  this.analytics.track('order_placed', { orderId: evt.orderId });
});
```

---

## 7. Bounded Context per Angular Module

```
src/app/
  ├── catalog/             (Bounded Context)
  │   ├── domain/          (models, services)
  │   ├── ui/              (components)
  │   └── infrastructure/  (API adapters)
  ├── ordering/
  │   ├── domain/
  │   ├── ui/
  │   └── infrastructure/
  └── shared/              (Shared Kernel)
      └── events/
```

---

## 8. Context Map Diagram

```mermaid
graph LR
  Catalog -->|Customer/Supplier| Ordering
  Ordering -->|Published Event| Shipping
  Ordering -->|ACL| Payment[Payment<br/>Stripe]
  Identity -->|Conformist| Ordering
```

---

## Checklist DDD Multi-Context

- [ ] Bounded Contexts identifiés (Catalog, Ordering, Payment, Shipping)
- [ ] Ubiquitous Language documenté par contexte
- [ ] Aggregates + Domain Events définis
- [ ] Context Map défini (relationships)
- [ ] ACL implémenté pour systèmes externes
- [ ] Event Bus (MediatR backend, RxJS frontend)
- [ ] Séparation physique (libs/modules Angular + projets .NET)

---

## Liens

- DDD Context Map: https://www.domainlanguage.com/ddd/patterns/
- Bounded Contexts: https://martinfowler.com/bliki/BoundedContext.html

**Réf KB:** `08_ARCHITECTURE/Clean_Architecture_Avancee.md`, `04_STATE_MANAGEMENT/State_Patterns_Avances.md`.
