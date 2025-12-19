using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.DTOs
{
    public sealed class SiteSettingsDto
    {
        public string SiteName { get; set; } = string.Empty;
        public string SiteTagline { get; set; } = string.Empty;
        public string SiteEmail { get; set; } = string.Empty;
        public string SitePhone { get; set; } = string.Empty;
        public string SiteAddress { get; set; } = string.Empty;
        public string Logo { get; set; } = string.Empty;
        public string Favicon { get; set; } = string.Empty;
        public string FooterText { get; set; } = string.Empty;
        public string WorkingHours { get; set; } = string.Empty;
        public string WhatsappNumber { get; set; } = string.Empty;
        public string GoogleMapsEmbed { get; set; } = string.Empty;
    }

    public sealed class ThemeSettingsDto
    {
        public string PrimaryColor { get; set; } = string.Empty;
        public string SecondaryColor { get; set; } = string.Empty;
        public string AccentColor { get; set; } = string.Empty;
        public string FontFamily { get; set; } = string.Empty;
        public bool DarkMode { get; set; }
        public bool AnimationsEnabled { get; set; }
        public bool LoadingScreenEnabled { get; set; }
    }

    public sealed class NotificationSettingsDto
    {
        public bool EmailNotifications { get; set; }
        public bool FormSubmissionAlert { get; set; }
        public bool NewVisitorAlert { get; set; }
        public bool WeeklyReport { get; set; }

        [EmailAddress]
        public string NotificationEmail { get; set; } = string.Empty;
    }

    public sealed class SecuritySettingsDto
    {
        public bool TwoFactorEnabled { get; set; }
        public int SessionTimeout { get; set; }
        public int LoginAttempts { get; set; }
        public string IpWhitelist { get; set; } = string.Empty;
        public bool MaintenanceMode { get; set; }
    }

    public sealed class SettingsBackupListItemDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public sealed class CreateSettingsBackupRequest
    {
        public string Name { get; set; } = string.Empty;
    }
}
