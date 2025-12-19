using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.DTOs
{
    public sealed class MachineSpecsDto
    {
        public string Power { get; set; } = string.Empty;
        public string Bucket { get; set; } = string.Empty;
        public string Reach { get; set; } = string.Empty;
        public string Year { get; set; } = string.Empty;
    }

    public sealed class MachineDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Capacity { get; set; } = string.Empty;
        public MachineSpecsDto Specs { get; set; } = new();
        public string Image { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int Order { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public sealed class CreateMachineRequest
    {
        [Required]
        public string Name { get; set; } = string.Empty;

        [Required]
        public string Category { get; set; } = string.Empty;

        [Required]
        public string Capacity { get; set; } = string.Empty;

        [Required]
        public MachineSpecsDto Specs { get; set; } = new();

        [Required]
        public string Image { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;
    }

    public sealed class UpdateMachineRequest
    {
        [Required]
        public string Name { get; set; } = string.Empty;

        [Required]
        public string Category { get; set; } = string.Empty;

        [Required]
        public string Capacity { get; set; } = string.Empty;

        [Required]
        public MachineSpecsDto Specs { get; set; } = new();

        [Required]
        public string Image { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;
    }

    public sealed class ReorderFleetRequest
    {
        [Required]
        public IReadOnlyList<Guid> OrderedIds { get; set; } = Array.Empty<Guid>();
    }

    public sealed class BulkDeleteFleetRequest
    {
        [Required]
        public IReadOnlyList<Guid> Ids { get; set; } = Array.Empty<Guid>();
    }
}
