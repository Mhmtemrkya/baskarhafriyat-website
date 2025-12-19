using baskarhafriyat_website.Data;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace baskarhafriyat_website.Middleware
{
    public class MaintenanceModeMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly IServiceScopeFactory _scopeFactory;

        // Paths that should always be accessible (admin panel and API)
        private static readonly string[] ExcludedPaths = new[]
        {
            "/api/auth",
            "/api/settings",
            "/api/notifications",
            "/api/email",
            "/api/media",
            "/api/dashboard",
            "/api/gallery",
            "/admin",
            "/swagger",
            "/health"
        };

        public MaintenanceModeMiddleware(RequestDelegate next, IServiceScopeFactory scopeFactory)
        {
            _next = next;
            _scopeFactory = scopeFactory;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            var path = context.Request.Path.Value?.ToLower() ?? "";

            // Check if path is excluded
            if (ExcludedPaths.Any(p => path.StartsWith(p.ToLower())))
            {
                await _next(context);
                return;
            }

            // Check maintenance mode status
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            var securitySettings = await db.SecuritySettings.AsNoTracking().FirstOrDefaultAsync();

            if (securitySettings?.MaintenanceMode == true)
            {
                // Check if request is API call
                if (path.StartsWith("/api"))
                {
                    context.Response.StatusCode = 503;
                    context.Response.ContentType = "application/json";
                    var response = new
                    {
                        error = "Bakım Modu",
                        message = "Site şu anda bakım modundadır. Lütfen daha sonra tekrar deneyin.",
                        maintenanceMode = true
                    };
                    await context.Response.WriteAsync(JsonSerializer.Serialize(response));
                    return;
                }

                // Return beautiful maintenance page for browser requests
                context.Response.StatusCode = 503;
                context.Response.ContentType = "text/html; charset=utf-8";
                await context.Response.WriteAsync(GetMaintenancePageHtml());
                return;
            }

            await _next(context);
        }

        private static string GetMaintenancePageHtml()
        {
            return @"<!DOCTYPE html>
<html lang=""tr"">
<head>
    <meta charset=""UTF-8"">
    <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"">
    <title>Bakım Modu - BAŞ & KAR Hafriyat</title>
    <link rel=""preconnect"" href=""https://fonts.googleapis.com"">
    <link rel=""preconnect"" href=""https://fonts.gstatic.com"" crossorigin>
    <link href=""https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"" rel=""stylesheet"">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Inter', sans-serif;
            min-height: 100vh;
            background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #0a0a0a 100%);
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            position: relative;
        }
        
        /* Animated background elements */
        .bg-element {
            position: absolute;
            border-radius: 50%;
            filter: blur(100px);
            opacity: 0.3;
            animation: float 20s ease-in-out infinite;
        }
        
        .bg-element-1 {
            width: 600px;
            height: 600px;
            background: linear-gradient(45deg, #D4AF37, #F5E6A3);
            top: -200px;
            left: -200px;
            animation-delay: 0s;
        }
        
        .bg-element-2 {
            width: 400px;
            height: 400px;
            background: linear-gradient(45deg, #D4AF37, #B8860B);
            bottom: -100px;
            right: -100px;
            animation-delay: -10s;
        }
        
        .bg-element-3 {
            width: 300px;
            height: 300px;
            background: linear-gradient(45deg, #F5E6A3, #D4AF37);
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            animation-delay: -5s;
        }
        
        @keyframes float {
            0%, 100% { transform: translate(0, 0) scale(1); }
            25% { transform: translate(50px, -50px) scale(1.1); }
            50% { transform: translate(-30px, 30px) scale(0.9); }
            75% { transform: translate(30px, 50px) scale(1.05); }
        }
        
        /* Grid pattern overlay */
        .grid-overlay {
            position: absolute;
            inset: 0;
            background-image: 
                linear-gradient(rgba(212, 175, 55, 0.03) 1px, transparent 1px),
                linear-gradient(90deg, rgba(212, 175, 55, 0.03) 1px, transparent 1px);
            background-size: 50px 50px;
            pointer-events: none;
        }
        
        .container {
            position: relative;
            z-index: 10;
            text-align: center;
            padding: 40px;
            max-width: 600px;
        }
        
        /* Logo/Icon */
        .icon-container {
            margin-bottom: 40px;
            position: relative;
        }
        
        .gear-icon {
            width: 120px;
            height: 120px;
            margin: 0 auto;
            position: relative;
        }
        
        .gear {
            position: absolute;
            fill: none;
            stroke: #D4AF37;
            stroke-width: 2;
            animation: rotate 8s linear infinite;
        }
        
        .gear-large {
            width: 120px;
            height: 120px;
            top: 0;
            left: 0;
        }
        
        .gear-small {
            width: 60px;
            height: 60px;
            top: 60px;
            left: 70px;
            animation-direction: reverse;
            animation-duration: 5s;
        }
        
        @keyframes rotate {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        
        /* Pulsing ring */
        .pulse-ring {
            position: absolute;
            width: 160px;
            height: 160px;
            border: 2px solid rgba(212, 175, 55, 0.3);
            border-radius: 50%;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            animation: pulse 2s ease-out infinite;
        }
        
        .pulse-ring:nth-child(2) { animation-delay: 0.5s; }
        .pulse-ring:nth-child(3) { animation-delay: 1s; }
        
        @keyframes pulse {
            0% { transform: translate(-50%, -50%) scale(0.8); opacity: 1; }
            100% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
        }
        
        .badge {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            background: linear-gradient(135deg, rgba(212, 175, 55, 0.2), rgba(212, 175, 55, 0.1));
            border: 1px solid rgba(212, 175, 55, 0.3);
            padding: 10px 20px;
            border-radius: 50px;
            margin-bottom: 30px;
            backdrop-filter: blur(10px);
        }
        
        .badge-dot {
            width: 8px;
            height: 8px;
            background: #D4AF37;
            border-radius: 50%;
            animation: blink 1.5s ease-in-out infinite;
        }
        
        @keyframes blink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.3; }
        }
        
        .badge-text {
            color: #D4AF37;
            font-size: 14px;
            font-weight: 500;
            letter-spacing: 1px;
            text-transform: uppercase;
        }
        
        h1 {
            font-size: clamp(32px, 6vw, 48px);
            font-weight: 800;
            color: white;
            margin-bottom: 20px;
            line-height: 1.2;
        }
        
        h1 span {
            background: linear-gradient(135deg, #D4AF37, #F5E6A3);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        
        .description {
            font-size: 18px;
            color: rgba(255, 255, 255, 0.7);
            line-height: 1.7;
            margin-bottom: 40px;
        }
        
        /* Progress bar */
        .progress-container {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 10px;
            height: 6px;
            overflow: hidden;
            margin-bottom: 40px;
        }
        
        .progress-bar {
            height: 100%;
            background: linear-gradient(90deg, #D4AF37, #F5E6A3);
            width: 70%;
            border-radius: 10px;
            animation: progress 3s ease-in-out infinite;
        }
        
        @keyframes progress {
            0%, 100% { width: 30%; }
            50% { width: 80%; }
        }
        
        /* Contact info */
        .contact-section {
            display: flex;
            flex-direction: column;
            gap: 15px;
            align-items: center;
        }
        
        .contact-text {
            color: rgba(255, 255, 255, 0.5);
            font-size: 14px;
        }
        
        .contact-links {
            display: flex;
            gap: 20px;
            flex-wrap: wrap;
            justify-content: center;
        }
        
        .contact-link {
            display: flex;
            align-items: center;
            gap: 8px;
            color: rgba(255, 255, 255, 0.8);
            text-decoration: none;
            font-size: 14px;
            padding: 10px 20px;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 10px;
            transition: all 0.3s ease;
        }
        
        .contact-link:hover {
            background: rgba(212, 175, 55, 0.1);
            border-color: rgba(212, 175, 55, 0.3);
            color: #D4AF37;
            transform: translateY(-2px);
        }
        
        .contact-link svg {
            width: 18px;
            height: 18px;
        }
        
        /* Footer */
        .footer {
            position: absolute;
            bottom: 30px;
            left: 0;
            right: 0;
            text-align: center;
        }
        
        .logo-text {
            font-size: 24px;
            font-weight: 800;
            background: linear-gradient(135deg, #D4AF37, #F5E6A3);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        
        .footer-text {
            color: rgba(255, 255, 255, 0.3);
            font-size: 12px;
            margin-top: 10px;
        }
        
        /* Floating particles */
        .particles {
            position: absolute;
            inset: 0;
            overflow: hidden;
            pointer-events: none;
        }
        
        .particle {
            position: absolute;
            width: 4px;
            height: 4px;
            background: #D4AF37;
            border-radius: 50%;
            opacity: 0.3;
            animation: particleFloat 15s linear infinite;
        }
        
        @keyframes particleFloat {
            0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
            10% { opacity: 0.3; }
            90% { opacity: 0.3; }
            100% { transform: translateY(-100vh) rotate(720deg); opacity: 0; }
        }
        
        @media (max-width: 640px) {
            .container { padding: 20px; }
            .gear-icon { width: 80px; height: 80px; }
            .gear-large { width: 80px; height: 80px; }
            .gear-small { width: 40px; height: 40px; top: 40px; left: 50px; }
            .pulse-ring { width: 120px; height: 120px; }
        }
    </style>
</head>
<body>
    <!-- Background elements -->
    <div class=""bg-element bg-element-1""></div>
    <div class=""bg-element bg-element-2""></div>
    <div class=""bg-element bg-element-3""></div>
    <div class=""grid-overlay""></div>
    
    <!-- Particles -->
    <div class=""particles"">
        <div class=""particle"" style=""left: 10%; animation-delay: 0s;""></div>
        <div class=""particle"" style=""left: 20%; animation-delay: 2s;""></div>
        <div class=""particle"" style=""left: 30%; animation-delay: 4s;""></div>
        <div class=""particle"" style=""left: 40%; animation-delay: 1s;""></div>
        <div class=""particle"" style=""left: 50%; animation-delay: 3s;""></div>
        <div class=""particle"" style=""left: 60%; animation-delay: 5s;""></div>
        <div class=""particle"" style=""left: 70%; animation-delay: 2.5s;""></div>
        <div class=""particle"" style=""left: 80%; animation-delay: 1.5s;""></div>
        <div class=""particle"" style=""left: 90%; animation-delay: 3.5s;""></div>
    </div>
    
    <div class=""container"">
        <!-- Icon -->
        <div class=""icon-container"">
            <div class=""pulse-ring""></div>
            <div class=""pulse-ring""></div>
            <div class=""pulse-ring""></div>
            <div class=""gear-icon"">
                <svg class=""gear gear-large"" viewBox=""0 0 100 100"">
                    <path d=""M50 20 L55 5 L60 20 L75 15 L70 30 L85 35 L75 45 L95 50 L75 55 L85 65 L70 70 L75 85 L60 80 L55 95 L50 80 L45 95 L40 80 L25 85 L30 70 L15 65 L25 55 L5 50 L25 45 L15 35 L30 30 L25 15 L40 20 L45 5 Z"" />
                    <circle cx=""50"" cy=""50"" r=""15"" />
                </svg>
                <svg class=""gear gear-small"" viewBox=""0 0 100 100"">
                    <path d=""M50 20 L55 5 L60 20 L75 15 L70 30 L85 35 L75 45 L95 50 L75 55 L85 65 L70 70 L75 85 L60 80 L55 95 L50 80 L45 95 L40 80 L25 85 L30 70 L15 65 L25 55 L5 50 L25 45 L15 35 L30 30 L25 15 L40 20 L45 5 Z"" />
                    <circle cx=""50"" cy=""50"" r=""15"" />
                </svg>
            </div>
        </div>
        
        <!-- Badge -->
        <div class=""badge"">
            <div class=""badge-dot""></div>
            <span class=""badge-text"">Bakım Modu</span>
        </div>
        
        <!-- Title -->
        <h1>Sitemiz Şu Anda <span>Bakımda</span></h1>
        
        <!-- Description -->
        <p class=""description"">
            Sizlere daha iyi hizmet verebilmek için sitemizde bakım çalışması yapıyoruz. 
            Kısa süre içinde tekrar hizmetinizde olacağız.
        </p>
        
        <!-- Progress bar -->
        <div class=""progress-container"">
            <div class=""progress-bar""></div>
        </div>
        
        <!-- Contact -->
        <div class=""contact-section"">
            <p class=""contact-text"">Acil durumlar için bize ulaşın:</p>
            <div class=""contact-links"">
                <a href=""tel:+905551234567"" class=""contact-link"">
                    <svg fill=""none"" stroke=""currentColor"" viewBox=""0 0 24 24"">
                        <path stroke-linecap=""round"" stroke-linejoin=""round"" stroke-width=""2"" d=""M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"" />
                    </svg>
                    +90 555 123 45 67
                </a>
                <a href=""mailto:info@baskarhafriyat.com"" class=""contact-link"">
                    <svg fill=""none"" stroke=""currentColor"" viewBox=""0 0 24 24"">
                        <path stroke-linecap=""round"" stroke-linejoin=""round"" stroke-width=""2"" d=""M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"" />
                    </svg>
                    info@baskarhafriyat.com
                </a>
            </div>
        </div>
    </div>
    
    <!-- Footer -->
    <div class=""footer"">
        <div class=""logo-text"">BAŞ & KAR</div>
        <p class=""footer-text"">Hafriyat İş Makinası Kiralama</p>
    </div>
</body>
</html>";
        }
    }

    public static class MaintenanceModeMiddlewareExtensions
    {
        public static IApplicationBuilder UseMaintenanceMode(this IApplicationBuilder builder)
        {
            return builder.UseMiddleware<MaintenanceModeMiddleware>();
        }
    }
}
