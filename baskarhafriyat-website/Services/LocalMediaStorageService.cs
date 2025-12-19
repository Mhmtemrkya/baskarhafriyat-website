using baskarhafriyat_website.Options;
using Microsoft.Extensions.Options;

namespace baskarhafriyat_website.Services
{
    public sealed class LocalMediaStorageService : IMediaStorageService
    {
        private readonly IWebHostEnvironment _environment;
        private readonly MediaStorageOptions _options;

        public LocalMediaStorageService(IWebHostEnvironment environment, IOptions<MediaStorageOptions> options)
        {
            _environment = environment;
            _options = options.Value;
        }

        public async Task SaveAsync(string relativePath, Stream content, string contentType, CancellationToken cancellationToken)
        {
            var wwwroot = _environment.WebRootPath;
            if (string.IsNullOrWhiteSpace(wwwroot))
            {
                wwwroot = Path.Combine(_environment.ContentRootPath, "wwwroot");
            }

            if (string.IsNullOrWhiteSpace(relativePath))
            {
                throw new ArgumentException("relativePath is required", nameof(relativePath));
            }

            if (relativePath.Contains("..", StringComparison.Ordinal))
            {
                throw new InvalidOperationException("Invalid relativePath");
            }

            var sanitized = relativePath.Replace('/', Path.DirectorySeparatorChar).TrimStart(Path.DirectorySeparatorChar);

            var wwwrootFullPath = Path.GetFullPath(wwwroot);
            var physicalPath = Path.GetFullPath(Path.Combine(wwwrootFullPath, sanitized));

            if (!physicalPath.StartsWith(wwwrootFullPath, StringComparison.OrdinalIgnoreCase))
            {
                throw new InvalidOperationException("Invalid relativePath");
            }

            var directory = Path.GetDirectoryName(physicalPath);
            if (!string.IsNullOrWhiteSpace(directory))
            {
                Directory.CreateDirectory(directory);
            }

            await using var fileStream = File.Create(physicalPath);
            await content.CopyToAsync(fileStream, cancellationToken);
        }

        public Task DeleteAsync(string relativePath, CancellationToken cancellationToken)
        {
            var wwwroot = _environment.WebRootPath;
            if (string.IsNullOrWhiteSpace(wwwroot))
            {
                wwwroot = Path.Combine(_environment.ContentRootPath, "wwwroot");
            }

            if (string.IsNullOrWhiteSpace(relativePath))
            {
                return Task.CompletedTask;
            }

            if (relativePath.Contains("..", StringComparison.Ordinal))
            {
                return Task.CompletedTask;
            }

            var sanitized = relativePath.Replace('/', Path.DirectorySeparatorChar).TrimStart(Path.DirectorySeparatorChar);

            var wwwrootFullPath = Path.GetFullPath(wwwroot);
            var physicalPath = Path.GetFullPath(Path.Combine(wwwrootFullPath, sanitized));

            if (!physicalPath.StartsWith(wwwrootFullPath, StringComparison.OrdinalIgnoreCase))
            {
                return Task.CompletedTask;
            }

            if (File.Exists(physicalPath))
            {
                File.Delete(physicalPath);
            }

            return Task.CompletedTask;
        }

        public string GetPublicUrl(string relativePath, string baseUrl)
        {
            var root = string.IsNullOrWhiteSpace(_options.PublicBaseUrl) ? baseUrl : _options.PublicBaseUrl;
            return $"{root!.TrimEnd('/')}/{relativePath.TrimStart('/')}";
        }
    }
}
