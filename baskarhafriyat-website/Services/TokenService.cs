using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using baskarhafriyat_website.Data;
using baskarhafriyat_website.Models.DTOs;
using baskarhafriyat_website.Models.Entities;
using baskarhafriyat_website.Options;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace baskarhafriyat_website.Services
{
    public sealed class TokenService : ITokenService
    {
        private readonly ApplicationDbContext _db;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly JwtOptions _jwtOptions;

        public TokenService(
            ApplicationDbContext db,
            UserManager<ApplicationUser> userManager,
            IOptions<JwtOptions> jwtOptions)
        {
            _db = db;
            _userManager = userManager;
            _jwtOptions = jwtOptions.Value;
        }

        public async Task<TokenResponse> CreateTokensAsync(ApplicationUser user, string? ipAddress, CancellationToken cancellationToken = default)
        {
            var now = DateTime.UtcNow;
            var accessTokenExpiresAt = now.AddMinutes(_jwtOptions.AccessTokenMinutes);
            var refreshTokenExpiresAt = now.AddDays(_jwtOptions.RefreshTokenDays);

            var (refreshToken, refreshTokenHash) = GenerateRefreshTokenPair();

            var refreshTokenEntity = new RefreshToken
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                TokenHash = refreshTokenHash,
                ExpiresAt = refreshTokenExpiresAt,
                CreatedAt = now,
                CreatedByIp = ipAddress
            };

            _db.RefreshTokens.Add(refreshTokenEntity);

            var accessToken = await GenerateAccessTokenAsync(user, accessTokenExpiresAt);

            await _db.SaveChangesAsync(cancellationToken);

            return new TokenResponse
            {
                AccessToken = accessToken,
                AccessTokenExpiresAt = accessTokenExpiresAt,
                RefreshToken = refreshToken,
                RefreshTokenExpiresAt = refreshTokenExpiresAt,
                TokenType = "Bearer"
            };
        }

        public async Task<TokenResponse?> RefreshTokensAsync(string refreshToken, string? ipAddress, CancellationToken cancellationToken = default)
        {
            var now = DateTime.UtcNow;
            var refreshTokenHash = HashToken(refreshToken);

            var existingToken = await _db.RefreshTokens
                .AsTracking()
                .FirstOrDefaultAsync(x => x.TokenHash == refreshTokenHash, cancellationToken);

            if (existingToken == null)
            {
                return null;
            }

            if (existingToken.IsRevoked)
            {
                return null;
            }

            if (existingToken.ExpiresAt <= now)
            {
                return null;
            }

            var user = await _userManager.FindByIdAsync(existingToken.UserId);
            if (user == null)
            {
                return null;
            }

            var accessTokenExpiresAt = now.AddMinutes(_jwtOptions.AccessTokenMinutes);
            var newRefreshTokenExpiresAt = now.AddDays(_jwtOptions.RefreshTokenDays);
            var (newRefreshToken, newRefreshTokenHash) = GenerateRefreshTokenPair();

            existingToken.RevokedAt = now;
            existingToken.RevokedByIp = ipAddress;
            existingToken.ReplacedByTokenHash = newRefreshTokenHash;

            _db.RefreshTokens.Add(new RefreshToken
            {
                Id = Guid.NewGuid(),
                UserId = user.Id,
                TokenHash = newRefreshTokenHash,
                ExpiresAt = newRefreshTokenExpiresAt,
                CreatedAt = now,
                CreatedByIp = ipAddress
            });

            var accessToken = await GenerateAccessTokenAsync(user, accessTokenExpiresAt);

            await _db.SaveChangesAsync(cancellationToken);

            return new TokenResponse
            {
                AccessToken = accessToken,
                AccessTokenExpiresAt = accessTokenExpiresAt,
                RefreshToken = newRefreshToken,
                RefreshTokenExpiresAt = newRefreshTokenExpiresAt,
                TokenType = "Bearer"
            };
        }

        public async Task RevokeRefreshTokenAsync(string refreshToken, string? ipAddress, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(refreshToken))
            {
                return;
            }

            var refreshTokenHash = HashToken(refreshToken);
            var existingToken = await _db.RefreshTokens
                .AsTracking()
                .FirstOrDefaultAsync(x => x.TokenHash == refreshTokenHash, cancellationToken);

            if (existingToken == null)
            {
                return;
            }

            if (existingToken.IsRevoked)
            {
                return;
            }

            existingToken.RevokedAt = DateTime.UtcNow;
            existingToken.RevokedByIp = ipAddress;

            await _db.SaveChangesAsync(cancellationToken);
        }

        public async Task BlacklistAccessTokenAsync(string jti, DateTime expiresAt, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(jti))
            {
                return;
            }

            var now = DateTime.UtcNow;

            var exists = await _db.TokenBlacklistEntries
                .AnyAsync(x => x.Jti == jti && x.ExpiresAt > now, cancellationToken);

            if (exists)
            {
                return;
            }

            _db.TokenBlacklistEntries.Add(new TokenBlacklistEntry
            {
                Id = Guid.NewGuid(),
                Jti = jti,
                ExpiresAt = expiresAt,
                CreatedAt = now
            });

            await _db.SaveChangesAsync(cancellationToken);
        }

        public async Task<bool> IsTokenBlacklistedAsync(string jti, CancellationToken cancellationToken = default)
        {
            var now = DateTime.UtcNow;
            return await _db.TokenBlacklistEntries
                .AsNoTracking()
                .AnyAsync(x => x.Jti == jti && x.ExpiresAt > now, cancellationToken);
        }

        private async Task<string> GenerateAccessTokenAsync(ApplicationUser user, DateTime expiresAt)
        {
            if (string.IsNullOrWhiteSpace(_jwtOptions.Key))
            {
                throw new InvalidOperationException("Jwt:Key is not configured.");
            }

            var roles = await _userManager.GetRolesAsync(user);

            var claims = new List<Claim>
            {
                new(JwtRegisteredClaimNames.Sub, user.Id),
                new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new(ClaimTypes.NameIdentifier, user.Id),
                new(ClaimTypes.Name, user.UserName ?? user.Email ?? user.Id)
            };

            if (!string.IsNullOrWhiteSpace(user.Email))
            {
                claims.Add(new Claim(JwtRegisteredClaimNames.Email, user.Email));
            }

            foreach (var role in roles)
            {
                claims.Add(new Claim("role", role));
            }

            var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtOptions.Key));
            var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _jwtOptions.Issuer,
                audience: _jwtOptions.Audience,
                claims: claims,
                notBefore: DateTime.UtcNow,
                expires: expiresAt,
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private static (string token, string tokenHash) GenerateRefreshTokenPair()
        {
            var bytes = RandomNumberGenerator.GetBytes(64);
            var token = Convert.ToBase64String(bytes);
            var tokenHash = HashToken(token);
            return (token, tokenHash);
        }

        private static string HashToken(string token)
        {
            var bytes = Encoding.UTF8.GetBytes(token);
            var hashBytes = SHA256.HashData(bytes);
            return Convert.ToHexString(hashBytes).ToLowerInvariant();
        }
    }
}
