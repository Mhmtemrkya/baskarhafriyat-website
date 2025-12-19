namespace baskarhafriyat_website.Options
{
    public sealed class EmailOptions
    {
        public const string SectionName = "Email";

        public string SmtpHost { get; set; } = "mail.kurumsaleposta.com";
        public int SmtpPort { get; set; } = 465;
        public string SmtpUser { get; set; } = string.Empty;
        public string SmtpPassword { get; set; } = string.Empty;
        public string FromEmail { get; set; } = "info@baskarhafriyat.com";
        public string FromName { get; set; } = "Başkar Hafriyat";
        public bool EnableSsl { get; set; } = true;
    }
}
