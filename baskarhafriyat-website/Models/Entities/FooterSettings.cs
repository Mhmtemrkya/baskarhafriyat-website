using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class FooterSettings
    {
        public Guid Id { get; set; }

        [Required]
        public string CompanyDescription { get; set; } = string.Empty;

        [Required]
        public string CopyrightText { get; set; } = string.Empty;

        [Required]
        public string PrivacyLink { get; set; } = string.Empty;

        [Required]
        public string TermsLink { get; set; } = string.Empty;

        public string? PrivacyContent { get; set; }

        public string? TermsContent { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
