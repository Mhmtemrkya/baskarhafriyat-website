using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class GallerySettings
    {
        public Guid Id { get; set; }

        [MaxLength(200)]
        public string Title { get; set; } = "Galerimiz";

        [MaxLength(500)]
        public string Subtitle { get; set; } = "Projelerimizden kareler";

        [MaxLength(2000)]
        public string? Description { get; set; }

        [MaxLength(2048)]
        public string? BackgroundImage { get; set; }

        public int ItemsPerPage { get; set; } = 12;

        public bool ShowCategories { get; set; } = true;

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
