using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.DTOs
{
    public sealed class HomePageHeroDto
    {
        [Required]
        public string Title1 { get; set; } = string.Empty;

        [Required]
        public string Title2 { get; set; } = string.Empty;

        [Required]
        public string Subtitle { get; set; } = string.Empty;

        [Required]
        public string Badge { get; set; } = string.Empty;

        [Required]
        public string BackgroundImage { get; set; } = string.Empty;
    }

    public sealed class HomePageFeatureDto
    {
        public Guid Id { get; set; }
        public string Icon { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int Order { get; set; }
    }

    public sealed class CreateHomePageFeatureRequest
    {
        [Required]
        public string Icon { get; set; } = string.Empty;

        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;
    }

    public sealed class UpdateHomePageFeatureRequest
    {
        [Required]
        public string Icon { get; set; } = string.Empty;

        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        public bool? IsActive { get; set; }
    }

    public sealed class ReorderHomePageFeaturesRequest
    {
        [Required]
        public IReadOnlyList<Guid> OrderedIds { get; set; } = Array.Empty<Guid>();
    }

    public sealed class ServicePreviewItemDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Projects { get; set; } = string.Empty;
        public int Order { get; set; }
    }

    public sealed class ServicesPreviewDto
    {
        public IReadOnlyList<ServicePreviewItemDto> Items { get; set; } = Array.Empty<ServicePreviewItemDto>();
    }

    public sealed class UpsertServicePreviewItemRequest
    {
        public Guid? Id { get; set; }

        [Required]
        public string Name { get; set; } = string.Empty;

        [Required]
        public string Projects { get; set; } = string.Empty;

        public int Order { get; set; }

        public bool? IsActive { get; set; }
    }

    public sealed class UpdateServicesPreviewRequest
    {
        [Required]
        public IReadOnlyList<UpsertServicePreviewItemRequest> Items { get; set; } = Array.Empty<UpsertServicePreviewItemRequest>();
    }
}
