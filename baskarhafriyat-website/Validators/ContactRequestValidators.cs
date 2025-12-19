using System;
using System.Linq;
using FluentValidation;
using baskarhafriyat_website.Models.DTOs;

namespace baskarhafriyat_website.Validators
{
    public sealed class ContactSettingsDtoValidator : AbstractValidator<ContactSettingsDto>
    {
        public ContactSettingsDtoValidator()
        {
            RuleFor(x => x.HeroTitle)
                .MaximumLength(256);

            RuleFor(x => x.HeroSubtitle)
                .MaximumLength(2000);

            RuleFor(x => x.FormTitle)
                .MaximumLength(256);

            RuleFor(x => x.FormSubtitle)
                .MaximumLength(2000);

            RuleFor(x => x.MapIframe)
                .MaximumLength(8000)
                .Must(ValidationHelpers.IsValidGoogleMapsEmbedHtml);

            RuleFor(x => x.EmergencyTitle)
                .MaximumLength(256);

            RuleFor(x => x.EmergencyText)
                .MaximumLength(2000);

            RuleFor(x => x.EmergencyPhone)
                .MaximumLength(64);

            RuleFor(x => x.WhatsappNumber)
                .MaximumLength(64);

            RuleFor(x => x.WhatsappMessage)
                .MaximumLength(2000);

            RuleFor(x => x.CtaBackgroundImage)
                .MaximumLength(2048)
                .Must(x => string.IsNullOrEmpty(x) || ValidationHelpers.IsValidUrlOrRelativePath(x))
                .WithMessage("'CTA Background Image' geçerli bir URL veya göreli yol olmalı.");
        }
    }

    public sealed class CreateContactInfoItemRequestValidator : AbstractValidator<CreateContactInfoItemRequest>
    {
        public CreateContactInfoItemRequestValidator()
        {
            RuleFor(x => x.Icon)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Details)
                .NotEmpty();

            RuleForEach(x => x.Details)
                .NotEmpty()
                .MaximumLength(512);

            RuleFor(x => x.Link)
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidSafeLink);
        }
    }

    public sealed class UpdateContactInfoItemRequestValidator : AbstractValidator<UpdateContactInfoItemRequest>
    {
        public UpdateContactInfoItemRequestValidator()
        {
            RuleFor(x => x.Icon)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Title)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Details)
                .NotEmpty();

            RuleForEach(x => x.Details)
                .NotEmpty()
                .MaximumLength(512);

            RuleFor(x => x.Link)
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidSafeLink);

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0)
                .When(x => x.Order.HasValue);
        }
    }

    public sealed class CreateContactSocialLinkRequestValidator : AbstractValidator<CreateContactSocialLinkRequest>
    {
        public CreateContactSocialLinkRequestValidator()
        {
            RuleFor(x => x.Platform)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Url)
                .NotEmpty()
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidHttpUrl);

            RuleFor(x => x.Icon)
                .NotEmpty()
                .MaximumLength(128);
        }
    }

    public sealed class UpdateContactSocialLinkRequestValidator : AbstractValidator<UpdateContactSocialLinkRequest>
    {
        public UpdateContactSocialLinkRequestValidator()
        {
            RuleFor(x => x.Platform)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Url)
                .NotEmpty()
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidHttpUrl);

            RuleFor(x => x.Icon)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0)
                .When(x => x.Order.HasValue);
        }
    }

    public sealed class UpsertContactFormFieldRequestValidator : AbstractValidator<UpsertContactFormFieldRequest>
    {
        private static readonly string[] AllowedTypes =
        {
            "text",
            "email",
            "tel",
            "select",
            "textarea"
        };

        public UpsertContactFormFieldRequestValidator()
        {
            RuleFor(x => x.Label)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Type)
                .NotEmpty()
                .MaximumLength(64)
                .Must(type => AllowedTypes.Contains(type, StringComparer.OrdinalIgnoreCase));

            RuleFor(x => x.Placeholder)
                .MaximumLength(256);

            RuleForEach(x => x.Options)
                .MaximumLength(256);

            RuleFor(x => x.Options)
                .NotEmpty()
                .When(x => string.Equals(x.Type, "select", StringComparison.OrdinalIgnoreCase));

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0);
        }
    }

    public sealed class UpdateContactFormFieldsRequestValidator : AbstractValidator<UpdateContactFormFieldsRequest>
    {
        public UpdateContactFormFieldsRequestValidator()
        {
            RuleFor(x => x.Fields)
                .NotEmpty();

            RuleForEach(x => x.Fields)
                .SetValidator(new UpsertContactFormFieldRequestValidator());
        }
    }

    public sealed class ContactSubmitRequestValidator : AbstractValidator<ContactSubmitRequest>
    {
        public ContactSubmitRequestValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Email)
                .NotEmpty()
                .MaximumLength(256)
                .EmailAddress();

            RuleFor(x => x.Phone)
                .NotEmpty()
                .MaximumLength(64);

            RuleFor(x => x.Service)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Message)
                .NotEmpty()
                .MaximumLength(4000);
        }
    }
}
