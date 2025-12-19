using System.Text;
using System.Xml.Linq;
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
    [Route("api/seo")]
    public class SeoController : ControllerBase
    {
        private readonly ApplicationDbContext _db;

        public SeoController(ApplicationDbContext db)
        {
            _db = db;
        }

        [HttpGet("pages")]
        [AllowAnonymous]
        public async Task<ActionResult<IReadOnlyList<SeoPageDto>>> GetPages(CancellationToken cancellationToken)
        {
            var entities = await _db.SeoPages
                .AsNoTracking()
                .OrderBy(x => x.Path)
                .ThenBy(x => x.Id)
                .ToListAsync(cancellationToken);

            var pages = entities.Select(MapToDto).ToList();

            return Ok(pages);
        }

        [HttpGet("pages/{pageId}")]
        [AllowAnonymous]
        public async Task<ActionResult<SeoPageDto>> GetPage(string pageId, CancellationToken cancellationToken)
        {
            var entity = await _db.SeoPages.AsNoTracking().FirstOrDefaultAsync(x => x.Id == pageId, cancellationToken);
            if (entity == null)
            {
                return NotFound();
            }

            return Ok(MapToDto(entity));
        }

        [HttpPut("pages/{pageId}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<SeoPageDto>> UpsertPage(string pageId, [FromBody] UpsertSeoPageRequest request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;

            var entity = await _db.SeoPages.FirstOrDefaultAsync(x => x.Id == pageId, cancellationToken);
            if (entity == null)
            {
                entity = new SeoPage
                {
                    Id = pageId,
                    CreatedAt = now
                };

                _db.SeoPages.Add(entity);
            }

            entity.Name = request.Name;
            entity.Path = request.Path;
            entity.Title = request.Seo.Title;
            entity.Description = request.Seo.Description;
            entity.Keywords = request.Seo.Keywords;
            entity.OgImage = request.Seo.OgImage;
            entity.OgTitle = request.Seo.OgTitle;
            entity.OgDescription = request.Seo.OgDescription;
            entity.Canonical = request.Seo.Canonical;
            entity.UpdatedAt = now;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(MapToDto(entity));
        }

        [HttpGet("general")]
        [AllowAnonymous]
        public async Task<ActionResult<SeoGeneralSettingsDto>> GetGeneral(CancellationToken cancellationToken)
        {
            var entity = await _db.SeoGeneralSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
            if (entity == null)
            {
                return Ok(new SeoGeneralSettingsDto());
            }

            return Ok(MapToDto(entity));
        }

        [HttpPut("general")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
        public async Task<ActionResult<SeoGeneralSettingsDto>> UpsertGeneral([FromBody] SeoGeneralSettingsDto request, CancellationToken cancellationToken)
        {
            var now = DateTime.UtcNow;

            var entity = await _db.SeoGeneralSettings.FirstOrDefaultAsync(cancellationToken);
            if (entity == null)
            {
                entity = new SeoGeneralSettings
                {
                    Id = Guid.NewGuid(),
                    CreatedAt = now
                };

                _db.SeoGeneralSettings.Add(entity);
            }

            entity.SiteName = request.SiteName;
            entity.SiteUrl = request.SiteUrl;
            entity.DefaultLanguage = request.DefaultLanguage;
            entity.Favicon = request.Favicon;
            entity.Robots = request.Robots;
            entity.GoogleAnalyticsId = request.GoogleAnalyticsId;
            entity.GoogleVerification = request.GoogleVerification;
            entity.BingVerification = request.BingVerification;
            entity.TwitterHandle = request.TwitterHandle;
            entity.FacebookAppId = request.FacebookAppId;
            entity.UpdatedAt = now;

            await _db.SaveChangesAsync(cancellationToken);

            return Ok(request);
        }

        [HttpGet("sitemap.xml")]
        [AllowAnonymous]
        public async Task<IActionResult> Sitemap(CancellationToken cancellationToken)
        {
            var settings = await _db.SeoGeneralSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);

            var siteUrl = settings?.SiteUrl;
            if (string.IsNullOrWhiteSpace(siteUrl))
            {
                siteUrl = $"{Request.Scheme}://{Request.Host}";
            }

            siteUrl = siteUrl.TrimEnd('/');

            var pages = await _db.SeoPages
                .AsNoTracking()
                .OrderBy(x => x.Path)
                .ThenBy(x => x.Id)
                .ToListAsync(cancellationToken);

            var urls = new List<(string Loc, DateTime LastModified)>();

            foreach (var page in pages)
            {
                var canonical = page.Canonical;
                if (string.IsNullOrWhiteSpace(canonical))
                {
                    var path = string.IsNullOrWhiteSpace(page.Path) ? "/" : page.Path;
                    canonical = path.StartsWith('/')
                        ? $"{siteUrl}{path}"
                        : $"{siteUrl}/{path}";
                }

                urls.Add((canonical, page.UpdatedAt == default ? page.CreatedAt : page.UpdatedAt));
            }

            if (urls.Count == 0)
            {
                urls.Add(($"{siteUrl}/", DateTime.UtcNow));
            }

            XNamespace ns = "http://www.sitemaps.org/schemas/sitemap/0.9";

            var doc = new XDocument(
                new XDeclaration("1.0", "utf-8", "yes"),
                new XElement(ns + "urlset",
                    urls.Select(x =>
                        new XElement(ns + "url",
                            new XElement(ns + "loc", x.Loc),
                            new XElement(ns + "lastmod", x.LastModified.ToString("yyyy-MM-dd"))))));

            return Content(doc.ToString(), "application/xml", Encoding.UTF8);
        }

        [HttpGet("robots.txt")]
        [AllowAnonymous]
        public async Task<IActionResult> Robots(CancellationToken cancellationToken)
        {
            var settings = await _db.SeoGeneralSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);

            var siteUrl = settings?.SiteUrl;
            if (string.IsNullOrWhiteSpace(siteUrl))
            {
                siteUrl = $"{Request.Scheme}://{Request.Host}";
            }

            siteUrl = siteUrl.TrimEnd('/');

            var allowAll = settings?.Robots?.Contains("noindex", StringComparison.OrdinalIgnoreCase) != true;

            var sb = new StringBuilder();
            sb.AppendLine("User-agent: *");
            sb.AppendLine(allowAll ? "Allow: /" : "Disallow: /");
            sb.AppendLine($"Sitemap: {siteUrl}/api/seo/sitemap.xml");

            return Content(sb.ToString(), "text/plain", Encoding.UTF8);
        }

        private static SeoPageDto MapToDto(SeoPage entity)
        {
            return new SeoPageDto
            {
                Id = entity.Id,
                Name = entity.Name,
                Path = entity.Path,
                Seo = new SeoPageSeoDto
                {
                    Title = entity.Title,
                    Description = entity.Description,
                    Keywords = entity.Keywords,
                    OgImage = entity.OgImage,
                    OgTitle = entity.OgTitle,
                    OgDescription = entity.OgDescription,
                    Canonical = entity.Canonical
                },
                UpdatedAt = entity.UpdatedAt
            };
        }

        private static SeoGeneralSettingsDto MapToDto(SeoGeneralSettings entity)
        {
            return new SeoGeneralSettingsDto
            {
                SiteName = entity.SiteName,
                SiteUrl = entity.SiteUrl,
                DefaultLanguage = entity.DefaultLanguage,
                Favicon = entity.Favicon,
                Robots = entity.Robots,
                GoogleAnalyticsId = entity.GoogleAnalyticsId,
                GoogleVerification = entity.GoogleVerification,
                BingVerification = entity.BingVerification,
                TwitterHandle = entity.TwitterHandle,
                FacebookAppId = entity.FacebookAppId
            };
        }
    }
}
