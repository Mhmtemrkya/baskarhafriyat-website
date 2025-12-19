using System;
using System.Linq;
using FluentValidation;
using baskarhafriyat_website.Models.DTOs;

namespace baskarhafriyat_website.Validators
{
    public sealed class FooterSettingsDtoValidator : AbstractValidator<FooterSettingsDto>
    {
        public FooterSettingsDtoValidator()
        {
            RuleFor(x => x.CompanyDescription)
                .NotEmpty()
                .MaximumLength(2000);

            RuleFor(x => x.CopyrightText)
                .NotEmpty()
                .MaximumLength(512);

            RuleFor(x => x.PrivacyLink)
                .NotEmpty()
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidSafeLink);

            RuleFor(x => x.TermsLink)
                .NotEmpty()
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidSafeLink);

            RuleFor(x => x.PrivacyContent)
                .MaximumLength(50000);

            RuleFor(x => x.TermsContent)
                .MaximumLength(50000);
        }
    }

    public sealed class CreateFooterPhoneRequestValidator : AbstractValidator<CreateFooterPhoneRequest>
    {
        public CreateFooterPhoneRequestValidator()
        {
            RuleFor(x => x.Number)
                .NotEmpty()
                .MaximumLength(64);

            RuleFor(x => x.Label)
                .NotEmpty()
                .MaximumLength(128);
        }
    }

    public sealed class UpdateFooterPhoneRequestValidator : AbstractValidator<UpdateFooterPhoneRequest>
    {
        public UpdateFooterPhoneRequestValidator()
        {
            RuleFor(x => x.Number)
                .NotEmpty()
                .MaximumLength(64);

            RuleFor(x => x.Label)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0)
                .When(x => x.Order.HasValue);
        }
    }

    public sealed class CreateFooterEmailRequestValidator : AbstractValidator<CreateFooterEmailRequest>
    {
        public CreateFooterEmailRequestValidator()
        {
            RuleFor(x => x.Address)
                .NotEmpty()
                .MaximumLength(256)
                .EmailAddress();

            RuleFor(x => x.Label)
                .NotEmpty()
                .MaximumLength(128);
        }
    }

    public sealed class UpdateFooterEmailRequestValidator : AbstractValidator<UpdateFooterEmailRequest>
    {
        public UpdateFooterEmailRequestValidator()
        {
            RuleFor(x => x.Address)
                .NotEmpty()
                .MaximumLength(256)
                .EmailAddress();

            RuleFor(x => x.Label)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0)
                .When(x => x.Order.HasValue);
        }
    }

    public sealed class CreateFooterAddressRequestValidator : AbstractValidator<CreateFooterAddressRequest>
    {
        public CreateFooterAddressRequestValidator()
        {
            RuleFor(x => x.Address)
                .NotEmpty()
                .MaximumLength(512);

            RuleFor(x => x.Label)
                .NotEmpty()
                .MaximumLength(128);
        }
    }

    public sealed class UpdateFooterAddressRequestValidator : AbstractValidator<UpdateFooterAddressRequest>
    {
        public UpdateFooterAddressRequestValidator()
        {
            RuleFor(x => x.Address)
                .NotEmpty()
                .MaximumLength(512);

            RuleFor(x => x.Label)
                .NotEmpty()
                .MaximumLength(128);

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0)
                .When(x => x.Order.HasValue);
        }
    }

    public sealed class UpdateFooterServicesRequestValidator : AbstractValidator<UpdateFooterServicesRequest>
    {
        public UpdateFooterServicesRequestValidator()
        {
            RuleFor(x => x.Services)
                .NotEmpty();

            RuleForEach(x => x.Services)
                .NotEmpty()
                .MaximumLength(256);
        }
    }

    public sealed class UpsertFooterSocialLinkRequestValidator : AbstractValidator<UpsertFooterSocialLinkRequest>
    {
        public UpsertFooterSocialLinkRequestValidator()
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
                .GreaterThanOrEqualTo(0);
        }
    }

    public sealed class UpdateFooterSocialRequestValidator : AbstractValidator<UpdateFooterSocialRequest>
    {
        public UpdateFooterSocialRequestValidator()
        {
            RuleFor(x => x.Links)
                .NotEmpty();

            RuleForEach(x => x.Links)
                .SetValidator(new UpsertFooterSocialLinkRequestValidator());
        }
    }

    public sealed class UpsertFooterQuickLinkRequestValidator : AbstractValidator<UpsertFooterQuickLinkRequest>
    {
        public UpsertFooterQuickLinkRequestValidator()
        {
            RuleFor(x => x.Label)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Href)
                .NotEmpty()
                .MaximumLength(512)
                .Must(ValidationHelpers.IsValidSafeLink);

            RuleFor(x => x.Order)
                .GreaterThanOrEqualTo(0);
        }
    }

    public sealed class UpdateFooterQuickLinksRequestValidator : AbstractValidator<UpdateFooterQuickLinksRequest>
    {
        public UpdateFooterQuickLinksRequestValidator()
        {
            RuleFor(x => x.Links)
                .NotEmpty();

            RuleForEach(x => x.Links)
                .SetValidator(new UpsertFooterQuickLinkRequestValidator());
        }
    }
}
