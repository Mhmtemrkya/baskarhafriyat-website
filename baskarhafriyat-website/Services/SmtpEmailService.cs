using System.Net;
using System.Net.Mail;
using baskarhafriyat_website.Data;
using baskarhafriyat_website.Models.Entities;
using baskarhafriyat_website.Options;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace baskarhafriyat_website.Services
{
    public sealed class SmtpEmailService : IEmailService
    {
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<SmtpEmailService> _logger;
        private readonly EmailOptions _options;

        public SmtpEmailService(
            IServiceScopeFactory scopeFactory,
            ILogger<SmtpEmailService> logger,
            IOptions<EmailOptions> options)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
            _options = options.Value;
        }

        private async Task<EmailSettings?> GetEmailSettingsAsync(CancellationToken cancellationToken)
        {
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            return await db.EmailSettings.AsNoTracking().FirstOrDefaultAsync(cancellationToken);
        }

        public async Task<bool> SendEmailAsync(string to, string subject, string htmlBody, CancellationToken cancellationToken = default)
        {
            try
            {
                var settings = await GetEmailSettingsAsync(cancellationToken);
                
                var smtpHost = !string.IsNullOrEmpty(settings?.SmtpHost) ? settings.SmtpHost : (!string.IsNullOrEmpty(_options.SmtpHost) ? _options.SmtpHost : "mail.kurumsaleposta.com");
                var smtpPort = settings?.SmtpPort ?? _options.SmtpPort;
                var smtpUser = !string.IsNullOrEmpty(settings?.SmtpUser) ? settings.SmtpUser : (_options.SmtpUser ?? "");
                var smtpPassword = !string.IsNullOrEmpty(settings?.SmtpPassword) ? settings.SmtpPassword : (_options.SmtpPassword ?? "");
                var fromEmail = !string.IsNullOrEmpty(settings?.FromEmail) ? settings.FromEmail : (!string.IsNullOrEmpty(_options.FromEmail) ? _options.FromEmail : "info@baskarhafriyat.com");
                var fromName = !string.IsNullOrEmpty(settings?.FromName) ? settings.FromName : (!string.IsNullOrEmpty(_options.FromName) ? _options.FromName : "Başkar Hafriyat");
                var enableSsl = settings?.EnableSsl ?? _options.EnableSsl;

                if (string.IsNullOrWhiteSpace(smtpUser) || string.IsNullOrWhiteSpace(smtpPassword))
                {
                    _logger.LogWarning("SMTP credentials not configured. Email not sent.");
                    return false;
                }

                using var client = new SmtpClient(smtpHost, smtpPort)
                {
                    Credentials = new NetworkCredential(smtpUser, smtpPassword),
                    EnableSsl = enableSsl,
                    DeliveryMethod = SmtpDeliveryMethod.Network,
                    Timeout = 30000
                };

                using var message = new MailMessage
                {
                    From = new MailAddress(fromEmail, fromName),
                    Subject = subject,
                    Body = htmlBody,
                    IsBodyHtml = true
                };

                message.To.Add(to);

                await client.SendMailAsync(message, cancellationToken);
                _logger.LogInformation("Email sent successfully to {To}", to);
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send email to {To}", to);
                return false;
            }
        }

        public async Task<bool> SendContactFormEmailAsync(
            string senderName, 
            string senderEmail, 
            string senderPhone, 
            string subject, 
            string message, 
            CancellationToken cancellationToken = default)
        {
            var settings = await GetEmailSettingsAsync(cancellationToken);
            var adminEmails = settings?.AdminEmails?.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                ?? new[] { "admin@baskarhafriyat.com" };

            var htmlBody = GenerateContactFormEmailHtml(senderName, senderEmail, senderPhone, subject, message);
            var emailSubject = $"Yeni İletişim Formu: {subject}";

            var success = true;
            foreach (var email in adminEmails)
            {
                var result = await SendEmailAsync(email.Trim(), emailSubject, htmlBody, cancellationToken);
                if (!result) success = false;
            }

            return success;
        }

        public async Task<bool> SendNotificationEmailAsync(string title, string message, CancellationToken cancellationToken = default)
        {
            var settings = await GetEmailSettingsAsync(cancellationToken);
            
            if (settings?.NotificationEmailEnabled != true)
            {
                return true; // Notifications disabled, return success
            }

            var adminEmails = settings?.AdminEmails?.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                ?? new[] { "admin@baskarhafriyat.com" };

            var htmlBody = GenerateNotificationEmailHtml(title, message);

            var success = true;
            foreach (var email in adminEmails)
            {
                var result = await SendEmailAsync(email.Trim(), $"[Bildirim] {title}", htmlBody, cancellationToken);
                if (!result) success = false;
            }

            return success;
        }

        public string GenerateContactFormEmailHtml(string senderName, string senderEmail, string senderPhone, string subject, string message)
        {
            var date = DateTime.Now.ToString("dd MMMM yyyy HH:mm", new System.Globalization.CultureInfo("tr-TR"));
            
            return $@"
<!DOCTYPE html>
<html lang=""tr"">
<head>
    <meta charset=""UTF-8"">
    <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"">
    <title>Yeni İletişim Formu</title>
</head>
<body style=""margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;"">
    <table role=""presentation"" width=""100%"" cellspacing=""0"" cellpadding=""0"" style=""background-color: #f4f4f4; padding: 40px 20px;"">
        <tr>
            <td align=""center"">
                <table role=""presentation"" width=""600"" cellspacing=""0"" cellpadding=""0"" style=""background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);"">
                    <!-- Header -->
                    <tr>
                        <td style=""background: linear-gradient(135deg, #D4AF37 0%, #B8860B 50%, #8B7500 100%); padding: 40px 30px; text-align: center;"">
                            <h1 style=""color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; text-shadow: 0 2px 4px rgba(0,0,0,0.2);"">
                                ✉️ Yeni İletişim Formu
                            </h1>
                            <p style=""color: rgba(255,255,255,0.9); margin: 10px 0 0; font-size: 14px;"">
                                {date}
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style=""padding: 40px 30px;"">
                            <!-- Sender Info Card -->
                            <table role=""presentation"" width=""100%"" cellspacing=""0"" cellpadding=""0"" style=""background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); border-radius: 12px; margin-bottom: 25px;"">
                                <tr>
                                    <td style=""padding: 25px;"">
                                        <h2 style=""color: #333; margin: 0 0 20px; font-size: 18px; font-weight: 600; border-bottom: 2px solid #D4AF37; padding-bottom: 10px;"">
                                            👤 Gönderen Bilgileri
                                        </h2>
                                        <table role=""presentation"" width=""100%"" cellspacing=""0"" cellpadding=""0"">
                                            <tr>
                                                <td style=""padding: 8px 0;"">
                                                    <span style=""color: #666; font-size: 14px; font-weight: 500;"">Ad Soyad:</span>
                                                    <span style=""color: #333; font-size: 14px; margin-left: 10px; font-weight: 600;"">{WebUtility.HtmlEncode(senderName)}</span>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style=""padding: 8px 0;"">
                                                    <span style=""color: #666; font-size: 14px; font-weight: 500;"">E-posta:</span>
                                                    <a href=""mailto:{WebUtility.HtmlEncode(senderEmail)}"" style=""color: #D4AF37; font-size: 14px; margin-left: 10px; text-decoration: none; font-weight: 600;"">{WebUtility.HtmlEncode(senderEmail)}</a>
                                                </td>
                                            </tr>
                                            <tr>
                                                <td style=""padding: 8px 0;"">
                                                    <span style=""color: #666; font-size: 14px; font-weight: 500;"">Telefon:</span>
                                                    <a href=""tel:{WebUtility.HtmlEncode(senderPhone)}"" style=""color: #D4AF37; font-size: 14px; margin-left: 10px; text-decoration: none; font-weight: 600;"">{WebUtility.HtmlEncode(senderPhone)}</a>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Subject -->
                            <div style=""margin-bottom: 25px;"">
                                <h3 style=""color: #333; margin: 0 0 10px; font-size: 16px; font-weight: 600;"">
                                    📋 Konu
                                </h3>
                                <p style=""color: #555; margin: 0; font-size: 15px; padding: 15px; background-color: #fff8e1; border-left: 4px solid #D4AF37; border-radius: 0 8px 8px 0;"">
                                    {WebUtility.HtmlEncode(subject)}
                                </p>
                            </div>
                            
                            <!-- Message -->
                            <div style=""margin-bottom: 25px;"">
                                <h3 style=""color: #333; margin: 0 0 10px; font-size: 16px; font-weight: 600;"">
                                    💬 Mesaj
                                </h3>
                                <div style=""color: #555; font-size: 15px; line-height: 1.8; padding: 20px; background-color: #fafafa; border-radius: 12px; border: 1px solid #eee;"">
                                    {WebUtility.HtmlEncode(message).Replace("\n", "<br>")}
                                </div>
                            </div>
                            
                            <!-- Action Buttons -->
                            <table role=""presentation"" width=""100%"" cellspacing=""0"" cellpadding=""0"">
                                <tr>
                                    <td align=""center"" style=""padding-top: 20px;"">
                                        <a href=""mailto:{WebUtility.HtmlEncode(senderEmail)}?subject=Re: {WebUtility.HtmlEncode(subject)}"" 
                                           style=""display: inline-block; padding: 14px 35px; background: linear-gradient(135deg, #D4AF37 0%, #B8860B 100%); color: #ffffff; text-decoration: none; border-radius: 50px; font-weight: 600; font-size: 14px; box-shadow: 0 4px 15px rgba(212, 175, 55, 0.4); transition: all 0.3s ease;"">
                                            ↩️ Yanıtla
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style=""background-color: #1a1a1a; padding: 30px; text-align: center;"">
                            <p style=""color: #D4AF37; margin: 0 0 10px; font-size: 18px; font-weight: 700;"">
                                BAŞ & KAR HAFRİYAT
                            </p>
                            <p style=""color: #888; margin: 0; font-size: 12px;"">
                                Bu e-posta web sitenizdeki iletişim formu aracılığıyla gönderilmiştir.
                            </p>
                            <p style=""color: #666; margin: 10px 0 0; font-size: 11px;"">
                                © {DateTime.Now.Year} Başkar Hafriyat. Tüm hakları saklıdır.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>";
        }

        public string GenerateNotificationEmailHtml(string title, string message)
        {
            var date = DateTime.Now.ToString("dd MMMM yyyy HH:mm", new System.Globalization.CultureInfo("tr-TR"));
            
            return $@"
<!DOCTYPE html>
<html lang=""tr"">
<head>
    <meta charset=""UTF-8"">
    <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"">
    <title>Sistem Bildirimi</title>
</head>
<body style=""margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4;"">
    <table role=""presentation"" width=""100%"" cellspacing=""0"" cellpadding=""0"" style=""background-color: #f4f4f4; padding: 40px 20px;"">
        <tr>
            <td align=""center"">
                <table role=""presentation"" width=""600"" cellspacing=""0"" cellpadding=""0"" style=""background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);"">
                    <!-- Header -->
                    <tr>
                        <td style=""background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;"">
                            <h1 style=""color: #ffffff; margin: 0; font-size: 28px; font-weight: 700; text-shadow: 0 2px 4px rgba(0,0,0,0.2);"">
                                🔔 Sistem Bildirimi
                            </h1>
                            <p style=""color: rgba(255,255,255,0.9); margin: 10px 0 0; font-size: 14px;"">
                                {date}
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Content -->
                    <tr>
                        <td style=""padding: 40px 30px;"">
                            <div style=""background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%); border-radius: 12px; padding: 25px; margin-bottom: 20px;"">
                                <h2 style=""color: #333; margin: 0 0 15px; font-size: 20px; font-weight: 600;"">
                                    {WebUtility.HtmlEncode(title)}
                                </h2>
                                <p style=""color: #555; margin: 0; font-size: 15px; line-height: 1.8;"">
                                    {WebUtility.HtmlEncode(message)}
                                </p>
                            </div>
                            
                            <table role=""presentation"" width=""100%"" cellspacing=""0"" cellpadding=""0"">
                                <tr>
                                    <td align=""center"" style=""padding-top: 20px;"">
                                        <a href=""https://baskarhafriyat.com/admin/dashboard/bildirimler"" 
                                           style=""display: inline-block; padding: 14px 35px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 50px; font-weight: 600; font-size: 14px; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);"">
                                            📊 Admin Panele Git
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style=""background-color: #1a1a1a; padding: 30px; text-align: center;"">
                            <p style=""color: #D4AF37; margin: 0 0 10px; font-size: 18px; font-weight: 700;"">
                                BAŞ & KAR HAFRİYAT
                            </p>
                            <p style=""color: #666; margin: 10px 0 0; font-size: 11px;"">
                                © {DateTime.Now.Year} Başkar Hafriyat. Tüm hakları saklıdır.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>";
        }
    }
}
