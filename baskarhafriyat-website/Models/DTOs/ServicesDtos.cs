using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.DTOs
{
    public sealed class ServiceDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public IReadOnlyList<string> Features { get; set; } = Array.Empty<string>();
        public string Image { get; set; } = string.Empty;
        public string Icon { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int Order { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public sealed class CreateServiceRequest
    {
        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [Required]
        public IReadOnlyList<string> Features { get; set; } = Array.Empty<string>();

        [Required]
        public string Image { get; set; } = string.Empty;

        [Required]
        public string Icon { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;
    }

    public sealed class UpdateServiceRequest
    {
        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [Required]
        public IReadOnlyList<string> Features { get; set; } = Array.Empty<string>();

        [Required]
        public string Image { get; set; } = string.Empty;

        [Required]
        public string Icon { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public int? Order { get; set; }
    }

    public sealed class AdditionalServiceDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int Order { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public sealed class CreateAdditionalServiceRequest
    {
        [Required]
        public string Name { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;
    }
}
