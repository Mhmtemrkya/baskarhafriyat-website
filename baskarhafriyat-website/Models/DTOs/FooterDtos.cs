using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.DTOs
{
    public sealed class FooterSettingsDto
    {
        [Required]
        public string CompanyDescription { get; set; } = string.Empty;

        [Required]
        public string CopyrightText { get; set; } = string.Empty;

        [Required]
        public string PrivacyLink { get; set; } = string.Empty;

        [Required]
        public string TermsLink { get; set; } = string.Empty;

        public string? PrivacyContent { get; set; }

        public string? TermsContent { get; set; }
    }

    public sealed class FooterPhoneDto
    {
        public Guid Id { get; set; }
        public string Number { get; set; } = string.Empty;
        public string Label { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int Order { get; set; }
    }

    public sealed class CreateFooterPhoneRequest
    {
        [Required]
        public string Number { get; set; } = string.Empty;

        [Required]
        public string Label { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;
    }

    public sealed class UpdateFooterPhoneRequest
    {
        [Required]
        public string Number { get; set; } = string.Empty;

        [Required]
        public string Label { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public int? Order { get; set; }
    }

    public sealed class FooterEmailDto
    {
        public Guid Id { get; set; }
        public string Address { get; set; } = string.Empty;
        public string Label { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int Order { get; set; }
    }

    public sealed class CreateFooterEmailRequest
    {
        [Required]
        [EmailAddress]
        public string Address { get; set; } = string.Empty;

        [Required]
        public string Label { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;
    }

    public sealed class UpdateFooterEmailRequest
    {
        [Required]
        [EmailAddress]
        public string Address { get; set; } = string.Empty;

        [Required]
        public string Label { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public int? Order { get; set; }
    }

    public sealed class FooterAddressDto
    {
        public Guid Id { get; set; }
        public string Address { get; set; } = string.Empty;
        public string Label { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int Order { get; set; }
    }

    public sealed class CreateFooterAddressRequest
    {
        [Required]
        public string Address { get; set; } = string.Empty;

        [Required]
        public string Label { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;
    }

    public sealed class UpdateFooterAddressRequest
    {
        [Required]
        public string Address { get; set; } = string.Empty;

        [Required]
        public string Label { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public int? Order { get; set; }
    }

    public sealed class FooterServicesDto
    {
        public IReadOnlyList<string> Services { get; set; } = Array.Empty<string>();
    }

    public sealed class UpdateFooterServicesRequest
    {
        [Required]
        public IReadOnlyList<string> Services { get; set; } = Array.Empty<string>();
    }

    public sealed class FooterSocialLinkDto
    {
        public Guid Id { get; set; }
        public string Platform { get; set; } = string.Empty;
        public string Url { get; set; } = string.Empty;
        public string Icon { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int Order { get; set; }
    }

    public sealed class UpsertFooterSocialLinkRequest
    {
        public Guid? Id { get; set; }

        [Required]
        public string Platform { get; set; } = string.Empty;

        [Required]
        public string Url { get; set; } = string.Empty;

        [Required]
        public string Icon { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public int Order { get; set; }
    }

    public sealed class UpdateFooterSocialRequest
    {
        [Required]
        public IReadOnlyList<UpsertFooterSocialLinkRequest> Links { get; set; } = Array.Empty<UpsertFooterSocialLinkRequest>();
    }

    public sealed class FooterQuickLinkDto
    {
        public Guid Id { get; set; }
        public string Label { get; set; } = string.Empty;
        public string Href { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public int Order { get; set; }
    }

    public sealed class UpsertFooterQuickLinkRequest
    {
        public Guid? Id { get; set; }

        [Required]
        public string Label { get; set; } = string.Empty;

        [Required]
        public string Href { get; set; } = string.Empty;

        public bool IsActive { get; set; } = true;

        public int Order { get; set; }
    }

    public sealed class UpdateFooterQuickLinksRequest
    {
        [Required]
        public IReadOnlyList<UpsertFooterQuickLinkRequest> Links { get; set; } = Array.Empty<UpsertFooterQuickLinkRequest>();
    }
}
