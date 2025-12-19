using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class ContactSettings
    {
        public Guid Id { get; set; }

        [Required]
        public string HeroTitle { get; set; } = string.Empty;

        [Required]
        public string HeroSubtitle { get; set; } = string.Empty;

        [Required]
        public string FormTitle { get; set; } = string.Empty;

        [Required]
        public string FormSubtitle { get; set; } = string.Empty;

        [Required]
        public string MapIframe { get; set; } = string.Empty;

        [Required]
        public string EmergencyTitle { get; set; } = string.Empty;

        [Required]
        public string EmergencyText { get; set; } = string.Empty;

        [Required]
        public string EmergencyPhone { get; set; } = string.Empty;

        [Required]
        public string WhatsappNumber { get; set; } = string.Empty;

        [Required]
        public string WhatsappMessage { get; set; } = string.Empty;

        public bool WhatsappEnabled { get; set; } = true;

        [MaxLength(2048)]
        public string? CtaBackgroundImage { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
