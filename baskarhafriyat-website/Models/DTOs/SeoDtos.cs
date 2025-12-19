using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.DTOs
{
    public sealed class SeoPageSeoDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Keywords { get; set; } = string.Empty;
        public string OgImage { get; set; } = string.Empty;
        public string OgTitle { get; set; } = string.Empty;
        public string OgDescription { get; set; } = string.Empty;
        public string Canonical { get; set; } = string.Empty;
    }

    public sealed class SeoPageDto
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Path { get; set; } = string.Empty;
        public SeoPageSeoDto Seo { get; set; } = new();
        public DateTime UpdatedAt { get; set; }
    }

    public sealed class UpsertSeoPageRequest
    {
        [Required]
        public string Name { get; set; } = string.Empty;

        [Required]
        public string Path { get; set; } = string.Empty;

        [Required]
        public SeoPageSeoDto Seo { get; set; } = new();
    }

    public sealed class SeoGeneralSettingsDto
    {
        public string SiteName { get; set; } = string.Empty;
        public string SiteUrl { get; set; } = string.Empty;
        public string DefaultLanguage { get; set; } = string.Empty;
        public string Favicon { get; set; } = string.Empty;
        public string Robots { get; set; } = string.Empty;
        public string GoogleAnalyticsId { get; set; } = string.Empty;
        public string GoogleVerification { get; set; } = string.Empty;
        public string BingVerification { get; set; } = string.Empty;
        public string TwitterHandle { get; set; } = string.Empty;
        public string FacebookAppId { get; set; } = string.Empty;
    }
}
