using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using baskarhafriyat_website.Data;
using baskarhafriyat_website.Models.DTOs;
using baskarhafriyat_website.Models.Entities;
using baskarhafriyat_website.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace baskarhafriyat_website.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly SignInManager<ApplicationUser> _signInManager;
        private readonly ITokenService _tokenService;
        private readonly ApplicationDbContext _db;

        public AuthController(
            UserManager<ApplicationUser> userManager,
            SignInManager<ApplicationUser> signInManager,
            ITokenService tokenService,
            ApplicationDbContext db)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _tokenService = tokenService;
            _db = db;
        }

        [HttpPost("login")]
        [EnableRateLimiting("login")]
        public async Task<ActionResult<TokenResponse>> Login([FromBody] LoginRequest request, CancellationToken cancellationToken)
        {
            var user = await _userManager.FindByEmailAsync(request.Email);
            if (user == null)
            {
                await LogFailedLoginAsync(request.Email, cancellationToken);
                return Unauthorized(new { error = "Invalid credentials" });
            }

            var signInResult = await _signInManager.CheckPasswordSignInAsync(user, request.Password, lockoutOnFailure: true);
            if (!signInResult.Succeeded)
            {
                await LogFailedLoginAsync(request.Email, cancellationToken);
                return Unauthorized(new { error = "Invalid credentials" });
            }

            var roles = await _userManager.GetRolesAsync(user);
            if (!roles.Contains("Admin") && !roles.Contains("SuperAdmin"))
            {
                return Forbid();
            }

            var tokens = await _tokenService.CreateTokensAsync(user, GetIpAddress(), cancellationToken);

            var accessCookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = Request.IsHttps,
                SameSite = SameSiteMode.Lax,
                Path = "/",
                Expires = new DateTimeOffset(tokens.AccessTokenExpiresAt)
            };

            Response.Cookies.Append("bh_admin_access_token", tokens.AccessToken, accessCookieOptions);

            var refreshCookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = Request.IsHttps,
                SameSite = SameSiteMode.Lax,
                Path = "/",
                Expires = new DateTimeOffset(tokens.RefreshTokenExpiresAt)
            };

            Response.Cookies.Append("bh_admin_refresh_token", tokens.RefreshToken, refreshCookieOptions);

            return Ok(tokens);
        }

        private async Task LogFailedLoginAsync(string? email, CancellationToken cancellationToken)
        {
            try
            {
                var ip = GetIpAddress();
                var now = DateTime.UtcNow;

                var safeEmail = string.IsNullOrWhiteSpace(email) ? "(empty)" : email.Trim();
                safeEmail = safeEmail.Replace("\r", " ").Replace("\n", " ");

                var safeIp = string.IsNullOrWhiteSpace(ip) ? "unknown" : ip.Trim();
                safeIp = safeIp.Replace("\r", " ").Replace("\n", " ");

                _db.Notifications.Add(new Notification
                {
                    Id = Guid.NewGuid(),
                    Type = "security",
                    Title = "Başarısız giriş denemesi",
                    Message = $"Email: {safeEmail}, IP: {safeIp}",
                    IsRead = false,
                    CreatedAt = now
                });

                await _db.SaveChangesAsync(cancellationToken);
            }
            catch
            {
            }
        }

        [Authorize]
        [HttpPost("logout")]
        public async Task<IActionResult> Logout([FromBody] LogoutRequest request, CancellationToken cancellationToken)
        {
            var bearerToken = GetBearerToken();
            if (!string.IsNullOrWhiteSpace(bearerToken))
            {
                try
                {
                    var jwt = new JwtSecurityTokenHandler().ReadJwtToken(bearerToken);
                    if (!string.IsNullOrWhiteSpace(jwt.Id))
                    {
                        await _tokenService.BlacklistAccessTokenAsync(jwt.Id, jwt.ValidTo, cancellationToken);
                    }
                }
                catch
                {
                }
            }

            var refreshToken = request.RefreshToken;
            if (string.IsNullOrWhiteSpace(refreshToken)
                && Request.Cookies.TryGetValue("bh_admin_refresh_token", out var refreshCookie)
                && !string.IsNullOrWhiteSpace(refreshCookie))
            {
                refreshToken = refreshCookie;
            }

            if (!string.IsNullOrWhiteSpace(refreshToken))
            {
                await _tokenService.RevokeRefreshTokenAsync(refreshToken, GetIpAddress(), cancellationToken);
            }

            await _signInManager.SignOutAsync();

            Response.Cookies.Delete("bh_admin_access_token", new CookieOptions { Path = "/" });
            Response.Cookies.Delete("bh_admin_refresh_token", new CookieOptions { Path = "/" });
            return Ok();
        }

        [HttpPost("refresh-token")]
        public async Task<ActionResult<TokenResponse>> RefreshToken([FromBody] RefreshTokenRequest request, CancellationToken cancellationToken)
        {
            var refreshToken = request?.RefreshToken;
            if (string.IsNullOrWhiteSpace(refreshToken)
                && Request.Cookies.TryGetValue("bh_admin_refresh_token", out var refreshCookie)
                && !string.IsNullOrWhiteSpace(refreshCookie))
            {
                refreshToken = refreshCookie;
            }

            if (string.IsNullOrWhiteSpace(refreshToken))
            {
                return BadRequest(new { error = "Refresh token is required" });
            }

            var tokens = await _tokenService.RefreshTokensAsync(refreshToken, GetIpAddress(), cancellationToken);
            if (tokens == null)
            {
                return Unauthorized(new { error = "Invalid refresh token" });
            }

            var accessCookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = Request.IsHttps,
                SameSite = SameSiteMode.Lax,
                Path = "/",
                Expires = new DateTimeOffset(tokens.AccessTokenExpiresAt)
            };

            Response.Cookies.Append("bh_admin_access_token", tokens.AccessToken, accessCookieOptions);

            var refreshCookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = Request.IsHttps,
                SameSite = SameSiteMode.Lax,
                Path = "/",
                Expires = new DateTimeOffset(tokens.RefreshTokenExpiresAt)
            };

            Response.Cookies.Append("bh_admin_refresh_token", tokens.RefreshToken, refreshCookieOptions);

            return Ok(tokens);
        }

        [Authorize]
        [HttpPut("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            var user = await _userManager.GetUserAsync(User);
            if (user == null)
            {
                return Unauthorized();
            }

            var result = await _userManager.ChangePasswordAsync(user, request.CurrentPassword, request.NewPassword);
            if (!result.Succeeded)
            {
                return BadRequest(result.Errors.Select(e => new { e.Code, e.Description }));
            }

            return NoContent();
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<ActionResult<MeResponse>> Me()
        {
            // Don't rely solely on GetUserAsync(User) because claim mapping can differ
            // depending on JwtBearer settings. Resolve the user id from well-known claims.
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)
                ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);

            if (string.IsNullOrWhiteSpace(userId))
            {
                return Unauthorized();
            }

            var user = await _userManager.FindByIdAsync(userId);
            if (user == null)
            {
                return Unauthorized();
            }

            var roles = await _userManager.GetRolesAsync(user);

            return Ok(new MeResponse
            {
                Id = user.Id,
                Email = user.Email,
                UserName = user.UserName,
                Roles = roles.ToList()
            });
        }

        private string? GetIpAddress()
        {
            return HttpContext.Connection.RemoteIpAddress?.ToString();
        }

        private string? GetBearerToken()
        {
            if (!Request.Headers.TryGetValue("Authorization", out var values))
            {
                if (Request.Cookies.TryGetValue("bh_admin_access_token", out var cookieToken)
                    && !string.IsNullOrWhiteSpace(cookieToken))
                {
                    return cookieToken;
                }

                return null;
            }

            var value = values.ToString();
            if (value.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
            {
                return value["Bearer ".Length..].Trim();
            }

            if (Request.Cookies.TryGetValue("bh_admin_access_token", out var fallbackCookieToken)
                && !string.IsNullOrWhiteSpace(fallbackCookieToken))
            {
                return fallbackCookieToken;
            }

            return null;
        }
    }
}
