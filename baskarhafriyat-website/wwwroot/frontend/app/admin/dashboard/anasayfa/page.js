"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminLoadingScreen from "@/components/admin/AdminLoadingScreen";
import { useAdminTheme } from "@/contexts/AdminThemeContext";
import {
  Save,
  Image,
  Type,
  Eye,
  Plus,
  Trash2,
  Edit3,
  GripVertical,
  Sparkles,
  Upload,
  X,
  Check,
  AlertCircle,
  ExternalLink,
  Monitor,
  Smartphone,
  Tablet,
  RefreshCw,
} from "lucide-react";

import { apiFetch } from "@/lib/adminApiFetch";

// Always go through Next.js proxy route at /api to avoid double-prefix issues.
const API_BASE = "/api";

export default function AnasayfaEditPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("hero");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef(null);

  const { isDark } = useAdminTheme();

  // Form states
  const [heroData, setHeroData] = useState({
    title1: "",
    title2: "",
    subtitle: "",
    badge: "",
    backgroundImage: "",
  });

  const [features, setFeatures] = useState([]);
  const [services, setServices] = useState([]);

  // Edit states for features
  const [editingFeatureId, setEditingFeatureId] = useState(null);
  const [newFeature, setNewFeature] = useState({
    icon: "Shield",
    title: "",
    description: "",
  });
  const [showAddFeature, setShowAddFeature] = useState(false);

  // Edit states for services
  const [newService, setNewService] = useState({ name: "", projects: "" });
  const [showAddService, setShowAddService] = useState(false);

  // Fetch all data on mount
  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setIsLoading(true);
    try {
      const [heroRes, featuresRes, servicesRes] = await Promise.all([
        apiFetch(`${API_BASE}/homepage/hero`, { credentials: "include" }),
        apiFetch(`${API_BASE}/homepage/features`, { credentials: "include" }),
        apiFetch(`${API_BASE}/homepage/services-preview`, {
          credentials: "include",
        }),
      ]);

      if (heroRes.ok) {
        const heroJson = await heroRes.json();
        setHeroData({
          title1: heroJson.title1 || "Projelerinize",
          title2: heroJson.title2 || "Güç Katıyoruz",
          subtitle:
            heroJson.subtitle ||
            "En son teknoloji hafriyat ekipmanları ve uzman ekibimizle projelerinizi zamanında ve kaliteli bir şekilde tamamlayın.",
          badge: heroJson.badge || "Profesyonel İş Makinası Kiralama",
          backgroundImage:
            heroJson.backgroundImage ||
            "https://images.unsplash.com/photo-1628645419184-26a1f2757340",
        });
      }

      if (featuresRes.ok) {
        const featuresJson = await featuresRes.json();
        setFeatures(featuresJson || []);
      }

      if (servicesRes.ok) {
        const servicesJson = await servicesRes.json();
        setServices(servicesJson.items || []);
      }
    } catch (error) {
      console.error("Veri yüklenirken hata:", error);
      showErrorMessage("Veriler yüklenirken bir hata oluştu");
    } finally {
      setIsLoading(false);
    }
  };

  const showErrorMessage = (message) => {
    setErrorMessage(message);
    setShowError(true);
    setTimeout(() => setShowError(false), 5000);
  };

  const showSuccessMessage = () => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  // Save Hero
  const saveHero = async () => {
    setIsSaving(true);
    try {
      const response = await apiFetch(`${API_BASE}/homepage/hero`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(heroData),
      });

      if (!response.ok) {
        throw new Error("Hero kaydedilemedi");
      }

      showSuccessMessage();
    } catch (error) {
      console.error("Hero kaydetme hatası:", error);
      showErrorMessage("Hero bölümü kaydedilirken hata oluştu");
    } finally {
      setIsSaving(false);
    }
  };

  // Save All Services
  const saveServices = async () => {
    setIsSaving(true);
    try {
      const payload = {
        items: services.map((s, index) => ({
          id: s.id || null,
          name: s.name,
          projects: s.projects,
          order: index,
          isActive: true,
        })),
      };

      const response = await apiFetch(`${API_BASE}/homepage/services-preview`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Hizmetler kaydedilemedi");
      }

      const result = await response.json();
      setServices(result.items || []);
      showSuccessMessage();
    } catch (error) {
      console.error("Hizmet kaydetme hatası:", error);
      showErrorMessage("Hizmetler kaydedilirken hata oluştu");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Save based on active tab
  const handleSave = async () => {
    if (activeTab === "hero") {
      await saveHero();
    } else if (activeTab === "services") {
      await saveServices();
    }
  };

  // Feature CRUD
  const addFeature = async () => {
    if (!newFeature.title || !newFeature.description) {
      showErrorMessage("Lütfen tüm alanları doldurun");
      return;
    }

    setIsSaving(true);
    try {
      const response = await apiFetch(`${API_BASE}/homepage/features`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newFeature),
      });

      if (!response.ok) {
        throw new Error("Özellik eklenemedi");
      }

      const created = await response.json();
      setFeatures([...features, created]);
      setNewFeature({ icon: "Shield", title: "", description: "" });
      setShowAddFeature(false);
      showSuccessMessage();
    } catch (error) {
      console.error("Özellik ekleme hatası:", error);
      showErrorMessage("Özellik eklenirken hata oluştu");
    } finally {
      setIsSaving(false);
    }
  };

  const updateFeature = async (id, data) => {
    setIsSaving(true);
    try {
      const response = await apiFetch(`${API_BASE}/homepage/features/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Özellik güncellenemedi");
      }

      const updated = await response.json();
      setFeatures(features.map((f) => (f.id === id ? updated : f)));
      setEditingFeatureId(null);
      showSuccessMessage();
    } catch (error) {
      console.error("Özellik güncelleme hatası:", error);
      showErrorMessage("Özellik güncellenirken hata oluştu");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteFeature = async (id) => {
    if (!confirm("Bu özelliği silmek istediğinize emin misiniz?")) return;

    setIsSaving(true);
    try {
      const response = await apiFetch(`${API_BASE}/homepage/features/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Özellik silinemedi");
      }

      setFeatures(features.filter((f) => f.id !== id));
      showSuccessMessage();
    } catch (error) {
      console.error("Özellik silme hatası:", error);
      showErrorMessage("Özellik silinirken hata oluştu");
    } finally {
      setIsSaving(false);
    }
  };

  // Service helpers
  const addService = () => {
    if (!newService.name || !newService.projects) {
      showErrorMessage("Lütfen tüm alanları doldurun");
      return;
    }

    setServices([...services, { ...newService, id: null }]);
    setNewService({ name: "", projects: "" });
    setShowAddService(false);
  };

  const removeService = (index) => {
    if (!confirm("Bu hizmeti silmek istediğinize emin misiniz?")) return;
    setServices(services.filter((_, i) => i !== index));
  };

  // Handle file upload for hero background
  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await apiFetch(`${API_BASE}/media/upload`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Görsel yüklenemedi");
      }

      const result = await response.json();
      setHeroData({ ...heroData, backgroundImage: result.url });
      showSuccessMessage();
    } catch (error) {
      console.error("Görsel yükleme hatası:", error);
      showErrorMessage("Görsel yüklenirken hata oluştu");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const tabs = [
    { id: "hero", label: "Hero Bölümü", icon: Image },
    { id: "features", label: "Özellikler", icon: Sparkles },
    { id: "services", label: "Hizmetler", icon: Type },
  ];

  const iconOptions = [
    { value: "Shield", label: "Shield (Kalkan)" },
    { value: "Clock", label: "Clock (Saat)" },
    { value: "Award", label: "Award (Ödül)" },
    { value: "Star", label: "Star (Yıldız)" },
    { value: "Zap", label: "Zap (Şimşek)" },
    { value: "Target", label: "Target (Hedef)" },
    { value: "Users", label: "Users (Kullanıcılar)" },
    { value: "CheckCircle", label: "CheckCircle (Onay)" },
  ];

  if (isLoading) {
    return <AdminLoadingScreen text="Ana Sayfa Yükleniyor" />;
  }

  // Preview modal device sizes
  const deviceSizes = {
    desktop: { width: "100%", height: "100%" },
    tablet: { width: "768px", height: "100%" },
    mobile: { width: "375px", height: "100%" },
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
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
                Ana Sayfa Düzenleme
              </span>
            </h1>
            <p
              className={`text-sm sm:text-base ${
                isDark ? "text-gray-300" : "text-gray-600"
              }`}
            >
              Ana sayfa içeriklerini düzenleyin
            </p>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
            <motion.button
              onClick={fetchAllData}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`p-2 sm:px-4 sm:py-2 rounded-xl font-medium flex items-center space-x-2 transition-colors text-sm sm:text-base ${
                isDark
                  ? "bg-white/5 border border-white/10 text-white hover:bg-white/10"
                  : "bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-200"
              }`}
              title="Yenile"
            >
              <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Yenile</span>
            </motion.button>
            <motion.button
              onClick={() => setShowPreviewModal(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`px-3 sm:px-6 py-2 sm:py-3 rounded-xl font-medium flex items-center space-x-2 transition-colors text-sm sm:text-base ${
                isDark
                  ? "bg-white/5 border border-white/10 text-white hover:bg-gold/20 hover:text-black hover:border-gold/30"
                  : "bg-gray-100 border border-gray-200 text-gray-900 hover:bg-amber-100 hover:border-amber-300"
              }`}
            >
              <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Önizleme</span>
            </motion.button>
            {activeTab !== "features" && (
              <motion.button
                onClick={handleSave}
                disabled={isSaving}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-3 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-gold to-yellow-500 hover:from-yellow-400 hover:to-gold rounded-xl text-black font-bold flex items-center space-x-2 disabled:opacity-50 text-sm sm:text-base"
              >
                {isSaving ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-black border-t-transparent rounded-full"
                  />
                ) : (
                  <Save className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
                <span>{isSaving ? "Kaydediliyor..." : "Kaydet"}</span>
              </motion.button>
            )}
          </div>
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

        {/* Error Message */}
        <AnimatePresence>
          {showError && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center space-x-3"
            >
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span className="text-red-400">{errorMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`flex flex-wrap gap-2 mb-6 lg:mb-8 p-2 backdrop-blur-xl rounded-2xl ${
            isDark
              ? "bg-gray-900/50 border border-gold/20"
              : "bg-white/80 border border-amber-200 shadow-lg"
          }`}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-medium transition-all flex items-center space-x-2 text-sm sm:text-base ${
                  activeTab === tab.id
                    ? "text-black"
                    : isDark
                    ? "text-gray-300 hover:bg-gold/20 hover:text-black"
                    : "text-gray-600 hover:bg-amber-100 hover:text-amber-700"
                }`}
              >
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-gradient-to-r from-gold to-yellow-500 rounded-xl"
                  />
                )}
                <Icon className="relative w-4 h-4 sm:w-5 sm:h-5" />
                <span className="relative hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </motion.div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === "hero" && (
            <motion.div
              key="hero"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8"
            >
              {/* Editor */}
              <div
                className={`backdrop-blur-xl border rounded-2xl p-4 sm:p-6 space-y-4 sm:space-y-6 ${
                  isDark
                    ? "bg-gray-900/50 border-gold/20"
                    : "bg-white/80 border-amber-200 shadow-lg"
                }`}
              >
                <h2
                  className={`text-lg sm:text-xl font-bold mb-4 ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                >
                  Hero İçeriği
                </h2>

                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    Badge Metni
                  </label>
                  <input
                    type="text"
                    value={heroData.badge}
                    onChange={(e) =>
                      setHeroData({ ...heroData, badge: e.target.value })
                    }
                    className={`w-full px-4 py-3 rounded-xl focus:outline-none transition-colors ${
                      isDark
                        ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                        : "bg-gray-50 border border-gray-200 text-gray-900 focus:border-amber-500"
                    }`}
                  />
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    Başlık 1
                  </label>
                  <input
                    type="text"
                    value={heroData.title1}
                    onChange={(e) =>
                      setHeroData({ ...heroData, title1: e.target.value })
                    }
                    className={`w-full px-4 py-3 rounded-xl focus:outline-none transition-colors ${
                      isDark
                        ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                        : "bg-gray-50 border border-gray-200 text-gray-900 focus:border-amber-500"
                    }`}
                  />
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    Başlık 2 (Altın Rengi)
                  </label>
                  <input
                    type="text"
                    value={heroData.title2}
                    onChange={(e) =>
                      setHeroData({ ...heroData, title2: e.target.value })
                    }
                    className={`w-full px-4 py-3 rounded-xl focus:outline-none transition-colors ${
                      isDark
                        ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                        : "bg-gray-50 border border-gray-200 text-gray-900 focus:border-amber-500"
                    }`}
                  />
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    Alt Başlık
                  </label>
                  <textarea
                    value={heroData.subtitle}
                    onChange={(e) =>
                      setHeroData({ ...heroData, subtitle: e.target.value })
                    }
                    rows={3}
                    className={`w-full px-4 py-3 rounded-xl focus:outline-none transition-colors resize-none ${
                      isDark
                        ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                        : "bg-gray-50 border border-gray-200 text-gray-900 focus:border-amber-500"
                    }`}
                  />
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    Arkaplan Görseli
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={heroData.backgroundImage}
                      onChange={(e) =>
                        setHeroData({
                          ...heroData,
                          backgroundImage: e.target.value,
                        })
                      }
                      placeholder="URL girin veya dosya seçin"
                      className={`flex-1 px-4 py-3 rounded-xl focus:outline-none transition-colors ${
                        isDark
                          ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                          : "bg-gray-50 border border-gray-200 text-gray-900 focus:border-amber-500"
                      }`}
                    />
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileSelect}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className={`px-4 py-3 rounded-xl transition-colors flex items-center space-x-2 disabled:opacity-50 ${
                        isDark
                          ? "bg-gold/20 border border-gold/30 text-gold hover:bg-gold/30"
                          : "bg-amber-100 border border-amber-300 text-amber-700 hover:bg-amber-200"
                      }`}
                      title="Bilgisayardan görsel seç"
                    >
                      {isUploading ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          className="w-5 h-5 border-2 border-current border-t-transparent rounded-full"
                        />
                      ) : (
                        <Upload className="w-5 h-5" />
                      )}
                      <span className="hidden sm:inline text-sm">Yükle</span>
                    </button>
                  </div>
                  <p
                    className={`text-xs mt-2 ${
                      isDark ? "text-gray-500" : "text-gray-400"
                    }`}
                  >
                    URL yapıştırabilir veya bilgisayarınızdan görsel
                    yükleyebilirsiniz
                  </p>
                </div>
              </div>

              {/* Preview */}
              <div
                className={`backdrop-blur-xl border rounded-2xl p-6 ${
                  isDark
                    ? "bg-gray-900/50 border-gold/20"
                    : "bg-white/80 border-amber-200 shadow-lg"
                }`}
              >
                <h2
                  className={`text-xl font-bold mb-4 ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                >
                  Önizleme
                </h2>
                <div className="relative aspect-video rounded-xl overflow-hidden">
                  <img
                    src={heroData.backgroundImage}
                    alt="Background"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src =
                        "https://images.unsplash.com/photo-1628645419184-26a1f2757340";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black p-6 flex flex-col justify-center">
                    <span className="inline-block px-3 py-1 bg-gold/20 border border-gold/30 rounded-full text-gold text-xs font-semibold mb-3 w-fit">
                      {heroData.badge || "Badge metni"}
                    </span>
                    <h3 className="text-2xl font-bold text-white mb-1">
                      {heroData.title1 || "Başlık 1"}
                    </h3>
                    <h3 className="text-2xl font-bold text-gold mb-3">
                      {heroData.title2 || "Başlık 2"}
                    </h3>
                    <p className="text-gray-300 text-sm line-clamp-2">
                      {heroData.subtitle || "Alt başlık metni"}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "features" && (
            <motion.div
              key="features"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={`backdrop-blur-xl border rounded-2xl p-6 ${
                isDark
                  ? "bg-gray-900/50 border-gold/20"
                  : "bg-white/80 border-amber-200 shadow-lg"
              }`}
            >
              <div className="flex items-center justify-between mb-6">
                <h2
                  className={`text-xl font-bold ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                >
                  Özellikler Bölümü
                </h2>
                <button
                  onClick={() => setShowAddFeature(true)}
                  className={`px-4 py-2 rounded-xl transition-colors flex items-center space-x-2 ${
                    isDark
                      ? "bg-gold/20 border border-gold/30 text-gold hover:bg-gold/30"
                      : "bg-amber-100 border border-amber-300 text-amber-700 hover:bg-amber-200"
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span>Yeni Ekle</span>
                </button>
              </div>

              {/* Add Feature Form */}
              <AnimatePresence>
                {showAddFeature && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`mb-6 p-4 rounded-xl border ${
                      isDark
                        ? "bg-black/30 border-gold/20"
                        : "bg-amber-50 border-amber-200"
                    }`}
                  >
                    <h3
                      className={`text-lg font-semibold mb-4 ${
                        isDark ? "text-gold" : "text-amber-700"
                      }`}
                    >
                      Yeni Özellik Ekle
                    </h3>
                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <label
                          className={`block text-xs mb-1 ${
                            isDark ? "text-gray-400" : "text-gray-600"
                          }`}
                        >
                          İkon
                        </label>
                        <select
                          value={newFeature.icon}
                          onChange={(e) =>
                            setNewFeature({
                              ...newFeature,
                              icon: e.target.value,
                            })
                          }
                          className={`w-full px-3 py-2 rounded-lg text-sm focus:outline-none ${
                            isDark
                              ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                              : "bg-white border border-gray-200 text-gray-900 focus:border-amber-500"
                          }`}
                        >
                          {iconOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          className={`block text-xs mb-1 ${
                            isDark ? "text-gray-400" : "text-gray-600"
                          }`}
                        >
                          Başlık
                        </label>
                        <input
                          type="text"
                          value={newFeature.title}
                          onChange={(e) =>
                            setNewFeature({
                              ...newFeature,
                              title: e.target.value,
                            })
                          }
                          placeholder="Özellik başlığı"
                          className={`w-full px-3 py-2 rounded-lg text-sm focus:outline-none ${
                            isDark
                              ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                              : "bg-white border border-gray-200 text-gray-900 focus:border-amber-500"
                          }`}
                        />
                      </div>
                      <div>
                        <label
                          className={`block text-xs mb-1 ${
                            isDark ? "text-gray-400" : "text-gray-600"
                          }`}
                        >
                          Açıklama
                        </label>
                        <input
                          type="text"
                          value={newFeature.description}
                          onChange={(e) =>
                            setNewFeature({
                              ...newFeature,
                              description: e.target.value,
                            })
                          }
                          placeholder="Kısa açıklama"
                          className={`w-full px-3 py-2 rounded-lg text-sm focus:outline-none ${
                            isDark
                              ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                              : "bg-white border border-gray-200 text-gray-900 focus:border-amber-500"
                          }`}
                        />
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={addFeature}
                        disabled={isSaving}
                        className="px-4 py-2 bg-gradient-to-r from-gold to-yellow-500 text-black font-semibold rounded-lg hover:from-yellow-400 hover:to-gold disabled:opacity-50 flex items-center space-x-2"
                      >
                        {isSaving ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{
                              duration: 1,
                              repeat: Infinity,
                              ease: "linear",
                            }}
                            className="w-4 h-4 border-2 border-black border-t-transparent rounded-full"
                          />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                        <span>Ekle</span>
                      </button>
                      <button
                        onClick={() => {
                          setShowAddFeature(false);
                          setNewFeature({
                            icon: "Shield",
                            title: "",
                            description: "",
                          });
                        }}
                        className={`px-4 py-2 rounded-lg ${
                          isDark
                            ? "bg-white/10 text-white hover:bg-white/20"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                      >
                        İptal
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Features List */}
              <div className="space-y-4">
                {features.length === 0 ? (
                  <div
                    className={`text-center py-12 ${
                      isDark ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    <Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Henüz özellik eklenmemiş</p>
                    <p className="text-sm mt-1">
                      Yukarıdaki "Yeni Ekle" butonunu kullanın
                    </p>
                  </div>
                ) : (
                  features.map((feature, index) => (
                    <motion.div
                      key={feature.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`p-4 rounded-xl flex items-start space-x-4 group transition-colors ${
                        isDark
                          ? "bg-black/30 border border-white/5 hover:border-gold/20"
                          : "bg-gray-50 border border-gray-100 hover:border-amber-200"
                      }`}
                    >
                      <button
                        className={`p-2 cursor-grab ${
                          isDark
                            ? "text-gray-500 hover:text-white"
                            : "text-gray-400 hover:text-gray-700"
                        }`}
                      >
                        <GripVertical className="w-5 h-5" />
                      </button>

                      {editingFeatureId === feature.id ? (
                        // Edit Mode
                        <div className="flex-1 grid md:grid-cols-3 gap-4">
                          <select
                            value={feature.icon}
                            onChange={(e) =>
                              setFeatures(
                                features.map((f) =>
                                  f.id === feature.id
                                    ? { ...f, icon: e.target.value }
                                    : f
                                )
                              )
                            }
                            className={`w-full px-3 py-2 rounded-lg text-sm focus:outline-none ${
                              isDark
                                ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                                : "bg-white border border-gray-200 text-gray-900 focus:border-amber-500"
                            }`}
                          >
                            {iconOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={feature.title}
                            onChange={(e) =>
                              setFeatures(
                                features.map((f) =>
                                  f.id === feature.id
                                    ? { ...f, title: e.target.value }
                                    : f
                                )
                              )
                            }
                            className={`w-full px-3 py-2 rounded-lg text-sm focus:outline-none ${
                              isDark
                                ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                                : "bg-white border border-gray-200 text-gray-900 focus:border-amber-500"
                            }`}
                          />
                          <input
                            type="text"
                            value={feature.description}
                            onChange={(e) =>
                              setFeatures(
                                features.map((f) =>
                                  f.id === feature.id
                                    ? { ...f, description: e.target.value }
                                    : f
                                )
                              )
                            }
                            className={`w-full px-3 py-2 rounded-lg text-sm focus:outline-none ${
                              isDark
                                ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                                : "bg-white border border-gray-200 text-gray-900 focus:border-amber-500"
                            }`}
                          />
                        </div>
                      ) : (
                        // View Mode
                        <div className="flex-1 grid md:grid-cols-3 gap-4">
                          <div>
                            <span
                              className={`text-xs ${
                                isDark ? "text-gray-500" : "text-gray-400"
                              }`}
                            >
                              İkon
                            </span>
                            <p
                              className={`text-sm font-medium ${
                                isDark ? "text-white" : "text-gray-900"
                              }`}
                            >
                              {feature.icon}
                            </p>
                          </div>
                          <div>
                            <span
                              className={`text-xs ${
                                isDark ? "text-gray-500" : "text-gray-400"
                              }`}
                            >
                              Başlık
                            </span>
                            <p
                              className={`text-sm font-medium ${
                                isDark ? "text-white" : "text-gray-900"
                              }`}
                            >
                              {feature.title}
                            </p>
                          </div>
                          <div>
                            <span
                              className={`text-xs ${
                                isDark ? "text-gray-500" : "text-gray-400"
                              }`}
                            >
                              Açıklama
                            </span>
                            <p
                              className={`text-sm ${
                                isDark ? "text-gray-300" : "text-gray-600"
                              }`}
                            >
                              {feature.description}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="flex space-x-2">
                        {editingFeatureId === feature.id ? (
                          <>
                            <button
                              onClick={() =>
                                updateFeature(feature.id, {
                                  icon: feature.icon,
                                  title: feature.title,
                                  description: feature.description,
                                })
                              }
                              disabled={isSaving}
                              className="p-2 text-green-400 hover:bg-green-400/20 rounded-lg transition-colors"
                            >
                              <Check className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingFeatureId(null);
                                fetchAllData();
                              }}
                              className={`p-2 rounded-lg transition-colors ${
                                isDark
                                  ? "text-gray-400 hover:bg-white/10"
                                  : "text-gray-500 hover:bg-gray-200"
                              }`}
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => setEditingFeatureId(feature.id)}
                              className={`p-2 rounded-lg transition-colors ${
                                isDark
                                  ? "text-gray-500 hover:text-gold"
                                  : "text-gray-400 hover:text-amber-600"
                              }`}
                            >
                              <Edit3 className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => deleteFeature(feature.id)}
                              className={`p-2 rounded-lg transition-colors ${
                                isDark
                                  ? "text-gray-500 hover:text-red-400"
                                  : "text-gray-400 hover:text-red-500"
                              }`}
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </>
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {activeTab === "services" && (
            <motion.div
              key="services"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={`backdrop-blur-xl border rounded-2xl p-6 ${
                isDark
                  ? "bg-gray-900/50 border-gold/20"
                  : "bg-white/80 border-amber-200 shadow-lg"
              }`}
            >
              <div className="flex items-center justify-between mb-6">
                <h2
                  className={`text-xl font-bold ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                >
                  Hizmetler Bölümü
                </h2>
                <button
                  onClick={() => setShowAddService(true)}
                  className={`px-4 py-2 rounded-xl transition-colors flex items-center space-x-2 ${
                    isDark
                      ? "bg-gold/20 border border-gold/30 text-gold hover:bg-gold/30"
                      : "bg-amber-100 border border-amber-300 text-amber-700 hover:bg-amber-200"
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span>Yeni Ekle</span>
                </button>
              </div>

              {/* Add Service Form */}
              <AnimatePresence>
                {showAddService && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className={`mb-6 p-4 rounded-xl border ${
                      isDark
                        ? "bg-black/30 border-gold/20"
                        : "bg-amber-50 border-amber-200"
                    }`}
                  >
                    <h3
                      className={`text-lg font-semibold mb-4 ${
                        isDark ? "text-gold" : "text-amber-700"
                      }`}
                    >
                      Yeni Hizmet Ekle
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label
                          className={`block text-xs mb-1 ${
                            isDark ? "text-gray-400" : "text-gray-600"
                          }`}
                        >
                          Hizmet Adı
                        </label>
                        <input
                          type="text"
                          value={newService.name}
                          onChange={(e) =>
                            setNewService({
                              ...newService,
                              name: e.target.value,
                            })
                          }
                          placeholder="Örn: Ekskavatör Kiralama"
                          className={`w-full px-3 py-2 rounded-lg text-sm focus:outline-none ${
                            isDark
                              ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                              : "bg-white border border-gray-200 text-gray-900 focus:border-amber-500"
                          }`}
                        />
                      </div>
                      <div>
                        <label
                          className={`block text-xs mb-1 ${
                            isDark ? "text-gray-400" : "text-gray-600"
                          }`}
                        >
                          Proje Sayısı
                        </label>
                        <input
                          type="text"
                          value={newService.projects}
                          onChange={(e) =>
                            setNewService({
                              ...newService,
                              projects: e.target.value,
                            })
                          }
                          placeholder="Örn: 250+"
                          className={`w-full px-3 py-2 rounded-lg text-sm focus:outline-none ${
                            isDark
                              ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                              : "bg-white border border-gray-200 text-gray-900 focus:border-amber-500"
                          }`}
                        />
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={addService}
                        className="px-4 py-2 bg-gradient-to-r from-gold to-yellow-500 text-black font-semibold rounded-lg hover:from-yellow-400 hover:to-gold flex items-center space-x-2"
                      >
                        <Check className="w-4 h-4" />
                        <span>Ekle</span>
                      </button>
                      <button
                        onClick={() => {
                          setShowAddService(false);
                          setNewService({ name: "", projects: "" });
                        }}
                        className={`px-4 py-2 rounded-lg ${
                          isDark
                            ? "bg-white/10 text-white hover:bg-white/20"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                      >
                        İptal
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Services Grid */}
              <div className="grid md:grid-cols-2 gap-4">
                {services.length === 0 ? (
                  <div
                    className={`col-span-2 text-center py-12 ${
                      isDark ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    <Type className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Henüz hizmet eklenmemiş</p>
                    <p className="text-sm mt-1">
                      Yukarıdaki "Yeni Ekle" butonunu kullanın
                    </p>
                  </div>
                ) : (
                  services.map((service, index) => (
                    <motion.div
                      key={service.id || index}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className={`p-4 rounded-xl group transition-colors ${
                        isDark
                          ? "bg-black/30 border border-white/5 hover:border-gold/20"
                          : "bg-gray-50 border border-gray-100 hover:border-amber-200"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            isDark
                              ? "bg-gold/20 text-gold"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {index + 1}
                        </div>
                        <button
                          onClick={() => removeService(index)}
                          className={`p-2 rounded-lg transition-colors ${
                            isDark
                              ? "text-gray-500 hover:text-red-400"
                              : "text-gray-400 hover:text-red-500"
                          }`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label
                            className={`block text-xs mb-1 ${
                              isDark ? "text-gray-500" : "text-gray-400"
                            }`}
                          >
                            Hizmet Adı
                          </label>
                          <input
                            type="text"
                            value={service.name}
                            onChange={(e) => {
                              const newServices = [...services];
                              newServices[index].name = e.target.value;
                              setServices(newServices);
                            }}
                            className={`w-full px-3 py-2 rounded-lg text-sm focus:outline-none ${
                              isDark
                                ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                                : "bg-white border border-gray-200 text-gray-900 focus:border-amber-500"
                            }`}
                          />
                        </div>
                        <div>
                          <label
                            className={`block text-xs mb-1 ${
                              isDark ? "text-gray-500" : "text-gray-400"
                            }`}
                          >
                            Proje Sayısı
                          </label>
                          <input
                            type="text"
                            value={service.projects}
                            onChange={(e) => {
                              const newServices = [...services];
                              newServices[index].projects = e.target.value;
                              setServices(newServices);
                            }}
                            className={`w-full px-3 py-2 rounded-lg text-sm focus:outline-none ${
                              isDark
                                ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                                : "bg-white border border-gray-200 text-gray-900 focus:border-amber-500"
                            }`}
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {services.length > 0 && (
                <p
                  className={`text-sm mt-4 ${
                    isDark ? "text-gray-400" : "text-gray-500"
                  }`}
                >
                  💡 Değişikliklerinizi kaydetmek için "Kaydet" butonuna
                  tıklayın
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Live Preview Modal */}
      <AnimatePresence>
        {showPreviewModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowPreviewModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full h-full max-w-[95vw] max-h-[95vh] bg-gray-900 rounded-2xl overflow-hidden flex flex-col border border-gold/20"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 border-b border-gold/20 bg-black/50">
                <div className="flex items-center space-x-4">
                  <h3 className="text-xl font-bold text-white">
                    Canlı Önizleme
                  </h3>

                  {/* Device Selector */}
                  <div className="flex items-center space-x-1 bg-white/5 rounded-xl p-1">
                    <button
                      onClick={() => setPreviewDevice("desktop")}
                      className={`p-2 rounded-lg transition-colors ${
                        previewDevice === "desktop"
                          ? "bg-gold text-black"
                          : "text-gray-400 hover:text-white"
                      }`}
                      title="Masaüstü"
                    >
                      <Monitor size={18} />
                    </button>
                    <button
                      onClick={() => setPreviewDevice("tablet")}
                      className={`p-2 rounded-lg transition-colors ${
                        previewDevice === "tablet"
                          ? "bg-gold text-black"
                          : "text-gray-400 hover:text-white"
                      }`}
                      title="Tablet"
                    >
                      <Tablet size={18} />
                    </button>
                    <button
                      onClick={() => setPreviewDevice("mobile")}
                      className={`p-2 rounded-lg transition-colors ${
                        previewDevice === "mobile"
                          ? "bg-gold text-black"
                          : "text-gray-400 hover:text-white"
                      }`}
                      title="Mobil"
                    >
                      <Smartphone size={18} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-gold/20 border border-gold/30 rounded-xl text-gold hover:bg-gold/30 transition-colors flex items-center space-x-2"
                  >
                    <ExternalLink size={16} />
                    <span>Yeni Sekmede Aç</span>
                  </a>
                  <button
                    onClick={() => setShowPreviewModal(false)}
                    className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>

              {/* Preview Content */}
              <div className="flex-1 p-4 flex items-center justify-center bg-gray-800/50 overflow-auto">
                <div
                  className="bg-white rounded-lg shadow-2xl overflow-hidden transition-all duration-300"
                  style={{
                    width: deviceSizes[previewDevice].width,
                    height: deviceSizes[previewDevice].height,
                    maxWidth: "100%",
                    maxHeight: "100%",
                  }}
                >
                  <iframe
                    src="/"
                    title="Site Önizleme"
                    className="w-full h-full border-0"
                    style={{ minHeight: "600px" }}
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
