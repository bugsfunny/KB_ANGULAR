# Clean Architecture + CQRS (Angular + .NET)

> Objectif: Structurer une solution scalable en séparant Domain, Application, Infrastructure, Presentation et Command/Query

---

## Vision d'ensemble

- .NET (backend): Clean Architecture classique
  - Domain: Entités, Value Objects, Events
  - Application: Use Cases, Interfaces, DTOs, Validation, Handlers (CQRS)
  - Infrastructure: EF Core, Repositories, Services externes
  - Presentation: API Controllers

- Angular (frontend): Architecture modulaire (Nx)
  - apps/: app shell
  - libs/: feature, ui, data-access, util
  - CQRS-like: services Command vs Query ou Facade + Repositories

---

## .NET - CQRS avec MediatR (recommandé)

```csharp
// Application/Members/Queries/GetMembersQuery.cs
public record GetMembersQuery(MemberParams Params) : IRequest<IReadOnlyList<MemberDto>>;

public class GetMembersHandler(IUnitOfWork uow, IMapper mapper) : IRequestHandler<GetMembersQuery, IReadOnlyList<MemberDto>>
{
    public async Task<IReadOnlyList<MemberDto>> Handle(GetMembersQuery request, CancellationToken ct)
    {
        var members = await uow.MemberRepository.GetMembersAsync(request.Params);
        return mapper.Map<IReadOnlyList<MemberDto>>(members);
    }
}
```

```csharp
// Application/Members/Commands/UpdateMemberCommand.cs
public record UpdateMemberCommand(string MemberId, MemberUpdateDto Dto) : IRequest<bool>;

public class UpdateMemberHandler(IUnitOfWork uow) : IRequestHandler<UpdateMemberCommand, bool>
{
    public async Task<bool> Handle(UpdateMemberCommand request, CancellationToken ct)
    {
        var member = await uow.MemberRepository.GetMemberForUpdate(request.MemberId);
        if (member == null) return false;
        member.City = request.Dto.City;
        member.Country = request.Dto.Country;
        member.Description = request.Dto.Description;
        return await uow.Complete();
    }
}
```

Controllers minces:
```csharp
[HttpGet]
public async Task<ActionResult<IReadOnlyList<MemberDto>>> GetMembers([FromQuery] MemberParams p)
  => Ok(await mediator.Send(new GetMembersQuery(p)));

[HttpPut]
public async Task<ActionResult> UpdateMember(MemberUpdateDto dto)
  => await mediator.Send(new UpdateMemberCommand(User.GetMemberId(), dto)) ? NoContent() : BadRequest();
```

---

## Angular - CQRS-like

- QueryService: lit (GET) → cache, pagination, tri
- CommandService: écrit (POST/PUT/DELETE) → invalidation cache
- Facade: API simple pour les composants

```ts
@Injectable({ providedIn: 'root' })
export class MembersQueryService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;
  members = signal<Member[]>([]);
  load(params: MemberParams) { /* GET + set signal */ }
}

@Injectable({ providedIn: 'root' })
export class MembersCommandService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;
  update(dto: MemberUpdateDto) { return this.http.put(`${this.baseUrl}members`, dto); }
}

@Injectable({ providedIn: 'root' })
export class MembersFacade {
  constructor(private query: MembersQueryService, private cmd: MembersCommandService) {}
  members = this.query.members;
  load = this.query.load.bind(this.query);
  update = this.cmd.update.bind(this.cmd);
}
```

---

## Mapping front/back

- DTOs partagés (schémas) documentés dans la KB
- Validation: class-validator (front) et FluentValidation (back) si besoin
- Identités: MemberId, Roles → Guards/Policies front/back

---

## Migration depuis monolithe

- Isoler domaines → Modules/libs
- Introduire CQRS progressivement (queries d’abord)
- Ajouter MediatR en backend, Facades en front

---

## Checklist
- [ ] Controllers minces (orchestration uniquement)
- [ ] Use cases en Application (Handlers)
- [ ] Repositories via Interfaces
- [ ] Transaction script dans UnitOfWork
- [ ] Front: Facades + séparation Query/Command
- [ ] Tests unitaires sur Use cases/Handlers
