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
    [Route("api/notifications")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
    public class NotificationsController : ControllerBase
    {
        private readonly ApplicationDbContext _db;

        public NotificationsController(ApplicationDbContext db)
        {
            _db = db;
        }

        [HttpGet]
        public async Task<ActionResult<IReadOnlyList<NotificationDto>>> GetAll(
            [FromQuery] int take,
            CancellationToken cancellationToken)
        {
            var safeTake = take <= 0 ? 200 : Math.Min(take, 1000);

            var entities = await _db.Notifications
                .AsNoTracking()
                .OrderByDescending(x => x.CreatedAt)
                .Take(safeTake)
                .ToListAsync(cancellationToken);

            var items = entities.Select(MapToDto).ToList();

            return Ok(items);
        }

        [HttpGet("unread-count")]
        public async Task<ActionResult<int>> GetUnreadCount(CancellationToken cancellationToken)
        {
            var count = await _db.Notifications
                .AsNoTracking()
                .CountAsync(x => !x.IsRead, cancellationToken);

            return Ok(count);
        }

        [HttpPut("{id:guid}/read")]
        public async Task<IActionResult> MarkRead(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.Notifications.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            if (!entity.IsRead)
            {
                entity.IsRead = true;
                await _db.SaveChangesAsync(cancellationToken);
            }

            return NoContent();
        }

        [HttpPut("read-all")]
        public async Task<IActionResult> MarkAllRead(CancellationToken cancellationToken)
        {
            var items = await _db.Notifications
                .Where(x => !x.IsRead)
                .ToListAsync(cancellationToken);

            if (items.Count == 0)
            {
                return NoContent();
            }

            foreach (var item in items)
            {
                item.IsRead = true;
            }

            await _db.SaveChangesAsync(cancellationToken);
            return NoContent();
        }

        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.Notifications.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.Notifications.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        [HttpDelete("clear-all")]
        public async Task<IActionResult> ClearAll(CancellationToken cancellationToken)
        {
            var entities = await _db.Notifications.ToListAsync(cancellationToken);
            if (entities.Count == 0)
            {
                return NoContent();
            }

            _db.Notifications.RemoveRange(entities);
            await _db.SaveChangesAsync(cancellationToken);

            return NoContent();
        }

        private static NotificationDto MapToDto(Notification entity)
        {
            return new NotificationDto
            {
                Id = entity.Id,
                Type = entity.Type,
                Title = entity.Title,
                Message = entity.Message,
                IsRead = entity.IsRead,
                CreatedAt = entity.CreatedAt
            };
        }
    }
}
