namespace baskarhafriyat_website.Models.Entities
{
    public class SeoGeneralSettings
    {
        public Guid Id { get; set; }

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

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
