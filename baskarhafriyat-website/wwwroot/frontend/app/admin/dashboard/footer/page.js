"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminLoadingScreen from "@/components/admin/AdminLoadingScreen";
import { useAdminTheme } from "@/contexts/AdminThemeContext";
import {
  Save,
  Plus,
  Trash2,
  Edit3,
  Phone,
  Mail,
  MapPin,
  Check,
  X,
  Loader2,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
  Youtube,
  Globe,
  Eye,
  ArrowUpRight,
} from "lucide-react";

import { apiFetch } from "@/lib/adminApiFetch";

const socialIconOptions = [
  { value: "Facebook", label: "Facebook", Icon: Facebook },
  { value: "Instagram", label: "Instagram", Icon: Instagram },
  { value: "Twitter", label: "Twitter / X", Icon: Twitter },
  { value: "Linkedin", label: "LinkedIn", Icon: Linkedin },
  { value: "Youtube", label: "YouTube", Icon: Youtube },
  { value: "Globe", label: "Web Sitesi", Icon: Globe },
];

const getSocialIcon = (iconName) => {
  const found = socialIconOptions.find((i) => i.value === iconName);
  return found ? found.Icon : Globe;
};

export default function FooterEditPage() {
  const API_BASE = "/api";

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState("general");

  // Footer data states
  const [footerData, setFooterData] = useState({
    companyDescription:
      "Profesyonel iş makinası kiralama hizmetleri ile projelerinize güç katıyoruz. 15 yıllık tecrübemizle yanınızdayız.",
    copyrightText: "© 2025 BAŞ & KAR. Tüm hakları saklıdır.",
    privacyLink: "#",
    termsLink: "#",
    privacyContent: "",
    termsContent: "",
  });

  const [phones, setPhones] = useState([
    { id: 1, number: "+90 555 123 45 67", label: "7/24 Destek" },
    { id: 2, number: "+90 555 987 65 43", label: "Satış" },
  ]);

  const [emails, setEmails] = useState([
    { id: 1, address: "info@baskar.com", label: "E-posta" },
  ]);

  const [addresses, setAddresses] = useState([
    { id: 1, address: "İstanbul, Türkiye", label: "Merkez Ofis" },
  ]);

  const [services, setServices] = useState([
    "Ekskavatör Kiralama",
    "Dozer Kiralama",
    "Greyder Kiralama",
    "Yükleyici Kiralama",
    "Nakliye Hizmeti",
  ]);

  const [socialLinks, setSocialLinks] = useState([
    {
      id: 1,
      platform: "Facebook",
      url: "https://facebook.com/baskar",
      icon: "Facebook",
    },
    {
      id: 2,
      platform: "Instagram",
      url: "https://instagram.com/baskar",
      icon: "Instagram",
    },
    {
      id: 3,
      platform: "Twitter",
      url: "https://twitter.com/baskar",
      icon: "Twitter",
    },
    {
      id: 4,
      platform: "Linkedin",
      url: "https://linkedin.com/company/baskar",
      icon: "Linkedin",
    },
    {
      id: 5,
      platform: "Youtube",
      url: "https://youtube.com/baskar",
      icon: "Youtube",
    },
  ]);

  const [quickLinks, setQuickLinks] = useState([
    { id: 1, label: "Ana Sayfa", href: "/" },
    { id: 2, label: "Hizmetler", href: "/hizmetler" },
    { id: 3, label: "Filomuz", href: "/filomuz" },
    { id: 4, label: "Hakkımızda", href: "/hakkimizda" },
    { id: 5, label: "İletişim", href: "/iletisim" },
  ]);

  const [newService, setNewService] = useState("");

  const [deletedPhoneIds, setDeletedPhoneIds] = useState([]);
  const [deletedEmailIds, setDeletedEmailIds] = useState([]);
  const [deletedAddressIds, setDeletedAddressIds] = useState([]);

  const isGuid = (value) =>
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value
    );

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

  const loadFooter = async () => {
    setIsLoading(true);
    try {
      const [
        settings,
        phonesRes,
        emailsRes,
        addressesRes,
        servicesRes,
        social,
        quick,
      ] = await Promise.all([
        fetchJson(`${API_BASE}/footer/settings`),
        fetchJson(`${API_BASE}/footer/phones?includeInactive=true`),
        fetchJson(`${API_BASE}/footer/emails?includeInactive=true`),
        fetchJson(`${API_BASE}/footer/addresses?includeInactive=true`),
        fetchJson(`${API_BASE}/footer/services`),
        fetchJson(`${API_BASE}/footer/social?includeInactive=true`),
        fetchJson(`${API_BASE}/footer/quick-links?includeInactive=true`),
      ]);

      if (settings) {
        setFooterData((prev) => ({ ...prev, ...settings }));
      }

      setPhones(Array.isArray(phonesRes) ? phonesRes : []);
      setEmails(Array.isArray(emailsRes) ? emailsRes : []);
      setAddresses(Array.isArray(addressesRes) ? addressesRes : []);
      setServices(servicesRes?.services || servicesRes?.Services || []);
      setSocialLinks(Array.isArray(social) ? social : []);
      setQuickLinks(Array.isArray(quick) ? quick : []);

      setDeletedPhoneIds([]);
      setDeletedEmailIds([]);
      setDeletedAddressIds([]);
    } catch (err) {
      console.error(err);
      alert(err?.message || "Footer verileri yüklenemedi");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFooter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Settings + list-style sections
      await Promise.all([
        fetchJson(`${API_BASE}/footer/settings`, {
          method: "PUT",
          body: footerData,
        }),
        fetchJson(`${API_BASE}/footer/services`, {
          method: "PUT",
          body: { services },
        }),
        fetchJson(`${API_BASE}/footer/social`, {
          method: "PUT",
          body: {
            links: (socialLinks || []).map((l, index) => ({
              id: isGuid(l.id) ? l.id : null,
              platform: l.platform,
              url: l.url,
              icon: l.icon,
              isActive: l.isActive ?? true,
              order: index,
            })),
          },
        }),
        fetchJson(`${API_BASE}/footer/quick-links`, {
          method: "PUT",
          body: {
            links: (quickLinks || []).map((l, index) => ({
              id: isGuid(l.id) ? l.id : null,
              label: l.label,
              href: l.href,
              isActive: l.isActive ?? true,
              order: index,
            })),
          },
        }),
      ]);

      // Phones reconciliation
      for (const id of deletedPhoneIds) {
        await fetchJson(`${API_BASE}/footer/phones/${id}`, {
          method: "DELETE",
        });
      }
      let nextPhones = [...(phones || [])];
      for (let i = 0; i < nextPhones.length; i++) {
        const p = nextPhones[i];
        if (!p.number || !p.label) continue;

        if (isGuid(p.id)) {
          await fetchJson(`${API_BASE}/footer/phones/${p.id}`, {
            method: "PUT",
            body: {
              number: p.number,
              label: p.label,
              isActive: p.isActive ?? true,
              order: i,
            },
          });
        } else {
          const created = await fetchJson(`${API_BASE}/footer/phones`, {
            method: "POST",
            body: {
              number: p.number,
              label: p.label,
              isActive: p.isActive ?? true,
            },
          });
          nextPhones[i] = { ...p, ...created };
        }
      }

      // Emails reconciliation
      for (const id of deletedEmailIds) {
        await fetchJson(`${API_BASE}/footer/emails/${id}`, {
          method: "DELETE",
        });
      }
      let nextEmails = [...(emails || [])];
      for (let i = 0; i < nextEmails.length; i++) {
        const e = nextEmails[i];
        if (!e.address || !e.label) continue;

        if (isGuid(e.id)) {
          await fetchJson(`${API_BASE}/footer/emails/${e.id}`, {
            method: "PUT",
            body: {
              address: e.address,
              label: e.label,
              isActive: e.isActive ?? true,
              order: i,
            },
          });
        } else {
          const created = await fetchJson(`${API_BASE}/footer/emails`, {
            method: "POST",
            body: {
              address: e.address,
              label: e.label,
              isActive: e.isActive ?? true,
            },
          });
          nextEmails[i] = { ...e, ...created };
        }
      }

      // Addresses reconciliation
      for (const id of deletedAddressIds) {
        await fetchJson(`${API_BASE}/footer/addresses/${id}`, {
          method: "DELETE",
        });
      }
      let nextAddresses = [...(addresses || [])];
      for (let i = 0; i < nextAddresses.length; i++) {
        const a = nextAddresses[i];
        if (!a.address || !a.label) continue;

        if (isGuid(a.id)) {
          await fetchJson(`${API_BASE}/footer/addresses/${a.id}`, {
            method: "PUT",
            body: {
              address: a.address,
              label: a.label,
              isActive: a.isActive ?? true,
              order: i,
            },
          });
        } else {
          const created = await fetchJson(`${API_BASE}/footer/addresses`, {
            method: "POST",
            body: {
              address: a.address,
              label: a.label,
              isActive: a.isActive ?? true,
            },
          });
          nextAddresses[i] = { ...a, ...created };
        }
      }

      // Reload canonical state (also clears deletion queues)
      await loadFooter();

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert(err?.message || "Kaydetme sırasında hata oluştu");
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: "general", label: "Genel Ayarlar" },
    { id: "contact", label: "İletişim Bilgileri" },
    { id: "social", label: "Sosyal Medya" },
    { id: "links", label: "Linkler" },
    { id: "preview", label: "Önizleme" },
  ];

  const { isDark } = useAdminTheme();

  if (isLoading) {
    return <AdminLoadingScreen text="Footer Yönetimi Yükleniyor" />;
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
                Footer Yönetimi
              </span>
            </h1>
            <p
              className={`${
                isDark ? "text-gray-300" : "text-gray-600"
              } text-sm sm:text-base`}
            >
              Site alt bilgi alanını düzenleyin
            </p>
          </div>
          <motion.button
            onClick={handleSave}
            disabled={isSaving}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-gold to-yellow-500 hover:from-yellow-400 hover:to-gold rounded-xl text-black font-bold flex items-center space-x-2 disabled:opacity-50 text-sm sm:text-base w-full sm:w-auto justify-center"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
            ) : (
              <Save className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
            <span>{isSaving ? "Kaydediliyor..." : "Kaydet"}</span>
          </motion.button>
        </motion.div>

        {/* Success Message */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-xl flex items-center space-x-3"
            >
              <Check className="w-5 h-5 text-green-400" />
              <span className="text-green-400">
                Değişiklikler başarıyla kaydedildi!
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex flex-wrap gap-2 mb-6 lg:mb-8 p-2 ${
            isDark
              ? "bg-gray-900/50 border border-gold/20"
              : "bg-white/80 border border-amber-200 shadow-lg"
          } backdrop-blur-xl rounded-2xl`}
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-medium transition-all text-sm sm:text-base ${
                activeTab === tab.id
                  ? "text-black"
                  : isDark
                  ? "text-gray-300 hover:bg-gold/20 hover:text-black"
                  : "text-gray-600 hover:bg-amber-100 hover:text-amber-800"
              }`}
            >
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTabFooter"
                  className="absolute inset-0 bg-gradient-to-r from-gold to-yellow-500 rounded-xl"
                />
              )}
              <span className="relative flex items-center space-x-2">
                {tab.id === "preview" && <Eye className="w-4 h-4" />}
                <span>{tab.label}</span>
              </span>
            </button>
          ))}
        </motion.div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {/* General Settings Tab */}
          {activeTab === "general" && (
            <motion.div
              key="general"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={`${
                isDark
                  ? "bg-gray-900/50 border border-gold/20"
                  : "bg-white/80 border border-amber-200 shadow-lg"
              } backdrop-blur-xl rounded-2xl p-6 space-y-6`}
            >
              <h2
                className={`text-xl font-bold ${
                  isDark ? "text-white" : "text-gray-900"
                }`}
              >
                Genel Footer Ayarları
              </h2>

              <div>
                <label className="block text-sm font-medium text-gold mb-2">
                  Şirket Açıklaması
                </label>
                <textarea
                  value={footerData.companyDescription}
                  onChange={(e) =>
                    setFooterData({
                      ...footerData,
                      companyDescription: e.target.value,
                    })
                  }
                  rows={3}
                  className={`w-full px-4 py-3 ${
                    isDark
                      ? "bg-black/50 border border-gold/20 text-white"
                      : "bg-gray-50 border border-gray-300 text-gray-900"
                  } rounded-xl focus:border-gold focus:outline-none resize-none`}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gold mb-2">
                  Copyright Metni
                </label>
                <input
                  type="text"
                  value={footerData.copyrightText}
                  onChange={(e) =>
                    setFooterData({
                      ...footerData,
                      copyrightText: e.target.value,
                    })
                  }
                  className={`w-full px-4 py-3 ${
                    isDark
                      ? "bg-black/50 border border-gold/20 text-white"
                      : "bg-gray-50 border border-gray-300 text-gray-900"
                  } rounded-xl focus:border-gold focus:outline-none`}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gold mb-2">
                    Gizlilik Politikası Linki
                  </label>
                  <input
                    type="text"
                    value={footerData.privacyLink}
                    onChange={(e) =>
                      setFooterData({
                        ...footerData,
                        privacyLink: e.target.value,
                      })
                    }
                    className={`w-full px-4 py-3 ${
                      isDark
                        ? "bg-black/50 border border-gold/20 text-white"
                        : "bg-gray-50 border border-gray-300 text-gray-900"
                    } rounded-xl focus:border-gold focus:outline-none`}
                  />
                  <p className="text-sm text-gray-400 mt-1">Modal yerine harici link kullanmak için '#' yerine URL girin</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gold mb-2">
                    Kullanım Şartları Linki
                  </label>
                  <input
                    type="text"
                    value={footerData.termsLink}
                    onChange={(e) =>
                      setFooterData({
                        ...footerData,
                        termsLink: e.target.value,
                      })
                    }
                    className={`w-full px-4 py-3 ${
                      isDark
                        ? "bg-black/50 border border-gold/20 text-white"
                        : "bg-gray-50 border border-gray-300 text-gray-900"
                    } rounded-xl focus:border-gold focus:outline-none`}
                  />
                  <p className="text-sm text-gray-400 mt-1">Modal yerine harici link kullanmak için '#' yerine URL girin</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gold mb-2">
                  Gizlilik Politikası İçeriği (HTML)
                </label>
                <textarea
                  value={footerData.privacyContent || ""}
                  onChange={(e) =>
                    setFooterData({
                      ...footerData,
                      privacyContent: e.target.value,
                    })
                  }
                  rows={10}
                  placeholder="Modal içinde gösterilecek HTML içeriği..."
                  className={`w-full px-4 py-3 font-mono text-sm ${
                    isDark
                      ? "bg-black/50 border border-gold/20 text-white"
                      : "bg-gray-50 border border-gray-300 text-gray-900"
                  } rounded-xl focus:border-gold focus:outline-none resize-none`}
                />
                <p className="text-sm text-gray-400 mt-1">Desteklenen HTML: h1-h6, p, ul, ol, li, strong, em, br, a, div, span</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gold mb-2">
                  Kullanım Şartları İçeriği (HTML)
                </label>
                <textarea
                  value={footerData.termsContent || ""}
                  onChange={(e) =>
                    setFooterData({
                      ...footerData,
                      termsContent: e.target.value,
                    })
                  }
                  rows={10}
                  placeholder="Modal içinde gösterilecek HTML içeriği..."
                  className={`w-full px-4 py-3 font-mono text-sm ${
                    isDark
                      ? "bg-black/50 border border-gold/20 text-white"
                      : "bg-gray-50 border border-gray-300 text-gray-900"
                  } rounded-xl focus:border-gold focus:outline-none resize-none`}
                />
                <p className="text-sm text-gray-400 mt-1">Desteklenen HTML: h1-h6, p, ul, ol, li, strong, em, br, a, div, span</p>
              </div>

              {/* Services List */}
              <div>
                <label className="block text-sm font-medium text-gold mb-2">
                  Hizmetler Listesi
                </label>
                <div className="space-y-2 mb-4">
                  {services.map((service, index) => (
                    <div
                      key={index}
                      className={`flex items-center justify-between p-3 ${
                        isDark
                          ? "bg-black/30 border border-white/5"
                          : "bg-gray-100 border border-gray-200"
                      } rounded-xl group`}
                    >
                      <span
                        className={isDark ? "text-gray-300" : "text-gray-700"}
                      >
                        {service}
                      </span>
                      <button
                        onClick={() =>
                          setServices(services.filter((_, i) => i !== index))
                        }
                        className="p-1 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newService}
                    onChange={(e) => setNewService(e.target.value)}
                    placeholder="Yeni hizmet ekle..."
                    className={`flex-1 px-4 py-2 ${
                      isDark
                        ? "bg-black/50 border border-gold/20 text-white"
                        : "bg-gray-50 border border-gray-300 text-gray-900"
                    } rounded-xl focus:border-gold focus:outline-none`}
                    onKeyPress={(e) => {
                      if (e.key === "Enter" && newService.trim()) {
                        setServices([...services, newService.trim()]);
                        setNewService("");
                      }
                    }}
                  />
                  <button
                    onClick={() => {
                      if (newService.trim()) {
                        setServices([...services, newService.trim()]);
                        setNewService("");
                      }
                    }}
                    className="px-4 py-2 bg-gold/20 border border-gold/30 rounded-xl text-gold hover:bg-gold/30 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Contact Info Tab */}
          {activeTab === "contact" && (
            <motion.div
              key="contact"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {/* Phones */}
              <div
                className={`${
                  isDark
                    ? "bg-gray-900/50 border border-gold/20"
                    : "bg-white/80 border border-amber-200 shadow-lg"
                } backdrop-blur-xl rounded-2xl p-6`}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2
                    className={`text-xl font-bold ${
                      isDark ? "text-white" : "text-gray-900"
                    } flex items-center space-x-2`}
                  >
                    <Phone className="w-5 h-5 text-gold" />
                    <span>Telefon Numaraları</span>
                  </h2>
                  <button
                    onClick={() =>
                      setPhones([
                        ...phones,
                        { id: Date.now(), number: "", label: "" },
                      ])
                    }
                    className="px-4 py-2 bg-gold/20 border border-gold/30 rounded-xl text-gold hover:bg-gold/30 transition-colors flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Ekle</span>
                  </button>
                </div>
                <div className="space-y-4">
                  {phones.map((phone, index) => (
                    <div
                      key={phone.id}
                      className="grid md:grid-cols-2 gap-4 p-4 bg-black/20 rounded-xl"
                    >
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Telefon Numarası
                        </label>
                        <input
                          type="text"
                          value={phone.number}
                          onChange={(e) => {
                            const newPhones = [...phones];
                            newPhones[index].number = e.target.value;
                            setPhones(newPhones);
                          }}
                          className={`w-full px-3 py-2 ${
                            isDark
                              ? "bg-black/50 border border-gold/20 text-white"
                              : "bg-gray-50 border border-gray-300 text-gray-900"
                          } rounded-lg focus:border-gold focus:outline-none`}
                          placeholder="+90 555 123 45 67"
                        />
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <label className="block text-xs text-gray-500 mb-1">
                            Etiket
                          </label>
                          <input
                            type="text"
                            value={phone.label}
                            onChange={(e) => {
                              const newPhones = [...phones];
                              newPhones[index].label = e.target.value;
                              setPhones(newPhones);
                            }}
                            className={`w-full px-3 py-2 ${
                              isDark
                                ? "bg-black/50 border border-gold/20 text-white"
                                : "bg-gray-50 border border-gray-300 text-gray-900"
                            } rounded-lg focus:border-gold focus:outline-none`}
                            placeholder="7/24 Destek"
                          />
                        </div>
                        <button
                          onClick={() => (
                            isGuid(phone.id)
                              ? setDeletedPhoneIds((prev) => [
                                  ...prev,
                                  phone.id,
                                ])
                              : null,
                            setPhones(phones.filter((p) => p.id !== phone.id))
                          )}
                          className="self-end p-2 bg-red-500/10 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Emails */}
              <div
                className={`${
                  isDark
                    ? "bg-gray-900/50 border border-gold/20"
                    : "bg-white/80 border border-amber-200 shadow-lg"
                } backdrop-blur-xl rounded-2xl p-6`}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2
                    className={`text-xl font-bold ${
                      isDark ? "text-white" : "text-gray-900"
                    } flex items-center space-x-2`}
                  >
                    <Mail className="w-5 h-5 text-gold" />
                    <span>E-posta Adresleri</span>
                  </h2>
                  <button
                    onClick={() =>
                      setEmails([
                        ...emails,
                        { id: Date.now(), address: "", label: "" },
                      ])
                    }
                    className="px-4 py-2 bg-gold/20 border border-gold/30 rounded-xl text-gold hover:bg-gold/30 transition-colors flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Ekle</span>
                  </button>
                </div>
                <div className="space-y-4">
                  {emails.map((email, index) => (
                    <div
                      key={email.id}
                      className="grid md:grid-cols-2 gap-4 p-4 bg-black/20 rounded-xl"
                    >
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          E-posta Adresi
                        </label>
                        <input
                          type="email"
                          value={email.address}
                          onChange={(e) => {
                            const newEmails = [...emails];
                            newEmails[index].address = e.target.value;
                            setEmails(newEmails);
                          }}
                          className={`w-full px-3 py-2 ${
                            isDark
                              ? "bg-black/50 border border-gold/20 text-white"
                              : "bg-gray-50 border border-gray-300 text-gray-900"
                          } rounded-lg focus:border-gold focus:outline-none`}
                          placeholder="info@baskar.com"
                        />
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <label className="block text-xs text-gray-500 mb-1">
                            Etiket
                          </label>
                          <input
                            type="text"
                            value={email.label}
                            onChange={(e) => {
                              const newEmails = [...emails];
                              newEmails[index].label = e.target.value;
                              setEmails(newEmails);
                            }}
                            className={`w-full px-3 py-2 ${
                              isDark
                                ? "bg-black/50 border border-gold/20 text-white"
                                : "bg-gray-50 border border-gray-300 text-gray-900"
                            } rounded-lg focus:border-gold focus:outline-none`}
                            placeholder="Genel İletişim"
                          />
                        </div>
                        <button
                          onClick={() => (
                            isGuid(email.id)
                              ? setDeletedEmailIds((prev) => [
                                  ...prev,
                                  email.id,
                                ])
                              : null,
                            setEmails(emails.filter((e) => e.id !== email.id))
                          )}
                          className="self-end p-2 bg-red-500/10 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Addresses */}
              <div
                className={`${
                  isDark
                    ? "bg-gray-900/50 border border-gold/20"
                    : "bg-white/80 border border-amber-200 shadow-lg"
                } backdrop-blur-xl rounded-2xl p-6`}
              >
                <div className="flex items-center justify-between mb-6">
                  <h2
                    className={`text-xl font-bold ${
                      isDark ? "text-white" : "text-gray-900"
                    } flex items-center space-x-2`}
                  >
                    <MapPin className="w-5 h-5 text-gold" />
                    <span>Adresler</span>
                  </h2>
                  <button
                    onClick={() =>
                      setAddresses([
                        ...addresses,
                        { id: Date.now(), address: "", label: "" },
                      ])
                    }
                    className="px-4 py-2 bg-gold/20 border border-gold/30 rounded-xl text-gold hover:bg-gold/30 transition-colors flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Ekle</span>
                  </button>
                </div>
                <div className="space-y-4">
                  {addresses.map((addr, index) => (
                    <div
                      key={addr.id}
                      className="grid md:grid-cols-2 gap-4 p-4 bg-black/20 rounded-xl"
                    >
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Adres
                        </label>
                        <input
                          type="text"
                          value={addr.address}
                          onChange={(e) => {
                            const newAddresses = [...addresses];
                            newAddresses[index].address = e.target.value;
                            setAddresses(newAddresses);
                          }}
                          className={`w-full px-3 py-2 ${
                            isDark
                              ? "bg-black/50 border border-gold/20 text-white"
                              : "bg-gray-50 border border-gray-300 text-gray-900"
                          } rounded-lg focus:border-gold focus:outline-none`}
                          placeholder="İstanbul, Türkiye"
                        />
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <label className="block text-xs text-gray-500 mb-1">
                            Etiket
                          </label>
                          <input
                            type="text"
                            value={addr.label}
                            onChange={(e) => {
                              const newAddresses = [...addresses];
                              newAddresses[index].label = e.target.value;
                              setAddresses(newAddresses);
                            }}
                            className={`w-full px-3 py-2 ${
                              isDark
                                ? "bg-black/50 border border-gold/20 text-white"
                                : "bg-gray-50 border border-gray-300 text-gray-900"
                            } rounded-lg focus:border-gold focus:outline-none`}
                            placeholder="Merkez Ofis"
                          />
                        </div>
                        <button
                          onClick={() => (
                            isGuid(addr.id)
                              ? setDeletedAddressIds((prev) => [
                                  ...prev,
                                  addr.id,
                                ])
                              : null,
                            setAddresses(
                              addresses.filter((a) => a.id !== addr.id)
                            )
                          )}
                          className="self-end p-2 bg-red-500/10 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Social Media Tab */}
          {activeTab === "social" && (
            <motion.div
              key="social"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={`${
                isDark
                  ? "bg-gray-900/50 border border-gold/20"
                  : "bg-white/80 border border-amber-200 shadow-lg"
              } backdrop-blur-xl rounded-2xl p-6`}
            >
              <div className="flex items-center justify-between mb-6">
                <h2
                  className={`text-xl font-bold ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                >
                  Sosyal Medya Linkleri
                </h2>
                <button
                  onClick={() =>
                    setSocialLinks([
                      ...socialLinks,
                      {
                        id: Date.now(),
                        platform: "Facebook",
                        url: "",
                        icon: "Facebook",
                      },
                    ])
                  }
                  className="px-4 py-2 bg-gold/20 border border-gold/30 rounded-xl text-gold hover:bg-gold/30 transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Yeni Ekle</span>
                </button>
              </div>

              <div className="space-y-4">
                {socialLinks.map((link, index) => {
                  const IconComponent = getSocialIcon(link.icon);
                  return (
                    <motion.div
                      key={link.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-4 p-4 bg-black/30 border border-white/5 rounded-xl"
                    >
                      <div className="w-12 h-12 bg-gradient-to-br from-gold/20 to-gold/5 rounded-xl flex items-center justify-center">
                        <IconComponent className="w-6 h-6 text-gold" />
                      </div>
                      <div className="flex-1 grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">
                            Platform
                          </label>
                          <select
                            value={link.icon}
                            onChange={(e) => {
                              const newLinks = [...socialLinks];
                              newLinks[index].icon = e.target.value;
                              newLinks[index].platform =
                                socialIconOptions.find(
                                  (opt) => opt.value === e.target.value
                                )?.label || e.target.value;
                              setSocialLinks(newLinks);
                            }}
                            className={`w-full px-3 py-2 ${
                              isDark
                                ? "bg-black/50 border border-gold/20 text-white"
                                : "bg-gray-50 border border-gray-300 text-gray-900"
                            } rounded-lg focus:border-gold focus:outline-none`}
                          >
                            {socialIconOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">
                            URL
                          </label>
                          <input
                            type="text"
                            value={link.url}
                            onChange={(e) => {
                              const newLinks = [...socialLinks];
                              newLinks[index].url = e.target.value;
                              setSocialLinks(newLinks);
                            }}
                            className={`w-full px-3 py-2 ${
                              isDark
                                ? "bg-black/50 border border-gold/20 text-white"
                                : "bg-gray-50 border border-gray-300 text-gray-900"
                            } rounded-lg focus:border-gold focus:outline-none`}
                            placeholder="https://..."
                          />
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          setSocialLinks(
                            socialLinks.filter((l) => l.id !== link.id)
                          )
                        }
                        className="p-2 bg-red-500/10 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Quick Links Tab */}
          {activeTab === "links" && (
            <motion.div
              key="links"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={`${
                isDark
                  ? "bg-gray-900/50 border border-gold/20"
                  : "bg-white/80 border border-amber-200 shadow-lg"
              } backdrop-blur-xl rounded-2xl p-6`}
            >
              <div className="flex items-center justify-between mb-6">
                <h2
                  className={`text-xl font-bold ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                >
                  Hızlı Erişim Linkleri
                </h2>
                <button
                  onClick={() =>
                    setQuickLinks([
                      ...quickLinks,
                      { id: Date.now(), label: "", href: "" },
                    ])
                  }
                  className="px-4 py-2 bg-gold/20 border border-gold/30 rounded-xl text-gold hover:bg-gold/30 transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Yeni Ekle</span>
                </button>
              </div>

              <div className="space-y-4">
                {quickLinks.map((link, index) => (
                  <div
                    key={link.id}
                    className="grid md:grid-cols-2 gap-4 p-4 bg-black/20 rounded-xl"
                  >
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">
                        Link Adı
                      </label>
                      <input
                        type="text"
                        value={link.label}
                        onChange={(e) => {
                          const newLinks = [...quickLinks];
                          newLinks[index].label = e.target.value;
                          setQuickLinks(newLinks);
                        }}
                        className={`w-full px-3 py-2 ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white"
                            : "bg-gray-50 border border-gray-300 text-gray-900"
                        } rounded-lg focus:border-gold focus:outline-none`}
                        placeholder="Ana Sayfa"
                      />
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="block text-xs text-gray-500 mb-1">
                          URL
                        </label>
                        <input
                          type="text"
                          value={link.href}
                          onChange={(e) => {
                            const newLinks = [...quickLinks];
                            newLinks[index].href = e.target.value;
                            setQuickLinks(newLinks);
                          }}
                          className={`w-full px-3 py-2 ${
                            isDark
                              ? "bg-black/50 border border-gold/20 text-white"
                              : "bg-gray-50 border border-gray-300 text-gray-900"
                          } rounded-lg focus:border-gold focus:outline-none`}
                          placeholder="/"
                        />
                      </div>
                      <button
                        onClick={() =>
                          setQuickLinks(
                            quickLinks.filter((l) => l.id !== link.id)
                          )
                        }
                        className="self-end p-2 bg-red-500/10 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Preview Tab */}
          {activeTab === "preview" && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="mb-4 p-3 bg-gold/10 border border-gold/30 rounded-xl flex items-center space-x-2">
                <Eye className="w-5 h-5 text-gold" />
                <span className="text-gold text-sm">
                  Canlı Önizleme - Değişiklikler anında görünür
                </span>
              </div>

              {/* Live Footer Preview */}
              <div className="rounded-2xl overflow-hidden border border-gold/20">
                <footer className="relative bg-black border-t border-gold/20 overflow-hidden">
                  {/* Animated Background */}
                  <div className="absolute inset-0 opacity-5">
                    <div className="absolute top-0 left-0 w-96 h-96 bg-gold rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 right-0 w-96 h-96 bg-gold rounded-full blur-3xl"></div>
                  </div>

                  <div className="relative container mx-auto px-4 py-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                      {/* Company Info */}
                      <div>
                        <div className="flex items-center space-x-3 mb-6">
                          <img
                            src="https://customer-assets.emergentagent.com/job_0e9cc432-6468-480a-8ec5-24014712d8b7/artifacts/mhbq0w1u_Logo%20-%20D%C3%BCzenlendi.png"
                            alt="BAŞ & KAR Logo"
                            className="w-20 h-20 object-contain drop-shadow-[0_0_15px_rgba(212,175,55,0.3)]"
                          />
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed mb-6">
                          {footerData.companyDescription}
                        </p>
                        {/* Social Media */}
                        <div className="flex items-center space-x-3">
                          {socialLinks.map((link) => {
                            const IconComponent = getSocialIcon(link.icon);
                            return (
                              <a
                                key={link.id}
                                href={link.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-10 h-10 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-black transition-all duration-300"
                              >
                                <IconComponent size={16} />
                              </a>
                            );
                          })}
                        </div>
                      </div>

                      {/* Quick Links */}
                      <div>
                        <h4 className="text-lg font-bold text-gold mb-6">
                          Hızlı Erişim
                        </h4>
                        <ul className="space-y-3">
                          {quickLinks.map((item) => (
                            <li key={item.id}>
                              <span className="text-gray-400 hover:text-gold transition-colors duration-300 text-sm flex items-center group cursor-pointer">
                                <span className="w-0 h-0.5 bg-gold group-hover:w-4 transition-all duration-300 mr-0 group-hover:mr-2"></span>
                                {item.label}
                                <ArrowUpRight className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Services */}
                      <div>
                        <h4 className="text-lg font-bold text-gold mb-6">
                          Hizmetlerimiz
                        </h4>
                        <ul className="space-y-3">
                          {services.map((item, index) => (
                            <li
                              key={index}
                              className="text-gray-400 text-sm flex items-center"
                            >
                              <span className="w-1.5 h-1.5 bg-gold rounded-full mr-2"></span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Contact Info */}
                      <div>
                        <h4 className="text-lg font-bold text-gold mb-6">
                          İletişim
                        </h4>
                        <ul className="space-y-4">
                          {phones.map((phone) => (
                            <li key={phone.id}>
                              <span className="flex items-start space-x-3 text-gray-400 text-sm group hover:text-gold transition-colors cursor-pointer">
                                <Phone
                                  size={18}
                                  className="text-gold mt-0.5 flex-shrink-0"
                                />
                                <div>
                                  <p className="font-semibold">
                                    {phone.number}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {phone.label}
                                  </p>
                                </div>
                              </span>
                            </li>
                          ))}
                          {emails.map((email) => (
                            <li key={email.id}>
                              <span className="flex items-start space-x-3 text-gray-400 text-sm group hover:text-gold transition-colors cursor-pointer">
                                <Mail
                                  size={18}
                                  className="text-gold mt-0.5 flex-shrink-0"
                                />
                                <div>
                                  <p className="font-semibold">
                                    {email.address}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {email.label}
                                  </p>
                                </div>
                              </span>
                            </li>
                          ))}
                          {addresses.map((addr) => (
                            <li
                              key={addr.id}
                              className="flex items-start space-x-3 text-gray-400 text-sm"
                            >
                              <MapPin
                                size={18}
                                className="text-gold mt-0.5 flex-shrink-0"
                              />
                              <div>
                                <p className="font-semibold">{addr.address}</p>
                                <p className="text-xs text-gray-500">
                                  {addr.label}
                                </p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Bottom Bar */}
                    <div className="mt-12 pt-8 border-t border-gold/20">
                      <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
                        <p className="text-gray-500 text-sm">
                          {footerData.copyrightText.includes("BAŞ & KAR") ? (
                            <>
                              {footerData.copyrightText.split("BAŞ & KAR")[0]}
                              <span className="text-gold font-semibold">
                                BAŞ & KAR
                              </span>
                              {footerData.copyrightText.split("BAŞ & KAR")[1]}
                            </>
                          ) : (
                            footerData.copyrightText
                          )}
                        </p>
                        <div className="flex items-center space-x-6 text-sm text-gray-500">
                          <a
                            href={footerData.privacyLink}
                            className="hover:text-gold transition-colors"
                          >
                            Gizlilik Politikası
                          </a>
                          <a
                            href={footerData.termsLink}
                            className="hover:text-gold transition-colors"
                          >
                            Kullanım Şartları
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </footer>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
