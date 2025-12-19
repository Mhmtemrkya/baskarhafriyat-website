using baskarhafriyat_website.Data;
using baskarhafriyat_website.Models.DTOs;
using baskarhafriyat_website.Models.Entities;
using baskarhafriyat_website.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Formats.Webp;
using SixLabors.ImageSharp.Processing;

namespace baskarhafriyat_website.Controllers
{
    [ApiController]
    [Route("api/media")]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
    public class MediaController : ControllerBase
    {
        private const int ThumbnailMaxSize = 320;
        private const int MediumMaxSize = 800;
        private const int LargeMaxSize = 1600;
        private const int MaxImageDimension = 8000;

        private enum ImageSignatureType
        {
            Unknown,
            Jpeg,
            Png,
            Gif,
            Webp
        }

        private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase)
        {
            ".jpg",
            ".jpeg",
            ".png",
            ".webp",
            ".gif",
            ".ico",
            ".svg"
        };

        private static readonly HashSet<string> AllowedContentTypes = new(StringComparer.OrdinalIgnoreCase)
        {
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif",
            "image/x-icon",
            "image/vnd.microsoft.icon",
            "image/svg+xml"
        };

        private readonly ApplicationDbContext _db;
        private readonly IMediaStorageService _storage;

        public MediaController(ApplicationDbContext db, IMediaStorageService storage)
        {
            _db = db;
            _storage = storage;
        }

        [HttpPost("upload")]
        [RequestSizeLimit(10_000_000)]
        public async Task<ActionResult<MediaUploadResponse>> Upload([FromForm] IFormFile file, CancellationToken cancellationToken)
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new { error = "File is required" });
            }

            var ext = Path.GetExtension(file.FileName);
            if (string.IsNullOrWhiteSpace(ext) || !AllowedExtensions.Contains(ext))
            {
                return BadRequest(new { error = "Unsupported file extension" });
            }

            if (string.IsNullOrWhiteSpace(file.ContentType) || !AllowedContentTypes.Contains(file.ContentType))
            {
                return BadRequest(new { error = "Only image uploads are supported" });
            }

            // Skip signature check for ico and svg files
            var skipSignatureCheck = ext.Equals(".ico", StringComparison.OrdinalIgnoreCase) || 
                                     ext.Equals(".svg", StringComparison.OrdinalIgnoreCase);
            
            ImageSignatureType signature = ImageSignatureType.Unknown;
            if (!skipSignatureCheck)
            {
                signature = await DetectImageSignatureAsync(file, cancellationToken);
                if (signature == ImageSignatureType.Unknown)
                {
                    return BadRequest(new { error = "Invalid image file" });
                }
            }

            var now = DateTime.UtcNow;
            var baseName = $"{Guid.NewGuid():N}";

            string storedFileName;
            string contentType;
            long sizeBytes;
            string? thumbnailUrl = null;
            string? mediumUrl = null;

            var baseUrl = $"{Request.Scheme}://{Request.Host}";

            // Handle ico and svg files directly without conversion
            if (skipSignatureCheck)
            {
                storedFileName = $"{baseName}{ext}";
                var icoSvgRelativePath = $"uploads/{storedFileName}";
                
                await using (var stream = file.OpenReadStream())
                {
                    await _storage.SaveAsync(icoSvgRelativePath, stream, file.ContentType, cancellationToken);
                }

                contentType = file.ContentType;
                sizeBytes = file.Length;

                var icoSvgUrl = _storage.GetPublicUrl(icoSvgRelativePath, baseUrl);

                var icoSvgEntity = new MediaFile
                {
                    Id = Guid.NewGuid(),
                    OriginalFileName = file.FileName,
                    StoredFileName = storedFileName,
                    ContentType = contentType,
                    SizeBytes = sizeBytes,
                    RelativePath = icoSvgRelativePath,
                    Url = icoSvgUrl,
                    CreatedAt = now
                };

                _db.MediaFiles.Add(icoSvgEntity);
                await _db.SaveChangesAsync(cancellationToken);

                return Ok(new MediaUploadResponse
                {
                    Id = icoSvgEntity.Id,
                    Url = icoSvgEntity.Url,
                    ThumbnailUrl = null,
                    MediumUrl = null,
                    FileName = icoSvgEntity.OriginalFileName,
                    ContentType = icoSvgEntity.ContentType,
                    SizeBytes = icoSvgEntity.SizeBytes,
                    CreatedAt = icoSvgEntity.CreatedAt
                });
            }
            else if (signature == ImageSignatureType.Gif)
            {
                storedFileName = $"{baseName}.gif";

                var gifRelativePath = $"uploads/{storedFileName}";
                await using (var stream = file.OpenReadStream())
                {
                    await _storage.SaveAsync(gifRelativePath, stream, "image/gif", cancellationToken);
                }

                contentType = "image/gif";
                sizeBytes = file.Length;

                thumbnailUrl = null;
                mediumUrl = null;
            }
            else
            {
                storedFileName = $"{baseName}.webp";
                var mediumFileName = $"{baseName}_medium.webp";
                var thumbFileName = $"{baseName}_thumb.webp";

                var largeRelativePath = $"uploads/{storedFileName}";
                var mediumRelativePath = $"uploads/{mediumFileName}";
                var thumbRelativePath = $"uploads/{thumbFileName}";

                await using (var inputStream = file.OpenReadStream())
                using (var image = await Image.LoadAsync(inputStream, cancellationToken))
                {
                    image.Mutate(x => x.AutoOrient());
                    image.Metadata.ExifProfile = null;

                    if (image.Width > MaxImageDimension || image.Height > MaxImageDimension)
                    {
                        return BadRequest(new { error = "Image dimensions are too large" });
                    }

                    sizeBytes = await SaveWebpVariantAsync(image, _storage, largeRelativePath, LargeMaxSize, quality: 85, cancellationToken);
                    await SaveWebpVariantAsync(image, _storage, mediumRelativePath, MediumMaxSize, quality: 80, cancellationToken);
                    await SaveWebpVariantAsync(image, _storage, thumbRelativePath, ThumbnailMaxSize, quality: 75, cancellationToken);
                }

                contentType = "image/webp";

                thumbnailUrl = _storage.GetPublicUrl(thumbRelativePath, baseUrl);
                mediumUrl = _storage.GetPublicUrl(mediumRelativePath, baseUrl);
            }

            var relativePath = $"uploads/{storedFileName}";
            var url = _storage.GetPublicUrl(relativePath, baseUrl);

            var entity = new MediaFile
            {
                Id = Guid.NewGuid(),
                OriginalFileName = file.FileName,
                StoredFileName = storedFileName,
                ContentType = contentType,
                SizeBytes = sizeBytes,
                RelativePath = relativePath,
                Url = url,
                CreatedAt = now
            };

            _db.MediaFiles.Add(entity);
            await _db.SaveChangesAsync(cancellationToken);

            return Ok(new MediaUploadResponse
            {
                Id = entity.Id,
                Url = entity.Url,
                ThumbnailUrl = thumbnailUrl,
                MediumUrl = mediumUrl,
                FileName = entity.OriginalFileName,
                ContentType = entity.ContentType,
                SizeBytes = entity.SizeBytes,
                CreatedAt = entity.CreatedAt
            });
        }

        [HttpGet("list")]
        public async Task<ActionResult<IReadOnlyList<MediaListItem>>> List(CancellationToken cancellationToken)
        {
            var entities = await _db.MediaFiles
                .AsNoTracking()
                .OrderByDescending(x => x.CreatedAt)
                .Take(200)
                .ToListAsync(cancellationToken);

            var items = entities
                .Select(x => new MediaListItem
                {
                    Id = x.Id,
                    Url = x.Url,
                    ThumbnailUrl = BuildVariantUrl(x, "thumb"),
                    MediumUrl = BuildVariantUrl(x, "medium"),
                    OriginalFileName = x.OriginalFileName,
                    ContentType = x.ContentType,
                    SizeBytes = x.SizeBytes,
                    CreatedAt = x.CreatedAt
                })
                .ToList();

            return Ok(items);
        }

        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
        {
            var entity = await _db.MediaFiles.FirstOrDefaultAsync(x => x.Id == id, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            _db.MediaFiles.Remove(entity);
            await _db.SaveChangesAsync(cancellationToken);

            await _storage.DeleteAsync(entity.RelativePath, cancellationToken);

            if (entity.StoredFileName.EndsWith(".webp", StringComparison.OrdinalIgnoreCase))
            {
                var baseName = Path.GetFileNameWithoutExtension(entity.StoredFileName);
                await _storage.DeleteAsync($"uploads/{baseName}_thumb.webp", cancellationToken);
                await _storage.DeleteAsync($"uploads/{baseName}_medium.webp", cancellationToken);
            }

            return NoContent();
        }

        private string? BuildVariantUrl(MediaFile entity, string variant)
        {
            if (!entity.StoredFileName.EndsWith(".webp", StringComparison.OrdinalIgnoreCase))
            {
                return null;
            }

            var baseUrl = $"{Request.Scheme}://{Request.Host}";
            var baseName = Path.GetFileNameWithoutExtension(entity.StoredFileName);
            var fileName = $"{baseName}_{variant}.webp";
            return _storage.GetPublicUrl($"uploads/{fileName}", baseUrl);
        }

        private static async Task<long> SaveWebpVariantAsync(Image image, IMediaStorageService storage, string relativePath, int maxSize, int quality, CancellationToken cancellationToken)
        {
            var shouldResize = image.Width > maxSize || image.Height > maxSize;

            using var clone = shouldResize
                ? image.Clone(ctx => ctx.Resize(new ResizeOptions
                {
                    Mode = ResizeMode.Max,
                    Size = new Size(maxSize, maxSize)
                }))
                : image.Clone(_ => { });

            clone.Metadata.ExifProfile = null;

            var encoder = new WebpEncoder
            {
                Quality = quality
            };

            await using var ms = new MemoryStream();
            await clone.SaveAsync(ms, encoder, cancellationToken);
            ms.Position = 0;

            await storage.SaveAsync(relativePath, ms, "image/webp", cancellationToken);

            return ms.Length;
        }

        private static async Task<ImageSignatureType> DetectImageSignatureAsync(IFormFile file, CancellationToken cancellationToken)
        {
            var header = new byte[12];

            await using var stream = file.OpenReadStream();
            var read = await stream.ReadAsync(header.AsMemory(0, header.Length), cancellationToken);

            if (read >= 12
                && header[0] == (byte)'R'
                && header[1] == (byte)'I'
                && header[2] == (byte)'F'
                && header[3] == (byte)'F'
                && header[8] == (byte)'W'
                && header[9] == (byte)'E'
                && header[10] == (byte)'B'
                && header[11] == (byte)'P')
            {
                return ImageSignatureType.Webp;
            }

            if (read >= 8
                && header[0] == 0x89
                && header[1] == 0x50
                && header[2] == 0x4E
                && header[3] == 0x47
                && header[4] == 0x0D
                && header[5] == 0x0A
                && header[6] == 0x1A
                && header[7] == 0x0A)
            {
                return ImageSignatureType.Png;
            }

            if (read >= 6
                && header[0] == (byte)'G'
                && header[1] == (byte)'I'
                && header[2] == (byte)'F'
                && header[3] == (byte)'8'
                && (header[4] == (byte)'7' || header[4] == (byte)'9')
                && header[5] == (byte)'a')
            {
                return ImageSignatureType.Gif;
            }

            if (read >= 3
                && header[0] == 0xFF
                && header[1] == 0xD8
                && header[2] == 0xFF)
            {
                return ImageSignatureType.Jpeg;
            }

            return ImageSignatureType.Unknown;
        }
    }
}
