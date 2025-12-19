namespace baskarhafriyat_website.Models.DTOs
{
    public class EmailSettingsDto
    {
        public string SmtpHost { get; set; } = "mail.netron.com.tr";
        public int SmtpPort { get; set; } = 587;
        public string SmtpUser { get; set; } = string.Empty;
        public string SmtpPassword { get; set; } = string.Empty;
        public string FromEmail { get; set; } = "info@baskarhafriyat.com";
        public string FromName { get; set; } = "Başkar Hafriyat";
        public string AdminEmails { get; set; } = "admin@baskarhafriyat.com";
        public bool EnableSsl { get; set; } = true;
        public bool NotificationEmailEnabled { get; set; } = true;
        public bool ContactFormEmailEnabled { get; set; } = true;
    }

    public class TestEmailRequest
    {
        public string Email { get; set; } = string.Empty;
    }

    public class EmailPreviewRequest
    {
        public string Type { get; set; } = "contact"; // contact or notification
        public string? SenderName { get; set; }
        public string? SenderEmail { get; set; }
        public string? SenderPhone { get; set; }
        public string? Subject { get; set; }
        public string? Message { get; set; }
        public string? Title { get; set; }
    }
}
