using System;
using FluentValidation;
using baskarhafriyat_website.Models.DTOs;

namespace baskarhafriyat_website.Validators
{
    public sealed class SeoPageSeoDtoValidator : AbstractValidator<SeoPageSeoDto>
    {
        public SeoPageSeoDtoValidator()
        {
            RuleFor(x => x.Title)
                .MaximumLength(256);

            RuleFor(x => x.Description)
                .MaximumLength(2000);

            RuleFor(x => x.Keywords)
                .MaximumLength(2000);

            RuleFor(x => x.OgImage)
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidUrlOrRelativePath);

            RuleFor(x => x.OgTitle)
                .MaximumLength(256);

            RuleFor(x => x.OgDescription)
                .MaximumLength(2000);

            RuleFor(x => x.Canonical)
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidHttpUrl);
        }
    }

    public sealed class UpsertSeoPageRequestValidator : AbstractValidator<UpsertSeoPageRequest>
    {
        public UpsertSeoPageRequestValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Path)
                .NotEmpty()
                .MaximumLength(256);

            RuleFor(x => x.Seo)
                .NotNull()
                .SetValidator(new SeoPageSeoDtoValidator());
        }
    }

    public sealed class SeoGeneralSettingsDtoValidator : AbstractValidator<SeoGeneralSettingsDto>
    {
        public SeoGeneralSettingsDtoValidator()
        {
            RuleFor(x => x.SiteName)
                .MaximumLength(256);

            RuleFor(x => x.SiteUrl)
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidHttpUrl);

            RuleFor(x => x.DefaultLanguage)
                .MaximumLength(16);

            RuleFor(x => x.Favicon)
                .MaximumLength(256)
                .Must(ValidationHelpers.IsValidUrlOrRelativePath);

            RuleFor(x => x.Robots)
                .MaximumLength(64);

            RuleFor(x => x.GoogleAnalyticsId)
                .MaximumLength(64);

            RuleFor(x => x.GoogleVerification)
                .MaximumLength(256);

            RuleFor(x => x.BingVerification)
                .MaximumLength(256);

            RuleFor(x => x.TwitterHandle)
                .MaximumLength(64);

            RuleFor(x => x.FacebookAppId)
                .MaximumLength(128);
        }
    }
}
