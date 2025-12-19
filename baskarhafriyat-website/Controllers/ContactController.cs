using baskarhafriyat_website.Data;
using baskarhafriyat_website.Models.DTOs;
using baskarhafriyat_website.Models.Entities;
using baskarhafriyat_website.Services;
using baskarhafriyat_website.Validators;
using Ganss.Xss;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace baskarhafriyat_website.Controllers
{
    [ApiController]
    [Route("api/contact")]
    public class ContactController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        private readonly HtmlSanitizer _htmlSanitizer;
        private readonly IEmailService _emailService;

        public ContactController(ApplicationDbContext db, HtmlSanitizer htmlSanitizer, IEmailService emailService)
        {
            _db = db;
            _htmlSanitizer = htmlSanitizer;
            _emailService = emailService;
        }

        private string SanitizeMapIframe(string? value)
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

        [HttpGet("info")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<ContactInfoItemDto>>> GetInfo(
            [FromQuery] bool includeInactive,
            CancellationToken cancellationToken)
        {
            var isAdmin = User.Identity?.IsAuthenticated == true
                && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));

            var query = _db.ContactInfoItems.AsNoTracking();

            if (!includeInactive || !isAdmin)
            {
                query = query.Where(x => x.IsActive);
            }

            var entities = await query
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .ToListAsync(cancellationToken);

            var items = entities.Select(MapToDto).ToList();

            return Ok(items);
        }

        [HttpPost("info")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<ContactInfoItemDto>> CreateInfo([FromBody] CreateContactInfoItemRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var maxOrder = await _db.ContactInfoItems.MaxAsync(x => (int?)x.Order, cancellationToken) ?? -1;

            var details = request.Details
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Select(x => x.Trim())
                .ToList();

            var entity = new ContactInfoItem
            {
                Id = Guid.NewGuid(),
                Icon = request.Icon,
                Title = request.Title,
                Details = details,
                Link = request.Link,
                IsActive = request.IsActive,
                Order = maxOrder + 1,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.ContactInfoItems.Add(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return Ok(MapToDto(entity));
        }

        [HttpPut("info/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<ContactInfoItemDto>> UpdateInfo(Guid id, [FromBody] UpdateContactInfoItemRequest request, CancellationToken cancellationToken)
        {
            var entity = await _db.ContactInfoItems.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            entity.Icon = request.Icon;
            entity.Title = request.Title;
            entity.Details = request.Details
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Select(x => x.Trim())
                .ToList();
            entity.Link = request.Link;
            entity.IsActive = request.IsActive;

            if (request.Order.HasValue)
            {
                entity.Order = request.Order.Value;
            }

            entity.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(MapToDto(entity));
        }

        [HttpDelete("info/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> DeleteInfo(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.ContactInfoItems.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.ContactInfoItems.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        [HttpGet("social")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<ContactSocialLinkDto>>> GetSocial(
            [FromQuery] bool includeInactive,
            CancellationToken cancellationToken)
        {
            var isAdmin = User.Identity?.IsAuthenticated == true
                && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));

            var query = _db.ContactSocialLinks.AsNoTracking();

            if (!includeInactive || !isAdmin)
            {
                query = query.Where(x => x.IsActive);
            }

            var entities = await query
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .ToListAsync(cancellationToken);

            var items = entities.Select(MapToDto).ToList();

            return Ok(items);
        }

        [HttpPost("social")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<ContactSocialLinkDto>> CreateSocial([FromBody] CreateContactSocialLinkRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var maxOrder = await _db.ContactSocialLinks.MaxAsync(x => (int?)x.Order, cancellationToken) ?? -1;

            var entity = new ContactSocialLink
            {
                Id = Guid.NewGuid(),
                Platform = request.Platform,
                Url = request.Url,
                Icon = request.Icon,
                IsActive = request.IsActive,
                Order = maxOrder + 1,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.ContactSocialLinks.Add(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return Ok(MapToDto(entity));
        }

        [HttpPut("social/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<ContactSocialLinkDto>> UpdateSocial(Guid id, [FromBody] UpdateContactSocialLinkRequest request, CancellationToken cancellationToken)
        {
            var entity = await _db.ContactSocialLinks.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            entity.Platform = request.Platform;
            entity.Url = request.Url;
            entity.Icon = request.Icon;
            entity.IsActive = request.IsActive;

            if (request.Order.HasValue)
            {
                entity.Order = request.Order.Value;
            }

            entity.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(MapToDto(entity));
        }

        [HttpDelete("social/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> DeleteSocial(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.ContactSocialLinks.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.ContactSocialLinks.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        [HttpGet("settings")]
        [AllowAnonymous]
        public async Task<ActionResult<ContactSettingsDto>> GetSettings(CancellationToken cancellationToken)
        {
            var settings = await _db.ContactSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
            if (settings == null)
            {
                return Ok(new ContactSettingsDto());
            }

            return Ok(MapToDto(settings));
        }

        [HttpPut("settings")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<ContactSettingsDto>> UpsertSettings([FromBody] ContactSettingsDto request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var settings = await _db.ContactSettings.FirstOrDefaultAsync(cancellationToken);

            if (settings == null)
            {
                settings = new ContactSettings
                {
                    Id = Guid.NewGuid(),
                    CreatedAt = now
                };

                _db.ContactSettings.Add(settings);
            }

            request.MapIframe = SanitizeMapIframe(request.MapIframe);

            settings.HeroTitle = request.HeroTitle;
            settings.HeroSubtitle = request.HeroSubtitle;
            settings.FormTitle = request.FormTitle;
            settings.FormSubtitle = request.FormSubtitle;
            settings.MapIframe = request.MapIframe;
            settings.EmergencyTitle = request.EmergencyTitle;
            settings.EmergencyText = request.EmergencyText;
            settings.EmergencyPhone = request.EmergencyPhone;
            settings.WhatsappNumber = request.WhatsappNumber;
            settings.WhatsappMessage = request.WhatsappMessage;
            settings.WhatsappEnabled = request.WhatsappEnabled;
            settings.CtaBackgroundImage = request.CtaBackgroundImage;
            settings.UpdatedAt = now;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(request);
        }

        [HttpGet("form-fields")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<ContactFormFieldDto>>> GetFormFields(
            [FromQuery] bool includeInactive,
            CancellationToken cancellationToken)
        {
            var isAdmin = User.Identity?.IsAuthenticated == true
                && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));

            var query = _db.ContactFormFields.AsNoTracking();

            if (!includeInactive || !isAdmin)
            {
                query = query.Where(x => x.IsActive);
            }

            var entities = await query
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .ToListAsync(cancellationToken);

            var items = entities.Select(MapToDto).ToList();

            return Ok(items);
        }

        [HttpPut("form-fields")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<IReadOnlyList<ContactFormFieldDto>>> UpdateFormFields(
            [FromBody] UpdateContactFormFieldsRequest request,
            CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;

            var existing = await _db.ContactFormFields.ToListAsync(cancellationToken);
            var keepIds = new HashSet<Guid>();

            foreach (var field in request.Fields)
            {
                var id = field.Id.GetValueOrDefault();
                ContactFormField? entity = null;

                if (id != Guid.Empty)
                {
                    entity = existing.FirstOrDefault(x => x.Id == id);
                }

                if (entity == null)
                {
                    entity = new ContactFormField
                    {
                        Id = id == Guid.Empty ? Guid.NewGuid() : id,
                        CreatedAt = now
                    };

                    _db.ContactFormFields.Add(entity);
                }

                entity.Label = field.Label;
                entity.Type = field.Type;
                entity.Required = field.Required;
                entity.Placeholder = field.Placeholder;
                entity.Options = field.Options
                    .Where(x => !string.IsNullOrWhiteSpace(x))
                    .Select(x => x.Trim())
                    .ToList();
                entity.IsActive = field.IsActive;
                entity.Order = field.Order;
                entity.UpdatedAt = now;

                keepIds.Add(entity.Id);
            }

            foreach (var toDelete in existing.Where(x => !keepIds.Contains(x.Id)))
            {
                _db.ContactFormFields.Remove(toDelete);
            }

            await _db.SaveChangesAsync(cancellationToken);

            var entities = await _db.ContactFormFields
                .AsNoTracking()
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .ToListAsync(cancellationToken);

            var items = entities.Select(MapToDto).ToList();

            return Ok(items);
        }

        [HttpPost("submit")]
        [AllowAnonymous]
        public async Task<IActionResult> Submit([FromBody] ContactSubmitRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;

            var entity = new ContactSubmission
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Email = request.Email,
                Phone = request.Phone,
                Service = request.Service,
                Message = request.Message,
                IsRead = false,
                CreatedAt = now
            };

            _db.ContactSubmissions.Add(entity);

            var notificationSettings = await _db.NotificationSettings
                .AsNoTracking()
                .FirstOrDefaultAsync(cancellationToken);

            var shouldNotify = notificationSettings?.FormSubmissionAlert ?? true;
            if (shouldNotify)
            {
                _db.Notifications.Add(new Notification
                {
                    Id = Guid.NewGuid(),
                    Type = "success",
                    Title = "Yeni mesaj",
                    Message = $"İletişim formundan yeni mesaj: {request.Name} ({request.Service})",
                    IsRead = false,
                    CreatedAt = now
                });
            }

            await _db.SaveChangesAsync(cancellationToken);

            // Send email notification in background (don't wait for it)
            _ = Task.Run(async () =>
            {
                try
                {
                    await _emailService.SendContactFormEmailAsync(
                        request.Name,
                        request.Email,
                        request.Phone ?? "",
                        request.Service ?? "Genel",
                        request.Message,
                        CancellationToken.None
                    );
                }
                catch
                {
                    // Silently ignore email errors
                }
            });

            return Ok(new { id = entity.Id });
        }

        [HttpGet("submissions")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<IReadOnlyList<ContactSubmissionListItemDto>>> GetSubmissions(CancellationToken cancellationToken)
        {
            var items = await _db.ContactSubmissions
                .AsNoTracking()
                .OrderByDescending(x => x.CreatedAt)
                .Take(500)
                .Select(x => new ContactSubmissionListItemDto
                {
                    Id = x.Id,
                    Name = x.Name,
                    Email = x.Email,
                    Phone = x.Phone,
                    Service = x.Service,
                    IsRead = x.IsRead,
                    CreatedAt = x.CreatedAt
                })
                .ToListAsync(cancellationToken);

            return Ok(items);
        }

        [HttpGet("submissions/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<ContactSubmissionDto>> GetSubmission(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.ContactSubmissions.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            return Ok(new ContactSubmissionDto
            {
                Id = entity.Id,
                Name = entity.Name,
                Email = entity.Email,
                Phone = entity.Phone,
                Service = entity.Service,
                Message = entity.Message,
                IsRead = entity.IsRead,
                CreatedAt = entity.CreatedAt,
                ReadAt = entity.ReadAt
            });
        }

        [HttpPut("submissions/{id:guid}/read")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> MarkSubmissionRead(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.ContactSubmissions.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            if (!entity.IsRead)
            {
                entity.IsRead = true;
                entity.ReadAt = DateTime.UtcNow;
                await _db.SaveChangesAsync(cancellationToken);
            }

            return NoContent();
        }

        [HttpDelete("submissions/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> DeleteSubmission(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.ContactSubmissions.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.ContactSubmissions.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        private static ContactInfoItemDto MapToDto(ContactInfoItem entity)
        {
            return new ContactInfoItemDto
            {
                Id = entity.Id,
                Icon = entity.Icon,
                Title = entity.Title,
                Details = entity.Details,
                Link = entity.Link,
                IsActive = entity.IsActive,
                Order = entity.Order
            };
        }

        private static ContactSocialLinkDto MapToDto(ContactSocialLink entity)
        {
            return new ContactSocialLinkDto
            {
                Id = entity.Id,
                Platform = entity.Platform,
                Url = entity.Url,
                Icon = entity.Icon,
                IsActive = entity.IsActive,
                Order = entity.Order
            };
        }

        private static ContactSettingsDto MapToDto(ContactSettings entity)
        {
            return new ContactSettingsDto
            {
                HeroTitle = entity.HeroTitle,
                HeroSubtitle = entity.HeroSubtitle,
                FormTitle = entity.FormTitle,
                FormSubtitle = entity.FormSubtitle,
                MapIframe = entity.MapIframe,
                EmergencyTitle = entity.EmergencyTitle,
                EmergencyText = entity.EmergencyText,
                EmergencyPhone = entity.EmergencyPhone,
                WhatsappNumber = entity.WhatsappNumber,
                WhatsappMessage = entity.WhatsappMessage,
                WhatsappEnabled = entity.WhatsappEnabled,
                CtaBackgroundImage = entity.CtaBackgroundImage
            };
        }

        private static ContactFormFieldDto MapToDto(ContactFormField entity)
        {
            return new ContactFormFieldDto
            {
                Id = entity.Id,
                Label = entity.Label,
                Type = entity.Type,
                Required = entity.Required,
                Placeholder = entity.Placeholder,
                Options = entity.Options,
                IsActive = entity.IsActive,
                Order = entity.Order
            };
        }
    }
}
