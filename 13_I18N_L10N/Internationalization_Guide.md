# 🌍 I18n & Localization — Angular + Runtime Switch + RTL

> Internationalisation complète : traductions, formats régionaux, RTL support.

---

## 1. Angular i18n (Build-time)

### Setup
```bash
ng add @angular/localize
```

### Template markup
```html
<h1 i18n>Hello World</h1>
<p i18n="@@welcomeMessage">Welcome to our app!</p>

<!-- Avec variables -->
<p i18n>Hello {{ userName }}</p>

<!-- Plurals -->
<span i18n>{count, plural, =0 {no items} =1 {one item} other {{{ count }} items}}</span>
```

### Extract messages
```bash
ng extract-i18n --output-path src/locale
```

### Translate
```xml
<!-- src/locale/messages.fr.xlf -->
<trans-unit id="welcomeMessage">
  <source>Welcome to our app!</source>
  <target>Bienvenue dans notre application!</target>
</trans-unit>
```

### Build per locale
```json
// angular.json
{
  "i18n": {
    "sourceLocale": "en",
    "locales": {
      "fr": "src/locale/messages.fr.xlf",
      "ar": "src/locale/messages.ar.xlf"
    }
  },
  "build": {
    "configurations": {
      "fr": { "localize": ["fr"] },
      "ar": { "localize": ["ar"] }
    }
  }
}
```

```bash
ng build --localize
# Génère dist/en/, dist/fr/, dist/ar/
```

---

## 2. Runtime i18n (ngx-translate)

### Installation
```bash
npm install @ngx-translate/core @ngx-translate/http-loader
```

### Config
```typescript
// app.config.ts
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

export const appConfig = {
  providers: [
    importProvidersFrom(
      TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpClient]
        }
      })
    )
  ]
};
```

### Translation files
```json
// assets/i18n/en.json
{
  "HELLO": "Hello",
  "WELCOME": "Welcome {{name}}"
}

// assets/i18n/fr.json
{
  "HELLO": "Bonjour",
  "WELCOME": "Bienvenue {{name}}"
}
```

### Usage
```typescript
export class AppComponent {
  private translate = inject(TranslateService);
  
  constructor() {
    this.translate.setDefaultLang('en');
    this.translate.use('fr');
  }
}
```

```html
<h1>{{ 'HELLO' | translate }}</h1>
<p>{{ 'WELCOME' | translate:{name: 'Alice'} }}</p>

<!-- Ou directive -->
<p [translate]="'HELLO'"></p>
```

---

## 3. Formats régionaux (dates, currency)

### Register locales
```typescript
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import localeAr from '@angular/common/locales/ar';

registerLocaleData(localeFr);
registerLocaleData(localeAr);
```

### Pipes
```html
<!-- Date -->
<p>{{ today | date:'fullDate':'':'fr' }}</p>
<!-- Output: vendredi 12 novembre 2025 -->

<!-- Currency -->
<p>{{ price | currency:'EUR':'symbol':'':'fr' }}</p>
<!-- Output: 29,99 € -->

<!-- Number -->
<p>{{ 1234.56 | number:'1.2-2':'fr' }}</p>
<!-- Output: 1 234,56 -->
```

---

## 4. RTL Support (Right-to-Left)

### Detect locale direction
```typescript
@Injectable({ providedIn: 'root' })
export class I18nService {
  private rtlLocales = ['ar', 'he', 'fa'];
  
  isRTL(locale: string): boolean {
    return this.rtlLocales.includes(locale);
  }
  
  setDirection(locale: string): void {
    const dir = this.isRTL(locale) ? 'rtl' : 'ltr';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', locale);
  }
}
```

### CSS adjustments
```scss
// Logical properties (auto RTL)
.container {
  margin-inline-start: 20px; // LTR: margin-left, RTL: margin-right
  padding-inline-end: 10px;
}

// Manual RTL
[dir="rtl"] .menu {
  float: right;
}

[dir="ltr"] .menu {
  float: left;
}
```

---

## 5. Language Switcher

```typescript
export class LanguageSwitcherComponent {
  private translate = inject(TranslateService);
  private i18n = inject(I18nService);
  
  languages = ['en', 'fr', 'ar'];
  currentLang = this.translate.currentLang;
  
  switchLanguage(lang: string): void {
    this.translate.use(lang);
    this.i18n.setDirection(lang);
    localStorage.setItem('lang', lang);
  }
}
```

```html
<select (change)="switchLanguage($event.target.value)">
  <option *ngFor="let lang of languages" [value]="lang">
    {{ lang }}
  </option>
</select>
```

---

## 6. Persistence

```typescript
// app.component.ts
export class AppComponent {
  private translate = inject(TranslateService);
  private i18n = inject(I18nService);
  
  constructor() {
    const savedLang = localStorage.getItem('lang') || 'en';
    this.translate.use(savedLang);
    this.i18n.setDirection(savedLang);
  }
}
```

---

## 7. SEO (lang alternate)

```html
<!-- index.html -->
<link rel="alternate" hreflang="en" href="https://example.com/en/" />
<link rel="alternate" hreflang="fr" href="https://example.com/fr/" />
<link rel="alternate" hreflang="ar" href="https://example.com/ar/" />
```

---

## Checklist

- [ ] i18n configuré (build-time ou runtime)
- [ ] Traductions complètes (UI + erreurs + SEO meta)
- [ ] Formats régionaux (dates, currency, numbers)
- [ ] RTL support testé (ar, he)
- [ ] Language switcher fonctionnel
- [ ] Persistence locale (localStorage)
- [ ] SEO: hreflang + lang attr

---

## Liens

- Angular i18n: https://angular.io/guide/i18n
- ngx-translate: https://github.com/ngx-translate/core
- RTL Guide: https://rtlstyling.com/

**Réf KB:** `02_CORE_FEATURES/Components_Avances.md`.
