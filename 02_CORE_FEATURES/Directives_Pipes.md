# Directives & Pipes Angular

> **Focus:** Directives (Attribute, Structural, Composition), Pipes (Built-in, Custom), Best Practices  
> **Version:** Angular 18+

---

## 📚 Table des Matières

1. [Directives Attribute](#-directives-attribute)
2. [Directives Structurales](#-directives-structurales)
3. [Directive Composition API](#-directive-composition-api)
4. [Pipes](#-pipes)
5. [Best Practices](#-best-practices)
6. [Checklist](#-checklist)

---

## 🎨 Directives Attribute

Les directives d'attribut modifient l'apparence ou le comportement d'un élément DOM.

### Exemple 1: Directive Simple (Highlight)

```typescript
import { Directive, ElementRef, HostListener, Input, inject } from '@angular/core';

@Directive({
  selector: '[appHighlight]',
  standalone: true
})
export class HighlightDirective {
  private el = inject(ElementRef);
  
  @Input() appHighlight = 'yellow';
  @Input() defaultColor = 'transparent';
  
  @HostListener('mouseenter') onMouseEnter() {
    this.highlight(this.appHighlight);
  }
  
  @HostListener('mouseleave') onMouseLeave() {
    this.highlight(this.defaultColor);
  }
  
  private highlight(color: string) {
    this.el.nativeElement.style.backgroundColor = color;
  }
}
```

**Usage:**

```html
<p appHighlight="lightblue" defaultColor="white">
  Hover me!
</p>
```

---

### Exemple 2: Directive avec Renderer2 (Recommandé)

```typescript
import { Directive, ElementRef, Renderer2, HostListener, Input, inject } from '@angular/core';

@Directive({
  selector: '[appSafeHighlight]',
  standalone: true
})
export class SafeHighlightDirective {
  private el = inject(ElementRef);
  private renderer = inject(Renderer2);
  
  @Input() highlightColor = 'yellow';
  
  @HostListener('mouseenter') onMouseEnter() {
    this.renderer.setStyle(
      this.el.nativeElement,
      'background-color',
      this.highlightColor
    );
  }
  
  @HostListener('mouseleave') onMouseLeave() {
    this.renderer.removeStyle(
      this.el.nativeElement,
      'background-color'
    );
  }
}
```

**Pourquoi Renderer2 ?**
- ✅ Compatible SSR (Server-Side Rendering)
- ✅ Sécurisé (sanitization automatique)
- ✅ Cross-platform (Web Workers, NativeScript)

---

### Exemple 3: Directive avec État et Signals

```typescript
import { Directive, ElementRef, Renderer2, Input, effect, signal, inject } from '@angular/core';

@Directive({
  selector: '[appLoadingState]',
  standalone: true
})
export class LoadingStateDirective {
  private el = inject(ElementRef);
  private renderer = inject(Renderer2);
  
  // Signal pour l'état de chargement
  isLoading = signal(false);
  
  @Input() set appLoadingState(loading: boolean) {
    this.isLoading.set(loading);
  }
  
  constructor() {
    effect(() => {
      const loading = this.isLoading();
      
      if (loading) {
        this.renderer.addClass(this.el.nativeElement, 'loading');
        this.renderer.setAttribute(this.el.nativeElement, 'disabled', 'true');
      } else {
        this.renderer.removeClass(this.el.nativeElement, 'loading');
        this.renderer.removeAttribute(this.el.nativeElement, 'disabled');
      }
    });
  }
}
```

**Usage:**

```html
<button [appLoadingState]="isSubmitting()">
  Submit
</button>
```

---

## 🔧 Directives Structurales

Les directives structurales modifient la structure du DOM (ajout/suppression d'éléments).

### Built-in Structural Directives

```html
<!-- *ngIf -->
<div *ngIf="user(); else loading">
  {{ user().name }}
</div>
<ng-template #loading>Loading...</ng-template>

<!-- *ngFor (Angular 17+: @for) -->
<div *ngFor="let item of items(); trackBy: trackById">
  {{ item.name }}
</div>

<!-- @for (recommandé Angular 18+) -->
@for (item of items(); track item.id) {
  <div>{{ item.name }}</div>
} @empty {
  <p>No items found</p>
}

<!-- *ngSwitch -->
<div [ngSwitch]="status()">
  <p *ngSwitchCase="'success'">✅ Success</p>
  <p *ngSwitchCase="'error'">❌ Error</p>
  <p *ngSwitchDefault>⏳ Pending</p>
</div>
```

---

### Custom Structural Directive

```typescript
import { Directive, Input, TemplateRef, ViewContainerRef, inject } from '@angular/core';

@Directive({
  selector: '[appUnless]',
  standalone: true
})
export class UnlessDirective {
  private templateRef = inject(TemplateRef);
  private viewContainer = inject(ViewContainerRef);
  private hasView = false;
  
  @Input() set appUnless(condition: boolean) {
    if (!condition && !this.hasView) {
      // Condition false → afficher
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (condition && this.hasView) {
      // Condition true → masquer
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}
```

**Usage:**

```html
<p *appUnless="isHidden()">
  Visible si isHidden est false
</p>
```

---

### Directive Structurale Avancée (avec Context)

```typescript
import { Directive, Input, TemplateRef, ViewContainerRef, inject } from '@angular/core';

interface LetContext<T> {
  appLet: T;
}

@Directive({
  selector: '[appLet]',
  standalone: true
})
export class LetDirective<T> {
  private templateRef = inject(TemplateRef<LetContext<T>>);
  private viewContainer = inject(ViewContainerRef);
  
  @Input() set appLet(value: T) {
    this.viewContainer.clear();
    this.viewContainer.createEmbeddedView(this.templateRef, {
      appLet: value
    });
  }
}
```

**Usage:**

```html
<!-- Évite les appels de fonction multiples dans le template -->
<div *appLet="getExpensiveData() as data">
  {{ data.name }}
  {{ data.email }}
</div>
```

---

## 🧩 Directive Composition API

**Nouveau depuis Angular 15** : permet de **composer** plusieurs directives sur un seul host sans les appliquer explicitement dans le template.

### Pourquoi Directive Composition ?

#### ❌ Problème: Duplication de Code

```html
<!-- Répéter les mêmes directives partout -->
<button appTooltip appClickTracker appAccessibility>Action 1</button>
<button appTooltip appClickTracker appAccessibility>Action 2</button>
<button appTooltip appClickTracker appAccessibility>Action 3</button>
```

#### ✅ Solution: Directive Composition

```typescript
@Component({
  selector: 'app-smart-button',
  standalone: true,
  hostDirectives: [
    TooltipDirective,
    ClickTrackerDirective,
    AccessibilityDirective
  ],
  template: `<ng-content></ng-content>`
})
export class SmartButtonComponent {}
```

```html
<!-- Utilisation simplifiée -->
<app-smart-button>Action 1</app-smart-button>
<app-smart-button>Action 2</app-smart-button>
```

---

### Exemple 1: Composition Simple

```typescript
// tooltip.directive.ts
@Directive({
  selector: '[appTooltip]',
  standalone: true
})
export class TooltipDirective {
  @Input() appTooltip = '';
  
  @HostListener('mouseenter')
  show() {
    console.log('Tooltip:', this.appTooltip);
  }
}

// analytics.directive.ts
@Directive({
  selector: '[appAnalytics]',
  standalone: true
})
export class AnalyticsDirective {
  @HostListener('click')
  track() {
    console.log('Button clicked');
  }
}
```

**Composition dans un Component:**

```typescript
@Component({
  selector: 'app-tracked-button',
  standalone: true,
  hostDirectives: [
    TooltipDirective,
    AnalyticsDirective
  ],
  template: `
    <button>
      <ng-content></ng-content>
    </button>
  `
})
export class TrackedButtonComponent {}
```

**Usage:**

```html
<app-tracked-button>
  Click Me
</app-tracked-button>
<!-- Les directives TooltipDirective et AnalyticsDirective sont automatiquement appliquées -->
```

---

### Exemple 2: Composition avec Inputs/Outputs

```typescript
@Directive({
  selector: '[appPermission]',
  standalone: true
})
export class PermissionDirective {
  @Input() requiredRole = '';
  @Output() unauthorized = new EventEmitter<void>();
  
  private authService = inject(AuthService);
  
  @HostListener('click', ['$event'])
  onClick(event: Event) {
    if (!this.authService.hasRole(this.requiredRole)) {
      event.preventDefault();
      event.stopPropagation();
      this.unauthorized.emit();
    }
  }
}
```

**Composition avec Exposition des Inputs/Outputs:**

```typescript
@Component({
  selector: 'app-admin-button',
  standalone: true,
  hostDirectives: [
    {
      directive: PermissionDirective,
      inputs: ['requiredRole'],
      outputs: ['unauthorized']
    }
  ],
  template: `
    <button class="admin-btn">
      <ng-content></ng-content>
    </button>
  `
})
export class AdminButtonComponent {}
```

**Usage:**

```html
<app-admin-button 
  requiredRole="Admin"
  (unauthorized)="showUnauthorizedMessage()">
  Delete User
</app-admin-button>
```

---

### Exemple 3: Composition Multi-niveaux

```typescript
// Base directives
@Directive({
  selector: '[appClickable]',
  standalone: true
})
export class ClickableDirective {
  @HostListener('click')
  onClick() {
    console.log('Clicked');
  }
}

@Directive({
  selector: '[appFocusable]',
  standalone: true
})
export class FocusableDirective {
  @HostListener('focus')
  onFocus() {
    console.log('Focused');
  }
}

// Directive composée (niveau 1)
@Directive({
  selector: '[appInteractive]',
  standalone: true,
  hostDirectives: [ClickableDirective, FocusableDirective]
})
export class InteractiveDirective {}

// Component avec directive composée (niveau 2)
@Component({
  selector: 'app-interactive-card',
  standalone: true,
  hostDirectives: [
    InteractiveDirective,
    TooltipDirective
  ],
  template: `
    <div class="card">
      <ng-content></ng-content>
    </div>
  `
})
export class InteractiveCardComponent {}
```

**Usage:**

```html
<app-interactive-card>
  <!-- Bénéficie automatiquement de: ClickableDirective + FocusableDirective + TooltipDirective -->
  Card Content
</app-interactive-card>
```

---

### Exemple 4: Directive Composition pour Accessibilité

```typescript
// aria-label.directive.ts
@Directive({
  selector: '[appAriaLabel]',
  standalone: true
})
export class AriaLabelDirective {
  private el = inject(ElementRef);
  private renderer = inject(Renderer2);
  
  @Input() set appAriaLabel(label: string) {
    this.renderer.setAttribute(this.el.nativeElement, 'aria-label', label);
  }
}

// keyboard-nav.directive.ts
@Directive({
  selector: '[appKeyboardNav]',
  standalone: true
})
export class KeyboardNavDirective {
  @HostListener('keydown.enter', ['$event'])
  @HostListener('keydown.space', ['$event'])
  onKeydown(event: KeyboardEvent) {
    event.preventDefault();
    (event.target as HTMLElement).click();
  }
}

// accessible-button.component.ts
@Component({
  selector: 'app-accessible-button',
  standalone: true,
  hostDirectives: [
    {
      directive: AriaLabelDirective,
      inputs: ['appAriaLabel: ariaLabel']
    },
    KeyboardNavDirective
  ],
  template: `
    <button [attr.role]="'button'" [attr.tabindex]="0">
      <ng-content></ng-content>
    </button>
  `
})
export class AccessibleButtonComponent {}
```

**Usage:**

```html
<app-accessible-button ariaLabel="Submit form">
  Submit
</app-accessible-button>
```

---

### Best Practices - Directive Composition

✅ **À faire:**
- Utiliser pour réutiliser des comportements communs (tracking, tooltip, accessibility)
- Composer des directives indépendantes et sans conflit
- Exposer seulement les inputs/outputs nécessaires
- Documenter les directives composées

❌ **À éviter:**
- Composer des directives qui manipulent le même état
- Créer des chaînes de composition trop profondes (> 3 niveaux)
- Composer des directives avec des sélecteurs conflictuels

---

## 🎯 Pipes

Les pipes transforment les données dans les templates.

### Built-in Pipes

```typescript
@Component({
  template: `
    <!-- DatePipe -->
    <p>{{ today | date:'medium' }}</p>
    <!-- Output: Jan 1, 2024, 12:00:00 PM -->
    
    <!-- CurrencyPipe -->
    <p>{{ price | currency:'EUR':'symbol':'1.2-2' }}</p>
    <!-- Output: €99.99 -->
    
    <!-- PercentPipe -->
    <p>{{ 0.25 | percent }}</p>
    <!-- Output: 25% -->
    
    <!-- DecimalPipe -->
    <p>{{ 1234.5678 | number:'1.2-2' }}</p>
    <!-- Output: 1,234.57 -->
    
    <!-- UpperCasePipe / LowerCasePipe / TitleCasePipe -->
    <p>{{ 'hello world' | uppercase }}</p>
    <!-- Output: HELLO WORLD -->
    
    <!-- JsonPipe (debug) -->
    <pre>{{ user | json }}</pre>
    
    <!-- SlicePipe -->
    <p>{{ [1,2,3,4,5] | slice:1:3 }}</p>
    <!-- Output: [2, 3] -->
    
    <!-- AsyncPipe -->
    <div *ngIf="user$ | async as user">
      {{ user.name }}
    </div>
  `
})
```

---

### Custom Pipe: Pure

```typescript
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'exponential',
  standalone: true,
  pure: true // Par défaut
})
export class ExponentialPipe implements PipeTransform {
  transform(value: number, exponent = 1): number {
    return Math.pow(value, exponent);
  }
}
```

**Usage:**

```html
<p>{{ 2 | exponential:3 }}</p>
<!-- Output: 8 -->
```

---

### Custom Pipe: Filter List

```typescript
import { Pipe, PipeTransform } from '@angular/core';

interface Item {
  name: string;
  category: string;
}

@Pipe({
  name: 'filterBy',
  standalone: true,
  pure: true
})
export class FilterByPipe implements PipeTransform {
  transform(items: Item[], category: string): Item[] {
    if (!items || !category) {
      return items;
    }
    return items.filter(item => item.category === category);
  }
}
```

**Usage:**

```html
<div *ngFor="let item of items | filterBy:'electronics'">
  {{ item.name }}
</div>
```

⚠️ **Attention:** Les pipes de filtrage sont **purs** → ne réagissent pas aux mutations du tableau. Préférer un `computed()` signal.

---

### Custom Pipe: Impure (à éviter)

```typescript
@Pipe({
  name: 'impureFilter',
  standalone: true,
  pure: false // ⚠️ Re-exécuté à chaque change detection
})
export class ImpureFilterPipe implements PipeTransform {
  transform(items: Item[], searchTerm: string): Item[] {
    console.log('Pipe executed'); // Appelé très souvent !
    return items.filter(item => 
      item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }
}
```

**Alternative Recommandée (Computed Signal):**

```typescript
export class ListComponent {
  items = signal<Item[]>([...]);
  searchTerm = signal('');
  
  filteredItems = computed(() => {
    const term = this.searchTerm().toLowerCase();
    return this.items().filter(item =>
      item.name.toLowerCase().includes(term)
    );
  });
}
```

```html
<input [(ngModel)]="searchTerm" />
<div *ngFor="let item of filteredItems()">
  {{ item.name }}
</div>
```

---

### Custom Pipe: Async Transformation

```typescript
import { Pipe, PipeTransform } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Pipe({
  name: 'translate',
  standalone: true
})
export class TranslatePipe implements PipeTransform {
  constructor(private translateService: TranslateService) {}
  
  transform(key: string): Observable<string> {
    return this.translateService.get(key);
  }
}
```

**Usage avec AsyncPipe:**

```html
<p>{{ 'welcome.message' | translate | async }}</p>
```

---

### Custom Pipe: Safe Navigation (HTML)

```typescript
import { Pipe, PipeTransform } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Pipe({
  name: 'safeHtml',
  standalone: true
})
export class SafeHtmlPipe implements PipeTransform {
  constructor(private sanitizer: DomSanitizer) {}
  
  transform(html: string): SafeHtml {
    return this.sanitizer.sanitize(SecurityContext.HTML, html) || '';
  }
}
```

**Usage:**

```html
<div [innerHTML]="content | safeHtml"></div>
```

---

## ✅ Best Practices

### Directives

1. **Utiliser `Renderer2`** au lieu de manipuler directement `nativeElement`
2. **Toujours standalone** pour les nouvelles directives
3. **Nommer avec préfixe** (`app`, `lib`, etc.) pour éviter les conflits
4. **Unsubscribe proprement** avec `DestroyRef` ou `takeUntilDestroyed()`
5. **Utiliser Directive Composition** pour des comportements réutilisables

```typescript
import { Directive, effect, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Directive({
  selector: '[appExample]',
  standalone: true
})
export class ExampleDirective {
  private destroyRef = inject(DestroyRef);
  
  constructor() {
    // ✅ Auto-cleanup avec effect
    effect(() => {
      // ...
    });
    
    // ✅ Auto-cleanup avec Observable
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }
}
```

---

### Pipes

1. **Préférer pure pipes** (performance)
2. **Éviter la logique complexe** dans les pipes
3. **Pour filtrage/tri:** utiliser `computed()` signals au lieu de pipes impurs
4. **Toujours standalone** pour les nouveaux pipes
5. **Utiliser AsyncPipe** pour les Observables (auto-unsubscribe)

```typescript
// ✅ BIEN - Pure pipe, transformation simple
@Pipe({ name: 'capitalize', standalone: true, pure: true })
export class CapitalizePipe implements PipeTransform {
  transform(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }
}

// ❌ ÉVITER - Impure pipe pour filtrage
@Pipe({ name: 'filter', standalone: true, pure: false })
export class FilterPipe implements PipeTransform {
  transform(items: any[], term: string): any[] {
    return items.filter(item => item.includes(term));
  }
}

// ✅ MIEUX - Computed signal
export class Component {
  items = signal([...]);
  searchTerm = signal('');
  filtered = computed(() => 
    this.items().filter(i => i.includes(this.searchTerm()))
  );
}
```

---

## 📋 Checklist

### Directive Attribute
- [ ] Standalone
- [ ] Utilise `Renderer2` (pas de DOM direct)
- [ ] Inputs clairement nommés
- [ ] HostListeners documentés
- [ ] Cleanup des subscriptions
- [ ] Testée avec TestBed

### Directive Structurale
- [ ] Standalone
- [ ] TemplateRef et ViewContainerRef injectés
- [ ] Gestion du contexte si nécessaire
- [ ] Condition de création/destruction claire
- [ ] Memory leak prevention

### Directive Composition
- [ ] Directives composées sont indépendantes
- [ ] Inputs/Outputs correctement exposés
- [ ] Alias d'inputs si nécessaire
- [ ] Documentation des comportements composés
- [ ] Pas de conflits de sélecteurs

### Pipe
- [ ] Standalone
- [ ] Pure par défaut (sauf besoin spécifique)
- [ ] Transformation simple et rapide
- [ ] Paramètres typés
- [ ] Testé avec valeurs edge-case (null, undefined, [])

---

## 📚 Références

- **Angular Docs:** [Directives](https://angular.dev/guide/directives)
- **Angular Docs:** [Directive Composition](https://angular.dev/guide/directives/directive-composition-api)
- **Angular Docs:** [Pipes](https://angular.dev/guide/pipes)
- **KB:** `02_CORE_FEATURES/Components_Avances.md`
- **KB:** `07_PATTERNS_RECIPES/Common_Patterns.md`

---

**Les directives et pipes sont des outils puissants pour encapsuler la logique réutilisable ! 🚀**
