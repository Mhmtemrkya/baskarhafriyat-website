using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class AboutStory
    {
        public Guid Id { get; set; }

        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Paragraph1 { get; set; } = string.Empty;

        [Required]
        public string Paragraph2 { get; set; } = string.Empty;

        [Required]
        public string Paragraph3 { get; set; } = string.Empty;

        [Required]
        public string Image { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
