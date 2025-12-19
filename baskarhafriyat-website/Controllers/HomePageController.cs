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
    [Route("api/homepage")]
    public class HomePageController : ControllerBase
    {
        private readonly ApplicationDbContext _db;

        public HomePageController(ApplicationDbContext db)
        {
            _db = db;
        }

        [HttpGet("hero")]
        [AllowAnonymous]
        public async Task<ActionResult<HomePageHeroDto>> GetHero(CancellationToken cancellationToken)
        {
            var hero = await _db.HomePageHeroes.AsNoTracking().FirstOrDefaultAsync(cancellationToken);

            if (hero == null)
            {
                return Ok(new HomePageHeroDto());
            }

            return Ok(new HomePageHeroDto
            {
                Title1 = hero.Title1,
                Title2 = hero.Title2,
                Subtitle = hero.Subtitle,
                Badge = hero.Badge,
                BackgroundImage = hero.BackgroundImage
            });
        }

        [HttpPut("hero")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<HomePageHeroDto>> UpdateHero([FromBody] HomePageHeroDto request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var hero = await _db.HomePageHeroes.FirstOrDefaultAsync(cancellationToken);

            if (hero == null)
            {
                hero = new HomePageHero
                {
                    Id = Guid.NewGuid(),
                    CreatedAt = now
                };

                _db.HomePageHeroes.Add(hero);
            }

            hero.Title1 = request.Title1;
            hero.Title2 = request.Title2;
            hero.Subtitle = request.Subtitle;
            hero.Badge = request.Badge;
            hero.BackgroundImage = request.BackgroundImage;
            hero.UpdatedAt = now;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(request);
        }

        [HttpGet("features")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<HomePageFeatureDto>>> GetFeatures(CancellationToken cancellationToken)
        {
            var items = await _db.HomePageFeatures
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => new HomePageFeatureDto
                {
                    Id = x.Id,
                    Icon = x.Icon,
                    Title = x.Title,
                    Description = x.Description,
                    Order = x.Order
                })
                .ToListAsync(cancellationToken);

            return Ok(items);
        }

        [HttpPost("features")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<HomePageFeatureDto>> CreateFeature([FromBody] CreateHomePageFeatureRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var maxOrder = await _db.HomePageFeatures.MaxAsync(x => (int?)x.Order, cancellationToken) ?? -1;

            var entity = new HomePageFeature
            {
                Id = Guid.NewGuid(),
                Icon = request.Icon,
                Title = request.Title,
                Description = request.Description,
                Order = maxOrder + 1,
                IsActive = true,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.HomePageFeatures.Add(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return CreatedAtAction(nameof(GetFeatures), new { id = entity.Id }, new HomePageFeatureDto
            {
                Id = entity.Id,
                Icon = entity.Icon,
                Title = entity.Title,
                Description = entity.Description,
                Order = entity.Order
            });
        }

        [HttpPut("features/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<HomePageFeatureDto>> UpdateFeature(Guid id, [FromBody] UpdateHomePageFeatureRequest request, CancellationToken cancellationToken)
        {
            var entity = await _db.HomePageFeatures.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            entity.Icon = request.Icon;
            entity.Title = request.Title;
            entity.Description = request.Description;
            entity.IsActive = request.IsActive ?? entity.IsActive;
            entity.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new HomePageFeatureDto
            {
                Id = entity.Id,
                Icon = entity.Icon,
                Title = entity.Title,
                Description = entity.Description,
                Order = entity.Order
            });
        }

        [HttpDelete("features/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> DeleteFeature(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.HomePageFeatures.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.HomePageFeatures.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        [HttpPut("features/reorder")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> ReorderFeatures([FromBody] ReorderHomePageFeaturesRequest request, CancellationToken cancellationToken)
        {
            if (request.OrderedIds.Count == 0)
            {
                return BadRequest(new { error = "orderedIds is required" });
            }

            var entities = await _db.HomePageFeatures
                .Where(x => request.OrderedIds.Contains(x.Id))
                .ToListAsync(cancellationToken);

            var now = DateTime.UtcNow;

            for (var i = 0; i < request.OrderedIds.Count; i++)
            {
                var id = request.OrderedIds[i];
                var entity = entities.FirstOrDefault(x => x.Id == id);
                if (entity == null)
                {
                    continue;
                }

                entity.Order = i;
                entity.UpdatedAt = now;
            }

            await _db.SaveChangesAsync(cancellationToken);
            return NoContent();
        }

        [HttpGet("services-preview")]
        [AllowAnonymous]
        public async Task<ActionResult<ServicesPreviewDto>> GetServicesPreview(CancellationToken cancellationToken)
        {
            var items = await _db.HomePageServicePreviewItems
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => new ServicePreviewItemDto
                {
                    Id = x.Id,
                    Name = x.Name,
                    Projects = x.Projects,
                    Order = x.Order
                })
                .ToListAsync(cancellationToken);

            return Ok(new ServicesPreviewDto { Items = items });
        }

        [HttpPut("services-preview")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<ServicesPreviewDto>> UpdateServicesPreview([FromBody] UpdateServicesPreviewRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;

            var existing = await _db.HomePageServicePreviewItems.ToListAsync(cancellationToken);
            var keepIds = new HashSet<Guid>();

            foreach (var item in request.Items)
            {
                var id = item.Id.GetValueOrDefault();
                HomePageServicePreviewItem? entity = null;

                if (id != Guid.Empty)
                {
                    entity = existing.FirstOrDefault(x => x.Id == id);
                }

                if (entity == null)
                {
                    entity = new HomePageServicePreviewItem
                    {
                        Id = id == Guid.Empty ? Guid.NewGuid() : id,
                        CreatedAt = now
                    };

                    _db.HomePageServicePreviewItems.Add(entity);
                }

                entity.Name = item.Name;
                entity.Projects = item.Projects;
                entity.Order = item.Order;
                entity.IsActive = item.IsActive ?? entity.IsActive;
                entity.UpdatedAt = now;

                keepIds.Add(entity.Id);
            }

            foreach (var toDelete in existing.Where(x => !keepIds.Contains(x.Id)))
            {
                _db.HomePageServicePreviewItems.Remove(toDelete);
            }

            await _db.SaveChangesAsync(cancellationToken);

            var resultItems = await _db.HomePageServicePreviewItems
                .AsNoTracking()
                .Where(x => x.IsActive)
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => new ServicePreviewItemDto
                {
                    Id = x.Id,
                    Name = x.Name,
                    Projects = x.Projects,
                    Order = x.Order
                })
                .ToListAsync(cancellationToken);

            return Ok(new ServicesPreviewDto { Items = resultItems });
        }
    }
}
