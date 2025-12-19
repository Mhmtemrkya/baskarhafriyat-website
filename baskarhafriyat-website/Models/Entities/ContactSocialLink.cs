using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class ContactSocialLink
    {
        public Guid Id { get; set; }

        [Required]
        public string Platform { get; set; } = string.Empty;

        [Required]
        public string Url { get; set; } = string.Empty;

        [Required]
        public string Icon { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public int Order { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
