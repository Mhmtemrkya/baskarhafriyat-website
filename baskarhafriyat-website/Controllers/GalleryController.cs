using baskarhafriyat_website.Data;
using baskarhafriyat_website.Models.DTOs;
using baskarhafriyat_website.Models.Entities;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace baskarhafriyat_website.Controllers
{
    [ApiController]
    [Route("api/gallery")]
    public class GalleryController : ControllerBase
    {
        private readonly ApplicationDbContext _db;

        public GalleryController(ApplicationDbContext db)
        {
            _db = db;
        }

        // Public endpoints

        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<GalleryPageResponse>> GetImages(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 12,
            [FromQuery] string? category = null,
            CancellationToken cancellationToken = default)
        {
            var safePage = Math.Max(1, page);
            var safePageSize = Math.Clamp(pageSize, 1, 50);

            var query = _db.GalleryImages
                .AsNoTracking()
                .Where(x => x.IsActive);

            if (!string.IsNullOrWhiteSpace(category))
            {
                query = query.Where(x => x.Category == category);
            }

            var totalCount = await query.CountAsync(cancellationToken);
            var totalPages = (int)Math.Ceiling((double)totalCount / safePageSize);

            var images = await query
                .OrderBy(x => x.Order)
                .ThenByDescending(x => x.CreatedAt)
                .Skip((safePage - 1) * safePageSize)
                .Take(safePageSize)
                .Select(x => new GalleryImageDto
                {
                    Id = x.Id,
                    Title = x.Title,
                    Description = x.Description,
                    ImageUrl = x.ImageUrl,
                    ThumbnailUrl = x.ThumbnailUrl,
                    MediumUrl = x.MediumUrl,
                    Category = x.Category,
                    Order = x.Order,
                    IsActive = x.IsActive,
                    CreatedAt = x.CreatedAt
                })
                .ToListAsync(cancellationToken);

            var categories = await _db.GalleryImages
                .AsNoTracking()
                .Where(x => x.IsActive && !string.IsNullOrEmpty(x.Category))
                .Select(x => x.Category!)
                .Distinct()
                .OrderBy(x => x)
                .ToListAsync(cancellationToken);

            return Ok(new GalleryPageResponse
            {
                Images = images,
                TotalCount = totalCount,
                Page = safePage,
                PageSize = safePageSize,
                TotalPages = totalPages,
                Categories = categories
            });
        }

        [HttpGet("settings")]
        [AllowAnonymous]
        public async Task<ActionResult<GallerySettingsDto>> GetSettings(CancellationToken cancellationToken)
        {
            var entity = await _db.GallerySettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);

            if (entity == null)
            {
                return Ok(new GallerySettingsDto());
            }

            return Ok(new GallerySettingsDto
            {
                Title = entity.Title,
                Subtitle = entity.Subtitle,
                Description = entity.Description,
                BackgroundImage = entity.BackgroundImage,
                ItemsPerPage = entity.ItemsPerPage,
                ShowCategories = entity.ShowCategories
            });
        }

        [HttpGet("{id:guid}")]
        [AllowAnonymous]
        public async Task<ActionResult<GalleryImageDto>> GetById(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.GalleryImages
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

            if (entity == null)
            {
                return NotFound();
            }

            return Ok(new GalleryImageDto
            {
                Id = entity.Id,
                Title = entity.Title,
                Description = entity.Description,
                ImageUrl = entity.ImageUrl,
                ThumbnailUrl = entity.ThumbnailUrl,
                MediumUrl = entity.MediumUrl,
                Category = entity.Category,
                Order = entity.Order,
                IsActive = entity.IsActive,
                CreatedAt = entity.CreatedAt
            });
        }

        // Admin endpoints

        [HttpGet("admin")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<GalleryPageResponse>> GetAllImagesAdmin(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20,
            [FromQuery] string? category = null,
            CancellationToken cancellationToken = default)
        {
            var safePage = Math.Max(1, page);
            var safePageSize = Math.Clamp(pageSize, 1, 100);

            var query = _db.GalleryImages.AsNoTracking();

            if (!string.IsNullOrWhiteSpace(category))
            {
                query = query.Where(x => x.Category == category);
            }

            var totalCount = await query.CountAsync(cancellationToken);
            var totalPages = (int)Math.Ceiling((double)totalCount / safePageSize);

            var images = await query
                .OrderBy(x => x.Order)
                .ThenByDescending(x => x.CreatedAt)
                .Skip((safePage - 1) * safePageSize)
                .Take(safePageSize)
                .Select(x => new GalleryImageDto
                {
                    Id = x.Id,
                    Title = x.Title,
                    Description = x.Description,
                    ImageUrl = x.ImageUrl,
                    ThumbnailUrl = x.ThumbnailUrl,
                    MediumUrl = x.MediumUrl,
                    Category = x.Category,
                    Order = x.Order,
                    IsActive = x.IsActive,
                    CreatedAt = x.CreatedAt
                })
                .ToListAsync(cancellationToken);

            var categories = await _db.GalleryImages
                .AsNoTracking()
                .Where(x => !string.IsNullOrEmpty(x.Category))
                .Select(x => x.Category!)
                .Distinct()
                .OrderBy(x => x)
                .ToListAsync(cancellationToken);

            return Ok(new GalleryPageResponse
            {
                Images = images,
                TotalCount = totalCount,
                Page = safePage,
                PageSize = safePageSize,
                TotalPages = totalPages,
                Categories = categories
            });
        }

        [HttpPost]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<GalleryImageDto>> Create([FromBody] GalleryImageCreateDto dto, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;

            var entity = new GalleryImage
            {
                Id = Guid.NewGuid(),
                Title = dto.Title,
                Description = dto.Description,
                ImageUrl = dto.ImageUrl,
                ThumbnailUrl = dto.ThumbnailUrl,
                MediumUrl = dto.MediumUrl,
                Category = dto.Category,
                Order = dto.Order,
                IsActive = dto.IsActive,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.GalleryImages.Add(entity);

            _db.Notifications.Add(new Notification
            {
                Id = Guid.NewGuid(),
                Type = "success",
                Title = "Galeri güncellendi",
                Message = $"'{entity.Title}' galeriye eklendi",
                IsRead = false,
                CreatedAt = now
            });

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new GalleryImageDto
            {
                Id = entity.Id,
                Title = entity.Title,
                Description = entity.Description,
                ImageUrl = entity.ImageUrl,
                ThumbnailUrl = entity.ThumbnailUrl,
                MediumUrl = entity.MediumUrl,
                Category = entity.Category,
                Order = entity.Order,
                IsActive = entity.IsActive,
                CreatedAt = entity.CreatedAt
            });
        }

        [HttpPut("{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<GalleryImageDto>> Update(Guid id, [FromBody] GalleryImageUpdateDto dto, CancellationToken cancellationToken)
        {
            var entity = await _db.GalleryImages.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

            if (entity == null)
            {
                return NotFound();
            }

            entity.Title = dto.Title;
            entity.Description = dto.Description;
            entity.ImageUrl = dto.ImageUrl;
            entity.ThumbnailUrl = dto.ThumbnailUrl;
            entity.MediumUrl = dto.MediumUrl;
            entity.Category = dto.Category;
            entity.Order = dto.Order;
            entity.IsActive = dto.IsActive;
            entity.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new GalleryImageDto
            {
                Id = entity.Id,
                Title = entity.Title,
                Description = entity.Description,
                ImageUrl = entity.ImageUrl,
                ThumbnailUrl = entity.ThumbnailUrl,
                MediumUrl = entity.MediumUrl,
                Category = entity.Category,
                Order = entity.Order,
                IsActive = entity.IsActive,
                CreatedAt = entity.CreatedAt
            });
        }

        [HttpDelete("{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.GalleryImages.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

            if (entity == null)
            {
                return NotFound();
            }

            _db.GalleryImages.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        [HttpPut("settings")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<GallerySettingsDto>> UpsertSettings([FromBody] GallerySettingsDto dto, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var entity = await _db.GallerySettings.FirstOrDefaultAsync(cancellationToken);

            if (entity == null)
            {
                entity = new GallerySettings
                {
                    Id = Guid.NewGuid(),
                    CreatedAt = now
                };
                _db.GallerySettings.Add(entity);
            }

            entity.Title = dto.Title;
            entity.Subtitle = dto.Subtitle;
            entity.Description = dto.Description;
            entity.BackgroundImage = dto.BackgroundImage;
            entity.ItemsPerPage = dto.ItemsPerPage;
            entity.ShowCategories = dto.ShowCategories;
            entity.UpdatedAt = now;

            _db.Notifications.Add(new Notification
            {
                Id = Guid.NewGuid(),
                Type = "info",
                Title = "Galeri ayarları",
                Message = "Galeri ayarları güncellendi",
                IsRead = false,
                CreatedAt = now
            });

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(dto);
        }

        [HttpPut("reorder")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> Reorder([FromBody] List<Guid> orderedIds, CancellationToken cancellationToken)
        {
            var entities = await _db.GalleryImages
                .Where(x => orderedIds.Contains(x.Id))
                .ToListAsync(cancellationToken);

            for (var i = 0; i < orderedIds.Count; i++)
            {
                var entity = entities.FirstOrDefault(x => x.Id == orderedIds[i]);
                if (entity != null)
                {
                    entity.Order = i;
                    entity.UpdatedAt = DateTime.UtcNow;
                }
            }

            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }
    }
}
