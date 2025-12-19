using System.Text.Json;
using baskarhafriyat_website.Data;
using baskarhafriyat_website.Models.DTOs;
using baskarhafriyat_website.Models.Entities;
using baskarhafriyat_website.Validators;
using Ganss.Xss;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace baskarhafriyat_website.Controllers
{
    [ApiController]
    [Route("api/settings")]
    public class SettingsController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        private readonly HtmlSanitizer _htmlSanitizer;

        public SettingsController(ApplicationDbContext db, HtmlSanitizer htmlSanitizer)
        {
            _db = db;
            _htmlSanitizer = htmlSanitizer;
        }

        private string SanitizeGoogleMapsEmbed(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return string.Empty;
            }

            var sanitized = _htmlSanitizer.Sanitize(value).Trim();

            return ValidationHelpers.IsValidGoogleMapsEmbedHtml(sanitized)
                ? sanitized
                : string.Empty;
        }

        [HttpGet("site")]
        [AllowAnonymous]
        public async Task<ActionResult<SiteSettingsDto>> GetSite(CancellationToken cancellationToken)
        {
            var entity = await _db.SiteSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
            if (entity == null)
            {
                return Ok(new SiteSettingsDto());
            }

            return Ok(MapToDto(entity));
        }

        [HttpPut("site")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<SiteSettingsDto>> UpsertSite([FromBody] SiteSettingsDto request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var entity = await _db.SiteSettings.FirstOrDefaultAsync(cancellationToken);

            if (entity == null)
            {
                entity = new SiteSettings
                {
                    Id = Guid.NewGuid(),
                    CreatedAt = now
                };

                _db.SiteSettings.Add(entity);
            }

            request.GoogleMapsEmbed = SanitizeGoogleMapsEmbed(request.GoogleMapsEmbed);

            entity.SiteName = request.SiteName;
            entity.SiteTagline = request.SiteTagline;
            entity.SiteEmail = request.SiteEmail;
            entity.SitePhone = request.SitePhone;
            entity.SiteAddress = request.SiteAddress;
            entity.Logo = request.Logo;
            entity.Favicon = request.Favicon;
            entity.FooterText = request.FooterText;
            entity.WorkingHours = request.WorkingHours;
            entity.WhatsappNumber = request.WhatsappNumber;
            entity.GoogleMapsEmbed = request.GoogleMapsEmbed;
            entity.UpdatedAt = now;

            _db.Notifications.Add(new Notification
            {
                Id = Guid.NewGuid(),
                Type = "info",
                Title = "Sistem güncellemesi",
                Message = "Site ayarları güncellendi",
                IsRead = false,
                CreatedAt = now
            });

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(request);
        }

        [HttpGet("theme")]
        [AllowAnonymous]
        public async Task<ActionResult<ThemeSettingsDto>> GetTheme(CancellationToken cancellationToken)
        {
            var entity = await _db.ThemeSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
            if (entity == null)
            {
                return Ok(new ThemeSettingsDto());
            }

            return Ok(MapToDto(entity));
        }

        [HttpPut("theme")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<ThemeSettingsDto>> UpsertTheme([FromBody] ThemeSettingsDto request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var entity = await _db.ThemeSettings.FirstOrDefaultAsync(cancellationToken);

            if (entity == null)
            {
                entity = new ThemeSettings
                {
                    Id = Guid.NewGuid(),
                    CreatedAt = now
                };

                _db.ThemeSettings.Add(entity);
            }

            entity.PrimaryColor = request.PrimaryColor;
            entity.SecondaryColor = request.SecondaryColor;
            entity.AccentColor = request.AccentColor;
            entity.FontFamily = request.FontFamily;
            entity.DarkMode = request.DarkMode;
            entity.AnimationsEnabled = request.AnimationsEnabled;
            entity.LoadingScreenEnabled = request.LoadingScreenEnabled;
            entity.UpdatedAt = now;

            _db.Notifications.Add(new Notification
            {
                Id = Guid.NewGuid(),
                Type = "info",
                Title = "Sistem güncellemesi",
                Message = "Tema ayarları güncellendi",
                IsRead = false,
                CreatedAt = now
            });

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(request);
        }

        [HttpGet("notifications")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<NotificationSettingsDto>> GetNotifications(CancellationToken cancellationToken)
        {
            var entity = await _db.NotificationSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
            if (entity == null)
            {
                return Ok(new NotificationSettingsDto());
            }

            return Ok(MapToDto(entity));
        }

        [HttpPut("notifications")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<NotificationSettingsDto>> UpsertNotifications([FromBody] NotificationSettingsDto request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var entity = await _db.NotificationSettings.FirstOrDefaultAsync(cancellationToken);

            if (entity == null)
            {
                entity = new NotificationSettings
                {
                    Id = Guid.NewGuid(),
                    CreatedAt = now
                };

                _db.NotificationSettings.Add(entity);
            }

            entity.EmailNotifications = request.EmailNotifications;
            entity.FormSubmissionAlert = request.FormSubmissionAlert;
            entity.NewVisitorAlert = request.NewVisitorAlert;
            entity.WeeklyReport = request.WeeklyReport;
            entity.NotificationEmail = request.NotificationEmail;
            entity.UpdatedAt = now;

            _db.Notifications.Add(new Notification
            {
                Id = Guid.NewGuid(),
                Type = "info",
                Title = "Sistem güncellemesi",
                Message = "Bildirim ayarları güncellendi",
                IsRead = false,
                CreatedAt = now
            });

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(request);
        }

        [HttpGet("security")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<SecuritySettingsDto>> GetSecurity(CancellationToken cancellationToken)
        {
            var entity = await _db.SecuritySettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
            if (entity == null)
            {
                return Ok(new SecuritySettingsDto());
            }

            return Ok(MapToDto(entity));
        }

        [HttpPut("security")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<SecuritySettingsDto>> UpsertSecurity([FromBody] SecuritySettingsDto request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var entity = await _db.SecuritySettings.FirstOrDefaultAsync(cancellationToken);

            if (entity == null)
            {
                entity = new SecuritySettings
                {
                    Id = Guid.NewGuid(),
                    CreatedAt = now
                };

                _db.SecuritySettings.Add(entity);
            }

            entity.TwoFactorEnabled = request.TwoFactorEnabled;
            entity.SessionTimeout = request.SessionTimeout;
            entity.LoginAttempts = request.LoginAttempts;
            entity.IpWhitelist = request.IpWhitelist;
            entity.MaintenanceMode = request.MaintenanceMode;
            entity.UpdatedAt = now;

            _db.Notifications.Add(new Notification
            {
                Id = Guid.NewGuid(),
                Type = "info",
                Title = "Sistem güncellemesi",
                Message = "Güvenlik ayarları güncellendi",
                IsRead = false,
                CreatedAt = now
            });

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(request);
        }

        [HttpPost("backup/create")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> CreateBackup([FromBody] CreateSettingsBackupRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;

            var snapshot = new SettingsBackupSnapshot
            {
                Site = await GetSiteSnapshotAsync(cancellationToken),
                Theme = await GetThemeSnapshotAsync(cancellationToken),
                Notifications = await GetNotificationSnapshotAsync(cancellationToken),
                Security = await GetSecuritySnapshotAsync(cancellationToken)
            };

            var entity = new SettingsBackup
            {
                Id = Guid.NewGuid(),
                CreatedAt = now,
                Name = request.Name,
                DataJson = JsonSerializer.Serialize(snapshot)
            };

            _db.SettingsBackups.Add(entity);

            _db.Notifications.Add(new Notification
            {
                Id = Guid.NewGuid(),
                Type = "info",
                Title = "Sistem güncellemesi",
                Message = "Yedek oluşturuldu",
                IsRead = false,
                CreatedAt = now
            });
            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new { id = entity.Id });
        }

        [HttpGet("backup/list")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<IReadOnlyList<SettingsBackupListItemDto>>> ListBackups(CancellationToken cancellationToken)
        {
            var items = await _db.SettingsBackups
                .AsNoTracking()
                .OrderByDescending(x => x.CreatedAt)
                .Select(x => new SettingsBackupListItemDto
                {
                    Id = x.Id,
                    Name = x.Name,
                    CreatedAt = x.CreatedAt
                })
                .ToListAsync(cancellationToken);

            return Ok(items);
        }

        [HttpPost("backup/restore/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> RestoreBackup(Guid id, CancellationToken cancellationToken)
        {
            var backup = await _db.SettingsBackups.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (backup == null)
            {
                return NotFound();
            }

            var snapshot = JsonSerializer.Deserialize<SettingsBackupSnapshot>(backup.DataJson);
            if (snapshot == null)
            {
                return BadRequest(new { error = "Invalid backup payload" });
            }

            var now = DateTime.UtcNow;

            await UpsertSiteFromSnapshotAsync(snapshot.Site, cancellationToken);
            await UpsertThemeFromSnapshotAsync(snapshot.Theme, cancellationToken);
            await UpsertNotificationFromSnapshotAsync(snapshot.Notifications, cancellationToken);
            await UpsertSecurityFromSnapshotAsync(snapshot.Security, cancellationToken);

            _db.Notifications.Add(new Notification
            {
                Id = Guid.NewGuid(),
                Type = "info",
                Title = "Sistem güncellemesi",
                Message = "Yedek geri yüklendi",
                IsRead = false,
                CreatedAt = now
            });

            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        [HttpDelete("backup/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> DeleteBackup(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.SettingsBackups.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            var now = DateTime.UtcNow;

            _db.SettingsBackups.Remove(entity);

            _db.Notifications.Add(new Notification
            {
                Id = Guid.NewGuid(),
                Type = "info",
                Title = "Sistem güncellemesi",
                Message = "Yedek silindi",
                IsRead = false,
                CreatedAt = now
            });
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        private static SiteSettingsDto MapToDto(SiteSettings entity)
        {
            return new SiteSettingsDto
            {
                SiteName = entity.SiteName,
                SiteTagline = entity.SiteTagline,
                SiteEmail = entity.SiteEmail,
                SitePhone = entity.SitePhone,
                SiteAddress = entity.SiteAddress,
                Logo = entity.Logo,
                Favicon = entity.Favicon,
                FooterText = entity.FooterText,
                WorkingHours = entity.WorkingHours,
                WhatsappNumber = entity.WhatsappNumber,
                GoogleMapsEmbed = entity.GoogleMapsEmbed
            };
        }

        private static ThemeSettingsDto MapToDto(ThemeSettings entity)
        {
            return new ThemeSettingsDto
            {
                PrimaryColor = entity.PrimaryColor,
                SecondaryColor = entity.SecondaryColor,
                AccentColor = entity.AccentColor,
                FontFamily = entity.FontFamily,
                DarkMode = entity.DarkMode,
                AnimationsEnabled = entity.AnimationsEnabled,
                LoadingScreenEnabled = entity.LoadingScreenEnabled
            };
        }

        private static NotificationSettingsDto MapToDto(NotificationSettings entity)
        {
            return new NotificationSettingsDto
            {
                EmailNotifications = entity.EmailNotifications,
                FormSubmissionAlert = entity.FormSubmissionAlert,
                NewVisitorAlert = entity.NewVisitorAlert,
                WeeklyReport = entity.WeeklyReport,
                NotificationEmail = entity.NotificationEmail
            };
        }

        private static SecuritySettingsDto MapToDto(SecuritySettings entity)
        {
            return new SecuritySettingsDto
            {
                TwoFactorEnabled = entity.TwoFactorEnabled,
                SessionTimeout = entity.SessionTimeout,
                LoginAttempts = entity.LoginAttempts,
                IpWhitelist = entity.IpWhitelist,
                MaintenanceMode = entity.MaintenanceMode
            };
        }

        private async Task<SiteSettingsDto> GetSiteSnapshotAsync(CancellationToken cancellationToken)
        {
            var entity = await _db.SiteSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
            return entity == null ? new SiteSettingsDto() : MapToDto(entity);
        }

        private async Task<ThemeSettingsDto> GetThemeSnapshotAsync(CancellationToken cancellationToken)
        {
            var entity = await _db.ThemeSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
            return entity == null ? new ThemeSettingsDto() : MapToDto(entity);
        }

        private async Task<NotificationSettingsDto> GetNotificationSnapshotAsync(CancellationToken cancellationToken)
        {
            var entity = await _db.NotificationSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
            return entity == null ? new NotificationSettingsDto() : MapToDto(entity);
        }

        private async Task<SecuritySettingsDto> GetSecuritySnapshotAsync(CancellationToken cancellationToken)
        {
            var entity = await _db.SecuritySettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
            return entity == null ? new SecuritySettingsDto() : MapToDto(entity);
        }

        private async Task UpsertSiteFromSnapshotAsync(SiteSettingsDto snapshot, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var entity = await _db.SiteSettings.FirstOrDefaultAsync(cancellationToken);

            if (entity == null)
            {
                entity = new SiteSettings { Id = Guid.NewGuid(), CreatedAt = now };
                _db.SiteSettings.Add(entity);
            }

            entity.SiteName = snapshot.SiteName;
            entity.SiteTagline = snapshot.SiteTagline;
            entity.SiteEmail = snapshot.SiteEmail;
            entity.SitePhone = snapshot.SitePhone;
            entity.SiteAddress = snapshot.SiteAddress;
            entity.Logo = snapshot.Logo;
            entity.Favicon = snapshot.Favicon;
            entity.FooterText = snapshot.FooterText;
            entity.WorkingHours = snapshot.WorkingHours;
            entity.WhatsappNumber = snapshot.WhatsappNumber;
            entity.GoogleMapsEmbed = SanitizeGoogleMapsEmbed(snapshot.GoogleMapsEmbed);
            entity.UpdatedAt = now;
        }

        private async Task UpsertThemeFromSnapshotAsync(ThemeSettingsDto snapshot, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var entity = await _db.ThemeSettings.FirstOrDefaultAsync(cancellationToken);

            if (entity == null)
            {
                entity = new ThemeSettings { Id = Guid.NewGuid(), CreatedAt = now };
                _db.ThemeSettings.Add(entity);
            }

            entity.PrimaryColor = snapshot.PrimaryColor;
            entity.SecondaryColor = snapshot.SecondaryColor;
            entity.AccentColor = snapshot.AccentColor;
            entity.FontFamily = snapshot.FontFamily;
            entity.DarkMode = snapshot.DarkMode;
            entity.AnimationsEnabled = snapshot.AnimationsEnabled;
            entity.LoadingScreenEnabled = snapshot.LoadingScreenEnabled;
            entity.UpdatedAt = now;
        }

        private async Task UpsertNotificationFromSnapshotAsync(NotificationSettingsDto snapshot, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var entity = await _db.NotificationSettings.FirstOrDefaultAsync(cancellationToken);

            if (entity == null)
            {
                entity = new NotificationSettings { Id = Guid.NewGuid(), CreatedAt = now };
                _db.NotificationSettings.Add(entity);
            }

            entity.EmailNotifications = snapshot.EmailNotifications;
            entity.FormSubmissionAlert = snapshot.FormSubmissionAlert;
            entity.NewVisitorAlert = snapshot.NewVisitorAlert;
            entity.WeeklyReport = snapshot.WeeklyReport;
            entity.NotificationEmail = snapshot.NotificationEmail;
            entity.UpdatedAt = now;
        }

        private async Task UpsertSecurityFromSnapshotAsync(SecuritySettingsDto snapshot, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var entity = await _db.SecuritySettings.FirstOrDefaultAsync(cancellationToken);

            if (entity == null)
            {
                entity = new SecuritySettings { Id = Guid.NewGuid(), CreatedAt = now };
                _db.SecuritySettings.Add(entity);
            }

            entity.TwoFactorEnabled = snapshot.TwoFactorEnabled;
            entity.SessionTimeout = snapshot.SessionTimeout;
            entity.LoginAttempts = snapshot.LoginAttempts;
            entity.IpWhitelist = snapshot.IpWhitelist;
            entity.MaintenanceMode = snapshot.MaintenanceMode;
            entity.UpdatedAt = now;
        }

        private sealed class SettingsBackupSnapshot
        {
            public SiteSettingsDto Site { get; set; } = new();
            public ThemeSettingsDto Theme { get; set; } = new();
            public NotificationSettingsDto Notifications { get; set; } = new();
            public SecuritySettingsDto Security { get; set; } = new();
        }
    }
}
