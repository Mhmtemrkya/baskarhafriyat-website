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
    [Route("api/fleet")]
    public class FleetController : ControllerBase
    {
        private readonly ApplicationDbContext _db;

        public FleetController(ApplicationDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<MachineDto>>> GetAll(
            [FromQuery] string? category,
            [FromQuery] string? search,
            [FromQuery] bool includeInactive,
            CancellationToken cancellationToken)
        {
            var isAdmin = User.Identity?.IsAuthenticated == true
                && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));

            var query = _db.Machines.AsNoTracking();

            if (!includeInactive || !isAdmin)
            {
                query = query.Where(x => x.IsActive);
            }

            if (!string.IsNullOrWhiteSpace(category))
            {
                query = query.Where(x => x.Category == category);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var term = $"%{search.Trim()}%";
                query = query.Where(x =>
                    EF.Functions.Like(x.Name, term)
                    || EF.Functions.Like(x.Description, term)
                    || EF.Functions.Like(x.Category, term));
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
        public async Task<ActionResult<MachineDto>> GetById(Guid id, CancellationToken cancellationToken)
        {
            var isAdmin = User.Identity?.IsAuthenticated == true
                && (User.IsInRole("Admin") || User.IsInRole("SuperAdmin"));

            var query = _db.Machines.AsNoTracking().Where(x => x.Id == id);
            if (!isAdmin)
            {
                query = query.Where(x => x.IsActive);
            }

            var machine = await query.FirstOrDefaultAsync(cancellationToken);
            if (machine == null)
            {
                return NotFound();
            }

            return Ok(MapToDto(machine));
        }

        [HttpPost]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<MachineDto>> Create([FromBody] CreateMachineRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;
            var maxOrder = await _db.Machines.MaxAsync(x => (int?)x.Order, cancellationToken) ?? -1;

            var entity = new Machine
            {
                Id = Guid.NewGuid(),
                Name = request.Name,
                Category = request.Category,
                Capacity = request.Capacity,
                Specs = new MachineSpecs
                {
                    Power = request.Specs.Power,
                    Bucket = request.Specs.Bucket,
                    Reach = request.Specs.Reach,
                    Year = request.Specs.Year
                },
                Image = request.Image,
                Description = request.Description,
                IsActive = request.IsActive,
                Order = maxOrder + 1,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.Machines.Add(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return CreatedAtAction(nameof(GetById), new { id = entity.Id }, MapToDto(entity));
        }

        [HttpPut("{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<MachineDto>> Update(Guid id, [FromBody] UpdateMachineRequest request, CancellationToken cancellationToken)
        {
            var entity = await _db.Machines.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            entity.Name = request.Name;
            entity.Category = request.Category;
            entity.Capacity = request.Capacity;
            entity.Specs = new MachineSpecs
            {
                Power = request.Specs.Power,
                Bucket = request.Specs.Bucket,
                Reach = request.Specs.Reach,
                Year = request.Specs.Year
            };
            entity.Image = request.Image;
            entity.Description = request.Description;
            entity.IsActive = request.IsActive;
            entity.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(MapToDto(entity));
        }

        [HttpDelete("{id:guid}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.Machines.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.Machines.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        [HttpPut("reorder")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> Reorder([FromBody] ReorderFleetRequest request, CancellationToken cancellationToken)
        {
            if (request.OrderedIds.Count == 0)
            {
                return BadRequest(new { error = "orderedIds is required" });
            }

            var entities = await _db.Machines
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

        [HttpDelete("bulk")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<IActionResult> BulkDelete([FromBody] BulkDeleteFleetRequest request, CancellationToken cancellationToken)
        {
            if (request.Ids.Count == 0)
            {
                return BadRequest(new { error = "ids is required" });
            }

            var entities = await _db.Machines
                .Where(x => request.Ids.Contains(x.Id))
                .ToListAsync(cancellationToken);

            if (entities.Count == 0)
            {
                return NoContent();
            }

            _db.Machines.RemoveRange(entities);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        private static MachineDto MapToDto(Machine entity)
        {
            return new MachineDto
            {
                Id = entity.Id,
                Name = entity.Name,
                Category = entity.Category,
                Capacity = entity.Capacity,
                Specs = new MachineSpecsDto
                {
                    Power = entity.Specs.Power,
                    Bucket = entity.Specs.Bucket,
                    Reach = entity.Specs.Reach,
                    Year = entity.Specs.Year
                },
                Image = entity.Image,
                Description = entity.Description,
                IsActive = entity.IsActive,
                Order = entity.Order,
                CreatedAt = entity.CreatedAt,
                UpdatedAt = entity.UpdatedAt
            };
        }
    }
}
