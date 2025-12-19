using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.DTOs
{
    public sealed class ContactInfoItemDto
    {
        public Guid Id { get; set; }
        public string Icon { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public IReadOnlyList<string> Details { get; set; } = Array.Empty<string>();
        public string? Link { get; set; }
        public bool IsActive { get; set; }
        public int Order { get; set; }
    }

    public sealed class CreateContactInfoItemRequest
    {
        [Required]
        public string Icon { get; set; } = string.Empty;

        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public IReadOnlyList<string> Details { get; set; } = Array.Empty<string>();

        public string? Link { get; set; }

        public bool IsActive { get; set; } = true;
    }

    public sealed class UpdateContactInfoItemRequest
    {
        [Required]
        public string Icon { get; set; } = string.Empty;

        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public IReadOnlyList<string> Details { get; set; } = Array.Empty<string>();

        public string? Link { get; set; }

        public bool IsActive { get; set; } = true;

        public int? Order { get; set; }
    }

    public sealed class ContactSocialLinkDto
    {
        public Guid Id { get; set; }
        public string Platform { get; set; } = string.Empty;
        public string Url { get; set; } = string.Empty;
        public string Icon { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int Order { get; set; }
    }

    public sealed class CreateContactSocialLinkRequest
    {
        [Required]
        public string Platform { get; set; } = string.Empty;

        [Required]
        public string Url { get; set; } = string.Empty;

        [Required]
        public string Icon { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;
    }

    public sealed class UpdateContactSocialLinkRequest
    {
        [Required]
        public string Platform { get; set; } = string.Empty;

        [Required]
        public string Url { get; set; } = string.Empty;

        [Required]
        public string Icon { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public int? Order { get; set; }
    }

    public sealed class ContactSettingsDto
    {
        public string HeroTitle { get; set; } = string.Empty;
        public string HeroSubtitle { get; set; } = string.Empty;
        public string FormTitle { get; set; } = string.Empty;
        public string FormSubtitle { get; set; } = string.Empty;
        public string MapIframe { get; set; } = string.Empty;
        public string EmergencyTitle { get; set; } = string.Empty;
        public string EmergencyText { get; set; } = string.Empty;
        public string EmergencyPhone { get; set; } = string.Empty;
        public string WhatsappNumber { get; set; } = string.Empty;
        public string WhatsappMessage { get; set; } = string.Empty;
        public bool WhatsappEnabled { get; set; }
        public string? CtaBackgroundImage { get; set; }
    }

    public sealed class ContactFormFieldDto
    {
        public Guid Id { get; set; }
        public string Label { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public bool Required { get; set; }
        public string? Placeholder { get; set; }
        public IReadOnlyList<string> Options { get; set; } = Array.Empty<string>();
        public bool IsActive { get; set; }
        public int Order { get; set; }
    }

    public sealed class UpsertContactFormFieldRequest
    {
        public Guid? Id { get; set; }

        [Required]
        public string Label { get; set; } = string.Empty;

        [Required]
        public string Type { get; set; } = string.Empty;

        public bool Required { get; set; }

        public string? Placeholder { get; set; }

        public IReadOnlyList<string> Options { get; set; } = Array.Empty<string>();

        public bool IsActive { get; set; } = true;

        public int Order { get; set; }
    }

    public sealed class UpdateContactFormFieldsRequest
    {
        [Required]
        public IReadOnlyList<UpsertContactFormFieldRequest> Fields { get; set; } = Array.Empty<UpsertContactFormFieldRequest>();
    }

    public sealed class ContactSubmitRequest
    {
        [Required]
        public string Name { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Phone { get; set; } = string.Empty;

        [Required]
        public string Service { get; set; } = string.Empty;

        [Required]
        public string Message { get; set; } = string.Empty;
    }

    public sealed class ContactSubmissionListItemDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Service { get; set; } = string.Empty;
        public bool IsRead { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public sealed class ContactSubmissionDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Service { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public bool IsRead { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? ReadAt { get; set; }
    }
}
