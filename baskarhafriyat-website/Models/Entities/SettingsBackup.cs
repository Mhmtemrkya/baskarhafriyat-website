using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class SettingsBackup
    {
        public Guid Id { get; set; }

        public DateTime CreatedAt { get; set; }

        public string Name { get; set; } = string.Empty;

        [Required]
        public string DataJson { get; set; } = string.Empty;
    }
}
