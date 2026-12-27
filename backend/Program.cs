using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using TessuxInvoice.Api.Data;
using TessuxInvoice.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// PostgreSQL DbContext (supports Npgsql string or Coolify postgres:// DATABASE_URL)
static string NormalizePgConnectionString(string raw)
{
    if (!raw.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase) &&
        !raw.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase))
    {
        return raw;
    }

    var uri = new Uri(raw);
    var userInfo = uri.UserInfo.Split(':', 2);
    var username = Uri.UnescapeDataString(userInfo[0]);
    var password = userInfo.Length > 1 ? Uri.UnescapeDataString(userInfo[1]) : "";
    var database = uri.AbsolutePath.TrimStart('/');
    var port = uri.Port > 0 ? uri.Port : 5432;
    return $"Host={uri.Host};Port={port};Database={database};Username={username};Password={password};SSL Mode=Prefer;Trust Server Certificate=true";
}

var rawConn = Environment.GetEnvironmentVariable("DATABASE_URL")
    ?? builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("PostgreSQL ConnectionStrings:DefaultConnection or DATABASE_URL is not configured.");

var connectionString = NormalizePgConnectionString(rawConn);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));

// Services
builder.Services.AddScoped<JwtTokenService>();

// JWT Authentication
var jwtSecret = builder.Configuration["Jwt:Secret"] ?? "TessuxDigitalSuperSecretKeyForJwtAuth2026!ChangeInProd";
var jwtIssuer = builder.Configuration["Jwt:Issuer"] ?? "TessuxInvoice.Api";
var jwtAudience = builder.Configuration["Jwt:Audience"] ?? "TessuxInvoice.Client";

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret))
        };
    });

builder.Services.AddAuthorization();

// CORS for React Vite frontend
var allowedOrigins = builder.Configuration.GetSection("AllowedOrigins").Get<string[]>()
    ?? new[] { "http://localhost:5173", "http://localhost:3000" };

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy.WithOrigins(allowedOrigins)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .WithExposedHeaders("Content-Disposition");
    });
});

builder.Services.AddControllers(options =>
{
    // Treat empty/omitted strings on DTOs cleanly instead of failing implicit NRT [Required] validation
    options.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;
});
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

app.UseExceptionHandler(errorApp =>
{
    errorApp.Run(async context =>
    {
        context.Response.StatusCode = 500;
        context.Response.ContentType = "application/json";
        var feature = context.Features.Get<Microsoft.AspNetCore.Diagnostics.IExceptionHandlerPathFeature>();
        var msg = feature?.Error?.InnerException?.Message ?? feature?.Error?.Message ?? "Internal server error";
        await context.Response.WriteAsJsonAsync(new { message = msg });
    });
});

// Initialize PostgreSQL schema and seed default profile (retry briefly if DB container is still booting)
using (var scope = app.Services.CreateScope())
{
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    for (var attempt = 1; attempt <= 6; attempt++)
    {
        try
        {
            await DbInitializer.InitializeAsync(db, logger);
            break;
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "PostgreSQL initialization attempt {Attempt}/6 failed.", attempt);
            if (attempt < 6)
            {
                await Task.Delay(TimeSpan.FromSeconds(2));
            }
        }
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("FrontendPolicy");
app.UseDefaultFiles();
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/api/health", async (AppDbContext db) =>
{
    var canConnect = await db.Database.CanConnectAsync();
    return Results.Ok(new { status = "ok", postgresConnected = canConnect, timestamp = DateTimeOffset.UtcNow });
});

app.MapControllers();
app.MapFallbackToFile("index.html");

app.Run();
