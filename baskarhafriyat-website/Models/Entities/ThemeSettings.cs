using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class ThemeSettings
    {
        public Guid Id { get; set; }

        [Required]
        public string PrimaryColor { get; set; } = string.Empty;

        [Required]
        public string SecondaryColor { get; set; } = string.Empty;

        [Required]
        public string AccentColor { get; set; } = string.Empty;

        [Required]
        public string FontFamily { get; set; } = string.Empty;

        public bool DarkMode { get; set; }

        public bool AnimationsEnabled { get; set; }

        public bool LoadingScreenEnabled { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
