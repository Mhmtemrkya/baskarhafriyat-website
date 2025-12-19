using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class MediaFile
    {
        public Guid Id { get; set; }

        [Required]
        public string OriginalFileName { get; set; } = string.Empty;

        [Required]
        public string StoredFileName { get; set; } = string.Empty;

        [Required]
        public string ContentType { get; set; } = string.Empty;

        public long SizeBytes { get; set; }

        [Required]
        public string RelativePath { get; set; } = string.Empty;

        [Required]
        public string Url { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }
    }
}
