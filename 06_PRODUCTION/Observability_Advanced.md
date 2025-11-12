# 🔍 Observabilité Avancée — Tracing & RUM

> Complément à `Monitoring.md` : tracing distribué, RUM, analytics feature flags.

---

## 1. Tracing Distribué (Front → Back)

### Objectif
Corréler requêtes Angular → API .NET → DB/services tiers pour diagnostiquer latence bout-en-bout.

### Implémentation avec OpenTelemetry

#### Frontend Angular — Propagation Trace ID

**Interceptor trace ID:**
```typescript
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TracingService } from './tracing.service';

export const tracingInterceptor: HttpInterceptorFn = (req, next) => {
  const tracing = inject(TracingService);
  const traceId = tracing.currentTraceId || tracing.generateTraceId();
  const spanId = tracing.generateSpanId();
  
  const cloned = req.clone({
    setHeaders: {
      'X-Trace-Id': traceId,
      'X-Span-Id': spanId,
      'X-Parent-Span-Id': tracing.currentSpanId || '',
    }
  });
  
  // Log span côté front
  tracing.recordSpan({
    traceId,
    spanId,
    operation: `HTTP ${req.method} ${req.url}`,
    timestamp: Date.now(),
  });
  
  return next(cloned);
};
```

**Service tracing:**
```typescript
import { Injectable } from '@angular/core';

interface Span {
  traceId: string;
  spanId: string;
  operation: string;
  timestamp: number;
  duration?: number;
}

@Injectable({ providedIn: 'root' })
export class TracingService {
  currentTraceId?: string;
  currentSpanId?: string;
  private spans: Span[] = [];
  
  generateTraceId(): string {
    return crypto.randomUUID();
  }
  
  generateSpanId(): string {
    return crypto.randomUUID().substring(0, 16);
  }
  
  recordSpan(span: Span): void {
    this.spans.push(span);
    // Envoyer à backend observability (ex: OTLP collector)
    this.sendToCollector(span);
  }
  
  private sendToCollector(span: Span): void {
    // POST vers OpenTelemetry Collector ou backend direct
    fetch('/api/telemetry/spans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(span),
    }).catch(err => console.warn('Telemetry send failed', err));
  }
}
```

#### Backend .NET — Réception Trace ID

**Middleware ASP.NET Core:**
```csharp
public class TracingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<TracingMiddleware> _logger;

    public TracingMiddleware(RequestDelegate next, ILogger<TracingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var traceId = context.Request.Headers["X-Trace-Id"].FirstOrDefault() 
                      ?? Guid.NewGuid().ToString();
        var spanId = context.Request.Headers["X-Span-Id"].FirstOrDefault() 
                     ?? Guid.NewGuid().ToString("N")[..16];
        
        // Injecter dans LogContext (Serilog)
        using (LogContext.PushProperty("TraceId", traceId))
        using (LogContext.PushProperty("SpanId", spanId))
        {
            // Ajouter dans response headers pour debugging
            context.Response.Headers.Add("X-Trace-Id", traceId);
            
            _logger.LogInformation("Request started {Method} {Path}", 
                context.Request.Method, context.Request.Path);
            
            await _next(context);
            
            _logger.LogInformation("Request completed {StatusCode}", 
                context.Response.StatusCode);
        }
    }
}

// Program.cs
app.UseMiddleware<TracingMiddleware>();
```

**Propagation vers services/DB:**
```csharp
// Dans DbContext ou HttpClient calls
public class AppDbContext : DbContext
{
    private readonly IHttpContextAccessor _httpContextAccessor;
    
    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        var traceId = _httpContextAccessor.HttpContext?.Request.Headers["X-Trace-Id"];
        // Ajouter traceId dans connection string tags ou logs EF Core
        optionsBuilder.LogTo(
            message => Console.WriteLine($"[{traceId}] {message}"),
            LogLevel.Information
        );
    }
}
```

### Visualisation

**Stack recommandée:**
- **OpenTelemetry Collector** → aggrège spans front/back
- **Jaeger** ou **Zipkin** → UI visualisation traces
- **Datadog APM** / **New Relic** (commercial) → all-in-one

**Exemple query Jaeger:**
```
TraceID: abc-123-def
├─ [Frontend] HTTP GET /api/orders (50ms)
├─ [Backend] OrdersController.GetOrders (200ms)
│  ├─ [EF Core] SELECT * FROM Orders (150ms)
│  └─ [Cache] Redis GET orders:user:123 (10ms)
└─ [Frontend] Render OrdersList component (30ms)
```

---

## 2. RUM (Real User Monitoring)

### Objectif
Capturer métriques réelles utilisateurs (Web Vitals, erreurs JS, sessions) en production.

### Implémentation

#### Option 1: Google Analytics 4 + Web Vitals

**Installation:**
```bash
npm install web-vitals
```

**Service Angular:**
```typescript
import { Injectable } from '@angular/core';
import { onCLS, onFID, onLCP, onINP } from 'web-vitals';

declare const gtag: Function;

@Injectable({ providedIn: 'root' })
export class RumService {
  init(): void {
    // Web Vitals → GA4
    onCLS((metric) => this.sendToGA(metric));
    onLCP((metric) => this.sendToGA(metric));
    onINP((metric) => this.sendToGA(metric));
    
    // Erreurs globales
    window.addEventListener('error', (event) => {
      this.logError({
        message: event.message,
        stack: event.error?.stack,
        url: event.filename,
        line: event.lineno,
      });
    });
    
    // Erreurs promesses non catchées
    window.addEventListener('unhandledrejection', (event) => {
      this.logError({
        message: event.reason?.message || 'Unhandled Promise',
        stack: event.reason?.stack,
      });
    });
  }
  
  private sendToGA(metric: any): void {
    gtag('event', metric.name, {
      value: Math.round(metric.value),
      metric_id: metric.id,
      metric_delta: metric.delta,
    });
  }
  
  private logError(error: any): void {
    gtag('event', 'exception', {
      description: error.message,
      fatal: false,
    });
    
    // Envoyer aussi vers backend logging
    fetch('/api/logs/client-errors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(error),
    });
  }
}

// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    {
      provide: APP_INITIALIZER,
      useFactory: (rum: RumService) => () => rum.init(),
      deps: [RumService],
      multi: true,
    },
  ],
};
```

#### Option 2: Sentry (erreurs + performance)

**Installation:**
```bash
npm install @sentry/angular
```

**Config:**
```typescript
import * as Sentry from '@sentry/angular';

Sentry.init({
  dsn: 'YOUR_SENTRY_DSN',
  integrations: [
    new Sentry.BrowserTracing({
      routingInstrumentation: Sentry.routingInstrumentation,
    }),
  ],
  tracesSampleRate: 0.1, // 10% des transactions
  beforeSend(event, hint) {
    // Filtrer données sensibles
    if (event.request?.headers?.['Authorization']) {
      delete event.request.headers['Authorization'];
    }
    return event;
  },
});

// ErrorHandler
export const appConfig: ApplicationConfig = {
  providers: [
    {
      provide: ErrorHandler,
      useValue: Sentry.createErrorHandler({ showDialog: false }),
    },
    {
      provide: Sentry.TraceService,
      deps: [Router],
    },
  ],
};
```

#### Option 3: Datadog RUM

```typescript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
  applicationId: 'YOUR_APP_ID',
  clientToken: 'YOUR_CLIENT_TOKEN',
  site: 'datadoghq.com',
  service: 'angular-app',
  env: 'production',
  version: '1.0.0',
  sessionSampleRate: 100,
  sessionReplaySampleRate: 20,
  trackUserInteractions: true,
  trackResources: true,
  trackLongTasks: true,
  defaultPrivacyLevel: 'mask-user-input',
});
```

---

## 3. Feature Flags Analytics

### Objectif
Mesurer adoption/impact features derrière flags pour décisions data-driven.

### Implémentation

**Service feature flags avec telemetry:**
```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface FlagEvaluation {
  flagKey: string;
  userId: string;
  value: boolean;
  timestamp: number;
  context?: any;
}

@Injectable({ providedIn: 'root' })
export class FeatureFlagService {
  private http = inject(HttpClient);
  private evaluations: FlagEvaluation[] = [];
  
  isEnabled(flagKey: string, context?: any): boolean {
    const userId = this.getCurrentUserId();
    const value = this.evaluateFlag(flagKey, context);
    
    // Log evaluation
    this.logEvaluation({
      flagKey,
      userId,
      value,
      timestamp: Date.now(),
      context,
    });
    
    return value;
  }
  
  private evaluateFlag(flagKey: string, context?: any): boolean {
    // Logique évaluation (LaunchDarkly, Split.io, custom)
    return this.getFromCache(flagKey) ?? false;
  }
  
  private logEvaluation(eval: FlagEvaluation): void {
    this.evaluations.push(eval);
    
    // Batch send toutes les 30s
    if (this.evaluations.length >= 10) {
      this.flush();
    }
  }
  
  private flush(): void {
    if (this.evaluations.length === 0) return;
    
    this.http.post('/api/analytics/feature-flags', {
      evaluations: this.evaluations,
    }).subscribe({
      next: () => this.evaluations = [],
      error: (err) => console.warn('Flag analytics failed', err),
    });
  }
  
  // Métriques custom (ex: feature utilisée combien de fois)
  trackFeatureUsage(flagKey: string, action: string, metadata?: any): void {
    this.http.post('/api/analytics/feature-usage', {
      flagKey,
      action,
      userId: this.getCurrentUserId(),
      timestamp: Date.now(),
      metadata,
    }).subscribe();
  }
  
  private getCurrentUserId(): string {
    // Récupérer depuis auth service
    return 'user-123';
  }
  
  private getFromCache(key: string): boolean | null {
    const cached = localStorage.getItem(`flag:${key}`);
    return cached ? JSON.parse(cached) : null;
  }
}
```

**Backend analytics endpoint (.NET):**
```csharp
[ApiController]
[Route("api/analytics")]
public class AnalyticsController : ControllerBase
{
    private readonly IFeatureFlagAnalyticsService _analytics;
    
    [HttpPost("feature-flags")]
    public async Task<IActionResult> LogFlagEvaluations([FromBody] FlagEvaluationsRequest request)
    {
        await _analytics.RecordEvaluations(request.Evaluations);
        return Ok();
    }
    
    [HttpPost("feature-usage")]
    public async Task<IActionResult> LogFeatureUsage([FromBody] FeatureUsageEvent usage)
    {
        await _analytics.RecordUsage(usage);
        return Ok();
    }
}

// Stockage: BigQuery, ClickHouse, TimescaleDB pour analytics
```

**Dashboards métriques flags:**
- % utilisateurs exposés à chaque flag
- Taux adoption (flag enabled → feature utilisée)
- Impact perf (avant/après flag activation)
- Erreurs corrélées à un flag

---

## 4. Checklist Observabilité Complète

### Frontend
- [ ] Trace ID généré et propagé sur toutes requêtes HTTP
- [ ] Web Vitals capturées (LCP, INP, CLS, TTFB)
- [ ] Erreurs JS envoyées vers système centralisé (Sentry/Datadog)
- [ ] Sessions utilisateurs enregistrées (durée, pages vues, actions)
- [ ] Feature flags loggés avec contexte (userId, timestamp)

### Backend
- [ ] Trace ID extrait depuis headers et injecté dans logs
- [ ] Spans créés pour DB queries, HTTP calls externes
- [ ] Logs structurés (JSON) avec niveaux (Info, Warn, Error)
- [ ] Health checks exposés (`/health`, `/ready`)
- [ ] Métriques Prometheus ou équivalent

### Infrastructure
- [ ] OpenTelemetry Collector déployé (aggregation spans)
- [ ] Jaeger/Zipkin ou Datadog APM configuré
- [ ] Dashboards Web Vitals + DORA metrics
- [ ] Alertes sur dégradations (LCP > 3s, error rate > 1%)

---

## 5. Exemple Dashboard RUM (Grafana/Datadog)

**Panneaux clés:**
1. **Web Vitals (P75):** LCP, INP, CLS, TTFB
2. **Erreurs JS:** Taux erreur par page, top 10 stack traces
3. **Sessions:** Durée moyenne, bounce rate, pages/session
4. **API latency:** P50/P95/P99 par endpoint
5. **Feature flags:** Adoption par flag, corrélation erreurs

**Alertes:**
- LCP P75 > 2.5s pendant 5 min → Slack #incidents
- Taux erreur JS > 1% → PagerDuty
- Feature flag "new-checkout" → erreur spike > 5% → Auto-disable + alerte

---

## 6. Liens & Ressources

- OpenTelemetry JS: https://opentelemetry.io/docs/instrumentation/js/
- Web Vitals: https://web.dev/vitals/
- Sentry Angular: https://docs.sentry.io/platforms/javascript/guides/angular/
- Datadog RUM: https://docs.datadoghq.com/real_user_monitoring/browser/
- Jaeger: https://www.jaegertracing.io/

---

**Réf KB:** `06_PRODUCTION/Monitoring.md` (base), `05_PERFORMANCE_SECURITY/Performance_Audit_Lighthouse.md` (métriques).
