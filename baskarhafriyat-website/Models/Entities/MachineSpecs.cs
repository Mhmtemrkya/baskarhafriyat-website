using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Models.Entities
{
    public class MachineSpecs
    {
        [Required]
        public string Power { get; set; } = string.Empty;

        [Required]
        public string Bucket { get; set; } = string.Empty;

        [Required]
        public string Reach { get; set; } = string.Empty;

        [Required]
        public string Year { get; set; } = string.Empty;
    }
}
