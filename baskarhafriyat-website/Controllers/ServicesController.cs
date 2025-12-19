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
    [Route("api/services")]
    public class ServicesController : ControllerBase
    {
        private readonly ApplicationDbContext _db;

        public ServicesController(ApplicationDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<ServiceDto>>> GetAll(
            [FromQuery] bool includeInactive,
            CancellationToken cancellationToken)
        {
            var isAdmin = User.Identity?.IsAuthenticated == true
                && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));

            var query = _db.Services.AsNoTracking();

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

        [HttpGet("{id:guid}")]
        [AllowAnonymous]
        public async Task<ActionResult<ServiceDto>> GetById(Guid id, CancellationToken cancellationToken)
        {
            var isAdmin = User.Identity?.IsAuthenticated == true
                && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));

            var query = _db.Services.AsNoTracking().Where(x => x.Id == id);

            if (!isAdmin)
            {
                query = query.Where(x => x.IsActive);
            }

            var entity = await query.FirstOrDefaultAsync(cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            return Ok(MapToDto(entity));
        }

        [HttpPost]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<ServiceDto>> Create([FromBody] CreateServiceRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var maxOrder = await _db.Services.MaxAsync(x => (int?)x.Order, cancellationToken) ?? -1;

            var features = request.Features
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Select(x => x.Trim())
                .ToList();

            var entity = new Service
            {
                Id = Guid.NewGuid(),
                Title = request.Title,
                Description = request.Description,
                Features = features,
                Image = request.Image,
                Icon = request.Icon,
                IsActive = request.IsActive,
                Order = maxOrder + 1,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.Services.Add(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return CreatedAtAction(nameof(GetById), new { id = entity.Id }, MapToDto(entity));
        }

        [HttpPut("{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<ServiceDto>> Update(Guid id, [FromBody] UpdateServiceRequest request, CancellationToken cancellationToken)
        {
            var entity = await _db.Services.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            entity.Title = request.Title;
            entity.Description = request.Description;
            entity.Features = request.Features
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Select(x => x.Trim())
                .ToList();
            entity.Image = request.Image;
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

        [HttpDelete("{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.Services.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.Services.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        [HttpGet("additional")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<AdditionalServiceDto>>> GetAdditional(
            [FromQuery] bool includeInactive,
            CancellationToken cancellationToken)
        {
            var isAdmin = User.Identity?.IsAuthenticated == true
                && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));

            var query = _db.AdditionalServices.AsNoTracking();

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

        [HttpPost("additional")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<AdditionalServiceDto>> CreateAdditional([FromBody] CreateAdditionalServiceRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var maxOrder = await _db.AdditionalServices.MaxAsync(x => (int?)x.Order, cancellationToken) ?? -1;

            var entity = new AdditionalService
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                IsActive = request.IsActive,
                Order = maxOrder + 1,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.AdditionalServices.Add(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return Ok(MapToDto(entity));
        }

        [HttpDelete("additional/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> DeleteAdditional(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.AdditionalServices.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.AdditionalServices.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        private static ServiceDto MapToDto(Service entity)
        {
            return new ServiceDto
            {
                Id = entity.Id,
                Title = entity.Title,
                Description = entity.Description,
                Features = entity.Features,
                Image = entity.Image,
                Icon = entity.Icon,
                IsActive = entity.IsActive,
                Order = entity.Order,
                CreatedAt = entity.CreatedAt,
                UpdatedAt = entity.UpdatedAt
            };
        }

        private static AdditionalServiceDto MapToDto(AdditionalService entity)
        {
            return new AdditionalServiceDto
            {
                Id = entity.Id,
                Name = entity.Name,
                IsActive = entity.IsActive,
                Order = entity.Order,
                CreatedAt = entity.CreatedAt,
                UpdatedAt = entity.UpdatedAt
            };
        }
    }
}
