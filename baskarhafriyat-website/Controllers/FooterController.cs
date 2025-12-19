using baskarhafriyat_website.Data;
using baskarhafriyat_website.Models.DTOs;
using baskarhafriyat_website.Models.Entities;
using Ganss.Xss;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace baskarhafriyat_website.Controllers
{
    [ApiController]
    [Route("api/footer")]
    public class FooterController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        private readonly HtmlSanitizer _sanitizer;

        public FooterController(ApplicationDbContext db, HtmlSanitizer sanitizer)
        {
            _db = db;
            _sanitizer = sanitizer;
        }

        [HttpGet("settings")]
        [AllowAnonymous]
        public async Task<ActionResult<FooterSettingsDto>> GetSettings(CancellationToken cancellationToken)
        {
            var settings = await _db.FooterSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
            if (settings == null)
            {
                return Ok(new FooterSettingsDto());
            }

            return Ok(new FooterSettingsDto
            {
                CompanyDescription = settings.CompanyDescription,
                CopyrightText = settings.CopyrightText,
                PrivacyLink = settings.PrivacyLink,
                TermsLink = settings.TermsLink,
                PrivacyContent = settings.PrivacyContent,
                TermsContent = settings.TermsContent
            });
        }

        [HttpPut("settings")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<FooterSettingsDto>> UpsertSettings([FromBody] FooterSettingsDto request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var settings = await _db.FooterSettings.FirstOrDefaultAsync(cancellationToken);

            if (settings == null)
            {
                settings = new FooterSettings
                {
                    Id = Guid.NewGuid(),
                    CreatedAt = now
                };

                _db.FooterSettings.Add(settings);
            }

            settings.CompanyDescription = request.CompanyDescription;
            settings.CopyrightText = request.CopyrightText;
            settings.PrivacyLink = request.PrivacyLink;
            settings.TermsLink = request.TermsLink;
            settings.PrivacyContent = !string.IsNullOrWhiteSpace(request.PrivacyContent)
                ? _sanitizer.Sanitize(request.PrivacyContent)
                : null;
            settings.TermsContent = !string.IsNullOrWhiteSpace(request.TermsContent)
                ? _sanitizer.Sanitize(request.TermsContent)
                : null;
            settings.UpdatedAt = now;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(request);
        }

        [HttpGet("phones")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<FooterPhoneDto>>> GetPhones(
            [FromQuery] bool includeInactive,
            CancellationToken cancellationToken)
        {
            var isAdmin = User.Identity?.IsAuthenticated == true
                && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));

            var query = _db.FooterPhones.AsNoTracking();

            if (!includeInactive || !isAdmin)
            {
                query = query.Where(x => x.IsActive);
            }

            var items = await query
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => new FooterPhoneDto
                {
                    Id = x.Id,
                    Number = x.Number,
                    Label = x.Label,
                    IsActive = x.IsActive,
                    Order = x.Order
                })
                .ToListAsync(cancellationToken);

            return Ok(items);
        }

        [HttpPost("phones")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<FooterPhoneDto>> CreatePhone([FromBody] CreateFooterPhoneRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var maxOrder = await _db.FooterPhones.MaxAsync(x => (int?)x.Order, cancellationToken) ?? -1;

            var entity = new FooterPhone
            {
                Id = Guid.NewGuid(),
                Number = request.Number,
                Label = request.Label,
                IsActive = request.IsActive,
                Order = maxOrder + 1,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.FooterPhones.Add(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new FooterPhoneDto
            {
                Id = entity.Id,
                Number = entity.Number,
                Label = entity.Label,
                IsActive = entity.IsActive,
                Order = entity.Order
            });
        }

        [HttpPut("phones/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<FooterPhoneDto>> UpdatePhone(Guid id, [FromBody] UpdateFooterPhoneRequest request, CancellationToken cancellationToken)
        {
            var entity = await _db.FooterPhones.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            entity.Number = request.Number;
            entity.Label = request.Label;
            entity.IsActive = request.IsActive;

            if (request.Order.HasValue)
            {
                entity.Order = request.Order.Value;
            }

            entity.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new FooterPhoneDto
            {
                Id = entity.Id,
                Number = entity.Number,
                Label = entity.Label,
                IsActive = entity.IsActive,
                Order = entity.Order
            });
        }

        [HttpDelete("phones/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> DeletePhone(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.FooterPhones.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.FooterPhones.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        [HttpGet("emails")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<FooterEmailDto>>> GetEmails(
            [FromQuery] bool includeInactive,
            CancellationToken cancellationToken)
        {
            var isAdmin = User.Identity?.IsAuthenticated == true
                && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));

            var query = _db.FooterEmails.AsNoTracking();

            if (!includeInactive || !isAdmin)
            {
                query = query.Where(x => x.IsActive);
            }

            var items = await query
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => new FooterEmailDto
                {
                    Id = x.Id,
                    Address = x.Address,
                    Label = x.Label,
                    IsActive = x.IsActive,
                    Order = x.Order
                })
                .ToListAsync(cancellationToken);

            return Ok(items);
        }

        [HttpPost("emails")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<FooterEmailDto>> CreateEmail([FromBody] CreateFooterEmailRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var maxOrder = await _db.FooterEmails.MaxAsync(x => (int?)x.Order, cancellationToken) ?? -1;

            var entity = new FooterEmail
            {
                Id = Guid.NewGuid(),
                Address = request.Address,
                Label = request.Label,
                IsActive = request.IsActive,
                Order = maxOrder + 1,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.FooterEmails.Add(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new FooterEmailDto
            {
                Id = entity.Id,
                Address = entity.Address,
                Label = entity.Label,
                IsActive = entity.IsActive,
                Order = entity.Order
            });
        }

        [HttpPut("emails/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<FooterEmailDto>> UpdateEmail(Guid id, [FromBody] UpdateFooterEmailRequest request, CancellationToken cancellationToken)
        {
            var entity = await _db.FooterEmails.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            entity.Address = request.Address;
            entity.Label = request.Label;
            entity.IsActive = request.IsActive;

            if (request.Order.HasValue)
            {
                entity.Order = request.Order.Value;
            }

            entity.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new FooterEmailDto
            {
                Id = entity.Id,
                Address = entity.Address,
                Label = entity.Label,
                IsActive = entity.IsActive,
                Order = entity.Order
            });
        }

        [HttpDelete("emails/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> DeleteEmail(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.FooterEmails.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.FooterEmails.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        [HttpGet("addresses")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<FooterAddressDto>>> GetAddresses(
            [FromQuery] bool includeInactive,
            CancellationToken cancellationToken)
        {
            var isAdmin = User.Identity?.IsAuthenticated == true
                && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));

            var query = _db.FooterAddresses.AsNoTracking();

            if (!includeInactive || !isAdmin)
            {
                query = query.Where(x => x.IsActive);
            }

            var items = await query
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => new FooterAddressDto
                {
                    Id = x.Id,
                    Address = x.Address,
                    Label = x.Label,
                    IsActive = x.IsActive,
                    Order = x.Order
                })
                .ToListAsync(cancellationToken);

            return Ok(items);
        }

        [HttpPost("addresses")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<FooterAddressDto>> CreateAddress([FromBody] CreateFooterAddressRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var maxOrder = await _db.FooterAddresses.MaxAsync(x => (int?)x.Order, cancellationToken) ?? -1;

            var entity = new FooterAddress
            {
                Id = Guid.NewGuid(),
                Address = request.Address,
                Label = request.Label,
                IsActive = request.IsActive,
                Order = maxOrder + 1,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.FooterAddresses.Add(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new FooterAddressDto
            {
                Id = entity.Id,
                Address = entity.Address,
                Label = entity.Label,
                IsActive = entity.IsActive,
                Order = entity.Order
            });
        }

        [HttpPut("addresses/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<FooterAddressDto>> UpdateAddress(Guid id, [FromBody] UpdateFooterAddressRequest request, CancellationToken cancellationToken)
        {
            var entity = await _db.FooterAddresses.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            entity.Address = request.Address;
            entity.Label = request.Label;
            entity.IsActive = request.IsActive;

            if (request.Order.HasValue)
            {
                entity.Order = request.Order.Value;
            }

            entity.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new FooterAddressDto
            {
                Id = entity.Id,
                Address = entity.Address,
                Label = entity.Label,
                IsActive = entity.IsActive,
                Order = entity.Order
            });
        }

        [HttpDelete("addresses/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> DeleteAddress(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.FooterAddresses.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.FooterAddresses.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        [HttpGet("services")]
        [AllowAnonymous]
        public async Task<ActionResult<FooterServicesDto>> GetServices(CancellationToken cancellationToken)
        {
            var items = await _db.FooterServiceItems
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => x.Name)
                .ToListAsync(cancellationToken);

            return Ok(new FooterServicesDto { Services = items });
        }

        [HttpPut("services")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<FooterServicesDto>> UpdateServices([FromBody] UpdateFooterServicesRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;

            var existing = await _db.FooterServiceItems.ToListAsync(cancellationToken);
            _db.FooterServiceItems.RemoveRange(existing);

            var distinct = request.Services
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Select(x => x.Trim())
                .Where(x => x.Length > 0)
                .ToList();

            for (var i = 0; i < distinct.Count; i++)
            {
                _db.FooterServiceItems.Add(new FooterServiceItem
                {
                    Id = Guid.NewGuid(),
                    Name = distinct[i],
                    IsActive = true,
                    Order = i,
                    CreatedAt = now,
                    UpdatedAt = now
                });
            }

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new FooterServicesDto { Services = distinct });
        }

        [HttpGet("social")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<FooterSocialLinkDto>>> GetSocial(
            [FromQuery] bool includeInactive,
            CancellationToken cancellationToken)
        {
            var isAdmin = User.Identity?.IsAuthenticated == true
                && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));

            var query = _db.FooterSocialLinks.AsNoTracking();

            if (!includeInactive || !isAdmin)
            {
                query = query.Where(x => x.IsActive);
            }

            var items = await query
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => new FooterSocialLinkDto
                {
                    Id = x.Id,
                    Platform = x.Platform,
                    Url = x.Url,
                    Icon = x.Icon,
                    IsActive = x.IsActive,
                    Order = x.Order
                })
                .ToListAsync(cancellationToken);

            return Ok(items);
        }

        [HttpPut("social")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<IReadOnlyList<FooterSocialLinkDto>>> UpdateSocial(
            [FromBody] UpdateFooterSocialRequest request,
            CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;

            var existing = await _db.FooterSocialLinks.ToListAsync(cancellationToken);
            var keepIds = new HashSet<Guid>();

            foreach (var link in request.Links)
            {
                var id = link.Id.GetValueOrDefault();
                FooterSocialLink? entity = null;

                if (id != Guid.Empty)
                {
                    entity = existing.FirstOrDefault(x => x.Id == id);
                }

                if (entity == null)
                {
                    entity = new FooterSocialLink
                    {
                        Id = id == Guid.Empty ? Guid.NewGuid() : id,
                        CreatedAt = now
                    };

                    _db.FooterSocialLinks.Add(entity);
                }

                entity.Platform = link.Platform;
                entity.Url = link.Url;
                entity.Icon = link.Icon;
                entity.IsActive = link.IsActive;
                entity.Order = link.Order;
                entity.UpdatedAt = now;

                keepIds.Add(entity.Id);
            }

            foreach (var toDelete in existing.Where(x => !keepIds.Contains(x.Id)))
            {
                _db.FooterSocialLinks.Remove(toDelete);
            }

            await _db.SaveChangesAsync(cancellationToken);

            var items = await _db.FooterSocialLinks
                .AsNoTracking()
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => new FooterSocialLinkDto
                {
                    Id = x.Id,
                    Platform = x.Platform,
                    Url = x.Url,
                    Icon = x.Icon,
                    IsActive = x.IsActive,
                    Order = x.Order
                })
                .ToListAsync(cancellationToken);

            return Ok(items);
        }

        [HttpGet("quick-links")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<FooterQuickLinkDto>>> GetQuickLinks(
            [FromQuery] bool includeInactive,
            CancellationToken cancellationToken)
        {
            var isAdmin = User.Identity?.IsAuthenticated == true
                && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));

            var query = _db.FooterQuickLinks.AsNoTracking();

            if (!includeInactive || !isAdmin)
            {
                query = query.Where(x => x.IsActive);
            }

            var items = await query
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => new FooterQuickLinkDto
                {
                    Id = x.Id,
                    Label = x.Label,
                    Href = x.Href,
                    IsActive = x.IsActive,
                    Order = x.Order
                })
                .ToListAsync(cancellationToken);

            return Ok(items);
        }

        [HttpPut("quick-links")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<IReadOnlyList<FooterQuickLinkDto>>> UpdateQuickLinks(
            [FromBody] UpdateFooterQuickLinksRequest request,
            CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;

            var existing = await _db.FooterQuickLinks.ToListAsync(cancellationToken);
            var keepIds = new HashSet<Guid>();

            foreach (var link in request.Links)
            {
                var id = link.Id.GetValueOrDefault();
                FooterQuickLink? entity = null;

                if (id != Guid.Empty)
                {
                    entity = existing.FirstOrDefault(x => x.Id == id);
                }

                if (entity == null)
                {
                    entity = new FooterQuickLink
                    {
                        Id = id == Guid.Empty ? Guid.NewGuid() : id,
                        CreatedAt = now
                    };

                    _db.FooterQuickLinks.Add(entity);
                }

                entity.Label = link.Label;
                entity.Href = link.Href;
                entity.IsActive = link.IsActive;
                entity.Order = link.Order;
                entity.UpdatedAt = now;

                keepIds.Add(entity.Id);
            }

            foreach (var toDelete in existing.Where(x => !keepIds.Contains(x.Id)))
            {
                _db.FooterQuickLinks.Remove(toDelete);
            }

            await _db.SaveChangesAsync(cancellationToken);

            var items = await _db.FooterQuickLinks
                .AsNoTracking()
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => new FooterQuickLinkDto
                {
                    Id = x.Id,
                    Label = x.Label,
                    Href = x.Href,
                    IsActive = x.IsActive,
                    Order = x.Order
                })
                .ToListAsync(cancellationToken);

            return Ok(items);
        }
    }
}
