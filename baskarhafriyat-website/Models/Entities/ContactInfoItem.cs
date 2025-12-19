using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class ContactInfoItem
    {
        public Guid Id { get; set; }

        [Required]
        public string Icon { get; set; } = string.Empty;

        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public List<string> Details { get; set; } = new();

        public string? Link { get; set; }

        public bool IsActive { get; set; } = true;

        public int Order { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
