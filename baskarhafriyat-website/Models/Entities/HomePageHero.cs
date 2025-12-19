using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class HomePageHero
    {
        public Guid Id { get; set; }

        [Required]
        public string Title1 { get; set; } = string.Empty;

        [Required]
        public string Title2 { get; set; } = string.Empty;

        [Required]
        public string Subtitle { get; set; } = string.Empty;

        [Required]
        public string Badge { get; set; } = string.Empty;

        [Required]
        public string BackgroundImage { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
