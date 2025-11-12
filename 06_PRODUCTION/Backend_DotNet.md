# Backend .NET Core pour Applications Angular

> **Source:** DatingApp (TryCatchLearn/DatingApp)  
> **Stack:** .NET Core 9 + Entity Framework + SQL Server + JWT Auth + SignalR

---

## 📚 Table des Matières

1. [Architecture Backend](#architecture-backend)
2. [Entity Framework Core](#entity-framework-core)
3. [Authentication JWT](#authentication-jwt)
4. [API Controllers](#api-controllers)
5. [Repository Pattern & Unit of Work](#repository-pattern--unit-of-work)
6. [SignalR - Real-time](#signalr---real-time)
7. [Middleware & Error Handling](#middleware--error-handling)
8. [Azure Deployment](#azure-deployment)

---

## 🏗️ Architecture Backend

### Structure du Projet

```
API/
├── Controllers/          # API Endpoints
│   ├── AccountController.cs      # Register, Login, Logout
│   ├── MembersController.cs      # CRUD Members
│   ├── AdminController.cs        # Admin panel
│   └── MessagesController.cs     # Real-time messages
├── Data/
│   ├── AppDbContext.cs          # EF Core DbContext
│   ├── Migrations/              # Database migrations
│   ├── Repositories/            # Data access layer
│   └── Seed.cs                  # Seed data
├── Entities/            # Domain models
│   ├── AppUser.cs               # Identity User
│   ├── Member.cs                # Business entity
│   ├── Photo.cs
│   └── Message.cs
├── DTOs/                # Data Transfer Objects
│   ├── LoginDto.cs
│   ├── RegisterDto.cs
│   └── UserDto.cs
├── Services/            # Business logic
│   ├── TokenService.cs          # JWT generation
│   └── PhotoService.cs          # Cloudinary integration
├── Interfaces/          # Contracts
│   ├── ITokenService.cs
│   └── IPhotoService.cs
├── Middleware/          # Custom middleware
│   └── ExceptionMiddleware.cs
├── Extensions/          # Extension methods
│   ├── AppUserExtensions.cs
│   └── ClaimsPrincipalExtensions.cs
├── Helpers/             # Utility classes
│   └── PaginationParams.cs
└── Program.cs           # App configuration
```

### Stack Technique

| Layer | Technology | Version |
|-------|------------|---------|
| **Runtime** | .NET Core | 9.0 |
| **ORM** | Entity Framework Core | 9.0.6 |
| **Database** | SQL Server | 2022 |
| **Auth** | ASP.NET Identity + JWT | 9.0 |
| **Real-time** | SignalR | 9.0 |
| **Cloud Storage** | Cloudinary | - |
| **Deployment** | Azure App Service | - |

---

## 🗄️ Entity Framework Core

### 1. DbContext Configuration

```csharp
// Data/AppDbContext.cs
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace API.Data;

public class AppDbContext(DbContextOptions options) 
    : IdentityDbContext<AppUser>(options)
{
    // DbSets
    public DbSet<Member> Members { get; set; }
    public DbSet<Photo> Photos { get; set; }
    public DbSet<MemberLike> Likes { get; set; }
    public DbSet<Message> Messages { get; set; }
    public DbSet<Group> Groups { get; set; }
    public DbSet<Connection> Connections { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Query Filter Global - N'afficher que photos approuvées
        modelBuilder.Entity<Photo>()
            .HasQueryFilter(x => x.IsApproved);

        // Seed Roles
        modelBuilder.Entity<IdentityRole>()
            .HasData(
                new IdentityRole { 
                    Id = "member-id", 
                    Name = "Member", 
                    NormalizedName = "MEMBER" 
                },
                new IdentityRole { 
                    Id = "moderator-id", 
                    Name = "Moderator", 
                    NormalizedName = "MODERATOR" 
                },
                new IdentityRole { 
                    Id = "admin-id", 
                    Name = "Admin", 
                    NormalizedName = "ADMIN" 
                }
            );

        // Relations Many-to-Many - Likes
        modelBuilder.Entity<MemberLike>()
            .HasKey(x => new { x.SourceMemberId, x.TargetMemberId });

        modelBuilder.Entity<MemberLike>()
            .HasOne(x => x.SourceMember)
            .WithMany(m => m.LikedMembers)
            .HasForeignKey(x => x.SourceMemberId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<MemberLike>()
            .HasOne(x => x.TargetMember)
            .WithMany(m => m.LikedByMembers)
            .HasForeignKey(x => x.TargetMemberId)
            .OnDelete(DeleteBehavior.NoAction); // Éviter cascade multiple

        // Relations Messages - Restrict delete
        modelBuilder.Entity<Message>()
            .HasOne(x => x.Recipient)
            .WithMany(m => m.MessagesReceived)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Message>()
            .HasOne(x => x.Sender)
            .WithMany(m => m.MessagesSent)
            .OnDelete(DeleteBehavior.Restrict);

        // Conversion DateTime UTC pour Azure SQL
        var dateTimeConverter = new ValueConverter<DateTime, DateTime>(
            v => v.ToUniversalTime(),
            v => DateTime.SpecifyKind(v, DateTimeKind.Utc)
        );

        foreach (var entityType in modelBuilder.Model.GetEntityTypes())
        {
            foreach (var property in entityType.GetProperties())
            {
                if (property.ClrType == typeof(DateTime))
                {
                    property.SetValueConverter(dateTimeConverter);
                }
            }
        }
    }
}
```

### 2. Entities - Domain Models

```csharp
// Entities/AppUser.cs
using Microsoft.AspNetCore.Identity;

namespace API.Entities;

public class AppUser : IdentityUser
{
    public required string DisplayName { get; set; }
    public string? ImageUrl { get; set; }
    public string? RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiry { get; set; }

    // Navigation property
    public Member Member { get; set; } = null!;
}
```

```csharp
// Entities/Member.cs
namespace API.Entities;

public class Member
{
    public string Id { get; set; } = null!;
    public required string DisplayName { get; set; }
    public required string Gender { get; set; }
    public DateOnly DateOfBirth { get; set; }
    public required string City { get; set; }
    public required string Country { get; set; }
    public string? Description { get; set; }
    public string? ImageUrl { get; set; }
    public DateTime Created { get; set; } = DateTime.UtcNow;
    public DateTime LastActive { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public AppUser User { get; set; } = null!;
    public List<Photo> Photos { get; set; } = [];
    public List<MemberLike> LikedMembers { get; set; } = [];
    public List<MemberLike> LikedByMembers { get; set; } = [];
    public List<Message> MessagesSent { get; set; } = [];
    public List<Message> MessagesReceived { get; set; } = [];
}
```

```csharp
// Entities/Photo.cs
using System.Text.Json.Serialization;

namespace API.Entities;

public class Photo
{
    public int Id { get; set; }
    public required string Url { get; set; }
    public string? PublicId { get; set; }
    public bool IsApproved { get; set; }

    // Navigation property
    [JsonIgnore] // Éviter circular reference
    public Member Member { get; set; } = null!;
    public string MemberId { get; set; } = null!;
}
```

### 3. Migrations

```bash
# Créer une migration
dotnet ef migrations add InitialCreate

# Appliquer la migration
dotnet ef database update

# Supprimer la dernière migration
dotnet ef migrations remove

# Script SQL
dotnet ef migrations script
```

**Migration Automatique au Démarrage:**
```csharp
// Program.cs
using var scope = app.Services.CreateScope();
var services = scope.ServiceProvider;
try
{
    var context = services.GetRequiredService<AppDbContext>();
    var userManager = services.GetRequiredService<UserManager<AppUser>>();
    
    await context.Database.MigrateAsync(); // 🚀 Auto migration
    await Seed.SeedUsers(userManager);      // 🌱 Seed data
}
catch (Exception ex)
{
    var logger = services.GetRequiredService<ILogger<Program>>();
    logger.LogError(ex, "An error occurred during migration");
}
```

---

## 🔐 Authentication JWT

### 1. Configuration

```csharp
// Program.cs
builder.Services.AddIdentityCore<AppUser>(opt =>
{
    opt.Password.RequireNonAlphanumeric = false;
    opt.User.RequireUniqueEmail = true;
})
.AddRoles<IdentityRole>()
.AddEntityFrameworkStores<AppDbContext>();

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        var tokenKey = builder.Configuration["TokenKey"]
            ?? throw new Exception("Token key not found");
        
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(tokenKey)
            ),
            ValidateIssuer = false,
            ValidateAudience = false
        };

        // Support SignalR
        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"];
                var path = context.HttpContext.Request.Path;
                
                if (!string.IsNullOrEmpty(accessToken) && 
                    path.StartsWithSegments("/hubs"))
                {
                    context.Token = accessToken;
                }
                return Task.CompletedTask;
            }
        };
    });

// Authorization Policies
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("RequireAdminRole", policy => policy.RequireRole("Admin"))
    .AddPolicy("ModeratePhotoRole", policy => 
        policy.RequireRole("Admin", "Moderator"));
```

### 2. Token Service

```csharp
// Services/TokenService.cs
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using Microsoft.IdentityModel.Tokens;

namespace API.Services;

public class TokenService(
    IConfiguration config, 
    UserManager<AppUser> userManager
) : ITokenService
{
    public async Task<string> CreateToken(AppUser user)
    {
        var tokenKey = config["TokenKey"] 
            ?? throw new Exception("Cannot get token key");
        
        if (tokenKey.Length < 64)
            throw new Exception("Token key must be >= 64 characters");

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(tokenKey));

        // Claims
        var claims = new List<Claim>
        {
            new(ClaimTypes.Email, user.Email!),
            new(ClaimTypes.NameIdentifier, user.Id)
        };

        // Add Roles to Claims
        var roles = await userManager.GetRolesAsync(user);
        claims.AddRange(roles.Select(role => new Claim(ClaimTypes.Role, role)));

        // Token Descriptor
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha512Signature);

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(claims),
            Expires = DateTime.UtcNow.AddDays(15),
            SigningCredentials = creds
        };

        var tokenHandler = new JwtSecurityTokenHandler();
        var token = tokenHandler.CreateToken(tokenDescriptor);

        return tokenHandler.WriteToken(token);
    }

    public string GenerateRefreshToken()
    {
        var randomNumber = new byte[64];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomNumber);
        return Convert.ToBase64String(randomNumber);
    }
}
```

### 3. Account Controller

```csharp
// Controllers/AccountController.cs
namespace API.Controllers;

public class AccountController(
    UserManager<AppUser> userManager, 
    ITokenService tokenService
) : BaseApiController
{
    [HttpPost("register")]
    public async Task<ActionResult<UserDto>> Register(RegisterDto registerDto)
    {
        var user = new AppUser
        {
            DisplayName = registerDto.DisplayName,
            Email = registerDto.Email,
            UserName = registerDto.Email,
            Member = new Member
            {
                DisplayName = registerDto.DisplayName,
                Gender = registerDto.Gender,
                City = registerDto.City,
                Country = registerDto.Country,
                DateOfBirth = registerDto.DateOfBirth
            }
        };

        var result = await userManager.CreateAsync(user, registerDto.Password);

        if (!result.Succeeded)
        {
            foreach (var error in result.Errors)
            {
                ModelState.AddModelError("identity", error.Description);
            }
            return ValidationProblem();
        }

        // Assign default role
        await userManager.AddToRoleAsync(user, "Member");

        // Set refresh token cookie
        await SetRefreshTokenCookie(user);

        return await user.ToDto(tokenService);
    }

    [HttpPost("login")]
    public async Task<ActionResult<UserDto>> Login(LoginDto loginDto)
    {
        var user = await userManager.FindByEmailAsync(loginDto.Email);
        if (user == null) return Unauthorized("Invalid email address");

        var result = await userManager.CheckPasswordAsync(user, loginDto.Password);
        if (!result) return Unauthorized("Invalid password");

        await SetRefreshTokenCookie(user);

        return await user.ToDto(tokenService);
    }

    [HttpPost("refresh-token")]
    public async Task<ActionResult<UserDto>> RefreshToken()
    {
        var refreshToken = Request.Cookies["refreshToken"];
        if (refreshToken == null) return NoContent();

        var user = await userManager.Users
            .FirstOrDefaultAsync(x => 
                x.RefreshToken == refreshToken &&
                x.RefreshTokenExpiry > DateTime.UtcNow
            );

        if (user == null) return Unauthorized();

        await SetRefreshTokenCookie(user);

        return await user.ToDto(tokenService);
    }

    [Authorize]
    [HttpPost("logout")]
    public async Task<ActionResult> Logout()
    {
        var user = await userManager.FindByEmailAsync(User.GetEmail());
        if (user == null) return NoContent();

        user.RefreshToken = null;
        user.RefreshTokenExpiry = null;
        await userManager.UpdateAsync(user);

        Response.Cookies.Delete("refreshToken");

        return Ok();
    }

    private async Task SetRefreshTokenCookie(AppUser user)
    {
        var refreshToken = tokenService.GenerateRefreshToken();

        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(30);
        await userManager.UpdateAsync(user);

        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.None,
            Expires = DateTime.UtcNow.AddDays(30)
        };

        Response.Cookies.Append("refreshToken", refreshToken, cookieOptions);
    }
}
```

### 4. DTOs

```csharp
// DTOs/LoginDto.cs
namespace API.DTOs;

public class LoginDto
{
    public string Email { get; set; } = "";
    public string Password { get; set; } = "";
}

// DTOs/UserDto.cs
public class UserDto
{
    public required string Id { get; set; }
    public required string Email { get; set; }
    public required string DisplayName { get; set; }
    public string? ImageUrl { get; set; }
    public required string Token { get; set; }
}
```

### 5. Extensions

```csharp
// Extensions/AppUserExtensions.cs
namespace API.Extensions;

public static class AppUserExtensions
{
    public static async Task<UserDto> ToDto(
        this AppUser user, 
        ITokenService tokenService
    )
    {
        return new UserDto
        {
            Id = user.Id,
            DisplayName = user.DisplayName,
            Email = user.Email!,
            ImageUrl = user.ImageUrl,
            Token = await tokenService.CreateToken(user)
        };
    }
}

// Extensions/ClaimsPrincipalExtensions.cs
public static class ClaimsPrincipalExtensions
{
    public static string GetEmail(this ClaimsPrincipal user)
    {
        return user.FindFirstValue(ClaimTypes.Email) 
            ?? throw new Exception("Cannot get email from token");
    }

    public static string GetMemberId(this ClaimsPrincipal user)
    {
        return user.FindFirstValue(ClaimTypes.NameIdentifier) 
            ?? throw new Exception("Cannot get user id from token");
    }
}
```

---

## 🎯 API Controllers

### 1. Base Controller

```csharp
// Controllers/BaseApiController.cs
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ServiceFilter(typeof(LogUserActivity))]
[Route("api/[controller]")]
[ApiController]
public class BaseApiController : ControllerBase
{
}
```

### 2. Members Controller - CRUD

```csharp
// Controllers/MembersController.cs
namespace API.Controllers;

[Authorize]
public class MembersController(
    IUnitOfWork uow,
    IPhotoService photoService
) : BaseApiController
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<Member>>> GetMembers(
        [FromQuery] MemberParams memberParams
    )
    {
        memberParams.CurrentMemberId = User.GetMemberId();
        return Ok(await uow.MemberRepository.GetMembersAsync(memberParams));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Member>> GetMember(string id)
    {
        var member = await uow.MemberRepository.GetMemberByIdAsync(id);
        if (member == null) return NotFound();
        return member;
    }

    [HttpPut]
    public async Task<ActionResult> UpdateMember(MemberUpdateDto memberUpdateDto)
    {
        var member = await uow.MemberRepository.GetMemberForUpdate(
            User.GetMemberId()
        );

        if (member == null) return BadRequest("Cannot get member from token");

        member.City = memberUpdateDto.City;
        member.Country = memberUpdateDto.Country;
        member.Description = memberUpdateDto.Description;

        if (await uow.Complete()) return NoContent();

        return BadRequest("Problem updating member");
    }

    [HttpPost("add-photo")]
    public async Task<ActionResult<Photo>> AddPhoto([FromForm] IFormFile file)
    {
        var member = await uow.MemberRepository.GetMemberForUpdate(
            User.GetMemberId()
        );

        if (member == null) return BadRequest("Cannot get member from token");

        // Upload to Cloudinary
        var result = await photoService.AddPhotoAsync(file);

        if (result.Error != null) return BadRequest(result.Error.Message);

        var photo = new Photo
        {
            Url = result.SecureUrl.AbsoluteUri,
            PublicId = result.PublicId
        };

        member.Photos.Add(photo);

        if (await uow.Complete())
        {
            return CreatedAtAction(
                nameof(GetMember),
                new { id = member.Id },
                photo
            );
        }

        return BadRequest("Problem adding photo");
    }

    [HttpDelete("delete-photo/{photoId}")]
    public async Task<ActionResult> DeletePhoto(int photoId)
    {
        var member = await uow.MemberRepository.GetMemberForUpdate(
            User.GetMemberId()
        );

        if (member == null) return BadRequest("Cannot get member from token");

        var photo = member.Photos.SingleOrDefault(x => x.Id == photoId);

        if (photo == null || photo.Url == member.ImageUrl)
        {
            return BadRequest("This photo cannot be deleted");
        }

        if (photo.PublicId != null)
        {
            var result = await photoService.DeletePhotoAsync(photo.PublicId);
            if (result.Error != null) return BadRequest(result.Error.Message);
        }

        member.Photos.Remove(photo);

        if (await uow.Complete()) return Ok();

        return BadRequest("Problem deleting the photo");
    }
}
```

### 3. Admin Controller - Authorization

```csharp
// Controllers/AdminController.cs
namespace API.Controllers;

public class AdminController(
    UserManager<AppUser> userManager,
    IUnitOfWork uow,
    IPhotoService photoService
) : BaseApiController
{
    [Authorize(Policy = "RequireAdminRole")]
    [HttpGet("users-with-roles")]
    public async Task<ActionResult> GetUsersWithRoles()
    {
        var users = await userManager.Users.ToListAsync();
        var userList = new List<object>();

        foreach (var user in users)
        {
            var roles = await userManager.GetRolesAsync(user);
            userList.Add(new
            {
                user.Id,
                user.Email,
                Roles = roles.ToList()
            });
        }

        return Ok(userList);
    }

    [Authorize(Policy = "ModeratePhotoRole")]
    [HttpGet("photos-to-moderate")]
    public async Task<ActionResult<IEnumerable<Photo>>> GetPhotosForModeration()
    {
        return Ok(await uow.PhotoRepository.GetUnapprovedPhotos());
    }

    [Authorize(Policy = "ModeratePhotoRole")]
    [HttpPost("approve-photo/{photoId}")]
    public async Task<ActionResult> ApprovePhoto(int photoId)
    {
        var photo = await uow.PhotoRepository.GetPhotoById(photoId);
        if (photo == null) return BadRequest("Could not get photo from db");

        photo.IsApproved = true;

        var member = await uow.MemberRepository.GetMemberByPhotoId(photoId);
        if (member == null) return BadRequest("Could not get member");

        if (!member.Photos.Any(x => x.Url == member.ImageUrl))
        {
            member.ImageUrl = photo.Url;
            member.User.ImageUrl = photo.Url;
        }

        await uow.Complete();

        return Ok();
    }
}
```

---

## 🗂️ Repository Pattern & Unit of Work

### 1. Interface Repository

```csharp
// Interfaces/IMemberRepository.cs
namespace API.Interfaces;

public interface IMemberRepository
{
    Task<IReadOnlyList<Member>> GetMembersAsync(MemberParams memberParams);
    Task<Member?> GetMemberByIdAsync(string id);
    Task<Member?> GetMemberForUpdate(string memberId);
    Task<Member?> GetMemberByPhotoId(int photoId);
    Task<IReadOnlyList<Photo>> GetPhotosForMemberAsync(string memberId, bool isCurrentUser);
}
```

### 2. Implementation Repository

```csharp
// Data/Repositories/MemberRepository.cs
namespace API.Data.Repositories;

public class MemberRepository(AppDbContext context) : IMemberRepository
{
    public async Task<IReadOnlyList<Member>> GetMembersAsync(MemberParams memberParams)
    {
        var query = context.Members
            .Where(m => m.Id != memberParams.CurrentMemberId)
            .AsQueryable();

        // Filtering
        if (!string.IsNullOrEmpty(memberParams.Gender))
        {
            query = query.Where(m => m.Gender == memberParams.Gender);
        }

        // Sorting
        query = memberParams.OrderBy switch
        {
            "created" => query.OrderByDescending(m => m.Created),
            _ => query.OrderByDescending(m => m.LastActive)
        };

        // Pagination
        return await query
            .Skip((memberParams.PageNumber - 1) * memberParams.PageSize)
            .Take(memberParams.PageSize)
            .Include(m => m.Photos)
            .ToListAsync();
    }

    public async Task<Member?> GetMemberByIdAsync(string id)
    {
        return await context.Members
            .Include(m => m.Photos)
            .FirstOrDefaultAsync(m => m.Id == id);
    }

    public async Task<Member?> GetMemberForUpdate(string memberId)
    {
        return await context.Members
            .Include(m => m.Photos)
            .Include(m => m.User)
            .FirstOrDefaultAsync(m => m.Id == memberId);
    }
}
```

### 3. Unit of Work

```csharp
// Interfaces/IUnitOfWork.cs
namespace API.Interfaces;

public interface IUnitOfWork
{
    IMemberRepository MemberRepository { get; }
    IPhotoRepository PhotoRepository { get; }
    ILikesRepository LikesRepository { get; }
    IMessageRepository MessageRepository { get; }
    Task<bool> Complete();
    bool HasChanges();
}

// Data/UnitOfWork.cs
public class UnitOfWork(AppDbContext context) : IUnitOfWork
{
    public IMemberRepository MemberRepository => 
        new MemberRepository(context);
    
    public IPhotoRepository PhotoRepository => 
        new PhotoRepository(context);
    
    public ILikesRepository LikesRepository => 
        new LikesRepository(context);
    
    public IMessageRepository MessageRepository => 
        new MessageRepository(context);

    public async Task<bool> Complete()
    {
        return await context.SaveChangesAsync() > 0;
    }

    public bool HasChanges()
    {
        return context.ChangeTracker.HasChanges();
    }
}
```

---

## 🔄 SignalR - Real-time

### 1. Configuration

```csharp
// Program.cs
builder.Services.AddSignalR();
builder.Services.AddSingleton<PresenceTracker>();

app.MapHub<PresenceHub>("hubs/presence");
app.MapHub<MessageHub>("hubs/messages");
```

### 2. Presence Hub

```csharp
// SignalR/PresenceHub.cs
using Microsoft.AspNetCore.SignalR;

namespace API.SignalR;

[Authorize]
public class PresenceHub(PresenceTracker tracker) : Hub
{
    public override async Task OnConnectedAsync()
    {
        var isOnline = await tracker.UserConnected(
            Context.User.GetEmail(), 
            Context.ConnectionId
        );

        if (isOnline)
        {
            await Clients.Others.SendAsync("UserIsOnline", Context.User.GetEmail());
        }

        var currentUsers = await tracker.GetOnlineUsers();
        await Clients.Caller.SendAsync("GetOnlineUsers", currentUsers);
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var isOffline = await tracker.UserDisconnected(
            Context.User.GetEmail(), 
            Context.ConnectionId
        );

        if (isOffline)
        {
            await Clients.Others.SendAsync("UserIsOffline", Context.User.GetEmail());
        }

        await base.OnDisconnectedAsync(exception);
    }
}
```

### 3. Presence Tracker

```csharp
// SignalR/PresenceTracker.cs
namespace API.SignalR;

public class PresenceTracker
{
    private static readonly Dictionary<string, List<string>> OnlineUsers = [];

    public Task<bool> UserConnected(string email, string connectionId)
    {
        bool isOnline = false;
        lock (OnlineUsers)
        {
            if (OnlineUsers.ContainsKey(email))
            {
                OnlineUsers[email].Add(connectionId);
            }
            else
            {
                OnlineUsers.Add(email, [connectionId]);
                isOnline = true;
            }
        }

        return Task.FromResult(isOnline);
    }

    public Task<bool> UserDisconnected(string email, string connectionId)
    {
        bool isOffline = false;
        lock (OnlineUsers)
        {
            if (!OnlineUsers.ContainsKey(email)) return Task.FromResult(isOffline);

            OnlineUsers[email].Remove(connectionId);

            if (OnlineUsers[email].Count == 0)
            {
                OnlineUsers.Remove(email);
                isOffline = true;
            }
        }

        return Task.FromResult(isOffline);
    }

    public Task<string[]> GetOnlineUsers()
    {
        string[] onlineUsers;
        lock (OnlineUsers)
        {
            onlineUsers = OnlineUsers
                .OrderBy(k => k.Key)
                .Select(k => k.Key)
                .ToArray();
        }

        return Task.FromResult(onlineUsers);
    }
}
```

---

## 🛡️ Middleware & Error Handling

### Custom Exception Middleware

```csharp
// Middleware/ExceptionMiddleware.cs
using System.Net;
using System.Text.Json;

namespace API.Middleware;

public class ExceptionMiddleware(
    RequestDelegate next,
    ILogger<ExceptionMiddleware> logger,
    IHostEnvironment env
)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "{message}", ex.Message);
            
            context.Response.ContentType = "application/json";
            context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;

            var response = env.IsDevelopment()
                ? new ApiException(
                    context.Response.StatusCode, 
                    ex.Message, 
                    ex.StackTrace
                  )
                : new ApiException(
                    context.Response.StatusCode, 
                    ex.Message, 
                    "Internal server error"
                  );

            var options = new JsonSerializerOptions
            {
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            };

            var json = JsonSerializer.Serialize(response, options);

            await context.Response.WriteAsync(json);
        }
    }
}

// Errors/ApiException.cs
public class ApiException(int statusCode, string message, string? details = null)
{
    public int StatusCode { get; set; } = statusCode;
    public string Message { get; set; } = message;
    public string? Details { get; set; } = details;
}
```

**Usage:**
```csharp
// Program.cs
app.UseMiddleware<ExceptionMiddleware>();
```

---

## ☁️ Azure Deployment

### 1. Configuration Azure

**appsettings.Production.json:**
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=tcp:myserver.database.windows.net,1433;Database=DatingAppDB;User ID=dbadmin;Password=xxx;Encrypt=True;TrustServerCertificate=False;"
  },
  "TokenKey": "your-super-secret-key-minimum-64-characters-for-production",
  "CloudinarySettings": {
    "CloudName": "xxx",
    "ApiKey": "xxx",
    "ApiSecret": "xxx"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  }
}
```

### 2. Program.cs - Production Ready

```csharp
// Serve Angular SPA
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapFallbackToController("Index", "Fallback");

// Fallback Controller
public class FallbackController : Controller
{
    public ActionResult Index()
    {
        return PhysicalFile(
            Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "index.html"),
            "text/HTML"
        );
    }
}
```

### 3. Déploiement Azure App Service

Voir fichier: **06_PRODUCTION/CICD_Azure.md** pour le workflow complet.

---

## ✅ Checklist Backend

### Architecture
- [ ] DbContext configuré avec relations
- [ ] Migrations créées et appliquées
- [ ] Seed data pour développement
- [ ] Repository Pattern + Unit of Work
- [ ] DTOs pour toutes les API

### Sécurité
- [ ] JWT Authentication configuré
- [ ] Refresh tokens implémentés
- [ ] Roles & Policies définis
- [ ] CORS configuré correctement
- [ ] Validation des DTOs

### Performance
- [ ] Query filters globaux
- [ ] Pagination sur listes
- [ ] Lazy loading évité (Include explicit)
- [ ] Indexes sur colonnes fréquentes
- [ ] Connection pooling

### Production
- [ ] Exception middleware global
- [ ] Logging configuré
- [ ] Environment variables sécurisées
- [ ] HTTPS forcé
- [ ] Rate limiting (optionnel)

---

## 📚 Références

- **Repo:** TryCatchLearn/DatingApp (exemples complets)
- **KB:** `06_PRODUCTION/Fullstack_Integration.md` - Intégration Angular + .NET
- **KB:** `06_PRODUCTION/CICD_Azure.md` - Déploiement Azure

**Backend .NET Core est le compagnon idéal pour Angular ! 🚀**
