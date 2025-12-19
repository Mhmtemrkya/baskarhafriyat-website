using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class Service
    {
        public Guid Id { get; set; }

        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [Required]
        public List<string> Features { get; set; } = new();

        [Required]
        public string Image { get; set; } = string.Empty;

        [Required]
        public string Icon { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public int Order { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
