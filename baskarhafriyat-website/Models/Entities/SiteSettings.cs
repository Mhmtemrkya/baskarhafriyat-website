using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class SiteSettings
    {
        public Guid Id { get; set; }

        [Required]
        public string SiteName { get; set; } = string.Empty;

        [Required]
        public string SiteTagline { get; set; } = string.Empty;

        [Required]
        public string SiteEmail { get; set; } = string.Empty;

        [Required]
        public string SitePhone { get; set; } = string.Empty;

        [Required]
        public string SiteAddress { get; set; } = string.Empty;

        [Required]
        public string Logo { get; set; } = string.Empty;

        [Required]
        public string Favicon { get; set; } = string.Empty;

        [Required]
        public string FooterText { get; set; } = string.Empty;

        [Required]
        public string WorkingHours { get; set; } = string.Empty;

        [Required]
        public string WhatsappNumber { get; set; } = string.Empty;

        public string GoogleMapsEmbed { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
