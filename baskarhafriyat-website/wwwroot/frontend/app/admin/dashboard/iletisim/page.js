"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminLoadingScreen from "@/components/admin/AdminLoadingScreen";
import { FormModal, DeleteModal } from "@/components/admin/AdminModal";
import { useAdminTheme } from "@/contexts/AdminThemeContext";
import {
  Save,
  Plus,
  Trash2,
  Edit3,
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageSquare,
  Check,
  X,
  Loader2,
  Globe,
  Instagram,
  Facebook,
  Twitter,
} from "lucide-react";

import { apiFetch } from "@/lib/adminApiFetch";

const API_BASE = "/api";

const iconOptions = [
  { value: "Phone", label: "Telefon", Icon: Phone },
  { value: "Mail", label: "E-posta", Icon: Mail },
  { value: "MapPin", label: "Konum", Icon: MapPin },
  { value: "Clock", label: "Saat", Icon: Clock },
  { value: "Globe", label: "Web", Icon: Globe },
];

const getIcon = (iconName) => {
  const icons = {
    Phone,
    Mail,
    MapPin,
    Clock,
    Globe,
    Instagram,
    Facebook,
    Twitter,
    MessageSquare,
  };
  return icons[iconName] || Phone;
};

const isProbablyGuid = (value) => {
  if (!value) return false;
  return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
    String(value)
  );
};

async function fetchJson(url, options) {
  const response = await apiFetch(url, options);
  let data = null;
  try {
    const text = await response.text();
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (data && (data.message || data.title || data.error)) ||
      `HTTP ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export default function IletisimEditPage() {
  const { isDark } = useAdminTheme();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState("contact");

  const [contactInfo, setContactInfo] = useState([]);
  const [socialLinks, setSocialLinks] = useState([]);
  const [formFields, setFormFields] = useState([]);
  const [pageSettings, setPageSettings] = useState({
    heroTitle: "İletişim",
    heroSubtitle:
      "Profesyonel ekibimiz sizinle iletişime geçmek ve projelerinize en uygun çözümleri sunmak için hazır.",
    formTitle: "Teklif Alın",
    formSubtitle: "Formu doldurun, size en kısa sürede dönüş yapalım.",
    mapIframe: "",
    emergencyTitle: "7/24 Acil Destek",
    emergencyText:
      "Acil durumlar için 7 gün 24 saat ulaşabileceğiniz destek hattımız hizmetinizdedir.",
    emergencyPhone: "+90 555 123 45 67",
    whatsappNumber: "905551234567",
    whatsappMessage:
      "Merhaba, BAŞ & KAR hizmetleri hakkında bilgi almak istiyorum.",
    whatsappEnabled: true,
    ctaBackgroundImage: "",
  });

  const [editingContact, setEditingContact] = useState(null);
  const [isAddContactModal, setIsAddContactModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [newContact, setNewContact] = useState({
    icon: "Phone",
    title: "",
    details: ["", ""],
    link: "",
  });

  const tabs = useMemo(
    () => [
      { id: "contact", label: "İletişim Bilgileri" },
      { id: "social", label: "Sosyal Medya" },
      { id: "whatsapp", label: "WhatsApp" },
      { id: "form", label: "Form Ayarları" },
      { id: "page", label: "Sayfa Ayarları" },
    ],
    []
  );

  const fetchData = async () => {
    const [info, social, settings, fields] = await Promise.all([
      fetchJson(`${API_BASE}/contact/info?includeInactive=true`),
      fetchJson(`${API_BASE}/contact/social?includeInactive=true`),
      fetchJson(`${API_BASE}/contact/settings`),
      fetchJson(`${API_BASE}/contact/form-fields?includeInactive=true`),
    ]);

    setContactInfo(Array.isArray(info) ? info : []);
    setSocialLinks(Array.isArray(social) ? social : []);
    setFormFields(Array.isArray(fields) ? fields : []);
    setPageSettings((prev) => ({ ...prev, ...(settings || {}) }));
  };

  useEffect(() => {
    const run = async () => {
      setIsLoading(true);
      try {
        await fetchData();
      } catch (error) {
        console.error("İletişim verileri yüklenirken hata:", error);
      } finally {
        setIsLoading(false);
      }
    };
    run();
  }, []);

  const createContactInfo = async (payload) => {
    const dto = await fetchJson(`${API_BASE}/contact/info`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return dto;
  };

  const updateContactInfo = async (id, payload) => {
    const dto = await fetchJson(`${API_BASE}/contact/info/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return dto;
  };

  const deleteContactInfo = async (id) => {
    await fetchJson(`${API_BASE}/contact/info/${id}`, {
      method: "DELETE",
    });
  };

  const deleteSocial = async (id) => {
    await fetchJson(`${API_BASE}/contact/social/${id}`, {
      method: "DELETE",
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const saveSettings = fetchJson(`${API_BASE}/contact/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pageSettings),
      });

      const fieldsPayload = {
        fields: (formFields || []).map((field, index) => ({
          id: isProbablyGuid(field.id) ? field.id : null,
          label: field.label || "",
          type: field.type || "text",
          required: !!field.required,
          placeholder: field.placeholder || null,
          options: Array.isArray(field.options) ? field.options : [],
          isActive: field.isActive ?? true,
          order: typeof field.order === "number" ? field.order : index,
        })),
      };

      const saveFields = fetchJson(`${API_BASE}/contact/form-fields`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fieldsPayload),
      });

      const saveSocialLinks = (async () => {
        // Create new, update existing (platform/url/icon/isActive/order)
        const items = Array.isArray(socialLinks) ? socialLinks : [];

        // Create temp ones first so we have ids.
        const creates = items
          .filter((x) => !isProbablyGuid(x.id))
          .map((x, index) =>
            fetchJson(`${API_BASE}/contact/social`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                platform: x.platform || "Yeni",
                url: x.url || "",
                icon: x.icon || "Globe",
                isActive: x.isActive ?? true,
              }),
            })
          );

        if (creates.length) {
          await Promise.all(creates);
        }

        // Update existing ones
        const updates = items
          .filter((x) => isProbablyGuid(x.id))
          .map((x, index) =>
            fetchJson(`${API_BASE}/contact/social/${x.id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                platform: x.platform || "",
                url: x.url || "",
                icon: x.icon || "Globe",
                isActive: x.isActive ?? true,
                order: typeof x.order === "number" ? x.order : index,
              }),
            })
          );

        if (updates.length) {
          await Promise.all(updates);
        }
      })();

      await Promise.all([saveSettings, saveFields, saveSocialLinks]);

      await fetchData();

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error("Kaydetme hatası:", error);
      alert(
        "Kaydetme sırasında bir hata oluştu. Giriş durumunuzu kontrol edip tekrar deneyin."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteContact = async () => {
    if (!deleteTarget?.id) return;

    setIsDeleting(true);
    try {
      if (isProbablyGuid(deleteTarget.id)) {
        await deleteContactInfo(deleteTarget.id);
      }
      setContactInfo((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (error) {
      console.error("İletişim bilgisi silme hatası:", error);
      alert("Silme sırasında hata oluştu.");
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <AdminLoadingScreen text="İletişim Yükleniyor" />;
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
                İletişim Yönetimi
              </span>
            </h1>
            <p
              className={`${
                isDark ? "text-gray-300" : "text-gray-600"
              } text-sm sm:text-base`}
            >
              İletişim bilgilerini ve form ayarlarını düzenleyin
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
                  layoutId="activeTabIletisim"
                  className="absolute inset-0 bg-gradient-to-r from-gold to-yellow-500 rounded-xl"
                />
              )}
              <span className="relative">{tab.label}</span>
            </button>
          ))}
        </motion.div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {/* Contact Info Tab */}
          {activeTab === "contact" && (
            <motion.div
              key="contact"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-6"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">
                  İletişim Bilgileri
                </h2>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsAddContactModal(true)}
                  className="px-4 py-2 bg-gold/20 border border-gold/30 rounded-xl text-gold font-medium hover:bg-gold/30 transition-colors flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Yeni Ekle</span>
                </motion.button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {(contactInfo || []).map((info, index) => {
                  const IconComponent = getIcon(info.icon);
                  return (
                    <motion.div
                      key={info.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-6 bg-black/30 border border-white/5 rounded-xl group hover:border-gold/20 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 gold-gradient rounded-xl flex items-center justify-center">
                          <IconComponent className="w-6 h-6 text-black" />
                        </div>
                        <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => setEditingContact({ ...info })}
                            className="p-2 bg-gold/20 rounded-lg text-gold hover:bg-gold/30 transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(info)}
                            className="p-2 bg-red-500/10 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <h3 className="text-lg font-bold text-white mb-2">
                        {info.title}
                      </h3>
                      <div className="space-y-1">
                        {(info.details || []).map((detail, idx) => (
                          <p key={idx} className="text-gray-400 text-sm">
                            {detail}
                          </p>
                        ))}
                      </div>
                      {info.link && info.link !== "#" && (
                        <p className="text-gold text-xs mt-2 truncate">
                          {info.link}
                        </p>
                      )}
                    </motion.div>
                  );
                })}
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
              className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">
                Sosyal Medya Linkleri
              </h2>

              <div className="space-y-4">
                {(socialLinks || []).map((link, index) => {
                  const IconComponent = getIcon(link.icon);
                  return (
                    <motion.div
                      key={link.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-4 p-4 bg-black/30 border border-white/5 rounded-xl"
                    >
                      <div className="w-12 h-12 bg-gradient-to-br from-gold/20 to-gold/5 rounded-xl flex items-center justify-center">
                        <IconComponent className="w-6 h-6 text-gold" />
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs text-gray-500 mb-1">
                          {link.platform}
                        </label>
                        <input
                          type="text"
                          value={link.url}
                          onChange={(e) => {
                            const newLinks = [...socialLinks];
                            newLinks[index] = {
                              ...newLinks[index],
                              url: e.target.value,
                            };
                            setSocialLinks(newLinks);
                          }}
                          className="w-full px-3 py-2 bg-black/50 border border-gold/20 rounded-lg text-white text-sm focus:border-gold focus:outline-none"
                        />
                      </div>
                      <button
                        onClick={async () => {
                          try {
                            if (isProbablyGuid(link.id)) {
                              await deleteSocial(link.id);
                            }
                            setSocialLinks((prev) =>
                              prev.filter((l) => l.id !== link.id)
                            );
                          } catch (error) {
                            console.error("Sosyal link silme hatası:", error);
                            alert("Silme sırasında hata oluştu.");
                          }
                        }}
                        className="p-2 bg-red-500/10 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  );
                })}

                <button
                  onClick={() =>
                    setSocialLinks([
                      ...socialLinks,
                      {
                        id: `temp_${Date.now()}`,
                        platform: "Yeni",
                        url: "",
                        icon: "Globe",
                        isActive: true,
                      },
                    ])
                  }
                  className="w-full py-3 border border-dashed border-gold/30 rounded-xl text-gold hover:bg-gold/5 transition-colors flex items-center justify-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Yeni Sosyal Medya Ekle</span>
                </button>
              </div>
            </motion.div>
          )}

          {/* WhatsApp Tab */}
          {activeTab === "whatsapp" && (
            <motion.div
              key="whatsapp"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-6"
            >
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-14 h-14 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-8 h-8 text-white fill-current"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">
                    WhatsApp Ayarları
                  </h2>
                  <p className="text-gray-400 text-sm">
                    Sitedeki WhatsApp butonunu yapılandırın
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                {/* WhatsApp Aktif/Pasif */}
                <div className="flex items-center justify-between p-4 bg-black/30 border border-white/5 rounded-xl">
                  <div>
                    <h3 className="text-white font-medium">WhatsApp Butonu</h3>
                    <p className="text-gray-400 text-sm">
                      Sitede WhatsApp butonunu göster
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!pageSettings.whatsappEnabled}
                      onChange={(e) =>
                        setPageSettings({
                          ...pageSettings,
                          whatsappEnabled: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-green-500"></div>
                  </label>
                </div>

                {/* WhatsApp Numarası */}
                <div>
                  <label className="block text-sm font-medium text-gold mb-2">
                    WhatsApp Numarası
                  </label>
                  <input
                    type="text"
                    value={pageSettings.whatsappNumber || ""}
                    onChange={(e) =>
                      setPageSettings({
                        ...pageSettings,
                        whatsappNumber: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
                    placeholder="905551234567"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Ülke koduyla birlikte, başında + olmadan yazın (örn:
                    905551234567)
                  </p>
                </div>

                {/* WhatsApp Mesajı */}
                <div>
                  <label className="block text-sm font-medium text-gold mb-2">
                    Varsayılan Mesaj
                  </label>
                  <textarea
                    value={pageSettings.whatsappMessage || ""}
                    onChange={(e) =>
                      setPageSettings({
                        ...pageSettings,
                        whatsappMessage: e.target.value,
                      })
                    }
                    rows={3}
                    className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none resize-none"
                    placeholder="Merhaba, bilgi almak istiyorum..."
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Kullanıcı butona tıkladığında otomatik olarak yazılacak
                    mesaj
                  </p>
                </div>

                {/* Önizleme */}
                <div className="p-4 bg-black/30 border border-white/5 rounded-xl">
                  <h3 className="text-white font-medium mb-4">Önizleme</h3>
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-lg">
                      <svg
                        viewBox="0 0 24 24"
                        className="w-9 h-9 text-white fill-current"
                      >
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                    </div>
                    <div className="flex-1 p-3 bg-green-500/10 border border-green-500/30 rounded-xl">
                      <p className="text-green-400 text-sm">
                        <span className="font-medium">
                          +{pageSettings.whatsappNumber || ""}
                        </span>
                      </p>
                      <p className="text-gray-400 text-xs mt-1 line-clamp-2">
                        {pageSettings.whatsappMessage || ""}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Form Settings Tab */}
          {activeTab === "form" && (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">
                Form Alanları
              </h2>

              <div className="space-y-4">
                {(formFields || []).map((field, index) => (
                  <motion.div
                    key={field.id || index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 bg-black/30 border border-white/5 rounded-xl"
                  >
                    <div className="grid md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Alan Adı
                        </label>
                        <input
                          type="text"
                          value={field.label}
                          onChange={(e) => {
                            const newFields = [...formFields];
                            newFields[index] = {
                              ...newFields[index],
                              label: e.target.value,
                            };
                            setFormFields(newFields);
                          }}
                          className="w-full px-3 py-2 bg-black/50 border border-gold/20 rounded-lg text-white text-sm focus:border-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Tip
                        </label>
                        <select
                          value={field.type}
                          onChange={(e) => {
                            const newFields = [...formFields];
                            newFields[index] = {
                              ...newFields[index],
                              type: e.target.value,
                            };
                            setFormFields(newFields);
                          }}
                          className="w-full px-3 py-2 bg-black/50 border border-gold/20 rounded-lg text-white text-sm focus:border-gold focus:outline-none"
                        >
                          <option value="text">Metin</option>
                          <option value="email">E-posta</option>
                          <option value="tel">Telefon</option>
                          <option value="select">Seçim</option>
                          <option value="textarea">Metin Alanı</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Placeholder
                        </label>
                        <input
                          type="text"
                          value={field.placeholder || ""}
                          onChange={(e) => {
                            const newFields = [...formFields];
                            newFields[index] = {
                              ...newFields[index],
                              placeholder: e.target.value,
                            };
                            setFormFields(newFields);
                          }}
                          className="w-full px-3 py-2 bg-black/50 border border-gold/20 rounded-lg text-white text-sm focus:border-gold focus:outline-none"
                        />
                      </div>
                      <div className="flex items-end gap-2">
                        <label className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!field.required}
                            onChange={(e) => {
                              const newFields = [...formFields];
                              newFields[index] = {
                                ...newFields[index],
                                required: e.target.checked,
                              };
                              setFormFields(newFields);
                            }}
                            className="w-4 h-4 rounded border-gold/20 text-gold focus:ring-gold"
                          />
                          <span className="text-gray-400 text-sm">Zorunlu</span>
                        </label>
                      </div>
                    </div>

                    {field.type === "select" && (
                      <div className="mt-4">
                        <label className="block text-xs text-gray-500 mb-2">
                          Seçenekler
                        </label>
                        <textarea
                          value={(field.options || []).join("\n")}
                          onChange={(e) => {
                            const newFields = [...formFields];
                            newFields[index] = {
                              ...newFields[index],
                              options: e.target.value
                                .split("\n")
                                .map((x) => x.trim())
                                .filter(Boolean),
                            };
                            setFormFields(newFields);
                          }}
                          rows={4}
                          className="w-full px-3 py-2 bg-black/50 border border-gold/20 rounded-lg text-white text-sm focus:border-gold focus:outline-none resize-none"
                          placeholder="Her satıra bir seçenek yazın"
                        />
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Page Settings Tab */}
          {activeTab === "page" && (
            <motion.div
              key="page"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid lg:grid-cols-2 gap-8"
            >
              <div className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-6 space-y-6">
                <h2 className="text-xl font-bold text-white">Hero Bölümü</h2>

                <div>
                  <label className="block text-sm font-medium text-gold mb-2">
                    Başlık
                  </label>
                  <input
                    type="text"
                    value={pageSettings.heroTitle || ""}
                    onChange={(e) =>
                      setPageSettings({
                        ...pageSettings,
                        heroTitle: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gold mb-2">
                    Alt Başlık
                  </label>
                  <textarea
                    value={pageSettings.heroSubtitle || ""}
                    onChange={(e) =>
                      setPageSettings({
                        ...pageSettings,
                        heroSubtitle: e.target.value,
                      })
                    }
                    rows={3}
                    className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gold mb-2">
                    Harita Embed Kodu (iframe)
                  </label>
                  <textarea
                    value={pageSettings.mapIframe || ""}
                    onChange={(e) =>
                      setPageSettings({
                        ...pageSettings,
                        mapIframe: e.target.value,
                      })
                    }
                    rows={4}
                    className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none resize-none font-mono text-sm"
                    placeholder='<iframe src="https://www.google.com/maps/embed?..." width="600" height="450" ...></iframe>'
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Google Maps'ten "Paylaş" {">"} "Haritayı göm" seçeneğinden
                    iframe kodunu kopyalayın
                  </p>
                </div>
              </div>

              <div className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-6 space-y-6">
                <h2 className="text-xl font-bold text-white">
                  Acil Destek Bölümü
                </h2>

                <div>
                  <label className="block text-sm font-medium text-gold mb-2">
                    Başlık
                  </label>
                  <input
                    type="text"
                    value={pageSettings.emergencyTitle || ""}
                    onChange={(e) =>
                      setPageSettings({
                        ...pageSettings,
                        emergencyTitle: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gold mb-2">
                    Açıklama
                  </label>
                  <textarea
                    value={pageSettings.emergencyText || ""}
                    onChange={(e) =>
                      setPageSettings({
                        ...pageSettings,
                        emergencyText: e.target.value,
                      })
                    }
                    rows={3}
                    className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gold mb-2">
                    Acil Telefon
                  </label>
                  <input
                    type="text"
                    value={pageSettings.emergencyPhone || ""}
                    onChange={(e) =>
                      setPageSettings({
                        ...pageSettings,
                        emergencyPhone: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gold mb-2">
                    Anasayfa CTA Arkaplan Görseli
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={pageSettings.ctaBackgroundImage || ""}
                      onChange={(e) =>
                        setPageSettings({
                          ...pageSettings,
                          ctaBackgroundImage: e.target.value,
                        })
                      }
                      placeholder="https://example.com/image.jpg veya dosya seçin"
                      className="flex-1 px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
                    />
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            setIsSaving(true);
                            const result = await uploadImage(file);
                            setPageSettings({ ...pageSettings, ctaBackgroundImage: result.url });
                            setShowSuccess(true);
                            setTimeout(() => setShowSuccess(false), 3000);
                          } catch (err) {
                            alert(err.message || "Görsel yüklenemedi");
                          } finally {
                            setIsSaving(false);
                          }
                        }
                      }}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isSaving}
                      className="px-4 py-3 bg-gold/10 border border-gold/30 rounded-xl text-gold hover:bg-gold/20 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      Seç
                    </button>
                  </div>
                  <p className="text-gray-400 text-sm mt-2">
                    Anasayfa "Projeniz için Hemen İletişime Geçin" bölümünün arkaplan görseli
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Add Contact Modal */}
      <FormModal
        isOpen={isAddContactModal}
        onClose={() => setIsAddContactModal(false)}
        onSave={async () => {
          if (!newContact.title) return;

          try {
            const dto = await createContactInfo({
              icon: newContact.icon,
              title: newContact.title,
              details: (newContact.details || []).filter((d) =>
                String(d).trim()
              ),
              link: newContact.link || null,
              isActive: true,
            });

            setContactInfo((prev) => [...prev, dto]);
            setNewContact({
              icon: "Phone",
              title: "",
              details: ["", ""],
              link: "",
            });
            setIsAddContactModal(false);
          } catch (error) {
            console.error("İletişim bilgisi ekleme hatası:", error);
            alert("Ekleme sırasında hata oluştu.");
          }
        }}
        title="Yeni İletişim Bilgisi"
      >
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gold mb-2">
                Başlık
              </label>
              <input
                type="text"
                value={newContact.title}
                onChange={(e) =>
                  setNewContact({ ...newContact, title: e.target.value })
                }
                className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
                placeholder="Telefon"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gold mb-2">
                İkon
              </label>
              <select
                value={newContact.icon}
                onChange={(e) =>
                  setNewContact({ ...newContact, icon: e.target.value })
                }
                className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
              >
                {iconOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gold mb-2">
              Detaylar
            </label>
            {(newContact.details || []).map((detail, index) => (
              <input
                key={index}
                type="text"
                value={detail}
                onChange={(e) => {
                  const newDetails = [...newContact.details];
                  newDetails[index] = e.target.value;
                  setNewContact({ ...newContact, details: newDetails });
                }}
                className="w-full px-4 py-2 mb-2 bg-black/50 border border-gold/20 rounded-lg text-white text-sm focus:border-gold focus:outline-none"
                placeholder={`Detay ${index + 1}`}
              />
            ))}
            <button
              onClick={() =>
                setNewContact({
                  ...newContact,
                  details: [...newContact.details, ""],
                })
              }
              className="text-gold text-sm hover:underline"
            >
              + Detay Ekle
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gold mb-2">
              Link (opsiyonel)
            </label>
            <input
              type="text"
              value={newContact.link}
              onChange={(e) =>
                setNewContact({ ...newContact, link: e.target.value })
              }
              className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
              placeholder="tel:+905551234567"
            />
          </div>
        </div>
      </FormModal>

      {/* Edit Contact Modal */}
      <FormModal
        isOpen={!!editingContact}
        onClose={() => setEditingContact(null)}
        onSave={async () => {
          if (!editingContact?.id) return;

          try {
            const dto = await updateContactInfo(editingContact.id, {
              icon: editingContact.icon,
              title: editingContact.title,
              details: (editingContact.details || []).filter((d) =>
                String(d).trim()
              ),
              link: editingContact.link || null,
              isActive: editingContact.isActive ?? true,
              order: editingContact.order ?? null,
            });

            setContactInfo((prev) =>
              prev.map((c) => (c.id === dto.id ? dto : c))
            );
            setEditingContact(null);
          } catch (error) {
            console.error("İletişim bilgisi güncelleme hatası:", error);
            alert("Güncelleme sırasında hata oluştu.");
          }
        }}
        title="İletişim Bilgisi Düzenle"
      >
        {editingContact && (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gold mb-2">
                  Başlık
                </label>
                <input
                  type="text"
                  value={editingContact.title}
                  onChange={(e) =>
                    setEditingContact({
                      ...editingContact,
                      title: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gold mb-2">
                  İkon
                </label>
                <select
                  value={editingContact.icon}
                  onChange={(e) =>
                    setEditingContact({
                      ...editingContact,
                      icon: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
                >
                  {iconOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gold mb-2">
                Detaylar
              </label>
              {(editingContact.details || []).map((detail, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={detail}
                    onChange={(e) => {
                      const newDetails = [...editingContact.details];
                      newDetails[index] = e.target.value;
                      setEditingContact({
                        ...editingContact,
                        details: newDetails,
                      });
                    }}
                    className="flex-1 px-4 py-2 bg-black/50 border border-gold/20 rounded-lg text-white text-sm focus:border-gold focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      const newDetails = (editingContact.details || []).filter(
                        (_, i) => i !== index
                      );
                      setEditingContact({
                        ...editingContact,
                        details: newDetails,
                      });
                    }}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                onClick={() =>
                  setEditingContact({
                    ...editingContact,
                    details: [...(editingContact.details || []), ""],
                  })
                }
                className="text-gold text-sm hover:underline"
              >
                + Detay Ekle
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gold mb-2">
                Link
              </label>
              <input
                type="text"
                value={editingContact.link || ""}
                onChange={(e) =>
                  setEditingContact({ ...editingContact, link: e.target.value })
                }
                className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
              />
            </div>
          </div>
        )}
      </FormModal>

      {/* Delete Modal */}
      <DeleteModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteContact}
        title="İletişim Bilgisini Sil"
        message={`"${deleteTarget?.title}" bilgisini silmek istediğinize emin misiniz?`}
        isDeleting={isDeleting}
      />
    </div>
  );
}
