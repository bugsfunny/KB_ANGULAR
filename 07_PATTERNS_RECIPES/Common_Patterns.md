# Patterns et Recettes de Code Réutilisables

> **Source:** Synthèse des 3 livres  
> **Objectif:** Code snippets prêts à l'emploi pour accélérer le développement

---

## 🎯 Pattern: Smart vs Presentational Components

### Smart Component (Container)

```typescript
@Component({
  selector: 'app-invoice-list-container',
  standalone: true,
  imports: [InvoiceListComponent],
  template: `
    <app-invoice-list
      [invoices]="invoices$ | async"
      [loading]="loading$ | async"
      (edit)="onEdit($event)"
      (delete)="onDelete($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InvoiceListContainerComponent {
  private facade = inject(InvoiceFacade);
  private router = inject(Router);
  
  // ✅ Data from store
  invoices$ = this.facade.invoices$;
  loading$ = this.facade.loading$;
  
  // ✅ Handle business logic
  onEdit(invoice: Invoice) {
    this.router.navigate(['/invoices', invoice.id, 'edit']);
  }
  
  onDelete(invoice: Invoice) {
    this.facade.deleteInvoice(invoice.id);
  }
}
```

### Presentational Component

```typescript
@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [CommonModule, TableModule],
  templateUrl: './invoice-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InvoiceListComponent {
  // ✅ Inputs only
  @Input() invoices: Invoice[] = [];
  @Input() loading = false;
  
  // ✅ Outputs only
  @Output() edit = new EventEmitter<Invoice>();
  @Output() delete = new EventEmitter<Invoice>();
  
  // ✅ No business logic, just presentation
  onEditClick(invoice: Invoice) {
    this.edit.emit(invoice);
  }
  
  onDeleteClick(invoice: Invoice) {
    this.delete.emit(invoice);
  }
}
```

**Avantages:**
- ✅ Séparation des responsabilités
- ✅ Composants présentationnels réutilisables
- ✅ Testabilité excellente
- ✅ Performance optimale

---

## 📝 Pattern: Generic HTTP Service

```typescript
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

@Injectable({ providedIn: 'root' })
export class GenericHttpService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;
  
  /**
   * GET request générique
   */
  get<T>(endpoint: string, params?: HttpParams): Observable<T> {
    return this.http.get<ApiResponse<T>>(`${this.baseUrl}/${endpoint}`, { params })
      .pipe(
        retry({ count: 3, delay: 1000 }),
        map(response => response.data),
        catchError(this.handleError)
      );
  }
  
  /**
   * POST request générique
   */
  post<T, D>(endpoint: string, data: D): Observable<T> {
    return this.http.post<ApiResponse<T>>(`${this.baseUrl}/${endpoint}`, data)
      .pipe(
        map(response => response.data),
        catchError(this.handleError)
      );
  }
  
  /**
   * PUT request générique
   */
  put<T, D>(endpoint: string, data: D): Observable<T> {
    return this.http.put<ApiResponse<T>>(`${this.baseUrl}/${endpoint}`, data)
      .pipe(
        map(response => response.data),
        catchError(this.handleError)
      );
  }
  
  /**
   * DELETE request générique
   */
  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<ApiResponse<T>>(`${this.baseUrl}/${endpoint}`)
      .pipe(
        map(response => response.data),
        catchError(this.handleError)
      );
  }
  
  /**
   * Gestion d'erreur centralisée
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Erreur côté client
      errorMessage = `Client Error: ${error.error.message}`;
    } else {
      // Erreur côté serveur
      errorMessage = `Server Error: ${error.status} - ${error.message}`;
    }
    
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}

// Usage dans un service spécifique
@Injectable({ providedIn: 'root' })
export class InvoicesService {
  private genericHttp = inject(GenericHttpService);
  
  getInvoices(): Observable<Invoice[]> {
    return this.genericHttp.get<Invoice[]>('invoices');
  }
  
  createInvoice(invoice: CreateInvoiceDto): Observable<Invoice> {
    return this.genericHttp.post<Invoice, CreateInvoiceDto>('invoices', invoice);
  }
}
```

---

## 🔄 Pattern: Facade Service (State Management)

```typescript
@Injectable({ providedIn: 'root' })
export class InvoiceFacade {
  private store = inject(Store);
  
  // ✅ Selectors exposés comme Observables
  invoices$ = this.store.select(selectAllInvoices);
  selectedInvoice$ = this.store.select(selectSelectedInvoice);
  loading$ = this.store.select(selectInvoicesLoading);
  error$ = this.store.select(selectInvoicesError);
  
  // ✅ Actions encapsulées
  loadInvoices() {
    this.store.dispatch(InvoiceActions.loadInvoices());
  }
  
  loadInvoice(id: string) {
    this.store.dispatch(InvoiceActions.loadInvoice({ id }));
  }
  
  createInvoice(invoice: CreateInvoiceDto) {
    this.store.dispatch(InvoiceActions.createInvoice({ invoice }));
  }
  
  updateInvoice(id: string, invoice: UpdateInvoiceDto) {
    this.store.dispatch(InvoiceActions.updateInvoice({ id, invoice }));
  }
  
  deleteInvoice(id: string) {
    this.store.dispatch(InvoiceActions.deleteInvoice({ id }));
  }
}

// Usage dans un composant
@Component({
  selector: 'app-invoice-list',
  template: `
    @if (invoices$ | async; as invoices) {
      @for (invoice of invoices; track invoice.id) {
        <app-invoice-card [invoice]="invoice" />
      }
    }
    
    @if (loading$ | async) {
      <app-skeleton-loader />
    }
    
    @if (error$ | async; as error) {
      <app-error-message [error]="error" />
    }
  `
})
export class InvoiceListComponent {
  private facade = inject(InvoiceFacade);
  
  invoices$ = this.facade.invoices$;
  loading$ = this.facade.loading$;
  error$ = this.facade.error$;
  
  ngOnInit() {
    this.facade.loadInvoices();
  }
}
```

---

## 🎨 Pattern: Dynamic Form Builder

```typescript
export interface FormFieldConfig {
  name: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'select' | 'checkbox' | 'date';
  validators?: ValidatorFn[];
  options?: { label: string; value: any }[]; // Pour select
  placeholder?: string;
  hint?: string;
}

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputTextModule, DropdownModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      @for (field of fields; track field.name) {
        <div class="field">
          <label [for]="field.name">{{ field.label }}</label>
          
          @switch (field.type) {
            @case ('select') {
              <p-dropdown
                [formControlName]="field.name"
                [options]="field.options!"
                optionLabel="label"
                optionValue="value"
                [placeholder]="field.placeholder"
              />
            }
            @case ('checkbox') {
              <p-checkbox
                [formControlName]="field.name"
                [binary]="true"
              />
            }
            @default {
              <input
                pInputText
                [type]="field.type"
                [formControlName]="field.name"
                [placeholder]="field.placeholder || ''"
              />
            }
          }
          
          @if (field.hint) {
            <small>{{ field.hint }}</small>
          }
          
          @if (form.get(field.name)?.invalid && form.get(field.name)?.touched) {
            <small class="p-error">{{ getErrorMessage(field.name) }}</small>
          }
        </div>
      }
      
      <button type="submit" [disabled]="form.invalid">Submit</button>
    </form>
  `
})
export class DynamicFormComponent {
  @Input() fields: FormFieldConfig[] = [];
  @Output() formSubmit = new EventEmitter<any>();
  
  private fb = inject(FormBuilder);
  form!: FormGroup;
  
  ngOnInit() {
    this.buildForm();
  }
  
  private buildForm() {
    const group: { [key: string]: any } = {};
    
    this.fields.forEach(field => {
      const validators = field.validators || [];
      group[field.name] = ['', validators];
    });
    
    this.form = this.fb.group(group);
  }
  
  onSubmit() {
    if (this.form.valid) {
      this.formSubmit.emit(this.form.getRawValue());
    }
  }
  
  getErrorMessage(fieldName: string): string {
    const control = this.form.get(fieldName);
    if (control?.hasError('required')) return 'This field is required';
    if (control?.hasError('email')) return 'Invalid email format';
    if (control?.hasError('min')) return `Minimum value is ${control.errors?.['min'].min}`;
    if (control?.hasError('max')) return `Maximum value is ${control.errors?.['max'].max}`;
    return 'Invalid field';
  }
}

// Usage
@Component({
  selector: 'app-user-form',
  template: `
    <app-dynamic-form
      [fields]="formFields"
      (formSubmit)="onSubmit($event)"
    />
  `
})
export class UserFormComponent {
  formFields: FormFieldConfig[] = [
    {
      name: 'firstName',
      label: 'First Name',
      type: 'text',
      validators: [Validators.required],
      placeholder: 'Enter first name'
    },
    {
      name: 'email',
      label: 'Email',
      type: 'email',
      validators: [Validators.required, Validators.email],
      hint: 'We will never share your email'
    },
    {
      name: 'role',
      label: 'Role',
      type: 'select',
      validators: [Validators.required],
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'User', value: 'user' },
        { label: 'Guest', value: 'guest' }
      ]
    }
  ];
  
  onSubmit(formValue: any) {
    console.log('Form submitted:', formValue);
  }
}
```

---

## 🔍 Pattern: Search avec Debounce et Autocomplete

```typescript
@Component({
  selector: 'app-search-autocomplete',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AutoCompleteModule],
  template: `
    <p-autoComplete
      [formControl]="searchControl"
      [suggestions]="suggestions$ | async"
      (completeMethod)="onSearch($event)"
      field="name"
      [loading]="loading$ | async"
      placeholder="Search..."
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SearchAutocompleteComponent {
  private searchService = inject(SearchService);
  private destroy$ = new Subject<void>();
  
  searchControl = new FormControl('');
  private searchSubject$ = new Subject<string>();
  
  suggestions$ = this.searchSubject$.pipe(
    debounceTime(300), // ✅ Attendre 300ms après la dernière frappe
    distinctUntilChanged(), // ✅ Ignorer si même valeur
    filter(term => term.length >= 2), // ✅ Minimum 2 caractères
    switchMap(term => 
      this.searchService.search(term).pipe(
        catchError(() => of([])) // ✅ Retourner [] en cas d'erreur
      )
    ),
    shareReplay({ bufferSize: 1, refCount: true })
  );
  
  loading$ = merge(
    this.searchSubject$.pipe(map(() => true)),
    this.suggestions$.pipe(map(() => false))
  ).pipe(startWith(false));
  
  onSearch(event: { query: string }) {
    this.searchSubject$.next(event.query);
  }
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

---

## 📊 Pattern: Table avec Pagination, Tri et Filtrage

```typescript
export interface TableState {
  page: number;
  pageSize: number;
  sortField?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: { [key: string]: any };
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, TableModule],
  template: `
    <p-table
      [value]="data$ | async"
      [lazy]="true"
      [paginator]="true"
      [rows]="tableState.pageSize"
      [totalRecords]="totalRecords$ | async"
      [loading]="loading$ | async"
      (onLazyLoad)="onLazyLoad($event)"
      [rowsPerPageOptions]="[10, 25, 50]"
      sortMode="single"
    >
      <ng-template pTemplate="header">
        <tr>
          <th pSortableColumn="id">ID <p-sortIcon field="id" /></th>
          <th pSortableColumn="name">Name <p-sortIcon field="name" /></th>
          <th pSortableColumn="date">Date <p-sortIcon field="date" /></th>
          <th>Actions</th>
        </tr>
        <tr>
          <th>
            <input pInputText type="text" 
                   (input)="onFilter($event, 'id')" 
                   placeholder="Search ID" />
          </th>
          <th>
            <input pInputText type="text" 
                   (input)="onFilter($event, 'name')" 
                   placeholder="Search Name" />
          </th>
          <th></th>
          <th></th>
        </tr>
      </ng-template>
      
      <ng-template pTemplate="body" let-item>
        <tr>
          <td>{{ item.id }}</td>
          <td>{{ item.name }}</td>
          <td>{{ item.date | date }}</td>
          <td>
            <button (click)="onEdit(item)">Edit</button>
            <button (click)="onDelete(item)">Delete</button>
          </td>
        </tr>
      </ng-template>
    </p-table>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DataTableComponent {
  private dataService = inject(DataService);
  
  tableState: TableState = {
    page: 0,
    pageSize: 10
  };
  
  private tableStateSubject = new BehaviorSubject<TableState>(this.tableState);
  
  data$ = this.tableStateSubject.pipe(
    switchMap(state => this.dataService.getData(state)),
    map(response => response.data)
  );
  
  totalRecords$ = this.tableStateSubject.pipe(
    switchMap(state => this.dataService.getData(state)),
    map(response => response.total)
  );
  
  loading$ = merge(
    this.tableStateSubject.pipe(map(() => true)),
    this.data$.pipe(map(() => false))
  );
  
  onLazyLoad(event: any) {
    this.tableState = {
      page: event.first / event.rows,
      pageSize: event.rows,
      sortField: event.sortField,
      sortOrder: event.sortOrder === 1 ? 'asc' : 'desc',
      filters: this.tableState.filters
    };
    this.tableStateSubject.next(this.tableState);
  }
  
  onFilter(event: Event, field: string) {
    const value = (event.target as HTMLInputElement).value;
    this.tableState.filters = {
      ...this.tableState.filters,
      [field]: value
    };
    this.tableState.page = 0; // Reset to first page
    this.tableStateSubject.next(this.tableState);
  }
  
  onEdit(item: any) {
    // Edit logic
  }
  
  onDelete(item: any) {
    // Delete logic
  }
}
```

---

## 🎯 Pattern: Modal Dialog Générique

```typescript
// Service de Modal
@Injectable({ providedIn: 'root' })
export class ModalService {
  private dialogService = inject(DialogService);
  
  open<T>(
    component: Type<any>,
    data?: any,
    config?: { header?: string; width?: string }
  ): Observable<T | undefined> {
    const ref = this.dialogService.open(component, {
      header: config?.header || 'Dialog',
      width: config?.width || '50vw',
      data
    });
    
    return ref.onClose as Observable<T | undefined>;
  }
  
  confirm(message: string, header = 'Confirmation'): Observable<boolean> {
    return this.open<boolean>(ConfirmDialogComponent, { message, header })
      .pipe(map(result => result === true));
  }
}

// Composant de Modal Réutilisable
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="dialog-content">
      <p>{{ data.message }}</p>
    </div>
    <div class="dialog-footer">
      <button pButton label="Cancel" (click)="close(false)" />
      <button pButton label="Confirm" (click)="close(true)" />
    </div>
  `
})
export class ConfirmDialogComponent {
  data = inject(DynamicDialogConfig).data;
  private ref = inject(DynamicDialogRef);
  
  close(result: boolean) {
    this.ref.close(result);
  }
}

// Usage
@Component({
  selector: 'app-invoice-list'
})
export class InvoiceListComponent {
  private modalService = inject(ModalService);
  
  deleteInvoice(invoice: Invoice) {
    this.modalService
      .confirm(`Delete invoice ${invoice.number}?`, 'Confirm Delete')
      .subscribe(confirmed => {
        if (confirmed) {
          this.invoiceService.delete(invoice.id).subscribe();
        }
      });
  }
}
```

---

## 🔐 Pattern: Auth Guard avec Redirections

```typescript
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  return authService.isAuthenticated$.pipe(
    map(isAuth => {
      if (!isAuth) {
        // ✅ Rediriger vers login avec returnUrl
        router.navigate(['/login'], {
          queryParams: { returnUrl: state.url }
        });
        return false;
      }
      return true;
    })
  );
};

// Guard pour les rôles
export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const requiredRole = route.data['role'] as string;
  
  return authService.currentUser$.pipe(
    map(user => {
      if (!user || user.role !== requiredRole) {
        router.navigate(['/unauthorized']);
        return false;
      }
      return true;
    })
  );
};

// Usage dans routes
export const routes: Routes = [
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { role: 'admin' },
    loadComponent: () => import('./admin/admin.component')
  }
];
```

---

## 📚 Plus de Patterns

Voir aussi:
- [Anti-Patterns à éviter](./Anti_Patterns.md)
- [Code Recipes spécifiques](./Code_Recipes.md)
- [RxJS Patterns](../03_REACTIVE_PROGRAMMING/RxJS_Patterns.md)

---

**Mise à jour:** Ces patterns sont utilisés et validés en production.
