using FluentValidation;
using baskarhafriyat_website.Models.DTOs;

namespace baskarhafriyat_website.Validators
{
    public sealed class SiteSettingsDtoValidator : AbstractValidator<SiteSettingsDto>
    {
        public SiteSettingsDtoValidator()
        {
            RuleFor(x => x.SiteName)
                .MaximumLength(256);

            RuleFor(x => x.SiteTagline)
                .MaximumLength(256);

            RuleFor(x => x.SiteEmail)
                .MaximumLength(256)
                .EmailAddress()
                .When(x => !string.IsNullOrWhiteSpace(x.SiteEmail));

            RuleFor(x => x.SitePhone)
                .MaximumLength(64);

            RuleFor(x => x.SiteAddress)
                .MaximumLength(512);

            RuleFor(x => x.Logo)
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidUrlOrRelativePath);

            RuleFor(x => x.Favicon)
                .MaximumLength(2048)
                .Must(ValidationHelpers.IsValidUrlOrRelativePath);

            RuleFor(x => x.FooterText)
                .MaximumLength(512);

            RuleFor(x => x.WorkingHours)
                .MaximumLength(256);

            RuleFor(x => x.WhatsappNumber)
                .MaximumLength(64);

            RuleFor(x => x.GoogleMapsEmbed)
                .MaximumLength(8000)
                .Must(ValidationHelpers.IsValidGoogleMapsEmbedHtml);
        }
    }

    public sealed class ThemeSettingsDtoValidator : AbstractValidator<ThemeSettingsDto>
    {
        public ThemeSettingsDtoValidator()
        {
            RuleFor(x => x.PrimaryColor)
                .MaximumLength(16);

            RuleFor(x => x.SecondaryColor)
                .MaximumLength(16);

            RuleFor(x => x.AccentColor)
                .MaximumLength(16);

            RuleFor(x => x.FontFamily)
                .MaximumLength(64);
        }
    }

    public sealed class NotificationSettingsDtoValidator : AbstractValidator<NotificationSettingsDto>
    {
        public NotificationSettingsDtoValidator()
        {
            RuleFor(x => x.NotificationEmail)
                .MaximumLength(256)
                .EmailAddress()
                .When(x => !string.IsNullOrWhiteSpace(x.NotificationEmail));
        }
    }

    public sealed class SecuritySettingsDtoValidator : AbstractValidator<SecuritySettingsDto>
    {
        public SecuritySettingsDtoValidator()
        {
            RuleFor(x => x.SessionTimeout)
                .InclusiveBetween(0, 1440);

            RuleFor(x => x.LoginAttempts)
                .InclusiveBetween(0, 50);

            RuleFor(x => x.IpWhitelist)
                .MaximumLength(2000);
        }
    }

    public sealed class CreateSettingsBackupRequestValidator : AbstractValidator<CreateSettingsBackupRequest>
    {
        public CreateSettingsBackupRequestValidator()
        {
            RuleFor(x => x.Name)
                .MaximumLength(256);
        }
    }
}
