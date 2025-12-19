using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class NotificationSettings
    {
        public Guid Id { get; set; }

        public bool EmailNotifications { get; set; }

        public bool FormSubmissionAlert { get; set; }

        public bool NewVisitorAlert { get; set; }

        public bool WeeklyReport { get; set; }

        [Required]
        public string NotificationEmail { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}
