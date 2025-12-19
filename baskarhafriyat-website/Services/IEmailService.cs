namespace baskarhafriyat_website.Services
{
    public interface IEmailService
    {
        Task<bool> SendEmailAsync(string to, string subject, string htmlBody, CancellationToken cancellationToken = default);
        Task<bool> SendContactFormEmailAsync(string senderName, string senderEmail, string senderPhone, string subject, string message, CancellationToken cancellationToken = default);
        Task<bool> SendNotificationEmailAsync(string title, string message, CancellationToken cancellationToken = default);
        string GenerateContactFormEmailHtml(string senderName, string senderEmail, string senderPhone, string subject, string message);
        string GenerateNotificationEmailHtml(string title, string message);
    }
}
