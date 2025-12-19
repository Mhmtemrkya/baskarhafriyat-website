namespace baskarhafriyat_website.Models.Entities
{
    public class EmailSettings
    {
        public Guid Id { get; set; }
        public string SmtpHost { get; set; } = "mail.kurumsaleposta.com";
        public int SmtpPort { get; set; } = 465;
        public string SmtpUser { get; set; } = string.Empty;
        public string SmtpPassword { get; set; } = string.Empty;
        public string FromEmail { get; set; } = "info@baskarhafriyat.com";
        public string FromName { get; set; } = "Başkar Hafriyat";
        public string AdminEmails { get; set; } = "admin@baskarhafriyat.com";
        public bool EnableSsl { get; set; } = true;
        public bool NotificationEmailEnabled { get; set; } = true;
        public bool ContactFormEmailEnabled { get; set; } = true;
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}
