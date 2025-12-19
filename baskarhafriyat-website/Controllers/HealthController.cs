using baskarhafriyat_website.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace baskarhafriyat_website.Controllers
{
    [ApiController]
    [Route("api/health")]
    public class HealthController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        private readonly IConfiguration _configuration;

        public HealthController(ApplicationDbContext db, IConfiguration configuration)
        {
            _db = db;
            _configuration = configuration;
        }

        [HttpGet]
        public async Task<IActionResult> Get(CancellationToken cancellationToken)
        {
            var ready = await IsDatabaseReadyAsync(cancellationToken);
            if (!ready)
            {
                return StatusCode(503, new { status = "unhealthy" });
            }

            return Ok(new { status = "ok", time = DateTime.UtcNow });
        }

        [HttpGet("ready")]
        public async Task<IActionResult> Ready(CancellationToken cancellationToken)
        {
            var ready = await IsDatabaseReadyAsync(cancellationToken);
            if (!ready)
            {
                return StatusCode(503, new { status = "unhealthy" });
            }

            return Ok(new { status = "ok", time = DateTime.UtcNow });
        }

        [HttpGet("live")]
        public IActionResult Live()
        {
            return Ok(new { status = "ok", time = DateTime.UtcNow });
        }

        [HttpGet("security")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public IActionResult Security()
        {
            var jwtConfigured = !string.IsNullOrWhiteSpace(_configuration["Jwt:Key"]);
            var corsAllowlist = _configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? Array.Empty<string>();
            var mediaProvider = _configuration["MediaStorage:Provider"] ?? string.Empty;

            return Ok(new
            {
                status = "ok",
                jwtConfigured,
                corsAllowlistCount = corsAllowlist.Length,
                mediaProvider
            });
        }

        private async Task<bool> IsDatabaseReadyAsync(CancellationToken cancellationToken)
        {
            try
            {
                return await _db.Database.CanConnectAsync(cancellationToken);
            }
            catch
            {
                return false;
            }
        }
    }
}
