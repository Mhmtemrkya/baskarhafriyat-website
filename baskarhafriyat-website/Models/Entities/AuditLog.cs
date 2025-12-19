using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class AuditLog
    {
        public Guid Id { get; set; }

        [Required]
        public string EventType { get; set; } = string.Empty;

        [Required]
        public string Method { get; set; } = string.Empty;

        [Required]
        public string Path { get; set; } = string.Empty;

        public int StatusCode { get; set; }

        public string? UserId { get; set; }

        public string? UserEmail { get; set; }

        public string? IpAddress { get; set; }

        public string? UserAgent { get; set; }

        public string? RequestBody { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}
