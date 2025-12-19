# 🚀 BAŞ & KAR - Backend API Todo Listesi

## 📋 Proje Özeti

**Frontend:** Next.js 16.0.9 + React 19.2.2 + Tailwind CSS  
**Backend:** ASP.NET Core (Önerilen: .NET 8.0 LTS)  
**Veritabanı:** MySQL (Entity Framework Core ile)

---

## 🎯 Önerilen ASP.NET Core Sürümü

### ✅ **ASP.NET Core 8.0 LTS (Long Term Support)**

**Neden 8.0?**

- ✅ LTS (Long Term Support) - 3 yıl destek (Kasım 2026'ya kadar)
- ✅ En stabil ve production-ready sürüm
- ✅ Native AOT desteği (performans)
- ✅ Minimal API desteği (daha az boilerplate)
- ✅ Entity Framework Core ile MySQL mükemmel uyum
- ✅ Identity API endpoints (Auth için hazır)
- ✅ Rate limiting built-in
- ✅ Output caching geliştirmeleri

**Alternatif:** .NET 9.0 (Kasım 2024) - Daha yeni özellikler ama STS (kısa süreli destek)

---

## 📁 Önerilen Proje Yapısı

```
BasKar.API/
├── Controllers/
│   ├── AuthController.cs
│   ├── HomePageController.cs
│   ├── FleetController.cs
│   ├── ServicesController.cs
│   ├── AboutController.cs
│   ├── ContactController.cs
│   ├── FooterController.cs
│   ├── SEOController.cs
│   ├── SettingsController.cs
│   ├── NotificationsController.cs
│   └── MediaController.cs
├── Models/
│   ├── Entities/
│   ├── DTOs/
│   └── ViewModels/
├── Services/
│   ├── Interfaces/
│   └── Implementations/
├── Data/
│   ├── ApplicationDbContext.cs
│   └── Repositories/
├── Middleware/
├── Helpers/
└── appsettings.json
```

---

## ✅ BACKEND TODO LİSTESİ

### 🔐 1. Authentication & Authorization (Öncelik: YÜKSEK)

- [x] **1.1** JWT Token tabanlı authentication sistemi oluştur
  - [x] Access Token (kısa ömürlü - 15dk)
  - [x] Refresh Token (uzun ömürlü - 7 gün)
  - [x] Token blacklist mekanizması
- [x] **1.2** Admin kullanıcı yönetimi

  - [x] `POST /api/auth/login` - Admin girişi
  - [x] `POST /api/auth/logout` - Çıkış
  - [x] `POST /api/auth/refresh-token` - Token yenileme
  - [x] `PUT /api/auth/change-password` - Şifre değiştirme
  - [x] `GET /api/auth/me` - Mevcut kullanıcı bilgisi

- [x] **1.3** Role tabanlı yetkilendirme
  - [x] Admin rolü
  - [x] SuperAdmin rolü (opsiyonel)

---

### 🏠 2. Ana Sayfa Yönetimi (HomePage)

- [x] **2.1** Hero Section CRUD

  ```
  GET    /api/homepage/hero
  PUT    /api/homepage/hero
  ```

  - [x] title1, title2, subtitle, badge, backgroundImage alanları
  - [x] Resim yükleme desteği

- [x] **2.2** Features (Özellikler) CRUD

  ```
  GET    /api/homepage/features
  POST   /api/homepage/features
  PUT    /api/homepage/features/{id}
  DELETE /api/homepage/features/{id}
  PUT    /api/homepage/features/reorder
  ```

  - [x] icon, title, description alanları
  - [x] Sıralama (order) desteği

- [x] **2.3** Services Preview CRUD
  ```
  GET    /api/homepage/services-preview
  PUT    /api/homepage/services-preview
  ```
  - [x] Kısa hizmet listesi ve proje sayıları

---

### 🚛 3. Filo Yönetimi (Fleet)

- [x] **3.1** Makina CRUD İşlemleri

  ```
  GET    /api/fleet                    - Tüm makinalar
  GET    /api/fleet/{id}               - Tekil makina
  POST   /api/fleet                    - Yeni makina
  PUT    /api/fleet/{id}               - Makina güncelle
  DELETE /api/fleet/{id}               - Makina sil
  ```

- [x] **3.2** Makina Model Alanları

  ```csharp
  public class Machine
  {
      public string Id { get; set; }
      public string Name { get; set; }
      public string Category { get; set; }        // Ekskavatör, Dozer, Greyder, Yükleyici
      public string Capacity { get; set; }
      public MachineSpecs Specs { get; set; }     // power, bucket, reach, year
      public string Image { get; set; }
      public string Description { get; set; }
      public bool IsActive { get; set; }
      public int Order { get; set; }
      public DateTime CreatedAt { get; set; }
      public DateTime UpdatedAt { get; set; }
  }
  ```

- [x] **3.3** Kategori filtreleme ve arama

  ```
  GET /api/fleet?category=Ekskavatör&search=CAT
  ```

- [x] **3.4** Toplu işlemler
  ```
  PUT    /api/fleet/reorder           - Sıralama değiştir
  DELETE /api/fleet/bulk              - Toplu silme
  ```

---

### 🔧 4. Hizmetler Yönetimi (Services)

- [x] **4.1** Ana Hizmetler CRUD

  ```
  GET    /api/services
  GET    /api/services/{id}
  POST   /api/services
  PUT    /api/services/{id}
  DELETE /api/services/{id}
  ```

- [x] **4.2** Hizmet Model Alanları

  ```csharp
  public class Service
  {
      public string Id { get; set; }
      public string Title { get; set; }
      public string Description { get; set; }
      public List<string> Features { get; set; }  // 4 özellik
      public string Image { get; set; }
      public string Icon { get; set; }            // Wrench, Zap, Users, etc.
      public bool IsActive { get; set; }
      public int Order { get; set; }
  }
  ```

- [x] **4.3** Ek Hizmetler CRUD
  ```
  GET    /api/services/additional
  POST   /api/services/additional
  DELETE /api/services/additional/{id}
  ```

---

### 📖 5. Hakkımızda Yönetimi (About)

- [x] **5.1** Hikaye Bölümü

  ```
  GET    /api/about/story
  PUT    /api/about/story
  ```

  - [x] title, paragraph1, paragraph2, paragraph3, image

- [x] **5.2** Değerler (Misyon, Vizyon, etc.)

  ```
  GET    /api/about/values
  POST   /api/about/values
  PUT    /api/about/values/{id}
  DELETE /api/about/values/{id}
  ```

- [x] **5.3** İstatistikler

  ```
  GET    /api/about/stats
  PUT    /api/about/stats/{id}
  ```

  - [x] icon, value, label

- [x] **5.4** Zaman Çizelgesi (Timeline)
  ```
  GET    /api/about/timeline
  POST   /api/about/timeline
  PUT    /api/about/timeline/{id}
  DELETE /api/about/timeline/{id}
  ```

---

### 📞 6. İletişim Yönetimi (Contact)

- [x] **6.1** İletişim Bilgileri CRUD

  ```
  GET    /api/contact/info
  POST   /api/contact/info
  PUT    /api/contact/info/{id}
  DELETE /api/contact/info/{id}
  ```

  - [x] Telefon, E-posta, Adres, Çalışma Saatleri

- [x] **6.2** Sosyal Medya Linkleri

  ```
  GET    /api/contact/social
  POST   /api/contact/social
  PUT    /api/contact/social/{id}
  DELETE /api/contact/social/{id}
  ```

- [x] **6.3** Sayfa Ayarları

  ```
  GET    /api/contact/settings
  PUT    /api/contact/settings
  ```

  - [x] heroTitle, heroSubtitle, formTitle, mapIframe, emergencyPhone
  - [x] whatsappNumber, whatsappMessage, whatsappEnabled

- [x] **6.4** İletişim Form Alanları

  ```
  GET    /api/contact/form-fields
  PUT    /api/contact/form-fields
  ```

- [x] **6.5** Form Gönderimlerini Kaydetme
  ```
  POST   /api/contact/submit           - Form gönderimi
  GET    /api/contact/submissions      - Admin: Tüm gönderimler
  GET    /api/contact/submissions/{id}
  DELETE /api/contact/submissions/{id}
  PUT    /api/contact/submissions/{id}/read  - Okundu işaretle
  ```

---

### 🦶 7. Footer Yönetimi

- [x] **7.1** Genel Footer Ayarları

  ```
  GET    /api/footer/settings
  PUT    /api/footer/settings
  ```

  - [x] companyDescription, copyrightText, privacyLink, termsLink

- [x] **7.2** İletişim Bilgileri (Footer için)

  ```
  GET    /api/footer/phones
  POST   /api/footer/phones
  PUT    /api/footer/phones/{id}
  DELETE /api/footer/phones/{id}

  GET    /api/footer/emails
  POST   /api/footer/emails
  PUT    /api/footer/emails/{id}
  DELETE /api/footer/emails/{id}

  GET    /api/footer/addresses
  POST   /api/footer/addresses
  PUT    /api/footer/addresses/{id}
  DELETE /api/footer/addresses/{id}
  ```

- [x] **7.3** Hizmet Listesi (Footer)

  ```
  GET    /api/footer/services
  PUT    /api/footer/services
  ```

- [x] **7.4** Sosyal Medya Linkleri (Footer)

  ```
  GET    /api/footer/social
  PUT    /api/footer/social
  ```

- [x] **7.5** Hızlı Linkler
  ```
  GET    /api/footer/quick-links
  PUT    /api/footer/quick-links
  ```

---

### 🔍 8. SEO Yönetimi

- [x] **8.1** Sayfa SEO Ayarları

  ```
  GET    /api/seo/pages
  GET    /api/seo/pages/{pageId}
  PUT    /api/seo/pages/{pageId}
  ```

  - [x] title, description, keywords, ogImage, ogTitle, ogDescription, canonical

- [x] **8.2** Genel SEO Ayarları

  ```
  GET    /api/seo/general
  PUT    /api/seo/general
  ```

  - [x] siteName, siteUrl, defaultLanguage, favicon
  - [x] robots, googleAnalyticsId, googleVerification, bingVerification
  - [x] twitterHandle, facebookAppId

- [x] **8.3** Sitemap Oluşturma

  ```
  GET    /api/seo/sitemap.xml
  ```

- [x] **8.4** Robots.txt
  ```
  GET    /api/seo/robots.txt
  ```

---

### ⚙️ 9. Genel Ayarlar (Settings)

- [x] **9.1** Site Ayarları

  ```
  GET    /api/settings/site
  PUT    /api/settings/site
  ```

  - [x] siteName, siteTagline, siteEmail, sitePhone, siteAddress
  - [x] logo, favicon, footerText, workingHours, whatsappNumber

- [x] **9.2** Tema Ayarları

  ```
  GET    /api/settings/theme
  PUT    /api/settings/theme
  ```

  - [x] primaryColor, secondaryColor, accentColor, fontFamily
  - [x] darkMode, animationsEnabled, loadingScreenEnabled

- [x] **9.3** Bildirim Ayarları

  ```
  GET    /api/settings/notifications
  PUT    /api/settings/notifications
  ```

- [x] **9.4** Güvenlik Ayarları

  ```
  GET    /api/settings/security
  PUT    /api/settings/security
  ```

  - [x] twoFactorEnabled, sessionTimeout, loginAttempts, maintenanceMode

- [x] **9.5** Yedekleme
  ```
  POST   /api/settings/backup/create
  GET    /api/settings/backup/list
  POST   /api/settings/backup/restore/{id}
  DELETE /api/settings/backup/{id}
  ```

---

### 🔔 10. Bildirim Sistemi

- [x] **10.1** Bildirimler CRUD

  ```
  GET    /api/notifications
  GET    /api/notifications/unread-count
  PUT    /api/notifications/{id}/read
  PUT    /api/notifications/read-all
  DELETE /api/notifications/{id}
  DELETE /api/notifications/clear-all
  ```

- [x] **10.2** Bildirim Model

  ```csharp
  public class Notification
  {
      public string Id { get; set; }
      public string Type { get; set; }      // success, info, warning, error
      public string Title { get; set; }
      public string Message { get; set; }
      public bool IsRead { get; set; }
      public DateTime CreatedAt { get; set; }
  }
  ```

- [x] **10.3** Otomatik Bildirimler
  - [x] Yeni iletişim formu geldiğinde
  - [x] Sistem güncellemelerinde
  - [x] Önemli hatalar oluştuğunda

---

### 📸 11. Medya Yönetimi

- [x] **11.1** Resim Yükleme

  ```
  POST   /api/media/upload
  DELETE /api/media/{id}
  GET    /api/media/list
  ```

- [x] **11.2** Resim İşleme

  - [x] Otomatik boyutlandırma (thumbnail, medium, large)
  - [x] WebP formatına dönüştürme
  - [x] Compression/Optimization

- [x] **11.3** Dosya Depolama Seçenekleri
  - [x] Local storage (development)
  - [x] Azure Blob Storage (production)
  - [x] AWS S3 (alternatif)

---

### 📊 12. Dashboard & Analytics

- [x] **12.1** Dashboard İstatistikleri

  ```
  GET    /api/dashboard/stats
  ```

  - [x] Toplam ziyaretçi
  - [x] Form gönderim sayısı
  - [x] Makina sayısı
  - [x] Hizmet sayısı

- [x] **12.2** Son Aktiviteler

  ```
  GET    /api/dashboard/recent-activities
  ```

- [x] **12.3** Grafik Verileri
  ```
  GET    /api/dashboard/charts/visitors?period=7d
  GET    /api/dashboard/charts/submissions?period=30d
  ```

---

### 🛡️ 13. Güvenlik & Middleware (Kapsamlı Siber Güvenlik)

- [ ] **13.1** Rate Limiting & DDoS Koruması

  - [x] IP başına istek limiti (100 req/dk)
  - [x] Endpoint bazlı limit (login: 5 req/dk)
  - [x] Sliding window rate limiting
  - [x] Concurrent request limiti
  - [ ] Cloudflare / Azure DDoS Protection entegrasyonu

- [ ] **13.2** Input Validation & Sanitization

  - [x] FluentValidation kullanımı
  - [x] XSS (Cross-Site Scripting) koruması
  - [x] SQL Injection koruması (Parameterized queries)
  - [ ] NoSQL Injection koruması
  - [ ] Command Injection koruması
  - [x] Path Traversal koruması
  - [ ] LDAP Injection koruması
  - [x] HTML/JavaScript sanitization (HtmlSanitizer)
  - [x] File upload validasyonu (MIME type, extension, magic bytes)
  - [ ] Maximum input length limitleri

- [x] **13.3** CORS Yapılandırması

  - [x] Sadece bilinen origin'lere izin ver
  - [x] Credentials desteği (withCredentials)
  - [x] Allowed methods kısıtlaması
  - [x] Preflight cache süresi

- [x] **13.4** Security Headers

  - [x] Content-Security-Policy (CSP)
  - [x] X-Content-Type-Options: nosniff
  - [x] X-Frame-Options: DENY (Clickjacking koruması)
  - [x] X-XSS-Protection: 1; mode=block
  - [x] Strict-Transport-Security (HSTS)
  - [x] Referrer-Policy: strict-origin-when-cross-origin
  - [x] Permissions-Policy (kamera, mikrofon, geolocation kısıtlama)
  - [x] Cache-Control: no-store (hassas veriler için)

- [ ] **13.5** Authentication Security

  - [ ] JWT token güvenliği (RS256 algorithm)
  - [x] Access token kısa ömür (15 dk)
  - [x] Refresh token rotation
  - [ ] Token blacklist (Redis)
  - [ ] Secure cookie flags (HttpOnly, Secure, SameSite=Strict)
  - [x] Brute force koruması (account lockout)
  - [ ] Multi-Factor Authentication (MFA/2FA) desteği
  - [x] Password complexity validation
  - [ ] Password hashing (BCrypt/Argon2)
  - [ ] Session fixation koruması

- [ ] **13.6** API Security

  - [ ] API Key authentication (public endpoints)
  - [ ] Request signing (HMAC)
  - [ ] API versioning security
  - [ ] Sensitive data masking (response'larda)
  - [ ] GraphQL depth limiting (varsa)
  - [x] Request size limiti (body, headers)

- [ ] **13.7** CSRF (Cross-Site Request Forgery) Koruması

  - [ ] Anti-forgery token implementasyonu
  - [ ] SameSite cookie attribute
  - [ ] Double submit cookie pattern
  - [ ] Custom header validation

- [ ] **13.8** Logging & Monitoring (SIEM Ready)

  - [ ] Serilog entegrasyonu
  - [x] Request/Response logging (hassas veri maskeleme)
  - [x] Error logging (stack trace güvenliği)
  - [x] Security event logging
  - [x] Failed login attempts logging
  - [ ] Suspicious activity detection
  - [x] Audit trail (kim, ne zaman, ne yaptı)
  - [x] Log injection koruması
  - [ ] Centralized logging (ELK Stack / Azure Monitor)

- [ ] **13.9** Data Protection

  - [ ] Encryption at rest (veritabanı şifreleme)
  - [ ] Encryption in transit (TLS 1.3)
  - [ ] Sensitive data encryption (AES-256)
  - [ ] Key management (Azure Key Vault / HashiCorp Vault)
  - [ ] PII (Personal Identifiable Information) koruması
  - [ ] KVKK/GDPR uyumluluğu
  - [ ] Data masking (loglar ve response'lar için)
  - [ ] Secure data deletion

- [ ] **13.10** File Upload Security

  - [x] Whitelist file extensions
  - [x] MIME type validation
  - [x] Magic bytes (file signature) kontrolü
  - [ ] Virus/malware scanning (ClamAV)
  - [x] File size limiti
  - [x] Rename uploaded files (UUID)
  - [ ] Store outside web root
  - [x] Image reprocessing (metadata strip)

- [ ] **13.11** Database Security

  - [x] Parameterized queries (ZORUNLU)
  - [ ] Least privilege principle (DB user)
  - [ ] Connection string encryption
  - [ ] Database firewall rules
  - [ ] Regular backups (encrypted)
  - [ ] Audit logging (DB level)

- [ ] **13.12** Infrastructure Security

  - [x] HTTPS zorunluluğu (HTTP redirect)
  - [ ] TLS 1.2+ (TLS 1.3 önerilir)
  - [ ] Certificate pinning (mobil app varsa)
  - [ ] Reverse proxy (Nginx/Cloudflare)
  - [ ] WAF (Web Application Firewall)
  - [x] IP whitelist (admin panel için)
  - [ ] VPN/Bastion host (production erişim)

- [ ] **13.13** Vulnerability Management

  - [ ] Dependency vulnerability scanning (OWASP Dependency Check)
  - [ ] SAST (Static Application Security Testing)
  - [ ] DAST (Dynamic Application Security Testing)
  - [ ] Regular penetration testing
  - [ ] Bug bounty program (opsiyonel)
  - [ ] Security code review

- [ ] **13.14** Incident Response

  - [ ] Security incident logging
  - [ ] Automated alerting (Slack/Email/SMS)
  - [ ] IP blocking mechanism
  - [ ] Account suspension capability
  - [ ] Forensic logging
  - [ ] Incident response playbook

- [ ] **13.15** Health Checks & Monitoring
  ```
  [x] GET    /api/health
  [x] GET    /api/health/ready
  [x] GET    /api/health/live
  [x] GET    /api/health/security (internal only)
  ```
  - [ ] Uptime monitoring
  - [ ] SSL certificate expiry monitoring
  - [ ] Anomaly detection
  - [ ] Real-time alerting

---

### 📧 14. E-posta Servisi

- [ ] **14.1** E-posta Gönderimi

  - [ ] İletişim formu onay e-postası
  - [ ] Admin bildirim e-postası
  - [ ] Şifre sıfırlama e-postası

- [ ] **14.2** E-posta Şablonları

  - [ ] HTML şablonlar
  - [ ] Dinamik içerik

- [ ] **14.3** SMTP Yapılandırması
  - [ ] SendGrid / Mailgun / SMTP

---

### 🔄 15. Caching

- [ ] **15.1** Response Caching

  - [ ] Public sayfa verileri için cache
  - [ ] Cache invalidation stratejisi

- [ ] **15.2** Distributed Cache
  - [ ] Redis entegrasyonu (opsiyonel)

---

## 📦 Gerekli NuGet Paketleri

```xml
<!-- Core -->
<PackageReference Include="Microsoft.AspNetCore.Authentication.JwtBearer" Version="8.0.x" />
<PackageReference Include="Microsoft.AspNetCore.Identity.EntityFrameworkCore" Version="8.0.x" />

<!-- Database -->
<PackageReference Include="Pomelo.EntityFrameworkCore.MySql" Version="8.0.x" />
<PackageReference Include="Microsoft.EntityFrameworkCore.Tools" Version="8.0.x" />

<!-- Validation -->
<PackageReference Include="FluentValidation.AspNetCore" Version="11.x" />

<!-- Mapping -->
<PackageReference Include="AutoMapper.Extensions.Microsoft.DependencyInjection" Version="12.x" />

<!-- Logging -->
<PackageReference Include="Serilog.AspNetCore" Version="8.x" />
<PackageReference Include="Serilog.Sinks.Seq" Version="6.x" />
<PackageReference Include="Serilog.Enrichers.Environment" Version="2.x" />

<!-- API Documentation -->
<PackageReference Include="Swashbuckle.AspNetCore" Version="6.x" />

<!-- Media Processing -->
<PackageReference Include="SixLabors.ImageSharp" Version="3.x" />

<!-- Email -->
<PackageReference Include="MailKit" Version="4.x" />

<!-- Caching -->
<PackageReference Include="Microsoft.Extensions.Caching.StackExchangeRedis" Version="8.0.x" />

<!-- 🛡️ SECURITY PACKAGES -->

<!-- Rate Limiting -->
<PackageReference Include="AspNetCoreRateLimit" Version="5.x" />

<!-- Security Headers -->
<PackageReference Include="NWebsec.AspNetCore.Middleware" Version="3.x" />

<!-- HTML Sanitization (XSS Protection) -->
<PackageReference Include="HtmlSanitizer" Version="8.x" />

<!-- Password Hashing -->
<PackageReference Include="BCrypt.Net-Next" Version="4.x" />

<!-- TOTP/2FA -->
<PackageReference Include="GoogleAuthenticator" Version="3.x" />

<!-- Data Protection & Encryption -->
<PackageReference Include="Microsoft.AspNetCore.DataProtection" Version="8.0.x" />

<!-- IP Address Parsing & Geolocation -->
<PackageReference Include="MaxMind.GeoIP2" Version="5.x" />

<!-- Security Scanning -->
<PackageReference Include="Microsoft.CodeAnalysis.NetAnalyzers" Version="8.x" />

<!-- Health Checks -->
<PackageReference Include="AspNetCore.HealthChecks.MySql" Version="8.x" />
<PackageReference Include="AspNetCore.HealthChecks.Redis" Version="8.x" />
<PackageReference Include="AspNetCore.HealthChecks.UI" Version="8.x" />

<!-- Audit Logging -->
<PackageReference Include="Audit.NET" Version="23.x" />
<PackageReference Include="Audit.EntityFramework.Core" Version="23.x" />
```

---

## 🚀 Başlangıç Komutu

```bash
# .NET 8.0 SDK'yı indirin
# https://dotnet.microsoft.com/download/dotnet/8.0

# Yeni Web API projesi oluştur
dotnet new webapi -n BasKar.API -f net8.0

# Gerekli paketleri yükle
cd BasKar.API
dotnet add package Pomelo.EntityFrameworkCore.MySql
dotnet add package Microsoft.EntityFrameworkCore.Tools
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
dotnet add package AutoMapper.Extensions.Microsoft.DependencyInjection
dotnet add package FluentValidation.AspNetCore
dotnet add package Serilog.AspNetCore
dotnet add package Swashbuckle.AspNetCore

# Projeyi çalıştır
dotnet run
```

---

## 📝 Notlar

1. **MySQL Veritabanı:**

   - Entity Framework Core ile MySQL kullanılacak
   - Pomelo.EntityFrameworkCore.MySql paketi önerilir
   - Code-First yaklaşımı ile migration kullanılacak

2. **API Versiyonlama:**

   - `/api/v1/...` şeklinde versiyonlama düşünülebilir

3. **Docker Desteği:**

   - Dockerfile ve docker-compose hazırlanabilir

4. **CI/CD:**
   - GitHub Actions veya Azure DevOps pipeline

---

## ⏱️ Tahmini Süre

| Modül          | Tahmini Süre   |
| -------------- | -------------- |
| Authentication | 2-3 gün        |
| Ana Sayfa      | 1-2 gün        |
| Filo Yönetimi  | 2-3 gün        |
| Hizmetler      | 1-2 gün        |
| Hakkımızda     | 1-2 gün        |
| İletişim       | 2-3 gün        |
| Footer         | 1 gün          |
| SEO            | 1-2 gün        |
| Ayarlar        | 2-3 gün        |
| Bildirimler    | 1 gün          |
| Medya          | 2-3 gün        |
| Dashboard      | 1-2 gün        |
| Güvenlik       | 2-3 gün        |
| E-posta        | 1-2 gün        |
| Test & Debug   | 3-5 gün        |
| **TOPLAM**     | **~25-35 gün** |

---

## ✅ Öncelik Sırası

1. 🔐 Authentication (Login/JWT)
2. ⚙️ Base CRUD yapısı
3. 📸 Medya yükleme
4. 🏠 Ana Sayfa API
5. 🚛 Filo API
6. 🔧 Hizmetler API
7. 📖 Hakkımızda API
8. 📞 İletişim API
9. 🦶 Footer API
10. 🔍 SEO API
11. ⚙️ Ayarlar API
12. 🔔 Bildirimler
13. 📊 Dashboard
14. 📧 E-posta
15. 🛡️ Güvenlik & Optimizasyon

---

_Son Güncelleme: 12 Aralık 2025_
