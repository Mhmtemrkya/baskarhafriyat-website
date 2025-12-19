using baskarhafriyat_website.Data;
using baskarhafriyat_website.Models.DTOs;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace baskarhafriyat_website.Controllers
{
    [ApiController]
    [Route("api/dashboard")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _db;

        public DashboardController(ApplicationDbContext db)
        {
            _db = db;
        }

        [HttpGet("stats")]
        public async Task<ActionResult<DashboardStatsDto>> GetStats(CancellationToken cancellationToken)
        {
            var totalVisitors = await _db.SiteVisitors
                .AsNoTracking()
                .Select(x => x.IpHash)
                .Distinct()
                .CountAsync(cancellationToken);

            var totalSubmissions = await _db.ContactSubmissions.AsNoTracking().CountAsync(cancellationToken);
            var machineCount = await _db.Machines.AsNoTracking().CountAsync(cancellationToken);
            var serviceCount = await _db.Services.AsNoTracking().CountAsync(cancellationToken);

            return Ok(new DashboardStatsDto
            {
                TotalVisitors = totalVisitors,
                TotalSubmissions = totalSubmissions,
                MachineCount = machineCount,
                ServiceCount = serviceCount
            });
        }

        [HttpGet("recent-activities")]
        public async Task<ActionResult<IReadOnlyList<DashboardRecentActivityDto>>> GetRecentActivities(CancellationToken cancellationToken)
        {
            var submissions = await _db.ContactSubmissions
                .AsNoTracking()
                .OrderByDescending(x => x.CreatedAt)
                .Take(20)
                .Select(x => new DashboardRecentActivityDto
                {
                    Type = "form",
                    Message = string.IsNullOrWhiteSpace(x.Service)
                        ? $"İletişim formu: {x.Name}"
                        : $"İletişim formu: {x.Name} ({x.Service})",
                    Status = x.IsRead ? "info" : "new",
                    CreatedAt = x.CreatedAt
                })
                .ToListAsync(cancellationToken);

            var notifications = await _db.Notifications
                .AsNoTracking()
                .Where(x => x.Title != "Yeni mesaj")
                .OrderByDescending(x => x.CreatedAt)
                .Take(20)
                .Select(x => new DashboardRecentActivityDto
                {
                    Type = x.Type == "error" ? "error" : "update",
                    Message = string.IsNullOrWhiteSpace(x.Message) ? x.Title : x.Message,
                    Status = x.IsRead ? "info" : "new",
                    CreatedAt = x.CreatedAt
                })
                .ToListAsync(cancellationToken);

            var merged = submissions
                .Concat(notifications)
                .OrderByDescending(x => x.CreatedAt)
                .Take(25)
                .ToList();

            return Ok(merged);
        }

        [HttpGet("charts/visitors")]
        public async Task<ActionResult<DashboardChartDto>> GetVisitorsChart([FromQuery] string? period, CancellationToken cancellationToken)
        {
            var days = ParsePeriodDays(period, 7);
            var endDate = DateTime.UtcNow.Date;
            var startDate = endDate.AddDays(-(days - 1));

            var grouped = await _db.SiteVisitors
                .AsNoTracking()
                .Where(x => x.VisitDate >= startDate && x.VisitDate <= endDate)
                .GroupBy(x => x.VisitDate)
                .Select(g => new { Date = g.Key, Count = g.Count() })
                .ToListAsync(cancellationToken);

            var dict = grouped.ToDictionary(x => x.Date.Date, x => x.Count);

            var points = new List<DashboardChartPointDto>();
            for (var d = startDate; d <= endDate; d = d.AddDays(1))
            {
                points.Add(new DashboardChartPointDto
                {
                    Date = d,
                    Value = dict.TryGetValue(d.Date, out var value) ? value : 0
                });
            }

            return Ok(new DashboardChartDto
            {
                Period = $"{days}d",
                Points = points
            });
        }

        [HttpGet("charts/submissions")]
        public async Task<ActionResult<DashboardChartDto>> GetSubmissionsChart([FromQuery] string? period, CancellationToken cancellationToken)
        {
            var days = ParsePeriodDays(period, 30);
            var endDate = DateTime.UtcNow.Date;
            var startDate = endDate.AddDays(-(days - 1));
            var endExclusive = endDate.AddDays(1);

            var grouped = await _db.ContactSubmissions
                .AsNoTracking()
                .Where(x => x.CreatedAt >= startDate && x.CreatedAt < endExclusive)
                .GroupBy(x => x.CreatedAt.Date)
                .Select(g => new { Date = g.Key, Count = g.Count() })
                .ToListAsync(cancellationToken);

            var dict = grouped.ToDictionary(x => x.Date.Date, x => x.Count);

            var points = new List<DashboardChartPointDto>();
            for (var d = startDate; d <= endDate; d = d.AddDays(1))
            {
                points.Add(new DashboardChartPointDto
                {
                    Date = d,
                    Value = dict.TryGetValue(d.Date, out var value) ? value : 0
                });
            }

            return Ok(new DashboardChartDto
            {
                Period = $"{days}d",
                Points = points
            });
        }

        private static int ParsePeriodDays(string? period, int defaultDays)
        {
            if (string.IsNullOrWhiteSpace(period))
            {
                return defaultDays;
            }

            var trimmed = period.Trim();
            if (trimmed.EndsWith("d", StringComparison.OrdinalIgnoreCase)
                && int.TryParse(trimmed[..^1], out var days)
                && days > 0
                && days <= 3650)
            {
                return days;
            }

            return defaultDays;
        }
    }
}
