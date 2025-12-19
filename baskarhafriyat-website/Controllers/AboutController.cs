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
    [Route("api/about")]
    public class AboutController : ControllerBase
    {
        private readonly ApplicationDbContext _db;

        public AboutController(ApplicationDbContext db)
        {
            _db = db;
        }

        [HttpGet("story")]
        [AllowAnonymous]
        public async Task<ActionResult<AboutStoryDto>> GetStory(CancellationToken cancellationToken)
        {
            var story = await _db.AboutStories.AsNoTracking().FirstOrDefaultAsync(cancellationToken);

            if (story == null)
            {
                return Ok(new AboutStoryDto());
            }

            return Ok(new AboutStoryDto
            {
                Title = story.Title,
                Paragraph1 = story.Paragraph1,
                Paragraph2 = story.Paragraph2,
                Paragraph3 = story.Paragraph3,
                Image = story.Image
            });
        }

        [HttpPut("story")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<AboutStoryDto>> UpsertStory([FromBody] AboutStoryDto request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var story = await _db.AboutStories.FirstOrDefaultAsync(cancellationToken);

            if (story == null)
            {
                story = new AboutStory
                {
                    Id = Guid.NewGuid(),
                    CreatedAt = now
                };

                _db.AboutStories.Add(story);
            }

            story.Title = request.Title;
            story.Paragraph1 = request.Paragraph1;
            story.Paragraph2 = request.Paragraph2;
            story.Paragraph3 = request.Paragraph3;
            story.Image = request.Image;
            story.UpdatedAt = now;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(request);
        }

        [HttpGet("values")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<AboutValueDto>>> GetValues(CancellationToken cancellationToken)
        {
            var items = await _db.AboutValues
                .AsNoTracking()
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => new AboutValueDto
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

        [HttpPost("values")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<AboutValueDto>> CreateValue([FromBody] CreateAboutValueRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var maxOrder = await _db.AboutValues.MaxAsync(x => (int?)x.Order, cancellationToken) ?? -1;

            var entity = new AboutValue
            {
                Id = Guid.NewGuid(),
                Icon = request.Icon,
                Title = request.Title,
                Description = request.Description,
                Order = maxOrder + 1,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.AboutValues.Add(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new AboutValueDto
            {
                Id = entity.Id,
                Icon = entity.Icon,
                Title = entity.Title,
                Description = entity.Description,
                Order = entity.Order
            });
        }

        [HttpPut("values/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<AboutValueDto>> UpdateValue(Guid id, [FromBody] UpdateAboutValueRequest request, CancellationToken cancellationToken)
        {
            var entity = await _db.AboutValues.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            entity.Icon = request.Icon;
            entity.Title = request.Title;
            entity.Description = request.Description;

            if (request.Order.HasValue)
            {
                entity.Order = request.Order.Value;
            }

            entity.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new AboutValueDto
            {
                Id = entity.Id,
                Icon = entity.Icon,
                Title = entity.Title,
                Description = entity.Description,
                Order = entity.Order
            });
        }

        [HttpDelete("values/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> DeleteValue(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.AboutValues.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.AboutValues.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        [HttpGet("stats")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<AboutStatDto>>> GetStats(CancellationToken cancellationToken)
        {
            var items = await _db.AboutStats
                .AsNoTracking()
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => new AboutStatDto
                {
                    Id = x.Id,
                    Icon = x.Icon,
                    Value = x.Value,
                    Label = x.Label,
                    Order = x.Order
                })
                .ToListAsync(cancellationToken);

            return Ok(items);
        }

        [HttpPut("stats/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<AboutStatDto>> UpsertStat(Guid id, [FromBody] UpdateAboutStatRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var entity = await _db.AboutStats.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

            if (entity == null)
            {
                var maxOrder = await _db.AboutStats.MaxAsync(x => (int?)x.Order, cancellationToken) ?? -1;

                entity = new AboutStat
                {
                    Id = id,
                    Order = maxOrder + 1,
                    CreatedAt = now
                };

                _db.AboutStats.Add(entity);
            }

            entity.Icon = request.Icon;
            entity.Value = request.Value;
            entity.Label = request.Label;

            if (request.Order.HasValue)
            {
                entity.Order = request.Order.Value;
            }

            entity.UpdatedAt = now;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new AboutStatDto
            {
                Id = entity.Id,
                Icon = entity.Icon,
                Value = entity.Value,
                Label = entity.Label,
                Order = entity.Order
            });
        }

        [HttpGet("timeline")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<AboutTimelineItemDto>>> GetTimeline(CancellationToken cancellationToken)
        {
            var items = await _db.AboutTimelineItems
                .AsNoTracking()
                .OrderBy(x => x.Order)
                .ThenBy(x => x.CreatedAt)
                .Select(x => new AboutTimelineItemDto
                {
                    Id = x.Id,
                    Year = x.Year,
                    Title = x.Title,
                    Description = x.Description,
                    Order = x.Order
                })
                .ToListAsync(cancellationToken);

            return Ok(items);
        }

        [HttpPost("timeline")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<AboutTimelineItemDto>> CreateTimeline([FromBody] CreateAboutTimelineItemRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var maxOrder = await _db.AboutTimelineItems.MaxAsync(x => (int?)x.Order, cancellationToken) ?? -1;

            var entity = new AboutTimelineItem
            {
                Id = Guid.NewGuid(),
                Year = request.Year,
                Title = request.Title,
                Description = request.Description,
                Order = maxOrder + 1,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.AboutTimelineItems.Add(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new AboutTimelineItemDto
            {
                Id = entity.Id,
                Year = entity.Year,
                Title = entity.Title,
                Description = entity.Description,
                Order = entity.Order
            });
        }

        [HttpPut("timeline/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<AboutTimelineItemDto>> UpdateTimeline(Guid id, [FromBody] UpdateAboutTimelineItemRequest request, CancellationToken cancellationToken)
        {
            var entity = await _db.AboutTimelineItems.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            entity.Year = request.Year;
            entity.Title = request.Title;
            entity.Description = request.Description;

            if (request.Order.HasValue)
            {
                entity.Order = request.Order.Value;
            }

            entity.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new AboutTimelineItemDto
            {
                Id = entity.Id,
                Year = entity.Year,
                Title = entity.Title,
                Description = entity.Description,
                Order = entity.Order
            });
        }

        [HttpDelete("timeline/{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> DeleteTimeline(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.AboutTimelineItems.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.AboutTimelineItems.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }
    }
}
