using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class AboutStat
    {
        public Guid Id { get; set; }

        [Required]
        public string Icon { get; set; } = string.Empty;

        [Required]
        public string Value { get; set; } = string.Empty;

        [Required]
        public string Label { get; set; } = string.Empty;

        public int Order { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
