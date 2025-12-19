using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class ContactFormField
    {
        public Guid Id { get; set; }

        [Required]
        public string Label { get; set; } = string.Empty;

        [Required]
        public string Type { get; set; } = string.Empty;

        public bool Required { get; set; }

        public string? Placeholder { get; set; }

        public List<string> Options { get; set; } = new();

        public bool IsActive { get; set; } = true;

        public int Order { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
