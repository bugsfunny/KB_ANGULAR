# Formulaires Angular (Typed Forms)

> Objectif: Maîtriser Reactive Forms, validation (sync/async), formulaires dynamiques, interop Signals, TDD

---

## Sommaire
- Template-driven vs Reactive (quand choisir quoi)
- Typed Forms (FormControl<T>, FormGroup<T>)
- Validation synchrones et asynchrones
- Erreurs et messages UX
- Formulaires dynamiques (FormArray)
- Interop avec Signals et RxJS
- Intégration backend (.NET) et TDD

---

## Template-driven vs Reactive

- Template-driven (rapide, simple): petits formulaires, prototypage
- Reactive Forms (recommandé): types, testabilité, validations complexes, dynamique

---

## Typed Forms (Angular 14+)

```ts
import { FormBuilder, Validators, FormControl, FormGroup } from '@angular/forms';

interface RegisterForm {
  displayName: FormControl<string>;
  email: FormControl<string>;
  password: FormControl<string>;
  confirmPassword: FormControl<string>;
  gender: FormControl<'male' | 'female'>;
}

@Component({ ... })
export class RegisterComponent {
  fb = inject(FormBuilder);

  form: FormGroup<RegisterForm> = this.fb.group({
    displayName: this.fb.control('', { nonNullable: true, validators: [Validators.required] }),
    email: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] }),
    confirmPassword: this.fb.control('', { nonNullable: true }),
    gender: this.fb.control<'male' | 'female'>('male', { nonNullable: true })
  }, { validators: passwordMatchValidator });
}

export function passwordMatchValidator(group: AbstractControl) {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return password && confirm && password === confirm ? null : { passwordMismatch: true };
}
```

---

## Validation asynchrone (ex: email unique)

```ts
@Injectable({ providedIn: 'root' })
export class EmailValidators {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  uniqueEmail(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      if (!control.value) return of(null);
      return this.http.get<boolean>(`${this.baseUrl}account/email-exists`, {
        params: { email: control.value }
      }).pipe(
        map(exists => (exists ? { emailExists: true } : null)),
        catchError(() => of(null))
      );
    };
  }
}

// Usage
email: this.fb.control('', {
  nonNullable: true,
  validators: [Validators.required, Validators.email],
  asyncValidators: [this.emailValidators.uniqueEmail()],
  updateOn: 'blur'
})
```

---

## Affichage des erreurs - UX

```html
<input type="email" [formControl]="form.controls.email" aria-label="Email">

@if (form.controls.email.touched && form.controls.email.invalid) {
  <div class="error">
    @if (form.controls.email.errors?.['required']) { Email requis }
    @if (form.controls.email.errors?.['email']) { Format invalide }
    @if (form.controls.email.errors?.['emailExists']) { Déjà utilisé }
  </div>
}
```

Checklist UX:
- Afficher les erreurs après interaction (touched/dirty)
- Rendre les messages accessibles (ARIA-live)
- Grouper les erreurs de groupe (ex: passwordMismatch)

---

## Formulaires dynamiques (FormArray)

```ts
interface PhoneForm { number: FormControl<string>; type: FormControl<'home'|'work'> }

form = this.fb.group({
  phones: this.fb.array<FormGroup<PhoneForm>>([
    this.fb.group({ number: this.fb.control('', {nonNullable: true}), type: this.fb.control('home' as const, {nonNullable: true}) })
  ])
});

get phones() { return this.form.controls.phones; }

addPhone() {
  this.phones.push(this.fb.group({ number: this.fb.control('', {nonNullable: true}), type: this.fb.control('home' as const, {nonNullable: true}) }));
}
removePhone(i: number) { this.phones.removeAt(i); }
```

---

## Interop avec Signals et RxJS

```ts
import { toSignal } from '@angular/core/rxjs-interop';

// Transformer un stream en Signal
searchTerm = signal('');
users$ = this.http.get<User[]>(`/api/users`, { params: { q: this.searchTerm() } });
users = toSignal(users$, { initialValue: [] });

// Mettre à jour le Signal depuis un form control
search = this.fb.control('');
constructor() {
  effect(() => this.searchTerm.set(this.search.value ?? ''));
}
```

---

## Intégration Backend (.NET) + TDD

- Endpoint d’inscription: `POST /api/account/register`
- Endpoint de login: `POST /api/account/login`
- Endpoint email-exists (async validator): `GET /api/account/email-exists?email=`

Tests (voir `04_QUALITY_TESTING/TDD_Methodology.md`):
- fakeAsync pour tester debounceTime des formulaires
- Tests de validators purs (fonctions synchrones)
- Tests d’async validators avec HttpTestingController

---

## Checklist Forms
- [ ] Typed Forms (FormGroup<T>)
- [ ] Validators sync + async
- [ ] Erreurs UX accessibles
- [ ] FormArray pour sections dynamiques
- [ ] Interop Signals si local state
- [ ] Tests unitaires > 80%
