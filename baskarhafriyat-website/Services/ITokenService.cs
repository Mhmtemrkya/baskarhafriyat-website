using baskarhafriyat_website.Models.DTOs;
using baskarhafriyat_website.Models.Entities;

namespace baskarhafriyat_website.Services
{
    public interface ITokenService
    {
        Task<TokenResponse> CreateTokensAsync(ApplicationUser user, string? ipAddress, CancellationToken cancellationToken = default);

        Task<TokenResponse?> RefreshTokensAsync(string refreshToken, string? ipAddress, CancellationToken cancellationToken = default);

        Task RevokeRefreshTokenAsync(string refreshToken, string? ipAddress, CancellationToken cancellationToken = default);

        Task BlacklistAccessTokenAsync(string jti, DateTime expiresAt, CancellationToken cancellationToken = default);

        Task<bool> IsTokenBlacklistedAsync(string jti, CancellationToken cancellationToken = default);
    }
}
