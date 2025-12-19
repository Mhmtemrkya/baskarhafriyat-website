using System.IdentityModel.Tokens.Jwt;
using System.Diagnostics;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading.RateLimiting;
using FluentValidation;
using FluentValidation.AspNetCore;
using Ganss.Xss;
using baskarhafriyat_website.Data;
using baskarhafriyat_website.Models.Entities;
using baskarhafriyat_website.Options;
using baskarhafriyat_website.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.SpaServices.Extensions;
using baskarhafriyat_website.Middleware;

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxRequestBodySize = 10_000_000;
    options.Limits.MaxRequestHeadersTotalSize = 32 * 1024;
});

// Add services to the container.
builder.Services.AddOptions<JwtOptions>()
    .Bind(builder.Configuration.GetSection(JwtOptions.SectionName))
    .ValidateDataAnnotations();

builder.Services.AddOptions<MediaStorageOptions>()
    .Bind(builder.Configuration.GetSection(MediaStorageOptions.SectionName))
    .ValidateDataAnnotations();

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
if (string.IsNullOrWhiteSpace(connectionString))
{
    builder.Services.AddDbContext<ApplicationDbContext>(options =>
        options.UseInMemoryDatabase("DefaultConnection"));
}
else
{
    builder.Services.AddDbContext<ApplicationDbContext>(options =>
        options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString)));
}

builder.Services
    .AddIdentity<ApplicationUser, IdentityRole>(options =>
    {
        options.Password.RequireDigit = true;
        options.Password.RequiredLength = 8;
        options.Password.RequireNonAlphanumeric = false;
        options.Password.RequireUppercase = false;
        options.Password.RequireLowercase = true;
        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(10);
    })
    .AddEntityFrameworkStores<ApplicationDbContext>()
    .AddDefaultTokenProviders();

builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IEmailService, SmtpEmailService>();

builder.Services.AddOptions<EmailOptions>()
    .Bind(builder.Configuration.GetSection(EmailOptions.SectionName))
    .ValidateDataAnnotations();

builder.Services.AddSingleton<LocalMediaStorageService>();
builder.Services.AddSingleton<AzureBlobMediaStorageService>();
builder.Services.AddSingleton<S3MediaStorageService>();

builder.Services.AddSingleton<IMediaStorageService>(sp =>
{
    var options = sp.GetRequiredService<Microsoft.Extensions.Options.IOptions<MediaStorageOptions>>().Value;
    var provider = options.Provider?.Trim();

    return provider?.Equals("AzureBlob", StringComparison.OrdinalIgnoreCase) == true
        ? sp.GetRequiredService<AzureBlobMediaStorageService>()
        : provider?.Equals("S3", StringComparison.OrdinalIgnoreCase) == true
            ? sp.GetRequiredService<S3MediaStorageService>()
            : sp.GetRequiredService<LocalMediaStorageService>();
});

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.RequireHeaderSymmetry = false;
    options.ForwardLimit = 2;

    var knownProxies = builder.Configuration.GetSection("ForwardedHeaders:KnownProxies").Get<string[]>()
        ?? Array.Empty<string>();
    var knownNetworks = builder.Configuration.GetSection("ForwardedHeaders:KnownNetworks").Get<string[]>()
        ?? Array.Empty<string>();

    if (knownProxies.Length > 0 || knownNetworks.Length > 0)
    {
        options.KnownNetworks.Clear();
        options.KnownProxies.Clear();
    }

    foreach (var proxy in knownProxies)
    {
        if (IPAddress.TryParse(proxy, out var ip))
        {
            options.KnownProxies.Add(ip);
        }
    }

    foreach (var networkEntry in knownNetworks)
    {
        if (TryParseNetwork(networkEntry, out var network))
        {
            options.KnownNetworks.Add(network);
        }
    }
});

var jwtOptions = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>() ?? new JwtOptions();
var signingKey = string.IsNullOrWhiteSpace(jwtOptions.Key)
    ? null
    : new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.Key));

builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
        options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
    })
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.IncludeErrorDetails = builder.Environment.IsDevelopment();

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = !string.IsNullOrWhiteSpace(jwtOptions.Issuer),
            ValidIssuer = jwtOptions.Issuer,
            ValidateAudience = !string.IsNullOrWhiteSpace(jwtOptions.Audience),
            ValidAudience = jwtOptions.Audience,
            ValidateIssuerSigningKey = signingKey != null,
            IssuerSigningKey = signingKey,
            RoleClaimType = "role",
            ValidateLifetime = true,
            // Allow a small skew to avoid edge cases where a freshly-issued token
            // is rejected due to clock precision/drift.
            ClockSkew = TimeSpan.FromMinutes(1)
        };

        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var authHeader = context.Request.Headers.Authorization.ToString();
                if (!string.IsNullOrWhiteSpace(authHeader)
                    && authHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
                {
                    return Task.CompletedTask;
                }

                if (context.Request.Cookies.TryGetValue("bh_admin_access_token", out var cookieToken)
                    && !string.IsNullOrWhiteSpace(cookieToken))
                {
                    context.Token = cookieToken;
                }

                return Task.CompletedTask;
            },
            OnChallenge = context =>
            {
                // In Development, return a JSON payload for API auth failures.
                // This makes the root cause visible in the browser Network tab.
                if (builder.Environment.IsDevelopment()
                    && context.Request.Path.StartsWithSegments("/api"))
                {
                    context.HandleResponse();
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    context.Response.ContentType = "application/json; charset=utf-8";
                    
                    // Get more details about the failure
                    var authResult = context.AuthenticateFailure?.Message ?? "No authentication result";
                    var payload = new
                    {
                        error = "unauthorized",
                        scheme = context.Scheme.Name,
                        details = context.ErrorDescription ?? context.Error ?? "unknown",
                        authFailure = authResult
                    };
                    return context.Response.WriteAsync(JsonSerializer.Serialize(payload));
                }

                return Task.CompletedTask;
            },
            OnAuthenticationFailed = context =>
            {
                try
                {
                    var loggerFactory = context.HttpContext.RequestServices.GetRequiredService<ILoggerFactory>();
                    var logger = loggerFactory.CreateLogger("JwtBearer");
                    logger.LogWarning(context.Exception, "JWT authentication failed: {Message}", context.Exception.Message);
                }
                catch
                {
                }

                return Task.CompletedTask;
            },
            OnTokenValidated = async context =>
            {
                string? jti = null;
                
                if (context.SecurityToken is JwtSecurityToken jwtToken)
                {
                    jti = jwtToken.Id;
                }
                else if (context.SecurityToken is Microsoft.IdentityModel.JsonWebTokens.JsonWebToken jsonWebToken)
                {
                    jti = jsonWebToken.Id;
                }
                
                if (string.IsNullOrWhiteSpace(jti))
                {
                    return;
                }

                var tokenService = context.HttpContext.RequestServices.GetRequiredService<ITokenService>();
                if (await tokenService.IsTokenBlacklistedAsync(jti, context.HttpContext.RequestAborted))
                {
                    context.Fail("Token is revoked");
                }
            }
        };
    });

// Prevent ASP.NET Identity cookie auth from redirecting API calls to /Account/Login.
// API clients should get 401/403 JSON responses instead of 302 redirects.
builder.Services.ConfigureApplicationCookie(options =>
{
    options.Events.OnRedirectToLogin = context =>
    {
        if (context.Request.Path.StartsWithSegments("/api"))
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        }

        context.Response.Redirect(context.RedirectUri);
        return Task.CompletedTask;
    };

    options.Events.OnRedirectToAccessDenied = context =>
    {
        if (context.Request.Path.StartsWithSegments("/api"))
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return Task.CompletedTask;
        }

        context.Response.Redirect(context.RedirectUri);
        return Task.CompletedTask;
    };
});

builder.Services.AddAuthorization(options =>
{
    options.DefaultPolicy = new Microsoft.AspNetCore.Authorization.AuthorizationPolicyBuilder(
            JwtBearerDefaults.AuthenticationScheme)
        .RequireAuthenticatedUser()
        .Build();
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("DefaultCors", policy =>
    {
        var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
            ?? Array.Empty<string>();

        var allowCredentials = builder.Configuration.GetValue("Cors:AllowCredentials", false);
        var preflightMaxAgeMinutes = builder.Configuration.GetValue("Cors:PreflightMaxAgeMinutes", 60);
        var allowedMethods = new[] { "GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS" };

        if (allowedOrigins.Length > 0)
        {
            policy
                .WithOrigins(allowedOrigins)
                .AllowAnyHeader()
                .WithMethods(allowedMethods)
                .SetPreflightMaxAge(TimeSpan.FromMinutes(Math.Max(0, preflightMaxAgeMinutes)));

            if (allowCredentials)
            {
                policy.AllowCredentials();
            }
        }
        else if (builder.Environment.IsDevelopment())
        {
            policy
                .AllowAnyOrigin()
                .AllowAnyHeader()
                .WithMethods(allowedMethods)
                .SetPreflightMaxAge(TimeSpan.FromMinutes(Math.Max(0, preflightMaxAgeMinutes)));
        }
    });
});

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = 429;

    options.GlobalLimiter = PartitionedRateLimiter.CreateChained(
        PartitionedRateLimiter.Create<HttpContext, string>(context =>
        {
            var ip = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            return RateLimitPartition.GetSlidingWindowLimiter(ip, _ => new SlidingWindowRateLimiterOptions
            {
                PermitLimit = 100,
                Window = TimeSpan.FromMinutes(1),
                SegmentsPerWindow = 6,
                QueueLimit = 0,
                AutoReplenishment = true
            });
        }),
        PartitionedRateLimiter.Create<HttpContext, string>(context =>
        {
            var ip = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            return RateLimitPartition.GetConcurrencyLimiter(ip, _ => new ConcurrencyLimiterOptions
            {
                PermitLimit = 20,
                QueueLimit = 0
            });
        }));

    options.AddPolicy("login", context =>
    {
        var ip = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var permitLimit = builder.Environment.IsDevelopment() ? 50 : 5;
        return RateLimitPartition.GetSlidingWindowLimiter(ip, _ => new SlidingWindowRateLimiterOptions
        {
            PermitLimit = permitLimit,
            Window = TimeSpan.FromMinutes(1),
            SegmentsPerWindow = 6,
            QueueLimit = 0,
            AutoReplenishment = true
        });
    });
});

builder.Services.AddControllersWithViews();

builder.Services.AddFluentValidationAutoValidation();
builder.Services.AddValidatorsFromAssemblyContaining<Program>();

builder.Services.AddSingleton(sp =>
{
    var sanitizer = new HtmlSanitizer();
    sanitizer.AllowedTags.Clear();
    sanitizer.AllowedTags.Add("iframe");
    sanitizer.AllowedTags.Add("p");
    sanitizer.AllowedTags.Add("h1");
    sanitizer.AllowedTags.Add("h2");
    sanitizer.AllowedTags.Add("h3");
    sanitizer.AllowedTags.Add("h4");
    sanitizer.AllowedTags.Add("h5");
    sanitizer.AllowedTags.Add("h6");
    sanitizer.AllowedTags.Add("ul");
    sanitizer.AllowedTags.Add("ol");
    sanitizer.AllowedTags.Add("li");
    sanitizer.AllowedTags.Add("strong");
    sanitizer.AllowedTags.Add("em");
    sanitizer.AllowedTags.Add("br");
    sanitizer.AllowedTags.Add("a");
    sanitizer.AllowedTags.Add("div");
    sanitizer.AllowedTags.Add("span");

    sanitizer.AllowedAttributes.Clear();
    sanitizer.AllowedAttributes.Add("src");
    sanitizer.AllowedAttributes.Add("width");
    sanitizer.AllowedAttributes.Add("height");
    sanitizer.AllowedAttributes.Add("allowfullscreen");
    sanitizer.AllowedAttributes.Add("loading");
    sanitizer.AllowedAttributes.Add("referrerpolicy");
    sanitizer.AllowedAttributes.Add("title");
    sanitizer.AllowedAttributes.Add("allow");
    sanitizer.AllowedAttributes.Add("sandbox");
    sanitizer.AllowedAttributes.Add("frameborder");
    sanitizer.AllowedAttributes.Add("href");
    sanitizer.AllowedAttributes.Add("class");

    sanitizer.AllowedCssProperties.Clear();

    sanitizer.AllowedSchemes.Clear();
    sanitizer.AllowedSchemes.Add("https");
    sanitizer.AllowedSchemes.Add("http");
    sanitizer.AllowedSchemes.Add("mailto");

    return sanitizer;
});
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    Process? nextDevServerProcess = null;

    app.Lifetime.ApplicationStarted.Register(() =>
    {
        try
        {
            if (IsTcpPortOpen("localhost", 3000))
            {
                return;
            }

            var frontendPath = Path.Combine(app.Environment.ContentRootPath, "wwwroot", "frontend");

            var startInfo = new ProcessStartInfo
            {
                WorkingDirectory = frontendPath,
                CreateNoWindow = true
            };

            if (OperatingSystem.IsWindows())
            {
                startInfo.FileName = "cmd.exe";
                startInfo.Arguments = "/c npm run dev";
            }
            else
            {
                startInfo.FileName = "npm";
                startInfo.Arguments = "run dev";
            }

            nextDevServerProcess = Process.Start(startInfo);
        }
        catch (Exception ex)
        {
            app.Logger.LogError(ex, "Failed to start Next.js dev server.");
        }
    });

    app.Lifetime.ApplicationStopping.Register(() =>
    {
        try
        {
            if (nextDevServerProcess != null && !nextDevServerProcess.HasExited)
            {
                nextDevServerProcess.Kill(entireProcessTree: true);
            }
        }
        catch (Exception ex)
        {
            app.Logger.LogError(ex, "Failed to stop Next.js dev server.");
        }
    });
}

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler(errorApp =>
    {
        errorApp.Run(async context =>
        {
            context.Response.StatusCode = StatusCodes.Status500InternalServerError;
            context.Response.ContentType = "application/problem+json";
            await context.Response.WriteAsJsonAsync(new { error = "An unexpected error occurred." });
        });
    });
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseForwardedHeaders();

app.Use(async (context, next) =>
{
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["X-Frame-Options"] = "DENY";
    context.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
    context.Response.Headers["X-XSS-Protection"] = "1; mode=block";
    context.Response.Headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";

    if (context.Request.Path.StartsWithSegments("/api"))
    {
        context.Response.Headers["Cache-Control"] = "no-store";
        context.Response.Headers["Pragma"] = "no-cache";
        context.Response.Headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none';";
    }

    await next();
});

app.Use(async (context, next) =>
{
    try
    {
        await next();
    }
    catch (Exception ex)
    {
        if (ex is not OperationCanceledException)
        {
            try
            {
                var db = context.RequestServices.GetService<ApplicationDbContext>();
                if (db != null)
                {
                    var now = DateTime.UtcNow;
                    var path = context.Request.Path.HasValue ? context.Request.Path.Value : string.Empty;
                    var message = $"{context.Request.Method} {path}: {ex.Message}";

                    db.Notifications.Add(new Notification
                    {
                        Id = Guid.NewGuid(),
                        Type = "error",
                        Title = "Önemli hata",
                        Message = message,
                        IsRead = false,
                        CreatedAt = now
                    });

                    await db.SaveChangesAsync(CancellationToken.None);
                }
            }
            catch
            {
            }
        }

        throw;
    }
});

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseCors("DefaultCors");

app.UseWhen(
    context => context.Request.Path.StartsWithSegments("/api")
        && !context.Request.Path.StartsWithSegments("/api/health"),
    apiApp =>
    {
        apiApp.UseRateLimiter();
    });

app.UseAuthentication();

// Maintenance mode middleware - blocks public site access when maintenance mode is enabled
app.UseMaintenanceMode();

app.Use(async (context, next) =>
{
    if (!context.Request.Path.StartsWithSegments("/api")
        || context.Request.Path.StartsWithSegments("/api/health"))
    {
        await next();
        return;
    }

    var shouldEnforce = context.Request.Path.StartsWithSegments("/api/auth")
        || (context.User.Identity?.IsAuthenticated == true
            && (context.User.IsInRole("Admin") || context.User.IsInRole("SuperAdmin")));

    if (!shouldEnforce)
    {
        await next();
        return;
    }

    try
    {
        var db = context.RequestServices.GetService<ApplicationDbContext>();
        if (db == null)
        {
            await next();
            return;
        }

        var whitelist = await db.SecuritySettings
            .AsNoTracking()
            .Select(x => x.IpWhitelist)
            .FirstOrDefaultAsync();

        if (string.IsNullOrWhiteSpace(whitelist))
        {
            await next();
            return;
        }

        var ipAddress = GetClientIpAddress(context);
        if (ipAddress == null || !IsClientIpAllowed(whitelist, ipAddress))
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            await context.Response.WriteAsJsonAsync(new { error = "IP not allowed" });
            return;
        }
    }
    catch
    {
    }

    await next();
});

app.Use(async (context, next) =>
{
    await next();

    try
    {
        if (!HttpMethods.IsGet(context.Request.Method))
        {
            return;
        }

        if (!context.Request.Path.StartsWithSegments("/api"))
        {
            return;
        }

        if (context.Request.Path.StartsWithSegments("/api/dashboard")
            || context.Request.Path.StartsWithSegments("/api/auth")
            || context.Request.Path.StartsWithSegments("/api/notifications")
            || context.Request.Path.StartsWithSegments("/api/settings")
            || context.Request.Path.StartsWithSegments("/api/health"))
        {
            return;
        }

        if (context.User.Identity?.IsAuthenticated == true
            && (context.User.IsInRole("Admin") || context.User.IsInRole("SuperAdmin")))
        {
            return;
        }

        if (context.Response.StatusCode < 200 || context.Response.StatusCode >= 400)
        {
            return;
        }

        var ip = context.Connection.RemoteIpAddress?.ToString();
        if (string.IsNullOrWhiteSpace(ip))
        {
            return;
        }

        var ipHashBytes = SHA256.HashData(Encoding.UTF8.GetBytes(ip));
        var ipHash = Convert.ToHexString(ipHashBytes).ToLowerInvariant();

        var db = context.RequestServices.GetService<ApplicationDbContext>();
        if (db == null)
        {
            return;
        }

        var visitDate = DateTime.UtcNow.Date;
        var exists = await db.SiteVisitors
            .AsNoTracking()
            .AnyAsync(x => x.IpHash == ipHash && x.VisitDate == visitDate);

        if (!exists)
        {
            db.SiteVisitors.Add(new SiteVisitor
            {
                Id = Guid.NewGuid(),
                IpHash = ipHash,
                VisitDate = visitDate,
                CreatedAt = DateTime.UtcNow
            });

            await db.SaveChangesAsync();
        }
    }
    catch
    {
    }
});

app.UseAuthorization();

app.Use(async (context, next) =>
{
    if (!context.Request.Path.StartsWithSegments("/api"))
    {
        await next();
        return;
    }

    if (context.Request.Path.StartsWithSegments("/api/auth")
        || context.Request.Path.StartsWithSegments("/api/health")
        || context.Request.Path.StartsWithSegments("/api/dashboard"))
    {
        await next();
        return;
    }

    var method = context.Request.Method;
    if (!HttpMethods.IsPost(method)
        && !HttpMethods.IsPut(method)
        && !HttpMethods.IsPatch(method)
        && !HttpMethods.IsDelete(method))
    {
        await next();
        return;
    }

    string? requestBody = null;

    try
    {
        if (context.Request.ContentLength is > 0 and <= 16000
            && context.Request.ContentType?.StartsWith("application/json", StringComparison.OrdinalIgnoreCase) == true)
        {
            context.Request.EnableBuffering();

            using var reader = new StreamReader(
                context.Request.Body,
                Encoding.UTF8,
                detectEncodingFromByteOrderMarks: false,
                leaveOpen: true);

            requestBody = await reader.ReadToEndAsync();
            context.Request.Body.Position = 0;

            requestBody = SanitizeRequestBody(requestBody);
        }
    }
    catch
    {
        requestBody = null;
    }

    await next();

    try
    {
        if (context.Response.StatusCode < 200 || context.Response.StatusCode >= 400)
        {
            return;
        }

        if (context.User.Identity?.IsAuthenticated != true
            || (!context.User.IsInRole("Admin") && !context.User.IsInRole("SuperAdmin")))
        {
            return;
        }

        var db = context.RequestServices.GetService<ApplicationDbContext>();
        if (db == null)
        {
            return;
        }

        var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? context.User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        var userEmail = context.User.FindFirstValue(JwtRegisteredClaimNames.Email)
            ?? context.User.FindFirstValue(ClaimTypes.Email);

        var ip = context.Connection.RemoteIpAddress?.ToString();
        var userAgent = context.Request.Headers.UserAgent.ToString();

        db.AuditLogs.Add(new AuditLog
        {
            Id = Guid.NewGuid(),
            EventType = "api_request",
            Method = method,
            Path = context.Request.Path.HasValue ? context.Request.Path.Value ?? string.Empty : string.Empty,
            StatusCode = context.Response.StatusCode,
            UserId = userId,
            UserEmail = userEmail,
            IpAddress = ip,
            UserAgent = string.IsNullOrWhiteSpace(userAgent) ? null : SanitizeSingleLine(userAgent, 512),
            RequestBody = requestBody,
            CreatedAt = DateTime.UtcNow
        });

        await db.SaveChangesAsync(CancellationToken.None);
    }
    catch
    {
    }
});

app.MapControllers();

var nextServerUrl = app.Configuration["NextJs:ServerUrl"];
if (string.IsNullOrWhiteSpace(nextServerUrl))
{
    nextServerUrl = "http://localhost:3000";
}

app.MapWhen(
    context =>
    {
        var path = context.Request.Path;
        return !path.StartsWithSegments("/api")
            && !path.StartsWithSegments("/swagger");
    },
    spaApp =>
    {
        spaApp.Use(async (context, next) =>
        {
            // Canonicalize admin entry routes to avoid Next.js route 404s due to casing/typos.
            // The admin UI lives under /admin/*.
            var pathValue = context.Request.Path.Value;
            if (!string.IsNullOrWhiteSpace(pathValue))
            {
                if (pathValue.Equals("/admin", StringComparison.OrdinalIgnoreCase)
                    || pathValue.Equals("/admin/", StringComparison.OrdinalIgnoreCase)
                    || pathValue.Equals("/adminin", StringComparison.OrdinalIgnoreCase)
                    || pathValue.Equals("/adminin/", StringComparison.OrdinalIgnoreCase))
                {
                    context.Response.Redirect("/admin/login");
                    return;
                }

                // If user navigates with a different casing (e.g. /Admin/Login), redirect to lowercase.
                if (pathValue.StartsWith("/Admin", StringComparison.Ordinal))
                {
                    context.Response.Redirect(pathValue.ToLowerInvariant());
                    return;
                }
            }

            if (context.Request.Path.StartsWithSegments("/admin")
                && !context.Request.Path.StartsWithSegments("/admin/login"))
            {
                // The admin UI is served via SPA proxy (Next.js). For these HTML routes we generally
                // do NOT have an Authorization header, so JwtBearer won't populate context.User.
                // Avoid redirect loops by allowing requests when the JWT access cookie exists;
                // API endpoints still enforce auth/roles via [Authorize].
                var hasAccessTokenCookie = context.Request.Cookies.ContainsKey("bh_admin_access_token");
                var isRoleAuthenticated = context.User.Identity?.IsAuthenticated == true
                    && (context.User.IsInRole("Admin") || context.User.IsInRole("SuperAdmin"));

                if (!isRoleAuthenticated && !hasAccessTokenCookie)
                {
                    context.Response.Redirect("/admin/login");
                    return;
                }
            }

            await next();
        });

        spaApp.UseSpa(spa =>
        {
            spa.Options.SourcePath = "wwwroot/frontend";

            if (app.Environment.IsDevelopment())
            {
                spa.UseProxyToSpaDevelopmentServer("http://localhost:3000");
                return;
            }

            spa.UseProxyToSpaDevelopmentServer(nextServerUrl);
        });
    });

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    await db.Database.EnsureCreatedAsync();
}

await SeedData.EnsureSeededAsync(app.Services, app.Configuration);

app.Run();

static bool IsTcpPortOpen(string host, int port)
{
    try
    {
        using var client = new TcpClient();
        var task = client.ConnectAsync(host, port);
        return task.Wait(TimeSpan.FromSeconds(1)) && client.Connected;
    }
    catch
    {
        return false;
    }
}

static string? SanitizeRequestBody(string? body)
{
    if (string.IsNullOrWhiteSpace(body))
    {
        return null;
    }

    try
    {
        var node = JsonNode.Parse(body);
        if (node != null)
        {
            MaskSensitiveFields(node);
            var json = node.ToJsonString(new JsonSerializerOptions { WriteIndented = false });
            return SanitizeSingleLine(json, 2000);
        }
    }
    catch
    {
    }

    return SanitizeSingleLine(body, 2000);
}

static void MaskSensitiveFields(JsonNode node)
{
    if (node is JsonObject obj)
    {
        foreach (var key in obj.Select(x => x.Key).ToList())
        {
            if (obj[key] == null)
            {
                continue;
            }

            if (key.Equals("password", StringComparison.OrdinalIgnoreCase)
                || key.Equals("currentPassword", StringComparison.OrdinalIgnoreCase)
                || key.Equals("newPassword", StringComparison.OrdinalIgnoreCase)
                || key.Equals("refreshToken", StringComparison.OrdinalIgnoreCase)
                || key.Equals("accessToken", StringComparison.OrdinalIgnoreCase)
                || key.Equals("token", StringComparison.OrdinalIgnoreCase))
            {
                obj[key] = "***";
                continue;
            }

            if (obj[key] != null)
            {
                MaskSensitiveFields(obj[key]!);
            }
        }

        return;
    }

    if (node is JsonArray arr)
    {
        foreach (var item in arr)
        {
            if (item != null)
            {
                MaskSensitiveFields(item);
            }
        }
    }
}

static string SanitizeSingleLine(string value, int maxLength)
{
    var sanitized = value.Replace("\r", " ", StringComparison.Ordinal)
        .Replace("\n", " ", StringComparison.Ordinal)
        .Trim();

    if (sanitized.Length <= maxLength)
    {
        return sanitized;
    }

    return sanitized.Substring(0, maxLength);
}

static IPAddress? GetClientIpAddress(HttpContext context)
{
    var ip = context.Connection.RemoteIpAddress;
    if (ip != null && ip.IsIPv4MappedToIPv6)
    {
        ip = ip.MapToIPv4();
    }

    var forwardedFor = context.Request.Headers["X-Forwarded-For"].ToString();
    if (!string.IsNullOrWhiteSpace(forwardedFor)
        && ip != null
        && IPAddress.IsLoopback(ip))
    {
        var first = forwardedFor.Split(',')[0].Trim();
        if (IPAddress.TryParse(first, out var forwardedIp))
        {
            if (forwardedIp.IsIPv4MappedToIPv6)
            {
                forwardedIp = forwardedIp.MapToIPv4();
            }

            return forwardedIp;
        }
    }

    return ip;
}

static bool IsClientIpAllowed(string whitelist, IPAddress ipAddress)
{
    var ip = ipAddress;
    if (ip.IsIPv4MappedToIPv6)
    {
        ip = ip.MapToIPv4();
    }

    var parts = whitelist.Split(new[] { ',', ';', '\n', '\r', '\t', ' ' }, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
    foreach (var entry in parts)
    {
        if (string.IsNullOrWhiteSpace(entry))
        {
            continue;
        }

        if (entry.Contains('/', StringComparison.Ordinal))
        {
            var cidrParts = entry.Split('/', 2, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            if (cidrParts.Length != 2)
            {
                continue;
            }

            if (!IPAddress.TryParse(cidrParts[0], out var network))
            {
                continue;
            }

            if (network.IsIPv4MappedToIPv6)
            {
                network = network.MapToIPv4();
            }

            if (!int.TryParse(cidrParts[1], out var prefixLength))
            {
                continue;
            }

            if (IsInCidr(ip, network, prefixLength))
            {
                return true;
            }

            continue;
        }

        if (IPAddress.TryParse(entry, out var exact))
        {
            if (exact.IsIPv4MappedToIPv6)
            {
                exact = exact.MapToIPv4();
            }

            if (exact.Equals(ip))
            {
                return true;
            }
        }
    }

    return false;
}

static bool IsInCidr(IPAddress ip, IPAddress network, int prefixLength)
{
    var ipBytes = ip.GetAddressBytes();
    var networkBytes = network.GetAddressBytes();

    if (ipBytes.Length != networkBytes.Length)
    {
        return false;
    }

    var maxPrefix = ipBytes.Length * 8;
    if (prefixLength < 0 || prefixLength > maxPrefix)
    {
        return false;
    }

    var fullBytes = prefixLength / 8;
    var remainingBits = prefixLength % 8;

    for (var i = 0; i < fullBytes; i++)
    {
        if (ipBytes[i] != networkBytes[i])
        {
            return false;
        }
    }

    if (remainingBits == 0)
    {
        return true;
    }

    var mask = (byte)~(0xFF >> remainingBits);
    return (ipBytes[fullBytes] & mask) == (networkBytes[fullBytes] & mask);
}

static bool TryParseNetwork(string value, out Microsoft.AspNetCore.HttpOverrides.IPNetwork network)
{
    network = default!;

    if (string.IsNullOrWhiteSpace(value) || !value.Contains('/', StringComparison.Ordinal))
    {
        return false;
    }

    var parts = value.Split('/', 2, StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
    if (parts.Length != 2)
    {
        return false;
    }

    if (!IPAddress.TryParse(parts[0], out var ip))
    {
        return false;
    }

    if (!int.TryParse(parts[1], out var prefixLength))
    {
        return false;
    }

    try
    {
        network = new Microsoft.AspNetCore.HttpOverrides.IPNetwork(ip, prefixLength);
        return true;
    }
    catch
    {
        return false;
    }
}
