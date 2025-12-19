using baskarhafriyat_website.Models.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace baskarhafriyat_website.Data
{
    public static class SeedData
    {
        public static async Task EnsureSeededAsync(IServiceProvider services, IConfiguration configuration)
        {
            using var scope = services.CreateScope();

            var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
            var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

            foreach (var role in new[] { "Admin", "SuperAdmin" })
            {
                if (!await roleManager.RoleExistsAsync(role))
                {
                    await roleManager.CreateAsync(new IdentityRole(role));
                }
            }

            var email = configuration["SeedAdmin:Email"];
            var password = configuration["SeedAdmin:Password"];
            var roleToAssign = configuration["SeedAdmin:Role"] ?? "Admin";

            if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
            {
                return;
            }

            var user = await userManager.FindByEmailAsync(email);
            if (user == null)
            {
                user = new ApplicationUser
                {
                    UserName = email,
                    Email = email,
                    EmailConfirmed = true
                };

                var createResult = await userManager.CreateAsync(user, password);
                if (!createResult.Succeeded)
                {
                    return;
                }
            }

            var passwordMatches = await userManager.CheckPasswordAsync(user, password);
            if (!passwordMatches)
            {
                IdentityResult resetResult;
                if (await userManager.HasPasswordAsync(user))
                {
                    var resetToken = await userManager.GeneratePasswordResetTokenAsync(user);
                    resetResult = await userManager.ResetPasswordAsync(user, resetToken, password);
                }
                else
                {
                    resetResult = await userManager.AddPasswordAsync(user, password);
                }

                if (!resetResult.Succeeded)
                {
                    return;
                }
            }

            if (!await userManager.IsInRoleAsync(user, roleToAssign))
            {
                await userManager.AddToRoleAsync(user, roleToAssign);
            }

            // Seed HomePage data
            await SeedHomePageDataAsync(db);
        }

        private static async Task SeedHomePageDataAsync(ApplicationDbContext db)
        {
            var now = DateTime.UtcNow;

            // Seed Hero
            if (!await db.HomePageHeroes.AnyAsync())
            {
                db.HomePageHeroes.Add(new HomePageHero
                {
                    Id = Guid.NewGuid(),
                    Title1 = "Projelerinize",
                    Title2 = "Güç Katıyoruz",
                    Subtitle = "En son teknoloji hafriyat ekipmanları ve uzman ekibimizle projelerinizi zamanında ve kaliteli bir şekilde tamamlayın.",
                    Badge = "Profesyonel İş Makinası Kiralama",
                    BackgroundImage = "https://images.unsplash.com/photo-1628645419184-26a1f2757340",
                    CreatedAt = now,
                    UpdatedAt = now
                });
                await db.SaveChangesAsync();
            }

            // Seed Features
            if (!await db.HomePageFeatures.AnyAsync())
            {
                var features = new[]
                {
                    new HomePageFeature
                    {
                        Id = Guid.NewGuid(),
                        Icon = "Shield",
                        Title = "Güvenilir Hizmet",
                        Description = "Profesyonel ekibimiz ve sıfır kazalı filosu ile güvenli hizmet",
                        Order = 0,
                        IsActive = true,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new HomePageFeature
                    {
                        Id = Guid.NewGuid(),
                        Icon = "Clock",
                        Title = "7/24 Destek",
                        Description = "Her zaman yanınızdayız, kesintisiz destek ve hızlı çözüm",
                        Order = 1,
                        IsActive = true,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new HomePageFeature
                    {
                        Id = Guid.NewGuid(),
                        Icon = "Award",
                        Title = "Uzman Ekip",
                        Description = "15 yıllık tecrübe ile sektörde lider konumdayız",
                        Order = 2,
                        IsActive = true,
                        CreatedAt = now,
                        UpdatedAt = now
                    }
                };

                db.HomePageFeatures.AddRange(features);
                await db.SaveChangesAsync();
            }

            // Seed Service Preview Items
            if (!await db.HomePageServicePreviewItems.AnyAsync())
            {
                var services = new[]
                {
                    new HomePageServicePreviewItem
                    {
                        Id = Guid.NewGuid(),
                        Name = "Ekskavatör Kiralama",
                        Projects = "250+",
                        Order = 0,
                        IsActive = true,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new HomePageServicePreviewItem
                    {
                        Id = Guid.NewGuid(),
                        Name = "Dozer Kiralama",
                        Projects = "180+",
                        Order = 1,
                        IsActive = true,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new HomePageServicePreviewItem
                    {
                        Id = Guid.NewGuid(),
                        Name = "Greyder Kiralama",
                        Projects = "120+",
                        Order = 2,
                        IsActive = true,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new HomePageServicePreviewItem
                    {
                        Id = Guid.NewGuid(),
                        Name = "Yükleyici Kiralama",
                        Projects = "200+",
                        Order = 3,
                        IsActive = true,
                        CreatedAt = now,
                        UpdatedAt = now
                    }
                };

                db.HomePageServicePreviewItems.AddRange(services);
                await db.SaveChangesAsync();
            }

            // Seed About data
            await SeedAboutDataAsync(db);
        }

        private static async Task SeedAboutDataAsync(ApplicationDbContext db)
        {
            var now = DateTime.UtcNow;

            // Seed About Story
            if (!await db.AboutStories.AnyAsync())
            {
                db.AboutStories.Add(new AboutStory
                {
                    Id = Guid.NewGuid(),
                    Title = "Hikayemiz",
                    Paragraph1 = "2010 yılında İstanbul'da küçük bir ekiple başlayan BAŞ & KAR, bugün Türkiye'nin en güvenilir hafriyat ekipmanı kiralama şirketlerinden biri haline gelmiştir.",
                    Paragraph2 = "İlk günden itibaren kalite, güvenlik ve müşteri memnuniyetini ön planda tutan yaklaşımımız, bizi sektörde lider konuma taşıdı. 50'den fazla modern iş makinası ve 150 kişilik profesyonel ekibimizle, her ölçekte projeye hizmet veriyoruz.",
                    Paragraph3 = "ISO sertifikalı işletmemiz, sıfır kazalı çalışma prensibiyle sektörde örnek teşkil etmektedir.",
                    Image = "https://images.unsplash.com/photo-1580901369227-308f6f40bdeb",
                    CreatedAt = now,
                    UpdatedAt = now
                });
                await db.SaveChangesAsync();
            }

            // Seed About Values
            if (!await db.AboutValues.AnyAsync())
            {
                var values = new[]
                {
                    new AboutValue
                    {
                        Id = Guid.NewGuid(),
                        Icon = "Target",
                        Title = "Misyonumuz",
                        Description = "Müşterilerimizin projelerini en kaliteli ekipman ve profesyonel hizmetle destekleyerek sektörde standart oluşturmak.",
                        Order = 0,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new AboutValue
                    {
                        Id = Guid.NewGuid(),
                        Icon = "Eye",
                        Title = "Vizyonumuz",
                        Description = "Türkiye'nin lider hafriyat ekipmanı kiralama şirketi olarak, uluslararası pazarda da söz sahibi olmak.",
                        Order = 1,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new AboutValue
                    {
                        Id = Guid.NewGuid(),
                        Icon = "Award",
                        Title = "Kalite Politikamız",
                        Description = "En yüksek kalite standartlarını koruyarak, sıfır kazalı ve kesintisiz hizmet sunmak.",
                        Order = 2,
                        CreatedAt = now,
                        UpdatedAt = now
                    }
                };

                db.AboutValues.AddRange(values);
                await db.SaveChangesAsync();
            }

            // Seed About Stats
            if (!await db.AboutStats.AnyAsync())
            {
                var stats = new[]
                {
                    new AboutStat
                    {
                        Id = Guid.NewGuid(),
                        Icon = "Users",
                        Value = "150+",
                        Label = "Profesyonel Ekip",
                        Order = 0,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new AboutStat
                    {
                        Id = Guid.NewGuid(),
                        Icon = "TrendingUp",
                        Value = "750+",
                        Label = "Tamamlanan Proje",
                        Order = 1,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new AboutStat
                    {
                        Id = Guid.NewGuid(),
                        Icon = "Shield",
                        Value = "15",
                        Label = "Yıllık Tecrübe",
                        Order = 2,
                        CreatedAt = now,
                        UpdatedAt = now
                    }
                };

                db.AboutStats.AddRange(stats);
                await db.SaveChangesAsync();
            }

            // Seed About Timeline
            if (!await db.AboutTimelineItems.AnyAsync())
            {
                var timeline = new[]
                {
                    new AboutTimelineItem
                    {
                        Id = Guid.NewGuid(),
                        Year = "2010",
                        Title = "Kuruluş",
                        Description = "İstanbul'da 5 makine ile başladık.",
                        Order = 0,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new AboutTimelineItem
                    {
                        Id = Guid.NewGuid(),
                        Year = "2013",
                        Title = "Genişleme",
                        Description = "Filo sayımız 20'ye ulaştı.",
                        Order = 1,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new AboutTimelineItem
                    {
                        Id = Guid.NewGuid(),
                        Year = "2017",
                        Title = "ISO Sertifikası",
                        Description = "Uluslararası kalite belgesi aldık.",
                        Order = 2,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new AboutTimelineItem
                    {
                        Id = Guid.NewGuid(),
                        Year = "2020",
                        Title = "Dijital Dönüşüm",
                        Description = "Akıllı filo yönetim sistemine geçtik.",
                        Order = 3,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new AboutTimelineItem
                    {
                        Id = Guid.NewGuid(),
                        Year = "2025",
                        Title = "Liderlik",
                        Description = "Sektörde öncü konumdayız.",
                        Order = 4,
                        CreatedAt = now,
                        UpdatedAt = now
                    }
                };

                db.AboutTimelineItems.AddRange(timeline);
                await db.SaveChangesAsync();
            }

            // Seed Fleet data
            await SeedFleetDataAsync(db);
        }

        private static async Task SeedFleetDataAsync(ApplicationDbContext db)
        {
            var now = DateTime.UtcNow;

            if (!await db.Machines.AnyAsync())
            {
                var machines = new[]
                {
                    new Machine { Id = Guid.NewGuid(), Name = "Kazıcı Yükleyici", Category = "Kazıcı Yükleyici", Capacity = "8 Ton", Specs = new MachineSpecs { Power = "109 HP", Bucket = "0.9 m³", Reach = "6.1 m", Year = "2023" }, Image = "/uploads/resimler/IMG-20251211-WA0003.jpg", Description = "Şehir içi ve dar alanlarda kazı, yükleme ve taşıma için çok amaçlı makine.", IsActive = true, Order = 0, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Mini Ekskavatör", Category = "Ekskavatör", Capacity = "3 Ton", Specs = new MachineSpecs { Power = "25 HP", Bucket = "0.15 m³", Reach = "5 m", Year = "2024" }, Image = "/uploads/resimler/IMG-20251211-WA0004.jpg", Description = "Peyzaj, altyapı ve dar alanlarda hassas kazı işleri için kompakt çözüm.", IsActive = true, Order = 1, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Paletli Ekskavatör", Category = "Ekskavatör", Capacity = "21 Ton", Specs = new MachineSpecs { Power = "150 HP", Bucket = "1.1 m³", Reach = "9.8 m", Year = "2023" }, Image = "/uploads/resimler/IMG-20251211-WA0005.jpg", Description = "Temel kazısı, hafriyat ve genel kazı işlerinde yüksek performans.", IsActive = true, Order = 2, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Damperli Kamyon", Category = "Damperli Kamyon", Capacity = "16 Ton", Specs = new MachineSpecs { Power = "380 HP", Bucket = "10 m³", Reach = "-", Year = "2024" }, Image = "/uploads/resimler/IMG-20251211-WA0006.jpg", Description = "Şantiye içi hafriyat ve malzeme taşımada güvenilir çözüm.", IsActive = true, Order = 3, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Ön Yükleyici", Category = "Yükleyici", Capacity = "18 Ton", Specs = new MachineSpecs { Power = "240 HP", Bucket = "3.8 m³", Reach = "-", Year = "2023" }, Image = "/uploads/resimler/IMG-20251211-WA0007.jpg", Description = "Malzeme yükleme, taşıma ve stoklama işlerinde güçlü çözüm.", IsActive = true, Order = 4, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Kompakt Yükleyici", Category = "Yükleyici", Capacity = "3.5 Ton", Specs = new MachineSpecs { Power = "95 HP", Bucket = "0.6 m³", Reach = "-", Year = "2024" }, Image = "/uploads/resimler/IMG-20251211-WA0008.jpg", Description = "Dar alanlarda yükleme, peyzaj ve temizlik için mükemmel manevra.", IsActive = true, Order = 5, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Greyder", Category = "Greyder", Capacity = "18 Ton", Specs = new MachineSpecs { Power = "210 HP", Bucket = "4.3 m", Reach = "-", Year = "2024" }, Image = "/uploads/resimler/IMG-20251211-WA0009.jpg", Description = "Yol yapımı, zemin tesviyesi ve hassas düzenleme işlerinde uzman.", IsActive = true, Order = 6, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Paletli Dozer", Category = "Dozer", Capacity = "20 Ton", Specs = new MachineSpecs { Power = "215 HP", Bucket = "5 m³", Reach = "-", Year = "2023" }, Image = "/uploads/resimler/IMG-20251211-WA0010.jpg", Description = "Arazi açma, tesviye ve toprak itiş işlerinde güçlü performans.", IsActive = true, Order = 7, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Hidrolik Kırıcılı Ekskavatör", Category = "Ekskavatör", Capacity = "24 Ton", Specs = new MachineSpecs { Power = "170 HP", Bucket = "1.2 m³", Reach = "10.5 m", Year = "2024" }, Image = "/uploads/resimler/IMG-20251211-WA0011.jpg", Description = "Beton kırma, yıkım ve sert zemin kazısı için özel ekipman.", IsActive = true, Order = 8, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Teleskopik Yükleyici", Category = "Yükleyici", Capacity = "3.5 Ton", Specs = new MachineSpecs { Power = "110 HP", Bucket = "-", Reach = "7 m", Year = "2023" }, Image = "/uploads/resimler/IMG-20251211-WA0012.jpg", Description = "Yükseklere malzeme taşıma ve yerleştirme için teleskopik kol.", IsActive = true, Order = 9, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Tandem Silindir", Category = "Silindir", Capacity = "11 Ton", Specs = new MachineSpecs { Power = "130 HP", Bucket = "-", Reach = "-", Year = "2024" }, Image = "/uploads/resimler/IMG-20251211-WA0013.jpg", Description = "Asfalt ve zemin sıkıştırma işlerinde vibrasyonlu silindir.", IsActive = true, Order = 10, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Ağır Damperli Kamyon", Category = "Damperli Kamyon", Capacity = "40 Ton", Specs = new MachineSpecs { Power = "420 HP", Bucket = "24 m³", Reach = "-", Year = "2023" }, Image = "/uploads/resimler/IMG-20251211-WA0014.jpg", Description = "Büyük hacimli hafriyat ve malzeme taşımada yüksek kapasite.", IsActive = true, Order = 11, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Orta Tonajlı Ekskavatör", Category = "Ekskavatör", Capacity = "22 Ton", Specs = new MachineSpecs { Power = "155 HP", Bucket = "1.0 m³", Reach = "10 m", Year = "2024" }, Image = "/uploads/resimler/IMG-20251211-WA0015.jpg", Description = "Genel kazı ve hafriyat işlerinde güvenilir çözüm.", IsActive = true, Order = 12, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Ağır Tonajlı Ekskavatör", Category = "Ekskavatör", Capacity = "45 Ton", Specs = new MachineSpecs { Power = "370 HP", Bucket = "2.3 m³", Reach = "12 m", Year = "2023" }, Image = "/uploads/resimler/IMG-20251211-WA0016.jpg", Description = "Büyük ölçekli projeler ve derin kazı işlerinde maksimum güç.", IsActive = true, Order = 13, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Paletli Ekskavatör 23 Ton", Category = "Ekskavatör", Capacity = "23 Ton", Specs = new MachineSpecs { Power = "160 HP", Bucket = "1.15 m³", Reach = "10.2 m", Year = "2024" }, Image = "/uploads/resimler/IMG-20251211-WA0017.jpg", Description = "Orta ve büyük ölçekli kazı işlerinde yüksek verimlilik.", IsActive = true, Order = 14, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Forklift", Category = "Forklift", Capacity = "2.5 Ton", Specs = new MachineSpecs { Power = "55 HP", Bucket = "-", Reach = "4.7 m", Year = "2023" }, Image = "/uploads/resimler/IMG-20251211-WA0018.jpg", Description = "Depo ve şantiye alanlarında paletli yük taşıma ve istifleme.", IsActive = true, Order = 15, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Büyük Tonajlı Ekskavatör", Category = "Ekskavatör", Capacity = "50 Ton", Specs = new MachineSpecs { Power = "360 HP", Bucket = "2.4 m³", Reach = "13 m", Year = "2024" }, Image = "/uploads/resimler/IMG-20251211-WA0019.jpg", Description = "Baraj, büyük inşaat ve maden projelerinde ağır hizmet.", IsActive = true, Order = 16, CreatedAt = now, UpdatedAt = now },
                    new Machine { Id = Guid.NewGuid(), Name = "Paletli Vinç", Category = "Vinç", Capacity = "90 Ton", Specs = new MachineSpecs { Power = "275 HP", Bucket = "-", Reach = "45 m", Year = "2023" }, Image = "/uploads/resimler/IMG-20251211-WA0020.jpg", Description = "Ağır yük kaldırma ve montaj işlerinde yüksek kapasiteli vinç.", IsActive = true, Order = 17, CreatedAt = now, UpdatedAt = now }
                };

                db.Machines.AddRange(machines);
                await db.SaveChangesAsync();
            }

            // Seed Services data
            await SeedServicesDataAsync(db);
        }

        private static async Task SeedServicesDataAsync(ApplicationDbContext db)
        {
            var now = DateTime.UtcNow;

            // Seed Services
            if (!await db.Services.AnyAsync())
            {
                var services = new[]
                {
                    new Service
                    {
                        Id = Guid.NewGuid(),
                        Title = "Kazı ve Hafriyat İşleri",
                        Description = "Temel kazısı, arazi düzenleme ve hafriyat projelerinde eksiksiz hizmet. Mini ekskavatörden ağır tonajlı makinelere kadar geniş filomuzla her ölçekte proje.",
                        Features = new List<string> { "Temel ve Derin Kazı", "Altyapı Kazıları", "Peyzaj Düzenleme", "Profesyonel Operatör" },
                        Image = "/uploads/resimler/IMG-20251211-WA0021.jpg",
                        Icon = "Wrench",
                        IsActive = true,
                        Order = 0,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new Service
                    {
                        Id = Guid.NewGuid(),
                        Title = "Arazi Tesviye ve Düzenleme",
                        Description = "Dozer, greyder ve silindir ekipmanlarımızla arazi açma, tesviye, yol yapımı ve zemin sıkıştırma hizmetleri sunuyoruz.",
                        Features = new List<string> { "GPS Destekli Tesviye", "Yol İnşaatı", "Şantiye Hazırlık", "Kar ve Moloz Temizleme" },
                        Image = "/uploads/resimler/IMG-20251211-WA0022.jpg",
                        Icon = "Zap",
                        IsActive = true,
                        Order = 1,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new Service
                    {
                        Id = Guid.NewGuid(),
                        Title = "Yükleme ve Nakliye",
                        Description = "Yükleyici, forklift ve damperli kamyonlarımızla malzeme taşıma, yükleme, boşaltma ve istiflemede hızlı çözümler.",
                        Features = new List<string> { "Ağır Tonaj Taşıma", "Malzeme İstifleme", "Şantiye Lojistiği", "Hızlı Sevkiyat" },
                        Image = "/uploads/resimler/IMG-20251211-WA0023.jpg",
                        Icon = "Users",
                        IsActive = true,
                        Order = 2,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new Service
                    {
                        Id = Guid.NewGuid(),
                        Title = "Özel Ekipman ve Demolisyon",
                        Description = "Hidrolik kırıcı, kazık çakma makinesi ve vinç gibi özel ekipmanlarla yıkım, kırma ve montaj işlerinde uzman destek.",
                        Features = new List<string> { "Beton ve Kaya Kırma", "Yıkım İşleri", "Kazık Çakma", "Vinç ve Kaldırma" },
                        Image = "/uploads/resimler/IMG-20251211-WA0024.jpg",
                        Icon = "PhoneCall",
                        IsActive = true,
                        Order = 3,
                        CreatedAt = now,
                        UpdatedAt = now
                    }
                };

                db.Services.AddRange(services);
                await db.SaveChangesAsync();
            }

            // Seed Additional Services
            if (!await db.AdditionalServices.AnyAsync())
            {
                var additionalServices = new[]
                {
                    new AdditionalService { Id = Guid.NewGuid(), Name = "Operatör Eğitimi", IsActive = true, Order = 0, CreatedAt = now, UpdatedAt = now },
                    new AdditionalService { Id = Guid.NewGuid(), Name = "Teknik Destek", IsActive = true, Order = 1, CreatedAt = now, UpdatedAt = now },
                    new AdditionalService { Id = Guid.NewGuid(), Name = "Bakım ve Onarım", IsActive = true, Order = 2, CreatedAt = now, UpdatedAt = now },
                    new AdditionalService { Id = Guid.NewGuid(), Name = "Nakliye Hizmeti", IsActive = true, Order = 3, CreatedAt = now, UpdatedAt = now },
                    new AdditionalService { Id = Guid.NewGuid(), Name = "Sigorta Hizmetleri", IsActive = true, Order = 4, CreatedAt = now, UpdatedAt = now },
                    new AdditionalService { Id = Guid.NewGuid(), Name = "Proje Danışmanlığı", IsActive = true, Order = 5, CreatedAt = now, UpdatedAt = now }
                };

                db.AdditionalServices.AddRange(additionalServices);
                await db.SaveChangesAsync();
            }

            // Seed Contact data
            await SeedContactDataAsync(db);

            // Seed Settings/SEO/Footer data
            await SeedSettingsSeoFooterDataAsync(db);
        }

        private static async Task SeedContactDataAsync(ApplicationDbContext db)
        {
            var now = DateTime.UtcNow;

            if (!await db.ContactSettings.AnyAsync())
            {
                db.ContactSettings.Add(new ContactSettings
                {
                    Id = Guid.NewGuid(),
                    HeroTitle = "İletişim",
                    HeroSubtitle = "Profesyonel ekibimiz sizinle iletişime geçmek ve projelerinize en uygun çözümleri sunmak için hazır.",
                    FormTitle = "Teklif Alın",
                    FormSubtitle = "Formu doldurun, size en kısa sürede dönüş yapalım.",
                    MapIframe = "<iframe src=\"https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3009.1572759825583!2d29.034567315415147!3d41.04091397929715!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cab7e75571e4bd%3A0x1e1e0f0f0f0f0f0f!2sIstanbul%2C%20Turkey!5e0!3m2!1sen!2str!4v1620000000000!5m2!1sen!2str\" width=\"100%\" height=\"100%\" style=\"border:0;\" allowfullscreen=\"\" loading=\"lazy\"></iframe>",
                    EmergencyTitle = "7/24 Acil Destek",
                    EmergencyText = "Acil durumlar için 7 gün 24 saat ulaşabileceğiniz destek hattımız hizmetinizdedir.",
                    EmergencyPhone = "+90 555 123 45 67",
                    WhatsappNumber = "905551234567",
                    WhatsappMessage = "Merhaba, BAŞ & KAR hizmetleri hakkında bilgi almak istiyorum.",
                    WhatsappEnabled = true,
                    CtaBackgroundImage = "https://images.unsplash.com/photo-1610477865545-37711c53144d",
                    CreatedAt = now,
                    UpdatedAt = now
                });

                await db.SaveChangesAsync();
            }

            if (!await db.ContactInfoItems.AnyAsync())
            {
                db.ContactInfoItems.AddRange(
                    new ContactInfoItem
                    {
                        Id = Guid.NewGuid(),
                        Icon = "Phone",
                        Title = "Telefon",
                        Details = new List<string> { "+90 555 123 45 67", "+90 555 987 65 43" },
                        Link = "tel:+905551234567",
                        IsActive = true,
                        Order = 0,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new ContactInfoItem
                    {
                        Id = Guid.NewGuid(),
                        Icon = "Mail",
                        Title = "E-posta",
                        Details = new List<string> { "info@baskar.com", "destek@baskar.com" },
                        Link = "mailto:info@baskar.com",
                        IsActive = true,
                        Order = 1,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new ContactInfoItem
                    {
                        Id = Guid.NewGuid(),
                        Icon = "MapPin",
                        Title = "Adres",
                        Details = new List<string> { "Merkez Ofis", "İstanbul, Türkiye" },
                        Link = "#",
                        IsActive = true,
                        Order = 2,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new ContactInfoItem
                    {
                        Id = Guid.NewGuid(),
                        Icon = "Clock",
                        Title = "Çalışma Saatleri",
                        Details = new List<string> { "Pazartesi - Cuma: 08:00 - 18:00", "Cumartesi: 09:00 - 15:00" },
                        Link = "#",
                        IsActive = true,
                        Order = 3,
                        CreatedAt = now,
                        UpdatedAt = now
                    }
                );

                await db.SaveChangesAsync();
            }

            if (!await db.ContactSocialLinks.AnyAsync())
            {
                db.ContactSocialLinks.AddRange(
                    new ContactSocialLink
                    {
                        Id = Guid.NewGuid(),
                        Platform = "Instagram",
                        Url = "https://instagram.com/baskar",
                        Icon = "Instagram",
                        IsActive = true,
                        Order = 0,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new ContactSocialLink
                    {
                        Id = Guid.NewGuid(),
                        Platform = "Facebook",
                        Url = "https://facebook.com/baskar",
                        Icon = "Facebook",
                        IsActive = true,
                        Order = 1,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new ContactSocialLink
                    {
                        Id = Guid.NewGuid(),
                        Platform = "Twitter",
                        Url = "https://twitter.com/baskar",
                        Icon = "Twitter",
                        IsActive = true,
                        Order = 2,
                        CreatedAt = now,
                        UpdatedAt = now
                    }
                );

                await db.SaveChangesAsync();
            }

            if (!await db.ContactFormFields.AnyAsync())
            {
                db.ContactFormFields.AddRange(
                    new ContactFormField
                    {
                        Id = Guid.NewGuid(),
                        Label = "Ad Soyad",
                        Type = "text",
                        Required = true,
                        Placeholder = "Adınızı ve soyadınızı girin",
                        Options = new List<string>(),
                        IsActive = true,
                        Order = 0,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new ContactFormField
                    {
                        Id = Guid.NewGuid(),
                        Label = "E-posta",
                        Type = "email",
                        Required = true,
                        Placeholder = "ornek@email.com",
                        Options = new List<string>(),
                        IsActive = true,
                        Order = 1,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new ContactFormField
                    {
                        Id = Guid.NewGuid(),
                        Label = "Telefon",
                        Type = "tel",
                        Required = true,
                        Placeholder = "+90 555 123 45 67",
                        Options = new List<string>(),
                        IsActive = true,
                        Order = 2,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new ContactFormField
                    {
                        Id = Guid.NewGuid(),
                        Label = "Hizmet Seçimi",
                        Type = "select",
                        Required = true,
                        Placeholder = null,
                        Options = new List<string>
                        {
                            "Ekskavatör Kiralama",
                            "Dozer Kiralama",
                            "Greyder Kiralama",
                            "Yükleyici Kiralama",
                            "Diğer"
                        },
                        IsActive = true,
                        Order = 3,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new ContactFormField
                    {
                        Id = Guid.NewGuid(),
                        Label = "Mesajınız",
                        Type = "textarea",
                        Required = true,
                        Placeholder = "Projeniz hakkında detaylı bilgi verin...",
                        Options = new List<string>(),
                        IsActive = true,
                        Order = 4,
                        CreatedAt = now,
                        UpdatedAt = now
                    }
                );

                await db.SaveChangesAsync();
            }
        }

        private static async Task SeedSettingsSeoFooterDataAsync(ApplicationDbContext db)
        {
            var now = DateTime.UtcNow;

            if (!await db.SiteSettings.AnyAsync())
            {
                db.SiteSettings.Add(new SiteSettings
                {
                    Id = Guid.NewGuid(),
                    SiteName = "BAŞ & KAR",
                    SiteTagline = "Hafriyat İş Makinası Kiralama",
                    SiteEmail = "info@baskar.com",
                    SitePhone = "+90 555 123 45 67",
                    SiteAddress = "Merkez Ofis, İstanbul, Türkiye",
                    Logo = "https://customer-assets.emergentagent.com/job_0e9cc432-6468-480a-8ec5-24014712d8b7/artifacts/mhbq0w1u_Logo%20-%20D%C3%BCzenlendi.png",
                    Favicon = "/favicon.ico",
                    FooterText = "© 2025 BAŞ & KAR. Tüm hakları saklıdır.",
                    WorkingHours = "Pazartesi - Cuma: 08:00 - 18:00",
                    WhatsappNumber = "905551234567",
                    GoogleMapsEmbed = "",
                    CreatedAt = now,
                    UpdatedAt = now
                });
                await db.SaveChangesAsync();
            }

            if (!await db.ThemeSettings.AnyAsync())
            {
                db.ThemeSettings.Add(new ThemeSettings
                {
                    Id = Guid.NewGuid(),
                    PrimaryColor = "#D4AF37",
                    SecondaryColor = "#1a1a1a",
                    AccentColor = "#F5E6A3",
                    FontFamily = "Inter",
                    DarkMode = true,
                    AnimationsEnabled = true,
                    LoadingScreenEnabled = true,
                    CreatedAt = now,
                    UpdatedAt = now
                });
                await db.SaveChangesAsync();
            }

            if (!await db.NotificationSettings.AnyAsync())
            {
                db.NotificationSettings.Add(new NotificationSettings
                {
                    Id = Guid.NewGuid(),
                    EmailNotifications = true,
                    FormSubmissionAlert = true,
                    NewVisitorAlert = false,
                    WeeklyReport = true,
                    NotificationEmail = "admin@baskar.com",
                    CreatedAt = now,
                    UpdatedAt = now
                });
                await db.SaveChangesAsync();
            }

            if (!await db.SecuritySettings.AnyAsync())
            {
                db.SecuritySettings.Add(new SecuritySettings
                {
                    Id = Guid.NewGuid(),
                    TwoFactorEnabled = false,
                    SessionTimeout = 30,
                    LoginAttempts = 5,
                    IpWhitelist = "",
                    MaintenanceMode = false,
                    CreatedAt = now,
                    UpdatedAt = now
                });
                await db.SaveChangesAsync();
            }

            // Seed sample notifications for testing
            if (!await db.Notifications.AnyAsync())
            {
                db.Notifications.AddRange(
                    new Notification
                    {
                        Id = Guid.NewGuid(),
                        Type = "success",
                        Title = "Hoş Geldiniz",
                        Message = "Admin paneline hoş geldiniz! Tüm site ayarlarını buradan yönetebilirsiniz.",
                        IsRead = false,
                        CreatedAt = now.AddMinutes(-5)
                    },
                    new Notification
                    {
                        Id = Guid.NewGuid(),
                        Type = "info",
                        Title = "Sistem hazır",
                        Message = "Sistem başarıyla kuruldu ve çalışmaya hazır.",
                        IsRead = false,
                        CreatedAt = now.AddMinutes(-30)
                    },
                    new Notification
                    {
                        Id = Guid.NewGuid(),
                        Type = "warning",
                        Title = "SEO Ayarları",
                        Message = "SEO ayarlarını kontrol etmeyi unutmayın.",
                        IsRead = false,
                        CreatedAt = now.AddHours(-1)
                    }
                );
                await db.SaveChangesAsync();
            }

            // Seed Gallery Settings
            if (!await db.GallerySettings.AnyAsync())
            {
                db.GallerySettings.Add(new GallerySettings
                {
                    Id = Guid.NewGuid(),
                    Title = "Galerimiz",
                    Subtitle = "Projelerimizden kareler",
                    Description = "Yılların tecrübesiyle tamamladığımız projelerden görüntüler. Her bir fotoğraf, kaliteli işçiliğimizin ve müşteri memnuniyetine verdiğimiz önemin bir yansımasıdır.",
                    BackgroundImage = "https://images.unsplash.com/photo-1581094288338-2314dddb7ece?w=1600",
                    ItemsPerPage = 12,
                    ShowCategories = true,
                    CreatedAt = now,
                    UpdatedAt = now
                });
                await db.SaveChangesAsync();
            }

            // Seed Gallery Images - Using uploaded images from WA0025 onwards
            if (!await db.GalleryImages.AnyAsync())
            {
                var galleryImages = new List<GalleryImage>();
                var imageFiles = new[] { "IMG-20251211-WA0025.jpg", "IMG-20251211-WA0026.jpg", "IMG-20251211-WA0027.jpg", "IMG-20251211-WA0028.jpg", "IMG-20251211-WA0029.jpg", "IMG-20251211-WA0030.jpg", "IMG-20251211-WA0031.jpg", "IMG-20251211-WA0032.jpg", "IMG-20251211-WA0033.jpg", "IMG-20251211-WA0034.jpg", "IMG-20251211-WA0035.jpg", "IMG-20251211-WA0036.jpg", "IMG-20251211-WA0037.jpg", "IMG-20251211-WA0038.jpg", "IMG-20251211-WA0039.jpg", "IMG-20251211-WA0040.jpg", "IMG-20251211-WA0041.jpg", "IMG-20251211-WA0042.jpg", "IMG-20251211-WA0043.jpg", "IMG-20251211-WA0044.jpg", "IMG-20251211-WA0045.jpg", "IMG-20251211-WA0046.jpg", "IMG-20251211-WA0047.jpg", "IMG-20251211-WA0048.jpg", "IMG-20251211-WA0049.jpg", "IMG-20251211-WA0050.jpg", "IMG-20251211-WA0051.jpg", "IMG-20251211-WA0052.jpg", "IMG-20251211-WA0053.jpg", "IMG-20251211-WA0054.jpg", "IMG-20251211-WA0055.jpg", "IMG-20251211-WA0056.jpg", "IMG-20251211-WA0057.jpg", "IMG-20251211-WA0058.jpg", "IMG-20251211-WA0059.jpg", "IMG-20251211-WA0060.jpg", "IMG-20251211-WA0061.jpg", "IMG-20251211-WA0062.jpg", "IMG-20251211-WA0063.jpg", "IMG-20251211-WA0064.jpg", "IMG-20251211-WA0065.jpg", "IMG-20251211-WA0066.jpg", "IMG-20251211-WA0067.jpg", "IMG-20251211-WA0068.jpg", "IMG-20251211-WA0069.jpg", "IMG-20251211-WA0070.jpg", "IMG-20251211-WA0071.jpg", "IMG-20251211-WA0072.jpg", "IMG-20251211-WA0073.jpg", "IMG-20251211-WA0074.jpg", "IMG-20251211-WA0075.jpg", "IMG-20251211-WA0076.jpg", "IMG-20251211-WA0077.jpg", "IMG-20251211-WA0078.jpg", "IMG-20251211-WA0079.jpg", "IMG-20251211-WA0080.jpg", "IMG-20251211-WA0081.jpg", "IMG-20251211-WA0082.jpg", "IMG-20251211-WA0083.jpg", "IMG-20251211-WA0084.jpg", "IMG-20251211-WA0085.jpg", "IMG-20251211-WA0086.jpg", "IMG-20251211-WA0087.jpg", "IMG-20251211-WA0088.jpg", "IMG-20251211-WA0089.jpg", "IMG-20251211-WA0090.jpg", "IMG-20251211-WA0091.jpg", "IMG-20251211-WA0092.jpg", "IMG-20251211-WA0093.jpg", "IMG-20251211-WA0094.jpg", "IMG-20251211-WA0095.jpg", "IMG-20251211-WA0096.jpg", "IMG-20251211-WA0097.jpg", "IMG-20251211-WA0098.jpg", "IMG-20251211-WA0099.jpg", "IMG-20251211-WA0100.jpg", "IMG-20251211-WA0101.jpg", "IMG-20251211-WA0102.jpg", "IMG-20251211-WA0103.jpg", "IMG-20251211-WA0104.jpg", "IMG-20251211-WA0105.jpg", "WhatsApp Image 2025-12-11 at 13.22.15_bf5c63cf.jpg", "WhatsApp Image 2025-12-11 at 13.22.42_0a021ce1.jpg", "WhatsApp Image 2025-12-11 at 13.23.24_5cd1b49c.jpg" };
                
                var projectData = new[] {
                    ("Konut Projesi Temel Kazısı", "Apartman temeli için derin kazı çalışması", "Kazı İşleri"),
                    ("Sanayi Alanı Kazı Çalışması", "Fabrika inşaatı için geniş alan kazısı", "Kazı İşleri"),
                    ("Altyapı Kanal Kazısı", "Kanalizasyon ve drenaj hattı kazısı", "Kazı İşleri"),
                    ("Plaza Temeli Kazı İşlemi", "Çok katlı plaza temeli derin kazı", "Temel Kazı"),
                    ("AVM İnşaatı Kazı Sahası", "Alışveriş merkezi temel kazısı", "Temel Kazı"),
                    ("Köprü Temel Kazısı", "Köprü ayaklarının temel kazı çalışması", "Temel Kazı"),
                    ("Arazi Açma ve Tesviye", "İnşaat sahası arazi hazırlık çalışması", "Arazi Düzenleme"),
                    ("Şantiye Alanı Düzenleme", "Şantiye sahası zemin düzenleme", "Arazi Düzenleme"),
                    ("Dozer ile Arazi Tesviye", "Geniş alan arazi tesviye işlemi", "Arazi Düzenleme"),
                    ("Park Alanı Düzenlemesi", "Yeşil alan ve park düzenleme çalışması", "Arazi Düzenleme"),
                    ("Yol İnşaatı Temel Hazırlık", "Ana yol güzergahı zemin hazırlığı", "Yol Yapım"),
                    ("Asfalt Altı Zemin Hazırlığı", "Yol asfalt öncesi zemin sıkıştırma", "Yol Yapım"),
                    ("Otopark Alanı İnşaatı", "Kapalı otopark zemin düzenleme", "Yol Yapım"),
                    ("Bağlantı Yolu Yapımı", "Sanayi bölgesi bağlantı yolu", "Yol Yapım"),
                    ("Hafriyat Malzeme Taşıma", "Şantiyeden hafriyat nakli", "Nakliye"),
                    ("İnşaat Malzemesi Yükleme", "Damperli kamyon yükleme işlemi", "Nakliye"),
                    ("Toprak ve Moloz Taşıma", "Yıkım molozlarının nakli", "Nakliye"),
                    ("Dolgu Malzemesi Sevkiyatı", "Temel dolgusu için malzeme taşıma", "Nakliye"),
                    ("Beton Dökümü Hazırlık", "Temel beton dökümü öncesi hazırlık", "İnşaat Sahaları"),
                    ("Demir Donatı Montajı", "Temel demiri yerleştirme çalışması", "İnşaat Sahaları"),
                    ("Yıkım Çalışması", "Eski yapı yıkım işlemi", "İnşaat Sahaları"),
                    ("Kazık Çakma İşlemi", "Bina temeli kazık çakma", "İnşaat Sahaları"),
                    ("Villa İnşaatı Kazı", "Müstakil villa temel kazısı", "Kazı İşleri"),
                    ("Sanayi Tesisi Hafriyat", "Üretim tesisi hafriyat çalışması", "Kazı İşleri"),
                    ("Okul Binası Temel Kazı", "Eğitim tesisi temel kazısı", "Temel Kazı"),
                    ("Hastane İnşaatı Kazı", "Sağlık tesisi temel çalışması", "Temel Kazı"),
                    ("Spor Salonu Kazı İşlemi", "Spor kompleksi temel kazısı", "Temel Kazı"),
                    ("Tarımsal Sulama Kanalı", "Tarla sulama kanalı açma", "Kazı İşleri"),
                    ("Dere Yatağı Düzenleme", "Taşkın önleme dere ıslahı", "Arazi Düzenleme"),
                    ("Baraj Gövdesi Dolgu", "Toprak baraj dolgu çalışması", "Arazi Düzenleme"),
                    ("Stadyum İnşaatı Tesviye", "Spor stadyumu zemin hazırlığı", "Arazi Düzenleme"),
                    ("Kampüs Alanı Düzenleme", "Üniversite kampüsü arazi hazırlık", "Arazi Düzenleme"),
                    ("Bulvar İnşaatı", "Ana bulvar yol yapım çalışması", "Yol Yapım"),
                    ("Çevre Yolu Temel İşleri", "Şehir çevre yolu altyapısı", "Yol Yapım"),
                    ("Otoban Genişletme", "Mevcut otoban genişletme çalışması", "Yol Yapım"),
                    ("Kavşak Düzenleme İşleri", "Trafik kavşağı zemin hazırlığı", "Yol Yapım"),
                    ("Kum ve Çakıl Yükleme", "İnşaat malzemesi yükleme", "Nakliye"),
                    ("Beton Agregası Taşıma", "Hazır beton agregası nakli", "Nakliye"),
                    ("Demir Profil Nakli", "İnşaat demiri taşıma işlemi", "Nakliye"),
                    ("Prefabrik Panel Taşıma", "Prefabrik yapı elemanı nakli", "Nakliye"),
                    ("İskele Kurulum Çalışması", "Bina iskelesi montaj alanı", "İnşaat Sahaları"),
                    ("Vinç Montaj Sahası", "Kule vinç kurulum hazırlığı", "İnşaat Sahaları"),
                    ("Kalıp İmalat Alanı", "Beton kalıpları hazırlık sahası", "İnşaat Sahaları"),
                    ("Elektrik Trafosu Temel", "Trafo binası temel kazısı", "Temel Kazı"),
                    ("Su Deposu Kazı İşlemi", "Yeraltı su deposu kazısı", "Kazı İşleri"),
                    ("Doğalgaz Hattı Kazısı", "Doğalgaz boru hattı kazı", "Kazı İşleri"),
                    ("Fiber Optik Hat Kazısı", "Altyapı kablo hattı kazısı", "Kazı İşleri"),
                    ("Yeşil Alan Peyzaj Kazı", "Park peyzaj düzenleme kazısı", "Arazi Düzenleme"),
                    ("Golf Sahası Düzenleme", "Golf alanı arazi tesviyesi", "Arazi Düzenleme"),
                    ("Mesire Alanı Hazırlık", "Piknik alanı düzenleme", "Arazi Düzenleme"),
                    ("Bisiklet Yolu İnşaatı", "Bisiklet parkuru yapımı", "Yol Yapım"),
                    ("Yaya Yolu Düzenleme", "Yaya geçidi ve kaldırım", "Yol Yapım"),
                    ("Köy İçi Yol Yapımı", "Kırsal alan yol çalışması", "Yol Yapım"),
                    ("Tarım Yolu İnşaatı", "Tarla yolu açma çalışması", "Yol Yapım"),
                    ("Patoz Malzeme Serimi", "Yol altı malzeme serimi", "Nakliye"),
                    ("Asfalt Malzemesi Nakli", "Sıcak asfalt taşıma", "Nakliye"),
                    ("Stabilize Malzeme Taşıma", "Yol stabilizesi nakli", "Nakliye"),
                    ("Bordür Taşı Nakli", "Kaldırım bordürü taşıma", "Nakliye"),
                    ("Yer Altı Garaj Kazı", "Kapalı otopark kazı çalışması", "Kazı İşleri"),
                    ("Metro İstasyon Kazı", "Raylı sistem istasyon kazısı", "Kazı İşleri"),
                    ("Tünel Ağzı Kazı İşlemi", "Tünel giriş kazısı", "Kazı İşleri"),
                    ("Rıhtım İnşaat Kazı", "Liman rıhtımı kazı çalışması", "Kazı İşleri"),
                    ("Marina İnşaatı", "Yat limanı kazı işlemi", "Kazı İşleri"),
                    ("Plaj Düzenleme", "Sahil düzenleme çalışması", "Arazi Düzenleme"),
                    ("Kıyı Dolgusu", "Deniz dolgulama işlemi", "Arazi Düzenleme"),
                    ("İstinat Duvarı Temeli", "Dayanma duvarı temel kazısı", "Temel Kazı"),
                    ("Pergole Temeli", "Bahçe pergolesi temel kazısı", "Temel Kazı"),
                    ("Havuz İnşaatı Kazı", "Yüzme havuzu kazı işlemi", "Kazı İşleri"),
                    ("Süs Havuzu Düzenleme", "Peyzaj havuzu kazısı", "Kazı İşleri"),
                    ("Şelale İnşaatı", "Yapay şelale kazı çalışması", "Arazi Düzenleme"),
                    ("Gölet Düzenleme", "Süs göleti kazı ve tesviye", "Arazi Düzenleme"),
                    ("Tenis Kortu Hazırlık", "Tenis sahası zemin hazırlığı", "Arazi Düzenleme"),
                    ("Futbol Sahası Tesviye", "Spor sahası zemin düzenleme", "Arazi Düzenleme"),
                    ("Çocuk Parkı Kazı", "Oyun parkı zemin hazırlığı", "Kazı İşleri"),
                    ("Fitness Parkuru Hazırlık", "Açık hava spor alanı", "Arazi Düzenleme"),
                    ("Kültür Merkezi Temel", "Kültür tesisi temel kazısı", "Temel Kazı"),
                    ("Sergi Alanı İnşaatı", "Fuar alanı kazı çalışması", "Kazı İşleri"),
                    ("Cami Temel Kazısı", "İbadet yeri temel kazısı", "Temel Kazı"),
                    ("Cemevi İnşaatı", "Toplum merkezi temel kazı", "Temel Kazı"),
                    ("Düğün Salonu Temel", "Davet salonu temel kazısı", "Temel Kazı"),
                    ("Otel İnşaatı Kazı", "Konaklama tesisi kazı çalışması", "Kazı İşleri"),
                    ("Termal Tesis Kazı", "Kaplıca tesisi kazı işlemi", "Kazı İşleri")
                };

                for (int i = 0; i < imageFiles.Length; i++)
                {
                    var imageUrl = $"/uploads/resimler/{imageFiles[i]}";
                    var (title, desc, cat) = projectData[i % projectData.Length];
                    
                    galleryImages.Add(new GalleryImage
                    {
                        Id = Guid.NewGuid(),
                        Title = title,
                        Description = desc,
                        ImageUrl = imageUrl,
                        ThumbnailUrl = imageUrl,
                        MediumUrl = imageUrl,
                        Category = cat,
                        Order = i,
                        IsActive = true,
                        CreatedAt = now,
                        UpdatedAt = now
                    });
                }

                db.GalleryImages.AddRange(galleryImages);
                await db.SaveChangesAsync();
            }

            if (!await db.SeoGeneralSettings.AnyAsync())
            {
                db.SeoGeneralSettings.Add(new SeoGeneralSettings
                {
                    Id = Guid.NewGuid(),
                    SiteName = "BAŞ & KAR",
                    SiteUrl = "https://baskar.com",
                    DefaultLanguage = "tr",
                    Favicon = "/favicon.ico",
                    Robots = "index, follow",
                    GoogleAnalyticsId = "",
                    GoogleVerification = "",
                    BingVerification = "",
                    TwitterHandle = "@baskar",
                    FacebookAppId = "",
                    CreatedAt = now,
                    UpdatedAt = now
                });
                await db.SaveChangesAsync();
            }

            if (!await db.SeoPages.AnyAsync())
            {
                db.SeoPages.AddRange(
                    new SeoPage
                    {
                        Id = "home",
                        Name = "Ana Sayfa",
                        Path = "/",
                        Title = "BAŞ & KAR - Hafriyat İş Makinası Kiralama",
                        Description = "Profesyonel iş makinası kiralama hizmetleri. Ekskavatör, dozer, greyder ve yükleyici kiralama.",
                        Keywords = "iş makinası kiralama, ekskavatör kiralama, dozer kiralama, hafriyat",
                        OgImage = "https://images.unsplash.com/photo-1628645419184-26a1f2757340",
                        OgTitle = "BAŞ & KAR - Profesyonel İş Makinası Kiralama",
                        OgDescription = "Türkiye'nin önde gelen hafriyat ve iş makinası kiralama firması.",
                        Canonical = "https://baskar.com/",
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new SeoPage
                    {
                        Id = "hizmetler",
                        Name = "Hizmetler",
                        Path = "/hizmetler",
                        Title = "Hizmetlerimiz - BAŞ & KAR",
                        Description = "Ekskavatör, dozer, greyder ve yükleyici kiralama hizmetleri.",
                        Keywords = "hizmetler, kiralama, hafriyat hizmetleri",
                        OgImage = "https://images.unsplash.com/photo-1649807533255-bbc9c9fb7d77",
                        OgTitle = "BAŞ & KAR Hizmetler",
                        OgDescription = "Profesyonel iş makinası kiralama hizmetleri.",
                        Canonical = "https://baskar.com/hizmetler",
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new SeoPage
                    {
                        Id = "filomuz",
                        Name = "Filomuz",
                        Path = "/filomuz",
                        Title = "Filomuz - BAŞ & KAR İş Makinaları",
                        Description = "Modern ve bakımlı iş makinası filosu.",
                        Keywords = "filo, iş makinaları, ekskavatör, dozer, greyder",
                        OgImage = "https://images.unsplash.com/photo-1580901369227-308f6f40bdeb",
                        OgTitle = "BAŞ & KAR Filo",
                        OgDescription = "Modern ve bakımlı iş makinası filosu.",
                        Canonical = "https://baskar.com/filomuz",
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new SeoPage
                    {
                        Id = "hakkimizda",
                        Name = "Hakkımızda",
                        Path = "/hakkimizda",
                        Title = "Hakkımızda - BAŞ & KAR",
                        Description = "2010'dan beri güvenilir hizmet. 15 yıllık tecrübe.",
                        Keywords = "hakkımızda, şirket, tarihçe, vizyon",
                        OgImage = "https://images.unsplash.com/photo-1580901369227-308f6f40bdeb",
                        OgTitle = "BAŞ & KAR Hakkında",
                        OgDescription = "15 yıllık tecrübe ile sektör lideri.",
                        Canonical = "https://baskar.com/hakkimizda",
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new SeoPage
                    {
                        Id = "iletisim",
                        Name = "İletişim",
                        Path = "/iletisim",
                        Title = "İletişim - BAŞ & KAR",
                        Description = "Bizimle iletişime geçin. 7/24 destek hattı ve online teklif formu.",
                        Keywords = "iletişim, telefon, adres, teklif",
                        OgImage = "https://images.unsplash.com/photo-1649807533255-bbc9c9fb7d77",
                        OgTitle = "BAŞ & KAR İletişim",
                        OgDescription = "Projeleriniz için hemen bizimle iletişime geçin.",
                        Canonical = "https://baskar.com/iletisim",
                        CreatedAt = now,
                        UpdatedAt = now
                    }
                );
                await db.SaveChangesAsync();
            }

            if (!await db.FooterSettings.AnyAsync())
            {
                db.FooterSettings.Add(new FooterSettings
                {
                    Id = Guid.NewGuid(),
                    CompanyDescription = "Profesyonel iş makinası kiralama hizmetleri ile projelerinize güç katıyoruz.",
                    CopyrightText = "© 2025 BAŞ & KAR. Tüm hakları saklıdır.",
                    PrivacyLink = "#",
                    TermsLink = "#",
                    PrivacyContent = @"<h2>Gizlilik Politikası</h2>
<p>BAŞ & KAR olarak, müşterilerimizin gizliliğini korumayı taahhüt ederiz. Bu gizlilik politikası, kişisel bilgilerinizi nasıl topladığımızı, kullandığımızı ve koruduğumuzu açıklar.</p>

<h3>Toplanan Bilgiler</h3>
<p>Web sitemizi kullandığınızda aşağıdaki bilgileri toplayabiliriz:</p>
<ul>
<li>Ad, soyad ve iletişim bilgileriniz</li>
<li>E-posta adresi ve telefon numarası</li>
<li>Şirket bilgileri ve proje detayları</li>
<li>Web sitesi kullanım verileri ve çerezler</li>
</ul>

<h3>Bilgilerin Kullanımı</h3>
<p>Topladığımız bilgileri şu amaçlarla kullanırız:</p>
<ul>
<li>Hizmet taleplerinize yanıt vermek</li>
<li>Teklif ve fiyat bilgisi sunmak</li>
<li>Müşteri ilişkilerini yönetmek</li>
<li>Web sitesi deneyimini iyileştirmek</li>
<li>Yasal yükümlülüklerimizi yerine getirmek</li>
</ul>

<h3>Bilgi Güvenliği</h3>
<p>Kişisel bilgilerinizi korumak için güncel güvenlik önlemleri alıyoruz. Bilgileriniz şifrelenerek saklanır ve yetkisiz erişime karşı korunur.</p>

<h3>Üçüncü Taraflarla Paylaşım</h3>
<p>Kişisel bilgilerinizi, yasal zorunluluklar veya açık onayınız olmadan üçüncü taraflarla paylaşmayız.</p>

<h3>İletişim</h3>
<p>Gizlilik politikamız hakkında sorularınız için bizimle iletişime geçebilirsiniz: <a href='mailto:info@baskar.com'>info@baskar.com</a></p>",
                    TermsContent = @"<h2>Kullanım Şartları</h2>
<p>BAŞ & KAR web sitesini kullanarak aşağıdaki kullanım şartlarını kabul etmiş sayılırsınız.</p>

<h3>Hizmet Kullanımı</h3>
<p>Web sitemiz ve hizmetlerimiz yalnızca yasal amaçlar için kullanılabilir. Kullanıcılar, siteyi kullanırken:</p>
<ul>
<li>Doğru ve güncel bilgi vermekle yükümlüdür</li>
<li>Başkalarının haklarını ihlal edemez</li>
<li>Zararlı yazılım veya kod yükleyemez</li>
<li>Hizmetimizi kötüye kullanamaz</li>
</ul>

<h3>Fikri Mülkiyet Hakları</h3>
<p>Web sitesindeki tüm içerik, görseller, logolar ve materyaller BAŞ & KAR'ın mülkiyetindedir ve telif hakkı yasalarıyla korunmaktadır.</p>

<h3>Hizmet Şartları</h3>
<p>İş makinası kiralama hizmetlerimiz için:</p>
<ul>
<li>Fiyatlar ve koşullar önceden bildirilmeksizin değiştirilebilir</li>
<li>Rezervasyonlar yazılı onay gerektirir</li>
<li>İptal ve iade koşulları sözleşmede belirtilir</li>
<li>Müşteri, kiralanan ekipmanın güvenli kullanımından sorumludur</li>
</ul>

<h3>Sorumluluk Reddi</h3>
<p>Web sitesindeki bilgilerin doğruluğu için çaba göstermekle birlikte, hata veya eksikliklerden sorumluluk kabul etmeyiz. Hizmetlerimiz 'olduğu gibi' sunulmaktadır.</p>

<h3>Değişiklikler</h3>
<p>Bu kullanım şartlarını dilediğimiz zaman güncelleme hakkını saklı tutarız. Değişiklikler bu sayfada yayınlanacaktır.</p>

<h3>İletişim</h3>
<p>Kullanım şartları hakkında sorularınız için: <a href='mailto:info@baskar.com'>info@baskar.com</a></p>",
                    CreatedAt = now,
                    UpdatedAt = now
                });
                await db.SaveChangesAsync();
            }

            if (!await db.FooterPhones.AnyAsync())
            {
                db.FooterPhones.AddRange(
                    new FooterPhone
                    {
                        Id = Guid.NewGuid(),
                        Number = "+90 555 123 45 67",
                        Label = "7/24 Destek",
                        IsActive = true,
                        Order = 0,
                        CreatedAt = now,
                        UpdatedAt = now
                    },
                    new FooterPhone
                    {
                        Id = Guid.NewGuid(),
                        Number = "+90 555 987 65 43",
                        Label = "Satış",
                        IsActive = true,
                        Order = 1,
                        CreatedAt = now,
                        UpdatedAt = now
                    }
                );
                await db.SaveChangesAsync();
            }

            if (!await db.FooterEmails.AnyAsync())
            {
                db.FooterEmails.Add(new FooterEmail
                {
                    Id = Guid.NewGuid(),
                    Address = "info@baskar.com",
                    Label = "E-posta",
                    IsActive = true,
                    Order = 0,
                    CreatedAt = now,
                    UpdatedAt = now
                });
                await db.SaveChangesAsync();
            }

            if (!await db.FooterAddresses.AnyAsync())
            {
                db.FooterAddresses.Add(new FooterAddress
                {
                    Id = Guid.NewGuid(),
                    Address = "İstanbul, Türkiye",
                    Label = "Merkez Ofis",
                    IsActive = true,
                    Order = 0,
                    CreatedAt = now,
                    UpdatedAt = now
                });
                await db.SaveChangesAsync();
            }

            if (!await db.FooterServiceItems.AnyAsync())
            {
                db.FooterServiceItems.AddRange(
                    new FooterServiceItem { Id = Guid.NewGuid(), Name = "Ekskavatör Kiralama", IsActive = true, Order = 0, CreatedAt = now, UpdatedAt = now },
                    new FooterServiceItem { Id = Guid.NewGuid(), Name = "Dozer Kiralama", IsActive = true, Order = 1, CreatedAt = now, UpdatedAt = now },
                    new FooterServiceItem { Id = Guid.NewGuid(), Name = "Greyder Kiralama", IsActive = true, Order = 2, CreatedAt = now, UpdatedAt = now },
                    new FooterServiceItem { Id = Guid.NewGuid(), Name = "Yükleyici Kiralama", IsActive = true, Order = 3, CreatedAt = now, UpdatedAt = now },
                    new FooterServiceItem { Id = Guid.NewGuid(), Name = "Nakliye Hizmeti", IsActive = true, Order = 4, CreatedAt = now, UpdatedAt = now }
                );
                await db.SaveChangesAsync();
            }

            if (!await db.FooterSocialLinks.AnyAsync())
            {
                db.FooterSocialLinks.AddRange(
                    new FooterSocialLink { Id = Guid.NewGuid(), Platform = "Facebook", Url = "https://facebook.com/baskar", Icon = "Facebook", IsActive = true, Order = 0, CreatedAt = now, UpdatedAt = now },
                    new FooterSocialLink { Id = Guid.NewGuid(), Platform = "Instagram", Url = "https://instagram.com/baskar", Icon = "Instagram", IsActive = true, Order = 1, CreatedAt = now, UpdatedAt = now },
                    new FooterSocialLink { Id = Guid.NewGuid(), Platform = "Twitter", Url = "https://twitter.com/baskar", Icon = "Twitter", IsActive = true, Order = 2, CreatedAt = now, UpdatedAt = now },
                    new FooterSocialLink { Id = Guid.NewGuid(), Platform = "Linkedin", Url = "https://linkedin.com/company/baskar", Icon = "Linkedin", IsActive = true, Order = 3, CreatedAt = now, UpdatedAt = now },
                    new FooterSocialLink { Id = Guid.NewGuid(), Platform = "Youtube", Url = "https://youtube.com/baskar", Icon = "Youtube", IsActive = true, Order = 4, CreatedAt = now, UpdatedAt = now }
                );
                await db.SaveChangesAsync();
            }

            if (!await db.FooterQuickLinks.AnyAsync())
            {
                db.FooterQuickLinks.AddRange(
                    new FooterQuickLink { Id = Guid.NewGuid(), Label = "Ana Sayfa", Href = "/", IsActive = true, Order = 0, CreatedAt = now, UpdatedAt = now },
                    new FooterQuickLink { Id = Guid.NewGuid(), Label = "Hizmetler", Href = "/hizmetler", IsActive = true, Order = 1, CreatedAt = now, UpdatedAt = now },
                    new FooterQuickLink { Id = Guid.NewGuid(), Label = "Filomuz", Href = "/filomuz", IsActive = true, Order = 2, CreatedAt = now, UpdatedAt = now },
                    new FooterQuickLink { Id = Guid.NewGuid(), Label = "Hakkımızda", Href = "/hakkimizda", IsActive = true, Order = 3, CreatedAt = now, UpdatedAt = now },
                    new FooterQuickLink { Id = Guid.NewGuid(), Label = "İletişim", Href = "/iletisim", IsActive = true, Order = 4, CreatedAt = now, UpdatedAt = now }
                );
                await db.SaveChangesAsync();
            }
        }
    }
}
