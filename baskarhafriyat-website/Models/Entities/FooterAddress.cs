using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class FooterAddress
    {
        public Guid Id { get; set; }

        [Required]
        public string Address { get; set; } = string.Empty;

        [Required]
        public string Label { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public int Order { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
