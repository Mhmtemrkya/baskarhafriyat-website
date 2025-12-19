using System.Text.Json;
using baskarhafriyat_website.Models.Entities;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace baskarhafriyat_website.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
        public DbSet<TokenBlacklistEntry> TokenBlacklistEntries => Set<TokenBlacklistEntry>();
        public DbSet<MediaFile> MediaFiles => Set<MediaFile>();
        public DbSet<HomePageHero> HomePageHeroes => Set<HomePageHero>();
        public DbSet<HomePageFeature> HomePageFeatures => Set<HomePageFeature>();
        public DbSet<HomePageServicePreviewItem> HomePageServicePreviewItems => Set<HomePageServicePreviewItem>();
        public DbSet<Machine> Machines => Set<Machine>();
        public DbSet<Service> Services => Set<Service>();
        public DbSet<AdditionalService> AdditionalServices => Set<AdditionalService>();
        public DbSet<AboutStory> AboutStories => Set<AboutStory>();
        public DbSet<AboutValue> AboutValues => Set<AboutValue>();
        public DbSet<AboutStat> AboutStats => Set<AboutStat>();
        public DbSet<AboutTimelineItem> AboutTimelineItems => Set<AboutTimelineItem>();
        public DbSet<ContactInfoItem> ContactInfoItems => Set<ContactInfoItem>();
        public DbSet<ContactSocialLink> ContactSocialLinks => Set<ContactSocialLink>();
        public DbSet<ContactSettings> ContactSettings => Set<ContactSettings>();
        public DbSet<ContactFormField> ContactFormFields => Set<ContactFormField>();
        public DbSet<ContactSubmission> ContactSubmissions => Set<ContactSubmission>();
        public DbSet<FooterSettings> FooterSettings => Set<FooterSettings>();
        public DbSet<FooterPhone> FooterPhones => Set<FooterPhone>();
        public DbSet<FooterEmail> FooterEmails => Set<FooterEmail>();
        public DbSet<FooterAddress> FooterAddresses => Set<FooterAddress>();
        public DbSet<FooterServiceItem> FooterServiceItems => Set<FooterServiceItem>();
        public DbSet<FooterSocialLink> FooterSocialLinks => Set<FooterSocialLink>();
        public DbSet<FooterQuickLink> FooterQuickLinks => Set<FooterQuickLink>();
        public DbSet<SeoPage> SeoPages => Set<SeoPage>();
        public DbSet<SeoGeneralSettings> SeoGeneralSettings => Set<SeoGeneralSettings>();
        public DbSet<SiteSettings> SiteSettings => Set<SiteSettings>();
        public DbSet<ThemeSettings> ThemeSettings => Set<ThemeSettings>();
        public DbSet<NotificationSettings> NotificationSettings => Set<NotificationSettings>();
        public DbSet<SecuritySettings> SecuritySettings => Set<SecuritySettings>();
        public DbSet<SettingsBackup> SettingsBackups => Set<SettingsBackup>();
        public DbSet<Notification> Notifications => Set<Notification>();
        public DbSet<SiteVisitor> SiteVisitors => Set<SiteVisitor>();
        public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
        public DbSet<EmailSettings> EmailSettings => Set<EmailSettings>();
        public DbSet<GalleryImage> GalleryImages => Set<GalleryImage>();
        public DbSet<GallerySettings> GallerySettings => Set<GallerySettings>();

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            builder.Entity<RefreshToken>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.TokenHash).IsUnique();
                entity.HasIndex(x => x.UserId);

                entity.Property(x => x.TokenHash).HasMaxLength(64);
                entity.Property(x => x.UserId).HasMaxLength(450);
                entity.Property(x => x.CreatedByIp).HasMaxLength(64);
                entity.Property(x => x.RevokedByIp).HasMaxLength(64);
                entity.Property(x => x.ReplacedByTokenHash).HasMaxLength(64);
            });

            builder.Entity<TokenBlacklistEntry>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Jti).IsUnique();

                entity.Property(x => x.Jti).HasMaxLength(64);
            });

            builder.Entity<MediaFile>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.CreatedAt);

                entity.Property(x => x.OriginalFileName).HasMaxLength(260);
                entity.Property(x => x.StoredFileName).HasMaxLength(260);
                entity.Property(x => x.ContentType).HasMaxLength(128);
                entity.Property(x => x.RelativePath).HasMaxLength(512);
                entity.Property(x => x.Url).HasMaxLength(2048);
            });

            builder.Entity<HomePageHero>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.UpdatedAt);

                entity.Property(x => x.Title1).HasMaxLength(256);
                entity.Property(x => x.Title2).HasMaxLength(256);
                entity.Property(x => x.Subtitle).HasMaxLength(2000);
                entity.Property(x => x.Badge).HasMaxLength(256);
                entity.Property(x => x.BackgroundImage).HasMaxLength(2048);
            });

            builder.Entity<HomePageFeature>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);
                entity.HasIndex(x => x.IsActive);

                entity.Property(x => x.Icon).HasMaxLength(128);
                entity.Property(x => x.Title).HasMaxLength(256);
                entity.Property(x => x.Description).HasMaxLength(2000);
            });

            builder.Entity<HomePageServicePreviewItem>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);
                entity.HasIndex(x => x.IsActive);

                entity.Property(x => x.Name).HasMaxLength(256);
                entity.Property(x => x.Projects).HasMaxLength(64);
            });

            builder.Entity<Machine>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Category);
                entity.HasIndex(x => x.IsActive);
                entity.HasIndex(x => x.Order);

                entity.Property(x => x.Name).HasMaxLength(256);
                entity.Property(x => x.Category).HasMaxLength(128);
                entity.Property(x => x.Capacity).HasMaxLength(128);
                entity.Property(x => x.Image).HasMaxLength(2048);
                entity.Property(x => x.Description).HasMaxLength(2000);

                entity.OwnsOne(x => x.Specs, specs =>
                {
                    specs.Property(p => p.Power).HasMaxLength(64);
                    specs.Property(p => p.Bucket).HasMaxLength(64);
                    specs.Property(p => p.Reach).HasMaxLength(64);
                    specs.Property(p => p.Year).HasMaxLength(16);
                });

                entity.Navigation(x => x.Specs).IsRequired();
            });

            builder.Entity<Service>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);
                entity.HasIndex(x => x.IsActive);

                entity.Property(x => x.Title).HasMaxLength(256);
                entity.Property(x => x.Description).HasMaxLength(2000);
                entity.Property(x => x.Image).HasMaxLength(2048);
                entity.Property(x => x.Icon).HasMaxLength(128);

                var featuresProperty = entity.Property(x => x.Features);
                featuresProperty.HasConversion(
                    v => JsonSerializer.Serialize(v ?? new List<string>(), (JsonSerializerOptions?)null),
                    v => string.IsNullOrWhiteSpace(v)
                        ? new List<string>()
                        : JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions?)null) ?? new List<string>());
                featuresProperty.Metadata.SetValueComparer(new Microsoft.EntityFrameworkCore.ChangeTracking.ValueComparer<List<string>>(
                    (a, b) => a == null && b == null || (a != null && b != null && a.SequenceEqual(b)),
                    v => v == null ? 0 : v.Aggregate(0, (hash, item) => HashCode.Combine(hash, item == null ? 0 : item.GetHashCode())),
                    v => v == null ? new List<string>() : v.ToList()));
                featuresProperty.HasColumnType("longtext");
            });

            builder.Entity<AdditionalService>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);
                entity.HasIndex(x => x.IsActive);

                entity.Property(x => x.Name).HasMaxLength(256);
            });

            builder.Entity<AboutStory>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.UpdatedAt);

                entity.Property(x => x.Title).HasMaxLength(256);
                entity.Property(x => x.Paragraph1).HasColumnType("text");
                entity.Property(x => x.Paragraph2).HasColumnType("text");
                entity.Property(x => x.Paragraph3).HasColumnType("text");
                entity.Property(x => x.Image).HasMaxLength(2048);
            });

            builder.Entity<AboutValue>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);

                entity.Property(x => x.Icon).HasMaxLength(128);
                entity.Property(x => x.Title).HasMaxLength(256);
                entity.Property(x => x.Description).HasMaxLength(2000);
            });

            builder.Entity<AboutStat>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);

                entity.Property(x => x.Icon).HasMaxLength(128);
                entity.Property(x => x.Value).HasMaxLength(64);
                entity.Property(x => x.Label).HasMaxLength(256);
            });

            builder.Entity<AboutTimelineItem>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);

                entity.Property(x => x.Year).HasMaxLength(16);
                entity.Property(x => x.Title).HasMaxLength(256);
                entity.Property(x => x.Description).HasMaxLength(1000);
            });

            builder.Entity<ContactInfoItem>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);
                entity.HasIndex(x => x.IsActive);

                entity.Property(x => x.Icon).HasMaxLength(128);
                entity.Property(x => x.Title).HasMaxLength(256);
                entity.Property(x => x.Link).HasMaxLength(2048);

                var detailsProperty = entity.Property(x => x.Details);
                detailsProperty.HasConversion(
                    v => JsonSerializer.Serialize(v ?? new List<string>(), (JsonSerializerOptions?)null),
                    v => string.IsNullOrWhiteSpace(v)
                        ? new List<string>()
                        : JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions?)null) ?? new List<string>());
                detailsProperty.Metadata.SetValueComparer(new Microsoft.EntityFrameworkCore.ChangeTracking.ValueComparer<List<string>>(
                    (a, b) => a == null && b == null || (a != null && b != null && a.SequenceEqual(b)),
                    v => v == null ? 0 : v.Aggregate(0, (hash, item) => HashCode.Combine(hash, item == null ? 0 : item.GetHashCode())),
                    v => v == null ? new List<string>() : v.ToList()));
                detailsProperty.HasColumnType("longtext");
            });

            builder.Entity<ContactSocialLink>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);
                entity.HasIndex(x => x.IsActive);

                entity.Property(x => x.Platform).HasMaxLength(128);
                entity.Property(x => x.Url).HasMaxLength(2048);
                entity.Property(x => x.Icon).HasMaxLength(128);
            });

            builder.Entity<ContactSettings>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.UpdatedAt);

                entity.Property(x => x.HeroTitle).HasMaxLength(256);
                entity.Property(x => x.HeroSubtitle).HasColumnType("text");
                entity.Property(x => x.FormTitle).HasMaxLength(256);
                entity.Property(x => x.FormSubtitle).HasColumnType("text");
                entity.Property(x => x.MapIframe).HasColumnType("text");
                entity.Property(x => x.EmergencyTitle).HasMaxLength(256);
                entity.Property(x => x.EmergencyText).HasColumnType("text");
                entity.Property(x => x.EmergencyPhone).HasMaxLength(64);
                entity.Property(x => x.WhatsappNumber).HasMaxLength(64);
                entity.Property(x => x.WhatsappMessage).HasColumnType("text");
            });

            builder.Entity<ContactFormField>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);
                entity.HasIndex(x => x.IsActive);

                entity.Property(x => x.Label).HasMaxLength(256);
                entity.Property(x => x.Type).HasMaxLength(64);
                entity.Property(x => x.Placeholder).HasMaxLength(256);

                var optionsProperty = entity.Property(x => x.Options);
                optionsProperty.HasConversion(
                    v => JsonSerializer.Serialize(v ?? new List<string>(), (JsonSerializerOptions?)null),
                    v => string.IsNullOrWhiteSpace(v)
                        ? new List<string>()
                        : JsonSerializer.Deserialize<List<string>>(v, (JsonSerializerOptions?)null) ?? new List<string>());
                optionsProperty.Metadata.SetValueComparer(new Microsoft.EntityFrameworkCore.ChangeTracking.ValueComparer<List<string>>(
                    (a, b) => a == null && b == null || (a != null && b != null && a.SequenceEqual(b)),
                    v => v == null ? 0 : v.Aggregate(0, (hash, item) => HashCode.Combine(hash, item == null ? 0 : item.GetHashCode())),
                    v => v == null ? new List<string>() : v.ToList()));
                optionsProperty.HasColumnType("longtext");
            });

            builder.Entity<ContactSubmission>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.CreatedAt);
                entity.HasIndex(x => x.IsRead);

                entity.Property(x => x.Name).HasMaxLength(256);
                entity.Property(x => x.Email).HasMaxLength(256);
                entity.Property(x => x.Phone).HasMaxLength(64);
                entity.Property(x => x.Service).HasMaxLength(256);
                entity.Property(x => x.Message).HasMaxLength(4000);
            });

            builder.Entity<FooterSettings>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.UpdatedAt);

                entity.Property(x => x.CompanyDescription).HasMaxLength(2000);
                entity.Property(x => x.CopyrightText).HasMaxLength(512);
                entity.Property(x => x.PrivacyLink).HasMaxLength(2048);
                entity.Property(x => x.TermsLink).HasMaxLength(2048);
            });

            builder.Entity<FooterPhone>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);
                entity.HasIndex(x => x.IsActive);

                entity.Property(x => x.Number).HasMaxLength(64);
                entity.Property(x => x.Label).HasMaxLength(128);
            });

            builder.Entity<FooterEmail>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);
                entity.HasIndex(x => x.IsActive);

                entity.Property(x => x.Address).HasMaxLength(256);
                entity.Property(x => x.Label).HasMaxLength(128);
            });

            builder.Entity<FooterAddress>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);
                entity.HasIndex(x => x.IsActive);

                entity.Property(x => x.Address).HasMaxLength(512);
                entity.Property(x => x.Label).HasMaxLength(128);
            });

            builder.Entity<FooterServiceItem>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);
                entity.HasIndex(x => x.IsActive);

                entity.Property(x => x.Name).HasMaxLength(256);
            });

            builder.Entity<FooterSocialLink>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);
                entity.HasIndex(x => x.IsActive);

                entity.Property(x => x.Platform).HasMaxLength(128);
                entity.Property(x => x.Url).HasMaxLength(2048);
                entity.Property(x => x.Icon).HasMaxLength(128);
            });

            builder.Entity<FooterQuickLink>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Order);
                entity.HasIndex(x => x.IsActive);

                entity.Property(x => x.Label).HasMaxLength(256);
                entity.Property(x => x.Href).HasMaxLength(512);
            });

            builder.Entity<SeoPage>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.Path);

                entity.Property(x => x.Id).HasMaxLength(64);
                entity.Property(x => x.Name).HasMaxLength(256);
                entity.Property(x => x.Path).HasMaxLength(256);
                entity.Property(x => x.Title).HasMaxLength(256);
                entity.Property(x => x.Description).HasColumnType("text");
                entity.Property(x => x.Keywords).HasColumnType("text");
                entity.Property(x => x.OgImage).HasMaxLength(2048);
                entity.Property(x => x.OgTitle).HasMaxLength(256);
                entity.Property(x => x.OgDescription).HasColumnType("text");
                entity.Property(x => x.Canonical).HasMaxLength(2048);
            });

            builder.Entity<SeoGeneralSettings>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.UpdatedAt);

                entity.Property(x => x.SiteName).HasMaxLength(256);
                entity.Property(x => x.SiteUrl).HasMaxLength(2048);
                entity.Property(x => x.DefaultLanguage).HasMaxLength(16);
                entity.Property(x => x.Favicon).HasMaxLength(256);
                entity.Property(x => x.Robots).HasMaxLength(64);
                entity.Property(x => x.GoogleAnalyticsId).HasMaxLength(64);
                entity.Property(x => x.GoogleVerification).HasMaxLength(256);
                entity.Property(x => x.BingVerification).HasMaxLength(256);
                entity.Property(x => x.TwitterHandle).HasMaxLength(64);
                entity.Property(x => x.FacebookAppId).HasMaxLength(128);
            });

            builder.Entity<SiteSettings>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.UpdatedAt);

                entity.Property(x => x.SiteName).HasMaxLength(256);
                entity.Property(x => x.SiteTagline).HasMaxLength(256);
                entity.Property(x => x.SiteEmail).HasMaxLength(256);
                entity.Property(x => x.SitePhone).HasMaxLength(64);
                entity.Property(x => x.SiteAddress).HasMaxLength(512);
                entity.Property(x => x.Logo).HasMaxLength(2048);
                entity.Property(x => x.Favicon).HasMaxLength(2048);
                entity.Property(x => x.FooterText).HasMaxLength(512);
                entity.Property(x => x.WorkingHours).HasMaxLength(256);
                entity.Property(x => x.WhatsappNumber).HasMaxLength(64);
                entity.Property(x => x.GoogleMapsEmbed).HasColumnType("text");
            });

            builder.Entity<ThemeSettings>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.UpdatedAt);

                entity.Property(x => x.PrimaryColor).HasMaxLength(16);
                entity.Property(x => x.SecondaryColor).HasMaxLength(16);
                entity.Property(x => x.AccentColor).HasMaxLength(16);
                entity.Property(x => x.FontFamily).HasMaxLength(64);
            });

            builder.Entity<NotificationSettings>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.UpdatedAt);

                entity.Property(x => x.NotificationEmail).HasMaxLength(256);
            });

            builder.Entity<SecuritySettings>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.UpdatedAt);

                entity.Property(x => x.IpWhitelist).HasMaxLength(2000);
            });

            builder.Entity<SettingsBackup>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.CreatedAt);

                entity.Property(x => x.Name).HasMaxLength(256);
                entity.Property(x => x.DataJson).HasColumnType("longtext");
            });

            builder.Entity<Notification>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.CreatedAt);
                entity.HasIndex(x => x.IsRead);
                entity.HasIndex(x => x.Type);

                entity.Property(x => x.Type).HasMaxLength(32);
                entity.Property(x => x.Title).HasMaxLength(256);
                entity.Property(x => x.Message).HasMaxLength(2000);
            });

            builder.Entity<SiteVisitor>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.VisitDate);
                entity.HasIndex(x => x.IpHash);
                entity.HasIndex(x => new { x.IpHash, x.VisitDate }).IsUnique();

                entity.Property(x => x.IpHash).HasMaxLength(64);
            });

            builder.Entity<AuditLog>(entity =>
            {
                entity.HasKey(x => x.Id);

                entity.HasIndex(x => x.CreatedAt);
                entity.HasIndex(x => x.EventType);
                entity.HasIndex(x => x.UserId);

                entity.Property(x => x.EventType).HasMaxLength(64);
                entity.Property(x => x.Method).HasMaxLength(16);
                entity.Property(x => x.Path).HasMaxLength(512);
                entity.Property(x => x.UserId).HasMaxLength(450);
                entity.Property(x => x.UserEmail).HasMaxLength(256);
                entity.Property(x => x.IpAddress).HasMaxLength(64);
                entity.Property(x => x.UserAgent).HasMaxLength(512);
                entity.Property(x => x.RequestBody).HasColumnType("longtext");
            });
        }
    }
}
