using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class SiteVisitor
    {
        public Guid Id { get; set; }

        [Required]
        public string IpHash { get; set; } = string.Empty;

        public DateTime VisitDate { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}
