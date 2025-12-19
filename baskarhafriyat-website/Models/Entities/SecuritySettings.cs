namespace baskarhafriyat_website.Models.Entities
{
    public class SecuritySettings
    {
        public Guid Id { get; set; }

        public bool TwoFactorEnabled { get; set; }

        public int SessionTimeout { get; set; }

        public int LoginAttempts { get; set; }

        public string IpWhitelist { get; set; } = string.Empty;

        public bool MaintenanceMode { get; set; }

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
