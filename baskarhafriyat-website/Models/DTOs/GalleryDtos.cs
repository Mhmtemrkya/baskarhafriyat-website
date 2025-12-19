namespace baskarhafriyat_website.Models.DTOs
{
    public sealed class GalleryImageDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public string? ThumbnailUrl { get; set; }
        public string? MediumUrl { get; set; }
        public string? Category { get; set; }
        public int Order { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public sealed class GalleryImageCreateDto
    {
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public string? ThumbnailUrl { get; set; }
        public string? MediumUrl { get; set; }
        public string? Category { get; set; }
        public int Order { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public sealed class GalleryImageUpdateDto
    {
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public string? ThumbnailUrl { get; set; }
        public string? MediumUrl { get; set; }
        public string? Category { get; set; }
        public int Order { get; set; }
        public bool IsActive { get; set; }
    }

    public sealed class GallerySettingsDto
    {
        public string Title { get; set; } = "Galerimiz";
        public string Subtitle { get; set; } = "Projelerimizden kareler";
        public string? Description { get; set; }
        public string? BackgroundImage { get; set; }
        public int ItemsPerPage { get; set; } = 12;
        public bool ShowCategories { get; set; } = true;
    }

    public sealed class GalleryPageResponse
    {
        public IReadOnlyList<GalleryImageDto> Images { get; set; } = new List<GalleryImageDto>();
        public int TotalCount { get; set; }
        public int Page { get; set; }
        public int PageSize { get; set; }
        public int TotalPages { get; set; }
        public IReadOnlyList<string> Categories { get; set; } = new List<string>();
    }
}
