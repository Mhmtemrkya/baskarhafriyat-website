"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminLoadingScreen from "@/components/admin/AdminLoadingScreen";
import { useAdminTheme } from "@/contexts/AdminThemeContext";
import {
  Save,
  Settings,
  Globe,
  Palette,
  Bell,
  Shield,
  Mail,
  Phone,
  MapPin,
  Image,
  Upload,
  Check,
  X,
  Loader2,
  CheckCircle,
  AlertTriangle,
  Key,
  Database,
  Server,
  RefreshCw,
  Trash2,
  Download,
  Eye,
  EyeOff,
} from "lucide-react";

import { apiFetch } from "@/lib/adminApiFetch";

// Site ayarları
const initialSiteSettings = {
  siteName: "BAŞ & KAR",
  siteTagline: "Hafriyat İş Makinası Kiralama",
  siteEmail: "info@baskar.com",
  sitePhone: "+90 555 123 45 67",
  siteAddress: "Merkez Ofis, İstanbul, Türkiye",
  logo: "https://customer-assets.emergentagent.com/job_0e9cc432-6468-480a-8ec5-24014712d8b7/artifacts/mhbq0w1u_Logo%20-%20D%C3%BCzenlendi.png",
  favicon: "/favicon.ico",
  footerText: "© 2024 BAŞ & KAR. Tüm hakları saklıdır.",
  workingHours: "Pazartesi - Cuma: 08:00 - 18:00",
  whatsappNumber: "+905551234567",
  googleMapsEmbed: "",
};

// Tema ayarları
const initialThemeSettings = {
  primaryColor: "#D4AF37",
  secondaryColor: "#1a1a1a",
  accentColor: "#F5E6A3",
  fontFamily: "Inter",
  darkMode: true,
  animationsEnabled: true,
  loadingScreenEnabled: true,
};

// Bildirim ayarları
const initialNotificationSettings = {
  emailNotifications: true,
  formSubmissionAlert: true,
  newVisitorAlert: false,
  weeklyReport: true,
  notificationEmail: "admin@baskar.com",
};

// Güvenlik ayarları
const initialSecuritySettings = {
  twoFactorEnabled: false,
  sessionTimeout: 30,
  loginAttempts: 5,
  ipWhitelist: "",
  maintenanceMode: false,
};

// E-posta ayarları
const initialEmailSettings = {
  smtpHost: "mail.kurumsaleposta.com",
  smtpPort: 465,
  smtpUser: "",
  smtpPassword: "",
  fromEmail: "info@baskarhafriyat.com",
  fromName: "Başkar Hafriyat",
  adminEmails: "admin@baskarhafriyat.com",
  enableSsl: true,
  notificationEmailEnabled: true,
  contactFormEmailEnabled: true,
};

export default function AyarlarPage() {
  const API_BASE = "/api";
  const { isDark, updateThemeSettings } = useAdminTheme();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState("site");

  // Settings states
  const [siteSettings, setSiteSettings] = useState(initialSiteSettings);
  const [themeSettings, setThemeSettings] = useState(initialThemeSettings);
  const [notificationSettings, setNotificationSettings] = useState(
    initialNotificationSettings
  );
  const [securitySettings, setSecuritySettings] = useState(
    initialSecuritySettings
  );
  const [emailSettings, setEmailSettings] = useState(initialEmailSettings);

  const [backups, setBackups] = useState([]);

  // Email test and preview states
  const [testEmailAddress, setTestEmailAddress] = useState("");
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [showEmailPreview, setShowEmailPreview] = useState(false);
  const [emailPreviewHtml, setEmailPreviewHtml] = useState("");
  const [previewType, setPreviewType] = useState("contact");

  // Password change
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // File input refs for logo and favicon
  const logoFileInputRef = useRef(null);
  const faviconFileInputRef = useRef(null);

  const fetchJson = async (url, options = {}) => {
    const res = await apiFetch(url, {
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {}),
      },
      credentials: "include",
      ...options,
      body:
        options.body && typeof options.body !== "string"
          ? JSON.stringify(options.body)
          : options.body,
    });

    if (res.status === 204) return null;

    const text = await res.text();
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) {
      const message =
        (data && (data.error || data.message)) ||
        `İstek başarısız (${res.status})`;
      throw new Error(message);
    }
    return data;
  };

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await apiFetch(`${API_BASE}/media/upload`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (!res.ok) {
      throw new Error((data && data.error) || "Görsel yüklenemedi");
    }

    return data;
  };

  const handleLogoFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsSaving(true);
      const uploaded = await uploadImage(file);
      const newSettings = { ...siteSettings, logo: uploaded.url };
      setSiteSettings(newSettings);

      // Auto-save to backend
      await fetchJson(`${API_BASE}/settings/site`, {
        method: "PUT",
        body: newSettings,
      });

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      alert(err?.message || "Logo yüklenemedi");
    } finally {
      setIsSaving(false);
      if (logoFileInputRef.current) logoFileInputRef.current.value = "";
    }
  };

  const handleFaviconFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsSaving(true);
      const uploaded = await uploadImage(file);
      const newSettings = { ...siteSettings, favicon: uploaded.url };
      setSiteSettings(newSettings);

      // Auto-save to backend
      await fetchJson(`${API_BASE}/settings/site`, {
        method: "PUT",
        body: newSettings,
      });

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      alert(err?.message || "Favicon yüklenemedi");
    } finally {
      setIsSaving(false);
      if (faviconFileInputRef.current) faviconFileInputRef.current.value = "";
    }
  };

  const loadAll = async () => {
    setIsLoading(true);
    try {
      const [site, theme, notifications, security, backupList, email] =
        await Promise.all([
          fetchJson(`${API_BASE}/settings/site`),
          fetchJson(`${API_BASE}/settings/theme`),
          fetchJson(`${API_BASE}/settings/notifications`).catch(() => null),
          fetchJson(`${API_BASE}/settings/security`).catch(() => null),
          fetchJson(`${API_BASE}/settings/backup/list`).catch(() => []),
          fetchJson(`${API_BASE}/email/settings`).catch(() => null),
        ]);

      if (site) setSiteSettings({ ...initialSiteSettings, ...site });
      if (theme) setThemeSettings({ ...initialThemeSettings, ...theme });
      if (notifications)
        setNotificationSettings({
          ...initialNotificationSettings,
          ...notifications,
        });
      if (security)
        setSecuritySettings({ ...initialSecuritySettings, ...security });
      if (email) setEmailSettings({ ...initialEmailSettings, ...email });

      setBackups(Array.isArray(backupList) ? backupList : []);
    } catch (err) {
      console.error(err);
      alert(err?.message || "Ayarlar yüklenemedi");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await Promise.all([
        fetchJson(`${API_BASE}/settings/site`, {
          method: "PUT",
          body: siteSettings,
        }),
        fetchJson(`${API_BASE}/settings/theme`, {
          method: "PUT",
          body: themeSettings,
        }),
        fetchJson(`${API_BASE}/settings/notifications`, {
          method: "PUT",
          body: notificationSettings,
        }),
        fetchJson(`${API_BASE}/settings/security`, {
          method: "PUT",
          body: securitySettings,
        }),
        fetchJson(`${API_BASE}/email/settings`, {
          method: "PUT",
          body: emailSettings,
        }),
      ]);

      // Update theme context with new settings
      updateThemeSettings(themeSettings);

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert(err?.message || "Ayarlar kaydedilemedi");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendTestEmail = async () => {
    if (!testEmailAddress) {
      alert("Lütfen test e-posta adresi girin.");
      return;
    }

    setIsSendingTest(true);
    try {
      await fetchJson(`${API_BASE}/email/test`, {
        method: "POST",
        body: { email: testEmailAddress },
      });
      alert("Test e-postası başarıyla gönderildi!");
    } catch (err) {
      console.error(err);
      alert(err?.message || "Test e-postası gönderilemedi");
    } finally {
      setIsSendingTest(false);
    }
  };

  const handleShowEmailPreview = async (type) => {
    setPreviewType(type);
    try {
      const result = await fetchJson(`${API_BASE}/email/preview`, {
        method: "POST",
        body: { type },
      });
      setEmailPreviewHtml(result.html);
      setShowEmailPreview(true);
    } catch (err) {
      console.error(err);
      alert(err?.message || "Önizleme yüklenemedi");
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert("Şifreler eşleşmiyor!");
      return;
    }

    setIsSaving(true);
    try {
      await fetchJson(`${API_BASE}/auth/change-password`, {
        method: "PUT",
        body: {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        },
      });

      setShowPasswordForm(false);
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert(err?.message || "Şifre güncellenemedi");
    } finally {
      setIsSaving(false);
    }
  };

  const refreshBackups = async () => {
    try {
      const list = await fetchJson(`${API_BASE}/settings/backup/list`);
      setBackups(Array.isArray(list) ? list : []);
    } catch {
      // ignore
    }
  };

  const createBackup = async () => {
    setIsSaving(true);
    try {
      const name = `Yedek - ${new Date().toLocaleString("tr-TR")}`;
      await fetchJson(`${API_BASE}/settings/backup/create`, {
        method: "POST",
        body: { name },
      });
      await refreshBackups();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert(err?.message || "Yedek alınamadı");
    } finally {
      setIsSaving(false);
    }
  };

  const restoreLatestBackup = async () => {
    const latest = backups?.[0];
    if (!latest?.id) {
      alert("Geri yüklenecek yedek bulunamadı.");
      return;
    }
    if (!confirm("Son yedeği geri yüklemek istediğinize emin misiniz?")) {
      return;
    }

    setIsSaving(true);
    try {
      await fetchJson(`${API_BASE}/settings/backup/restore/${latest.id}`, {
        method: "POST",
      });
      await loadAll();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert(err?.message || "Yedek geri yüklenemedi");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteBackup = async (id) => {
    if (!confirm("Bu yedeği silmek istediğinize emin misiniz?")) return;
    setIsSaving(true);
    try {
      await fetchJson(`${API_BASE}/settings/backup/${id}`, {
        method: "DELETE",
      });
      await refreshBackups();
    } catch (err) {
      console.error(err);
      alert(err?.message || "Yedek silinemedi");
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: "site", label: "Site Ayarları", icon: Globe },
    { id: "theme", label: "Tema", icon: Palette },
    { id: "notifications", label: "Bildirimler", icon: Bell },
    { id: "email", label: "E-posta", icon: Mail },
    { id: "security", label: "Güvenlik", icon: Shield },
    { id: "backup", label: "Yedekleme", icon: Database },
  ];

  if (isLoading) {
    return <AdminLoadingScreen text="Ayarlar Yükleniyor" />;
  }

  return (
    <div
      className={`min-h-screen ${
        isDark
          ? "bg-gradient-to-br from-gray-900 via-black to-gray-900"
          : "bg-gradient-to-br from-gray-100 via-white to-gray-100"
      }`}
    >
      <AdminSidebar />

      <main className="lg:ml-72 p-4 sm:p-6 lg:p-8 pt-20 lg:pt-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 lg:mb-8"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2">
              <span className={isDark ? "text-gold" : "text-amber-600"}>
                Genel Ayarlar
              </span>
            </h1>
            <p
              className={`${
                isDark ? "text-gray-300" : "text-gray-600"
              } text-sm sm:text-base`}
            >
              Site ve sistem ayarlarını yönetin
            </p>
          </div>
          <motion.button
            onClick={handleSave}
            disabled={isSaving}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-gold to-yellow-500 hover:from-yellow-400 hover:to-gold rounded-xl text-black font-semibold flex items-center space-x-2 disabled:opacity-50 text-sm sm:text-base w-full sm:w-auto justify-center"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                <span>Kaydediliyor...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>Tüm Ayarları Kaydet</span>
              </>
            )}
          </motion.button>
        </motion.div>

        {/* Success Message */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 p-4 bg-green-500/20 border border-green-500/30 rounded-xl flex items-center space-x-3"
            >
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span className="text-green-400">
                Ayarlar başarıyla kaydedildi!
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6 lg:mb-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center space-x-2 px-3 sm:px-5 py-2 sm:py-3 rounded-xl font-medium transition-all text-sm sm:text-base ${
                  activeTab === tab.id
                    ? isDark
                      ? "bg-gradient-to-r from-gold/20 to-yellow-500/20 text-gold border border-gold/30"
                      : "bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-700 border border-amber-300"
                    : isDark
                    ? "bg-gray-900/50 text-gray-300 border border-white/10 hover:bg-gold/20 hover:text-black hover:border-gold/30"
                    : "bg-white/80 text-gray-600 border border-amber-200 hover:bg-amber-100 hover:text-amber-800 hover:border-amber-300"
                }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">{tab.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Site Settings Tab */}
        {activeTab === "site" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 sm:space-y-6"
          >
            <div
              className={`${
                isDark
                  ? "bg-gray-900/50 border border-gold/20"
                  : "bg-white/80 border border-amber-200 shadow-lg"
              } backdrop-blur-xl rounded-2xl p-4 sm:p-6`}
            >
              <h2
                className={`text-lg sm:text-xl font-bold ${
                  isDark ? "text-white" : "text-gray-900"
                } mb-4 sm:mb-6 flex items-center space-x-2`}
              >
                <Globe
                  className={`w-5 h-5 ${
                    isDark ? "text-gold" : "text-amber-600"
                  }`}
                />
                <span>Site Bilgileri</span>
              </h2>

              <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label
                    className={`block text-sm font-medium ${
                      isDark ? "text-gray-200" : "text-gray-700"
                    } mb-2`}
                  >
                    Site Adı
                  </label>
                  <input
                    type="text"
                    value={siteSettings.siteName}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        siteName: e.target.value,
                      })
                    }
                    className={`w-full px-4 py-3 ${
                      isDark
                        ? "bg-black/30 border border-white/10 text-white"
                        : "bg-gray-50 border border-gray-300 text-gray-900"
                    } rounded-xl focus:outline-none focus:border-gold/50`}
                  />
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium ${
                      isDark ? "text-gray-200" : "text-gray-700"
                    } mb-2`}
                  >
                    Slogan
                  </label>
                  <input
                    type="text"
                    value={siteSettings.siteTagline}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        siteTagline: e.target.value,
                      })
                    }
                    className={`w-full px-4 py-3 ${
                      isDark
                        ? "bg-black/30 border border-white/10 text-white"
                        : "bg-gray-50 border border-gray-300 text-gray-900"
                    } rounded-xl focus:outline-none focus:border-gold/50`}
                  />
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium ${
                      isDark ? "text-gray-200" : "text-gray-700"
                    } mb-2`}
                  >
                    <Mail className="w-4 h-4 inline mr-1" /> E-posta
                  </label>
                  <input
                    type="email"
                    value={siteSettings.siteEmail}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        siteEmail: e.target.value,
                      })
                    }
                    className={`w-full px-4 py-3 ${
                      isDark
                        ? "bg-black/30 border border-white/10 text-white"
                        : "bg-gray-50 border border-gray-300 text-gray-900"
                    } rounded-xl focus:outline-none focus:border-gold/50`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    <Phone className="w-4 h-4 inline mr-1" /> Telefon
                  </label>
                  <input
                    type="text"
                    value={siteSettings.sitePhone}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        sitePhone: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    <MapPin className="w-4 h-4 inline mr-1" /> Adres
                  </label>
                  <input
                    type="text"
                    value={siteSettings.siteAddress}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        siteAddress: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Çalışma Saatleri
                  </label>
                  <input
                    type="text"
                    value={siteSettings.workingHours}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        workingHours: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    WhatsApp Numarası
                  </label>
                  <input
                    type="text"
                    value={siteSettings.whatsappNumber}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        whatsappNumber: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                    placeholder="+905551234567"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Footer Metni
                  </label>
                  <input
                    type="text"
                    value={siteSettings.footerText}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        footerText: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                  />
                </div>
              </div>
            </div>

            {/* Logo & Favicon */}
            <div className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6 flex items-center space-x-2">
                <Image className="w-5 h-5 text-gold" />
                <span>Logo & Favicon</span>
              </h2>

              <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Logo
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={siteSettings.logo}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          logo: e.target.value,
                        })
                      }
                      className="flex-1 px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                      placeholder="Logo URL'si veya PC'den seçin"
                    />
                    <input
                      type="file"
                      ref={logoFileInputRef}
                      onChange={handleLogoFileSelect}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => logoFileInputRef.current?.click()}
                      className="px-4 py-3 bg-gold/20 border border-gold/30 rounded-xl text-gold hover:bg-gold/30 transition-colors flex items-center space-x-2"
                    >
                      <Upload className="w-5 h-5" />
                    </button>
                  </div>
                  {siteSettings.logo && (
                    <div className="mt-3 p-4 bg-black/30 rounded-xl">
                      <p className="text-xs text-gray-400 mb-2">Önizleme:</p>
                      <img
                        src={siteSettings.logo}
                        alt="Logo"
                        className="h-16 object-contain"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Favicon
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={siteSettings.favicon}
                      onChange={(e) =>
                        setSiteSettings({
                          ...siteSettings,
                          favicon: e.target.value,
                        })
                      }
                      className="flex-1 px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                      placeholder="Favicon URL'si veya PC'den seçin"
                    />
                    <input
                      type="file"
                      ref={faviconFileInputRef}
                      onChange={handleFaviconFileSelect}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => faviconFileInputRef.current?.click()}
                      className="px-4 py-3 bg-gold/20 border border-gold/30 rounded-xl text-gold hover:bg-gold/30 transition-colors flex items-center space-x-2"
                    >
                      <Upload className="w-5 h-5" />
                    </button>
                  </div>
                  {siteSettings.favicon && (
                    <div className="mt-3 p-4 bg-black/30 rounded-xl">
                      <p className="text-xs text-gray-400 mb-2">Önizleme:</p>
                      <img
                        src={siteSettings.favicon}
                        alt="Favicon"
                        className="h-8 object-contain"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Theme Settings Tab */}
        {activeTab === "theme" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-4 sm:p-6"
          >
            <h2 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6 flex items-center space-x-2">
              <Palette className="w-5 h-5 text-gold" />
              <span>Tema Ayarları</span>
            </h2>

            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Ana Renk
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={themeSettings.primaryColor}
                    onChange={(e) =>
                      setThemeSettings({
                        ...themeSettings,
                        primaryColor: e.target.value,
                      })
                    }
                    className="w-12 h-12 rounded-lg cursor-pointer bg-transparent border-0"
                  />
                  <input
                    type="text"
                    value={themeSettings.primaryColor}
                    onChange={(e) =>
                      setThemeSettings({
                        ...themeSettings,
                        primaryColor: e.target.value,
                      })
                    }
                    className="flex-1 px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  İkincil Renk
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={themeSettings.secondaryColor}
                    onChange={(e) =>
                      setThemeSettings({
                        ...themeSettings,
                        secondaryColor: e.target.value,
                      })
                    }
                    className="w-12 h-12 rounded-lg cursor-pointer bg-transparent border-0"
                  />
                  <input
                    type="text"
                    value={themeSettings.secondaryColor}
                    onChange={(e) =>
                      setThemeSettings({
                        ...themeSettings,
                        secondaryColor: e.target.value,
                      })
                    }
                    className="flex-1 px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Vurgu Rengi
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="color"
                    value={themeSettings.accentColor}
                    onChange={(e) =>
                      setThemeSettings({
                        ...themeSettings,
                        accentColor: e.target.value,
                      })
                    }
                    className="w-12 h-12 rounded-lg cursor-pointer bg-transparent border-0"
                  />
                  <input
                    type="text"
                    value={themeSettings.accentColor}
                    onChange={(e) =>
                      setThemeSettings({
                        ...themeSettings,
                        accentColor: e.target.value,
                      })
                    }
                    className="flex-1 px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Yazı Tipi
                </label>
                <select
                  value={themeSettings.fontFamily}
                  onChange={(e) =>
                    setThemeSettings({
                      ...themeSettings,
                      fontFamily: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                >
                  <option value="Inter">Inter</option>
                  <option value="Roboto">Roboto</option>
                  <option value="Poppins">Poppins</option>
                  <option value="Open Sans">Open Sans</option>
                  <option value="Montserrat">Montserrat</option>
                </select>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between p-4 bg-black/30 rounded-xl">
                <div>
                  <p className="text-white font-medium">Karanlık Mod</p>
                  <p className="text-sm text-gray-400">
                    Varsayılan tema modunu ayarla
                  </p>
                </div>
                <button
                  onClick={() =>
                    setThemeSettings({
                      ...themeSettings,
                      darkMode: !themeSettings.darkMode,
                    })
                  }
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    themeSettings.darkMode ? "bg-gold" : "bg-gray-600"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                      themeSettings.darkMode ? "left-8" : "left-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-black/30 rounded-xl">
                <div>
                  <p className="text-white font-medium">Animasyonlar</p>
                  <p className="text-sm text-gray-400">
                    Sayfa geçiş animasyonlarını etkinleştir
                  </p>
                </div>
                <button
                  onClick={() =>
                    setThemeSettings({
                      ...themeSettings,
                      animationsEnabled: !themeSettings.animationsEnabled,
                    })
                  }
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    themeSettings.animationsEnabled ? "bg-gold" : "bg-gray-600"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                      themeSettings.animationsEnabled ? "left-8" : "left-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-black/30 rounded-xl">
                <div>
                  <p className="text-white font-medium">Yükleme Ekranı</p>
                  <p className="text-sm text-gray-400">
                    Sayfa yüklenirken animasyonlu ekran göster
                  </p>
                </div>
                <button
                  onClick={() =>
                    setThemeSettings({
                      ...themeSettings,
                      loadingScreenEnabled: !themeSettings.loadingScreenEnabled,
                    })
                  }
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    themeSettings.loadingScreenEnabled
                      ? "bg-gold"
                      : "bg-gray-600"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                      themeSettings.loadingScreenEnabled ? "left-8" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Notification Settings Tab */}
        {activeTab === "notifications" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-4 sm:p-6"
          >
            <h2 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6 flex items-center space-x-2">
              <Bell className="w-5 h-5 text-gold" />
              <span>Bildirim Ayarları</span>
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Bildirim E-postası
                </label>
                <input
                  type="email"
                  value={notificationSettings.notificationEmail}
                  onChange={(e) =>
                    setNotificationSettings({
                      ...notificationSettings,
                      notificationEmail: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-black/30 rounded-xl">
                <div>
                  <p className="text-white font-medium">E-posta Bildirimleri</p>
                  <p className="text-sm text-gray-400">
                    Genel e-posta bildirimlerini al
                  </p>
                </div>
                <button
                  onClick={() =>
                    setNotificationSettings({
                      ...notificationSettings,
                      emailNotifications:
                        !notificationSettings.emailNotifications,
                    })
                  }
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    notificationSettings.emailNotifications
                      ? "bg-gold"
                      : "bg-gray-600"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                      notificationSettings.emailNotifications
                        ? "left-8"
                        : "left-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-black/30 rounded-xl">
                <div>
                  <p className="text-white font-medium">
                    Form Gönderim Bildirimi
                  </p>
                  <p className="text-sm text-gray-400">
                    Yeni form gönderildiğinde bildirim al
                  </p>
                </div>
                <button
                  onClick={() =>
                    setNotificationSettings({
                      ...notificationSettings,
                      formSubmissionAlert:
                        !notificationSettings.formSubmissionAlert,
                    })
                  }
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    notificationSettings.formSubmissionAlert
                      ? "bg-gold"
                      : "bg-gray-600"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                      notificationSettings.formSubmissionAlert
                        ? "left-8"
                        : "left-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-black/30 rounded-xl">
                <div>
                  <p className="text-white font-medium">
                    Yeni Ziyaretçi Bildirimi
                  </p>
                  <p className="text-sm text-gray-400">
                    Yeni ziyaretçiler için bildirim al
                  </p>
                </div>
                <button
                  onClick={() =>
                    setNotificationSettings({
                      ...notificationSettings,
                      newVisitorAlert: !notificationSettings.newVisitorAlert,
                    })
                  }
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    notificationSettings.newVisitorAlert
                      ? "bg-gold"
                      : "bg-gray-600"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                      notificationSettings.newVisitorAlert ? "left-8" : "left-1"
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-black/30 rounded-xl">
                <div>
                  <p className="text-white font-medium">Haftalık Rapor</p>
                  <p className="text-sm text-gray-400">
                    Her hafta özet rapor e-postası al
                  </p>
                </div>
                <button
                  onClick={() =>
                    setNotificationSettings({
                      ...notificationSettings,
                      weeklyReport: !notificationSettings.weeklyReport,
                    })
                  }
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    notificationSettings.weeklyReport
                      ? "bg-gold"
                      : "bg-gray-600"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                      notificationSettings.weeklyReport ? "left-8" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Security Settings Tab */}
        {activeTab === "security" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 sm:space-y-6"
          >
            <div className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6 flex items-center space-x-2">
                <Shield className="w-5 h-5 text-gold" />
                <span>Güvenlik Ayarları</span>
              </h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-black/30 rounded-xl opacity-50">
                  <div>
                    <p className="text-white font-medium flex items-center gap-2">
                      İki Faktörlü Doğrulama
                      <span className="text-xs bg-gold/20 text-gold px-2 py-0.5 rounded-full">
                        Yakında
                      </span>
                    </p>
                    <p className="text-sm text-gray-400">
                      Hesap güvenliğini artırın (Bu özellik henüz aktif değil)
                    </p>
                  </div>
                  <button
                    disabled
                    className={`relative w-14 h-7 rounded-full transition-colors cursor-not-allowed bg-gray-600`}
                  >
                    <span
                      className={`absolute top-1 w-5 h-5 rounded-full bg-white left-1`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-black/30 rounded-xl">
                  <div>
                    <p className="text-white font-medium">Bakım Modu</p>
                    <p className="text-sm text-gray-400">
                      Siteyi geçici olarak kapatın
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setSecuritySettings({
                        ...securitySettings,
                        maintenanceMode: !securitySettings.maintenanceMode,
                      })
                    }
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      securitySettings.maintenanceMode
                        ? "bg-red-500"
                        : "bg-gray-600"
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                        securitySettings.maintenanceMode ? "left-8" : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-200 mb-2">
                      Oturum Zaman Aşımı (dk)
                    </label>
                    <input
                      type="number"
                      value={securitySettings.sessionTimeout}
                      onChange={(e) =>
                        setSecuritySettings({
                          ...securitySettings,
                          sessionTimeout: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-200 mb-2">
                      Maks. Giriş Denemesi
                    </label>
                    <input
                      type="number"
                      value={securitySettings.loginAttempts}
                      onChange={(e) =>
                        setSecuritySettings({
                          ...securitySettings,
                          loginAttempts: parseInt(e.target.value),
                        })
                      }
                      className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Password Change */}
            <div className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 sm:mb-6">
                <h2 className="text-lg sm:text-xl font-bold text-white flex items-center space-x-2">
                  <Key className="w-5 h-5 text-gold" />
                  <span>Şifre Değiştir</span>
                </h2>
                <motion.button
                  onClick={() => setShowPasswordForm(!showPasswordForm)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white hover:bg-gold/20 hover:text-black hover:border-gold/30 transition-colors text-sm sm:text-base"
                >
                  {showPasswordForm ? "İptal" : "Şifre Değiştir"}
                </motion.button>
              </div>

              <AnimatePresence>
                {showPasswordForm && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    onSubmit={handlePasswordChange}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-2">
                        Mevcut Şifre
                      </label>
                      <div className="relative">
                        <input
                          type={showPasswords.current ? "text" : "password"}
                          value={passwordData.currentPassword}
                          onChange={(e) =>
                            setPasswordData({
                              ...passwordData,
                              currentPassword: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50 pr-12"
                          required
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowPasswords({
                              ...showPasswords,
                              current: !showPasswords.current,
                            })
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-white"
                        >
                          {showPasswords.current ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-2">
                        Yeni Şifre
                      </label>
                      <div className="relative">
                        <input
                          type={showPasswords.new ? "text" : "password"}
                          value={passwordData.newPassword}
                          onChange={(e) =>
                            setPasswordData({
                              ...passwordData,
                              newPassword: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50 pr-12"
                          required
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowPasswords({
                              ...showPasswords,
                              new: !showPasswords.new,
                            })
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-white"
                        >
                          {showPasswords.new ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-2">
                        Yeni Şifre (Tekrar)
                      </label>
                      <div className="relative">
                        <input
                          type={showPasswords.confirm ? "text" : "password"}
                          value={passwordData.confirmPassword}
                          onChange={(e) =>
                            setPasswordData({
                              ...passwordData,
                              confirmPassword: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50 pr-12"
                          required
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowPasswords({
                              ...showPasswords,
                              confirm: !showPasswords.confirm,
                            })
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-300 hover:text-white"
                        >
                          {showPasswords.confirm ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <motion.button
                      type="submit"
                      disabled={isSaving}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 bg-gradient-to-r from-gold to-yellow-500 rounded-xl text-black font-semibold flex items-center justify-center space-x-2 disabled:opacity-50"
                    >
                      {isSaving ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Key className="w-5 h-5" />
                      )}
                      <span>
                        {isSaving ? "Kaydediliyor..." : "Şifreyi Güncelle"}
                      </span>
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* Email Settings Tab */}
        {activeTab === "email" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4 sm:space-y-6"
          >
            {/* SMTP Settings */}
            <div
              className={`backdrop-blur-xl border rounded-2xl p-4 sm:p-6 ${
                isDark
                  ? "bg-gray-900/50 border-gold/20"
                  : "bg-white/80 border-gray-200"
              }`}
            >
              <h2
                className={`text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex items-center space-x-2 ${
                  isDark ? "text-white" : "text-gray-800"
                }`}
              >
                <Server className="w-5 h-5 text-gold" />
                <span>SMTP Sunucu Ayarları</span>
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gray-200" : "text-gray-700"
                    }`}
                  >
                    SMTP Sunucusu
                  </label>
                  <input
                    type="text"
                    value={emailSettings.smtpHost}
                    onChange={(e) =>
                      setEmailSettings({
                        ...emailSettings,
                        smtpHost: e.target.value,
                      })
                    }
                    placeholder="mail.netron.com.tr"
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:border-gold/50 ${
                      isDark
                        ? "bg-black/30 border-white/10 text-white placeholder-gray-500"
                        : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                    }`}
                  />
                </div>
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gray-200" : "text-gray-700"
                    }`}
                  >
                    SMTP Port
                  </label>
                  <input
                    type="number"
                    value={emailSettings.smtpPort}
                    onChange={(e) =>
                      setEmailSettings({
                        ...emailSettings,
                        smtpPort: parseInt(e.target.value) || 587,
                      })
                    }
                    placeholder="587"
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:border-gold/50 ${
                      isDark
                        ? "bg-black/30 border-white/10 text-white placeholder-gray-500"
                        : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                    }`}
                  />
                </div>
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gray-200" : "text-gray-700"
                    }`}
                  >
                    SMTP Kullanıcı
                  </label>
                  <input
                    type="text"
                    value={emailSettings.smtpUser}
                    onChange={(e) =>
                      setEmailSettings({
                        ...emailSettings,
                        smtpUser: e.target.value,
                      })
                    }
                    placeholder="info@baskarhafriyat.com"
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:border-gold/50 ${
                      isDark
                        ? "bg-black/30 border-white/10 text-white placeholder-gray-500"
                        : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                    }`}
                  />
                </div>
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gray-200" : "text-gray-700"
                    }`}
                  >
                    SMTP Şifre
                  </label>
                  <input
                    type="password"
                    value={emailSettings.smtpPassword}
                    onChange={(e) =>
                      setEmailSettings({
                        ...emailSettings,
                        smtpPassword: e.target.value,
                      })
                    }
                    placeholder="••••••••"
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:border-gold/50 ${
                      isDark
                        ? "bg-black/30 border-white/10 text-white placeholder-gray-500"
                        : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                    }`}
                  />
                </div>
              </div>

              <div
                className="mt-4 flex items-center justify-between p-4 rounded-xl ${
                isDark ? 'bg-black/30' : 'bg-gray-100'
              }"
              >
                <div>
                  <p
                    className={`font-medium ${
                      isDark ? "text-white" : "text-gray-800"
                    }`}
                  >
                    SSL/TLS Kullan
                  </p>
                  <p
                    className={`text-sm ${
                      isDark ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    Güvenli bağlantı için SSL/TLS şifrelemesi
                  </p>
                </div>
                <button
                  onClick={() =>
                    setEmailSettings({
                      ...emailSettings,
                      enableSsl: !emailSettings.enableSsl,
                    })
                  }
                  className={`relative w-14 h-7 rounded-full transition-colors ${
                    emailSettings.enableSsl ? "bg-gold" : "bg-gray-600"
                  }`}
                >
                  <span
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                      emailSettings.enableSsl ? "left-8" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Sender Settings */}
            <div
              className={`backdrop-blur-xl border rounded-2xl p-4 sm:p-6 ${
                isDark
                  ? "bg-gray-900/50 border-gold/20"
                  : "bg-white/80 border-gray-200"
              }`}
            >
              <h2
                className={`text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex items-center space-x-2 ${
                  isDark ? "text-white" : "text-gray-800"
                }`}
              >
                <Mail className="w-5 h-5 text-gold" />
                <span>Gönderici Ayarları</span>
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gray-200" : "text-gray-700"
                    }`}
                  >
                    Gönderici E-posta
                  </label>
                  <input
                    type="email"
                    value={emailSettings.fromEmail}
                    onChange={(e) =>
                      setEmailSettings({
                        ...emailSettings,
                        fromEmail: e.target.value,
                      })
                    }
                    placeholder="info@baskarhafriyat.com"
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:border-gold/50 ${
                      isDark
                        ? "bg-black/30 border-white/10 text-white placeholder-gray-500"
                        : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                    }`}
                  />
                </div>
                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gray-200" : "text-gray-700"
                    }`}
                  >
                    Gönderici Adı
                  </label>
                  <input
                    type="text"
                    value={emailSettings.fromName}
                    onChange={(e) =>
                      setEmailSettings({
                        ...emailSettings,
                        fromName: e.target.value,
                      })
                    }
                    placeholder="Başkar Hafriyat"
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:border-gold/50 ${
                      isDark
                        ? "bg-black/30 border-white/10 text-white placeholder-gray-500"
                        : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                    }`}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gray-200" : "text-gray-700"
                    }`}
                  >
                    Admin E-posta Adresleri
                  </label>
                  <input
                    type="text"
                    value={emailSettings.adminEmails}
                    onChange={(e) =>
                      setEmailSettings({
                        ...emailSettings,
                        adminEmails: e.target.value,
                      })
                    }
                    placeholder="admin@baskarhafriyat.com, info@baskarhafriyat.com"
                    className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:border-gold/50 ${
                      isDark
                        ? "bg-black/30 border-white/10 text-white placeholder-gray-500"
                        : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                    }`}
                  />
                  <p
                    className={`text-xs mt-1 ${
                      isDark ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    Birden fazla e-posta adresi için virgül ile ayırın
                  </p>
                </div>
              </div>
            </div>

            {/* Email Notifications */}
            <div
              className={`backdrop-blur-xl border rounded-2xl p-4 sm:p-6 ${
                isDark
                  ? "bg-gray-900/50 border-gold/20"
                  : "bg-white/80 border-gray-200"
              }`}
            >
              <h2
                className={`text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex items-center space-x-2 ${
                  isDark ? "text-white" : "text-gray-800"
                }`}
              >
                <Bell className="w-5 h-5 text-gold" />
                <span>E-posta Bildirimleri</span>
              </h2>

              <div className="space-y-4">
                <div
                  className={`flex items-center justify-between p-4 rounded-xl ${
                    isDark ? "bg-black/30" : "bg-gray-100"
                  }`}
                >
                  <div>
                    <p
                      className={`font-medium ${
                        isDark ? "text-white" : "text-gray-800"
                      }`}
                    >
                      İletişim Formu E-postaları
                    </p>
                    <p
                      className={`text-sm ${
                        isDark ? "text-gray-400" : "text-gray-500"
                      }`}
                    >
                      İletişim formundan gelen mesajları e-posta olarak gönder
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setEmailSettings({
                        ...emailSettings,
                        contactFormEmailEnabled:
                          !emailSettings.contactFormEmailEnabled,
                      })
                    }
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      emailSettings.contactFormEmailEnabled
                        ? "bg-gold"
                        : "bg-gray-600"
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                        emailSettings.contactFormEmailEnabled
                          ? "left-8"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <div
                  className={`flex items-center justify-between p-4 rounded-xl ${
                    isDark ? "bg-black/30" : "bg-gray-100"
                  }`}
                >
                  <div>
                    <p
                      className={`font-medium ${
                        isDark ? "text-white" : "text-gray-800"
                      }`}
                    >
                      Bildirim E-postaları
                    </p>
                    <p
                      className={`text-sm ${
                        isDark ? "text-gray-400" : "text-gray-500"
                      }`}
                    >
                      Önemli bildirimleri e-posta olarak gönder
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setEmailSettings({
                        ...emailSettings,
                        notificationEmailEnabled:
                          !emailSettings.notificationEmailEnabled,
                      })
                    }
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      emailSettings.notificationEmailEnabled
                        ? "bg-gold"
                        : "bg-gray-600"
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                        emailSettings.notificationEmailEnabled
                          ? "left-8"
                          : "left-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Test Email & Preview */}
            <div
              className={`backdrop-blur-xl border rounded-2xl p-4 sm:p-6 ${
                isDark
                  ? "bg-gray-900/50 border-gold/20"
                  : "bg-white/80 border-gray-200"
              }`}
            >
              <h2
                className={`text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex items-center space-x-2 ${
                  isDark ? "text-white" : "text-gray-800"
                }`}
              >
                <RefreshCw className="w-5 h-5 text-gold" />
                <span>Test & Önizleme</span>
              </h2>

              <div className="space-y-4">
                {/* Test Email */}
                <div
                  className={`p-4 rounded-xl ${
                    isDark ? "bg-black/30" : "bg-gray-100"
                  }`}
                >
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gray-200" : "text-gray-700"
                    }`}
                  >
                    Test E-postası Gönder
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="email"
                      value={testEmailAddress}
                      onChange={(e) => setTestEmailAddress(e.target.value)}
                      placeholder="test@ornek.com"
                      className={`flex-1 px-4 py-3 border rounded-xl focus:outline-none focus:border-gold/50 ${
                        isDark
                          ? "bg-black/30 border-white/10 text-white placeholder-gray-500"
                          : "bg-white border-gray-300 text-gray-900 placeholder-gray-400"
                      }`}
                    />
                    <motion.button
                      onClick={handleSendTestEmail}
                      disabled={isSendingTest}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="px-6 py-3 bg-gradient-to-r from-gold to-yellow-500 rounded-xl text-black font-semibold flex items-center justify-center space-x-2 disabled:opacity-50"
                    >
                      {isSendingTest ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Mail className="w-5 h-5" />
                      )}
                      <span>
                        {isSendingTest ? "Gönderiliyor..." : "Test Gönder"}
                      </span>
                    </motion.button>
                  </div>
                </div>

                {/* Preview Buttons */}
                <div
                  className={`p-4 rounded-xl ${
                    isDark ? "bg-black/30" : "bg-gray-100"
                  }`}
                >
                  <label
                    className={`block text-sm font-medium mb-3 ${
                      isDark ? "text-gray-200" : "text-gray-700"
                    }`}
                  >
                    E-posta Şablonu Önizleme
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <motion.button
                      onClick={() => handleShowEmailPreview("contact")}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`px-4 py-2 rounded-xl font-medium flex items-center space-x-2 ${
                        isDark
                          ? "bg-white/5 border border-white/10 text-white hover:bg-gold/20 hover:border-gold/30"
                          : "bg-white border border-gray-300 text-gray-700 hover:bg-gold/10 hover:border-gold/50"
                      }`}
                    >
                      <Eye className="w-4 h-4" />
                      <span>İletişim Formu Şablonu</span>
                    </motion.button>
                    <motion.button
                      onClick={() => handleShowEmailPreview("notification")}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className={`px-4 py-2 rounded-xl font-medium flex items-center space-x-2 ${
                        isDark
                          ? "bg-white/5 border border-white/10 text-white hover:bg-gold/20 hover:border-gold/30"
                          : "bg-white border border-gray-300 text-gray-700 hover:bg-gold/10 hover:border-gold/50"
                      }`}
                    >
                      <Eye className="w-4 h-4" />
                      <span>Bildirim Şablonu</span>
                    </motion.button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Email Preview Modal */}
        <AnimatePresence>
          {showEmailPreview && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowEmailPreview(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden"
              >
                <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-gray-800">
                    {previewType === "contact"
                      ? "İletişim Formu E-postası"
                      : "Bildirim E-postası"}{" "}
                    Önizlemesi
                  </h3>
                  <button
                    onClick={() => setShowEmailPreview(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
                <div className="p-4 overflow-auto max-h-[calc(80vh-80px)]">
                  <div
                    dangerouslySetInnerHTML={{ __html: emailPreviewHtml }}
                    className="email-preview"
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Backup Tab */}
        {activeTab === "backup" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`backdrop-blur-xl border rounded-2xl p-4 sm:p-6 ${
              isDark
                ? "bg-gray-900/50 border-gold/20"
                : "bg-white/80 border-gray-200"
            }`}
          >
            <h2
              className={`text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex items-center space-x-2 ${
                isDark ? "text-white" : "text-gray-800"
              }`}
            >
              <Database className="w-5 h-5 text-gold" />
              <span>Yedekleme & Geri Yükleme</span>
            </h2>

            <div className="space-y-4 sm:space-y-6">
              {/* Backup Actions */}
              <div className="grid sm:grid-cols-2 gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={createBackup}
                  className="p-4 sm:p-6 bg-black/30 border border-white/10 rounded-xl text-left hover:border-gold/30 transition-all"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                      <Download className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium">Yedek Al</p>
                      <p className="text-sm text-gray-400">
                        Tüm verileri yedekle
                      </p>
                    </div>
                  </div>
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={restoreLatestBackup}
                  className="p-4 sm:p-6 bg-black/30 border border-white/10 rounded-xl text-left hover:border-gold/30 transition-all"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                      <RefreshCw className="w-5 h-5 sm:w-6 sm:h-6 text-green-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium">Geri Yükle</p>
                      <p className="text-sm text-gray-400">
                        Yedekten geri yükle
                      </p>
                    </div>
                  </div>
                </motion.button>
              </div>

              {/* Recent Backups */}
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white mb-4">
                  Son Yedekler
                </h3>
                <div className="space-y-2">
                  {(backups || []).map((backup, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 sm:p-4 bg-black/30 rounded-xl"
                    >
                      <div className="flex items-center space-x-3 sm:space-x-4">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" />
                        </div>
                        <div>
                          <p className="text-white text-sm sm:text-base">
                            {backup.name || "Yedek"}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-400">
                            {backup.createdAt
                              ? new Date(backup.createdAt).toLocaleString(
                                  "tr-TR"
                                )
                              : ""}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="p-2 text-gray-300 hover:text-white transition-colors"
                          onClick={() =>
                            alert(
                              "İndirme endpoint'i olmadığı için bu aksiyon devre dışı. Geri yükleme için 'Geri Yükle' kullanın."
                            )
                          }
                        >
                          <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="p-2 text-gray-300 hover:text-red-400 transition-colors"
                          onClick={() => deleteBackup(backup.id)}
                        >
                          <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                        </motion.button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Auto Backup */}
              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <p className="text-blue-400 font-medium">
                      Otomatik Yedekleme
                    </p>
                    <p className="text-sm text-gray-400">
                      Her gün saat 14:30'da otomatik yedekleme yapılır
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-green-500/20 text-green-400 text-sm rounded-full w-fit">
                    Aktif
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
