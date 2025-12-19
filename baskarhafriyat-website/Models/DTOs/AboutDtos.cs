using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.DTOs
{
    public sealed class AboutStoryDto
    {
        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Paragraph1 { get; set; } = string.Empty;

        [Required]
        public string Paragraph2 { get; set; } = string.Empty;

        [Required]
        public string Paragraph3 { get; set; } = string.Empty;

        [Required]
        public string Image { get; set; } = string.Empty;
    }

    public sealed class AboutValueDto
    {
        public Guid Id { get; set; }
        public string Icon { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int Order { get; set; }
    }

    public sealed class CreateAboutValueRequest
    {
        [Required]
        public string Icon { get; set; } = string.Empty;

        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;
    }

    public sealed class UpdateAboutValueRequest
    {
        [Required]
        public string Icon { get; set; } = string.Empty;

        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        public int? Order { get; set; }
    }

    public sealed class AboutStatDto
    {
        public Guid Id { get; set; }
        public string Icon { get; set; } = string.Empty;
        public string Value { get; set; } = string.Empty;
        public string Label { get; set; } = string.Empty;
        public int Order { get; set; }
    }

    public sealed class UpdateAboutStatRequest
    {
        [Required]
        public string Icon { get; set; } = string.Empty;

        [Required]
        public string Value { get; set; } = string.Empty;

        [Required]
        public string Label { get; set; } = string.Empty;

        public int? Order { get; set; }
    }

    public sealed class AboutTimelineItemDto
    {
        public Guid Id { get; set; }
        public string Year { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int Order { get; set; }
    }

    public sealed class CreateAboutTimelineItemRequest
    {
        [Required]
        public string Year { get; set; } = string.Empty;

        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;
    }

    public sealed class UpdateAboutTimelineItemRequest
    {
        [Required]
        public string Year { get; set; } = string.Empty;

        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        public int? Order { get; set; }
    }
}
