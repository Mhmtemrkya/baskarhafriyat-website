using baskarhafriyat_website.Data;
using baskarhafriyat_website.Models.DTOs;
using baskarhafriyat_website.Models.Entities;
using baskarhafriyat_website.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace baskarhafriyat_website.Controllers
{
    [ApiController]
    [Route("api/email")]
    public class EmailController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        private readonly IEmailService _emailService;

        public EmailController(ApplicationDbContext db, IEmailService emailService)
        {
            _db = db;
            _emailService = emailService;
        }

        [HttpGet("settings")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<EmailSettingsDto>> GetSettings(CancellationToken cancellationToken)
        {
            var entity = await _db.EmailSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
            
            if (entity == null)
            {
                return Ok(new EmailSettingsDto());
            }

            return Ok(new EmailSettingsDto
            {
                SmtpHost = entity.SmtpHost,
                SmtpPort = entity.SmtpPort,
                SmtpUser = entity.SmtpUser,
                SmtpPassword = string.IsNullOrEmpty(entity.SmtpPassword) ? "" : "********", // Mask password
                FromEmail = entity.FromEmail,
                FromName = entity.FromName,
                AdminEmails = entity.AdminEmails,
                EnableSsl = entity.EnableSsl,
                NotificationEmailEnabled = entity.NotificationEmailEnabled,
                ContactFormEmailEnabled = entity.ContactFormEmailEnabled
            });
        }

        [HttpPut("settings")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<EmailSettingsDto>> UpsertSettings([FromBody] EmailSettingsDto request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var entity = await _db.EmailSettings.FirstOrDefaultAsync(cancellationToken);

            if (entity == null)
            {
                entity = new EmailSettings
                {
                    Id = Guid.NewGuid(),
                    CreatedAt = now
                };
                _db.EmailSettings.Add(entity);
            }

            entity.SmtpHost = request.SmtpHost;
            entity.SmtpPort = request.SmtpPort;
            entity.SmtpUser = request.SmtpUser;
            
            // Only update password if not masked
            if (!string.IsNullOrEmpty(request.SmtpPassword) && request.SmtpPassword != "********")
            {
                entity.SmtpPassword = request.SmtpPassword;
            }
            
            entity.FromEmail = request.FromEmail;
            entity.FromName = request.FromName;
            entity.AdminEmails = request.AdminEmails;
            entity.EnableSsl = request.EnableSsl;
            entity.NotificationEmailEnabled = request.NotificationEmailEnabled;
            entity.ContactFormEmailEnabled = request.ContactFormEmailEnabled;
            entity.UpdatedAt = now;

            // Add notification
            _db.Notifications.Add(new Notification
            {
                Id = Guid.NewGuid(),
                Type = "info",
                Title = "E-posta ayarları güncellendi",
                Message = "E-posta sunucu ayarları başarıyla güncellendi.",
                IsRead = false,
                CreatedAt = now
            });

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new EmailSettingsDto
            {
                SmtpHost = entity.SmtpHost,
                SmtpPort = entity.SmtpPort,
                SmtpUser = entity.SmtpUser,
                SmtpPassword = "********",
                FromEmail = entity.FromEmail,
                FromName = entity.FromName,
                AdminEmails = entity.AdminEmails,
                EnableSsl = entity.EnableSsl,
                NotificationEmailEnabled = entity.NotificationEmailEnabled,
                ContactFormEmailEnabled = entity.ContactFormEmailEnabled
            });
        }

        [HttpPost("test")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult> SendTestEmail([FromBody] TestEmailRequest request, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Email))
            {
                return BadRequest(new { error = "E-posta adresi gerekli" });
            }

            var htmlBody = _emailService.GenerateNotificationEmailHtml(
                "Test E-postası",
                "Bu bir test e-postasıdır. E-posta ayarlarınız başarıyla yapılandırılmış görünüyor."
            );

            var success = await _emailService.SendEmailAsync(request.Email, "Test E-postası - Başkar Hafriyat", htmlBody, cancellationToken);

            if (success)
            {
                return Ok(new { message = "Test e-postası başarıyla gönderildi" });
            }

            return BadRequest(new { error = "E-posta gönderilemedi. Lütfen SMTP ayarlarınızı kontrol edin." });
        }

        [HttpPost("preview")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public ActionResult<string> GetEmailPreview([FromBody] EmailPreviewRequest request)
        {
            string html;

            if (request.Type == "contact")
            {
                html = _emailService.GenerateContactFormEmailHtml(
                    request.SenderName ?? "Örnek İsim",
                    request.SenderEmail ?? "ornek@email.com",
                    request.SenderPhone ?? "0555 555 55 55",
                    request.Subject ?? "Örnek Konu",
                    request.Message ?? "Bu bir örnek mesajdır. İletişim formu bu şekilde görünecektir."
                );
            }
            else
            {
                html = _emailService.GenerateNotificationEmailHtml(
                    request.Title ?? "Örnek Bildirim",
                    request.Message ?? "Bu bir örnek bildirim mesajıdır."
                );
            }

            return Ok(new { html });
        }
    }
}
