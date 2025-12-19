"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminLoadingScreen from "@/components/admin/AdminLoadingScreen";
import { useAdminTheme } from "@/contexts/AdminThemeContext";
import {
  Plus,
  Trash2,
  Edit3,
  Wrench,
  Zap,
  Users,
  PhoneCall,
  Shield,
  Clock,
  Award,
  Star,
  Check,
  X,
  Upload,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { apiFetch } from "@/lib/adminApiFetch";

const API_BASE = "/api";

const iconOptions = [
  { value: "Wrench", label: "Anahtar", Icon: Wrench },
  { value: "Zap", label: "Şimşek", Icon: Zap },
  { value: "Users", label: "Kullanıcılar", Icon: Users },
  { value: "PhoneCall", label: "Telefon", Icon: PhoneCall },
  { value: "Shield", label: "Kalkan", Icon: Shield },
  { value: "Clock", label: "Saat", Icon: Clock },
  { value: "Award", label: "Ödül", Icon: Award },
  { value: "Star", label: "Yıldız", Icon: Star },
];

const getIcon = (iconName) => {
  const found = iconOptions.find((i) => i.value === iconName);
  return found ? found.Icon : Wrench;
};

export default function HizmetlerEditPage() {
  const { isDark } = useAdminTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [services, setServices] = useState([]);
  const [additionalServices, setAdditionalServices] = useState([]);
  const [newAdditionalService, setNewAdditionalService] = useState("");

  // Modal states
  const [editingService, setEditingService] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New service form
  const [newService, setNewService] = useState({
    title: "",
    description: "",
    features: ["", "", "", ""],
    image: "",
    icon: "Wrench",
    isActive: true,
  });

  // File input refs
  const addFileInputRef = useRef(null);
  const editFileInputRef = useRef(null);

  // Fetch data
  const fetchData = async () => {
    try {
      const [servicesRes, additionalRes] = await Promise.all([
        apiFetch(`${API_BASE}/services?includeInactive=true`, {
          credentials: "include",
        }),
        apiFetch(`${API_BASE}/services/additional?includeInactive=true`, {
          credentials: "include",
        }),
      ]);

      if (servicesRes.ok) {
        const data = await servicesRes.json();
        setServices(data);
      }

      if (additionalRes.ok) {
        const data = await additionalRes.json();
        setAdditionalServices(data);
      }
    } catch (error) {
      console.error("Veri yüklenirken hata:", error);
      setErrorMessage("Veri yüklenirken hata oluştu");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Handle file upload
  const handleFileUpload = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await apiFetch(`${API_BASE}/media/upload`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        return data.url;
      }
    } catch (error) {
      console.error("Dosya yükleme hatası:", error);
    }
    return null;
  };

  const handleAddFileSelect = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await handleFileUpload(file);
      if (url) {
        setNewService({ ...newService, image: url });
      }
    }
  };

  const handleEditFileSelect = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await handleFileUpload(file);
      if (url) {
        setEditingService({ ...editingService, image: url });
      }
    }
  };

  // Add Service
  const handleAddService = async () => {
    if (!newService.title || !newService.description) {
      setErrorMessage("Hizmet adı ve açıklama zorunludur");
      return;
    }

    setIsSaving(true);
    try {
      const response = await apiFetch(`${API_BASE}/services`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newService,
          features: newService.features.filter((f) => f.trim()),
        }),
      });

      if (response.ok) {
        await fetchData();
        setNewService({
          title: "",
          description: "",
          features: ["", "", "", ""],
          image: "",
          icon: "Wrench",
          isActive: true,
        });
        setIsAddModalOpen(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage("Hizmet eklenirken hata oluştu");
      }
    } catch (error) {
      console.error("Hizmet ekleme hatası:", error);
      setErrorMessage("Hizmet eklenirken hata oluştu");
    } finally {
      setIsSaving(false);
    }
  };

  // Update Service
  const handleUpdateService = async () => {
    if (!editingService) return;

    setIsSaving(true);
    try {
      const response = await apiFetch(
        `${API_BASE}/services/${editingService.id}`,
        {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...editingService,
            features: editingService.features.filter((f) => f.trim()),
          }),
        }
      );

      if (response.ok) {
        await fetchData();
        setEditingService(null);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage("Hizmet güncellenirken hata oluştu");
      }
    } catch (error) {
      console.error("Hizmet güncelleme hatası:", error);
      setErrorMessage("Hizmet güncellenirken hata oluştu");
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Service
  const handleDeleteService = async (id) => {
    if (!confirm("Bu hizmeti silmek istediğinize emin misiniz?")) return;

    try {
      const response = await apiFetch(`${API_BASE}/services/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (response.ok) {
        await fetchData();
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage("Hizmet silinirken hata oluştu");
      }
    } catch (error) {
      console.error("Hizmet silme hatası:", error);
      setErrorMessage("Hizmet silinirken hata oluştu");
    }
  };

  // Add Additional Service
  const handleAddAdditionalService = async () => {
    if (!newAdditionalService.trim()) return;

    try {
      const response = await apiFetch(`${API_BASE}/services/additional`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newAdditionalService.trim() }),
      });

      if (response.ok) {
        await fetchData();
        setNewAdditionalService("");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage("Ek hizmet eklenirken hata oluştu");
      }
    } catch (error) {
      console.error("Ek hizmet ekleme hatası:", error);
      setErrorMessage("Ek hizmet eklenirken hata oluştu");
    }
  };

  // Delete Additional Service
  const handleRemoveAdditionalService = async (id) => {
    try {
      const response = await apiFetch(`${API_BASE}/services/additional/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (response.ok) {
        await fetchData();
      } else {
        setErrorMessage("Ek hizmet silinirken hata oluştu");
      }
    } catch (error) {
      console.error("Ek hizmet silme hatası:", error);
      setErrorMessage("Ek hizmet silinirken hata oluştu");
    }
  };

  if (isLoading) {
    return <AdminLoadingScreen text="Hizmetler Yükleniyor" />;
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
                Hizmetler Yönetimi
              </span>
            </h1>
            <p
              className={`${
                isDark ? "text-gray-300" : "text-gray-600"
              } text-sm sm:text-base`}
            >
              Hizmetlerinizi düzenleyin ve yönetin
            </p>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
            <motion.button
              onClick={fetchData}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`p-2 sm:p-3 rounded-xl ${
                isDark
                  ? "bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700"
                  : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-50"
              } transition-colors`}
            >
              <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.button>
            <motion.button
              onClick={() => setIsAddModalOpen(true)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`px-3 sm:px-6 py-2 sm:py-3 rounded-xl font-medium flex items-center space-x-2 transition-colors text-sm sm:text-base ${
                isDark
                  ? "bg-gold/20 border border-gold/30 text-gold hover:bg-gold/30"
                  : "bg-amber-100 border border-amber-300 text-amber-700 hover:bg-amber-200"
              }`}
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Yeni Hizmet</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Error Message */}
        <AnimatePresence>
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center justify-between"
            >
              <div className="flex items-center space-x-3">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <span className="text-red-400">{errorMessage}</span>
              </div>
              <button
                onClick={() => setErrorMessage("")}
                className="text-red-400 hover:text-red-300"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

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
                İşlem başarıyla tamamlandı!
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Services Grid */}
        <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 mb-6 lg:mb-8">
          {services.map((service, index) => {
            const IconComponent = getIcon(service.icon);
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`${
                  isDark
                    ? "bg-gray-900/50 border border-gold/20 hover:border-gold/40"
                    : "bg-white/80 border border-amber-200 shadow-lg hover:border-amber-300"
                } backdrop-blur-xl rounded-2xl overflow-hidden group transition-all ${
                  !service.isActive ? "opacity-60" : ""
                }`}
              >
                {/* Image */}
                <div className="relative h-48">
                  <img
                    src={service.image || "https://via.placeholder.com/400x300"}
                    alt={service.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                  <div className="absolute top-4 right-4 flex space-x-2">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        isDark ? "gold-gradient" : "bg-amber-500"
                      }`}
                    >
                      <IconComponent className="w-6 h-6 text-black" />
                    </div>
                    {!service.isActive && (
                      <span className="px-3 py-1 bg-red-500 rounded-full text-white text-xs font-bold self-center">
                        Pasif
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-4 left-4">
                    <h3 className="text-xl font-bold text-white">
                      {service.title}
                    </h3>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-4">
                  <p
                    className={`text-sm line-clamp-2 ${
                      isDark ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    {service.description}
                  </p>

                  {/* Features Preview */}
                  <div className="flex flex-wrap gap-2">
                    {service.features?.slice(0, 3).map((feature, idx) => (
                      <span
                        key={idx}
                        className={`px-2 py-1 text-xs rounded-lg ${
                          isDark
                            ? "bg-gold/10 text-gold"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {feature}
                      </span>
                    ))}
                    {service.features?.length > 3 && (
                      <span
                        className={`px-2 py-1 text-xs rounded-lg ${
                          isDark
                            ? "bg-white/5 text-gray-400"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        +{service.features.length - 3} daha
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div
                    className={`flex items-center space-x-2 pt-2 border-t ${
                      isDark ? "border-white/5" : "border-gray-200"
                    }`}
                  >
                    <button
                      onClick={() => setEditingService({ ...service })}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium flex items-center justify-center space-x-1 transition-colors ${
                        isDark
                          ? "bg-gold/20 border border-gold/30 text-gold hover:bg-gold/30"
                          : "bg-amber-100 border border-amber-300 text-amber-700 hover:bg-amber-200"
                      }`}
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Düzenle</span>
                    </button>
                    <button
                      onClick={() => handleDeleteService(service.id)}
                      className="p-2 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Additional Services Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={`backdrop-blur-xl rounded-2xl p-6 ${
            isDark
              ? "bg-gray-900/50 border border-gold/20"
              : "bg-white/80 border border-amber-200 shadow-lg"
          }`}
        >
          <h2
            className={`text-xl font-bold mb-6 ${
              isDark ? "text-white" : "text-gray-800"
            }`}
          >
            Ek Hizmetler
          </h2>

          {/* Add New */}
          <div className="flex gap-3 mb-6">
            <input
              type="text"
              value={newAdditionalService}
              onChange={(e) => setNewAdditionalService(e.target.value)}
              placeholder="Yeni ek hizmet ekle..."
              className={`flex-1 px-4 py-3 rounded-xl focus:outline-none ${
                isDark
                  ? "bg-black/50 border border-gold/20 text-white placeholder-gray-500 focus:border-gold"
                  : "bg-gray-50 border border-amber-200 text-gray-900 placeholder-gray-400 focus:border-amber-500"
              }`}
              onKeyPress={(e) =>
                e.key === "Enter" && handleAddAdditionalService()
              }
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleAddAdditionalService}
              className={`px-6 py-3 rounded-xl font-medium transition-colors ${
                isDark
                  ? "bg-gold/20 border border-gold/30 text-gold hover:bg-gold/30"
                  : "bg-amber-100 border border-amber-300 text-amber-700 hover:bg-amber-200"
              }`}
            >
              <Plus className="w-5 h-5" />
            </motion.button>
          </div>

          {/* List */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {additionalServices.map((service) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`flex items-center justify-between p-3 rounded-xl group transition-colors ${
                  isDark
                    ? "bg-black/30 border border-white/5 hover:border-gold/20"
                    : "bg-gray-50 border border-gray-200 hover:border-amber-300"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Check
                    className={`w-4 h-4 ${
                      isDark ? "text-gold" : "text-amber-500"
                    }`}
                  />
                  <span
                    className={`text-sm ${
                      isDark ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    {service.name}
                  </span>
                </div>
                <button
                  onClick={() => handleRemoveAdditionalService(service.id)}
                  className="p-1 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </main>

      {/* Add Service Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setIsAddModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`${
                isDark
                  ? "bg-gray-900 border-gold/30"
                  : "bg-white border-amber-300"
              } border rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`}
            >
              <div
                className={`p-6 border-b flex items-center justify-between ${
                  isDark ? "border-gold/20" : "border-amber-200"
                }`}
              >
                <h2
                  className={`text-2xl font-bold ${
                    isDark ? "text-gold" : "text-amber-600"
                  }`}
                >
                  Yeni Hizmet Ekle
                </h2>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className={`p-2 rounded-lg transition-colors ${
                    isDark ? "hover:bg-gold/20" : "hover:bg-amber-100"
                  }`}
                >
                  <X
                    className={`w-5 h-5 ${
                      isDark ? "text-gray-400" : "text-gray-500"
                    }`}
                  />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label
                      className={`block text-sm font-medium mb-2 ${
                        isDark ? "text-gold" : "text-amber-600"
                      }`}
                    >
                      Hizmet Adı
                    </label>
                    <input
                      type="text"
                      value={newService.title}
                      onChange={(e) =>
                        setNewService({ ...newService, title: e.target.value })
                      }
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none ${
                        isDark
                          ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                          : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                      }`}
                      placeholder="Ekskavatör Kiralama"
                    />
                  </div>
                  <div>
                    <label
                      className={`block text-sm font-medium mb-2 ${
                        isDark ? "text-gold" : "text-amber-600"
                      }`}
                    >
                      İkon
                    </label>
                    <select
                      value={newService.icon}
                      onChange={(e) =>
                        setNewService({ ...newService, icon: e.target.value })
                      }
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none ${
                        isDark
                          ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                          : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                      }`}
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
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    Açıklama
                  </label>
                  <textarea
                    value={newService.description}
                    onChange={(e) =>
                      setNewService({
                        ...newService,
                        description: e.target.value,
                      })
                    }
                    rows={3}
                    className={`w-full px-4 py-3 rounded-xl focus:outline-none resize-none ${
                      isDark
                        ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                        : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                    }`}
                    placeholder="Hizmet açıklaması..."
                  />
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    Özellikler
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {newService.features.map((feature, idx) => (
                      <input
                        key={idx}
                        type="text"
                        value={feature}
                        onChange={(e) => {
                          const newFeatures = [...newService.features];
                          newFeatures[idx] = e.target.value;
                          setNewService({
                            ...newService,
                            features: newFeatures,
                          });
                        }}
                        className={`px-4 py-3 rounded-xl focus:outline-none ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                            : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                        }`}
                        placeholder={`Özellik ${idx + 1}`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    Görsel
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={newService.image}
                      onChange={(e) =>
                        setNewService({ ...newService, image: e.target.value })
                      }
                      className={`flex-1 px-4 py-3 rounded-xl focus:outline-none ${
                        isDark
                          ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                          : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                      }`}
                      placeholder="Görsel URL'si"
                    />
                    <input
                      type="file"
                      ref={addFileInputRef}
                      onChange={handleAddFileSelect}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => addFileInputRef.current?.click()}
                      className={`px-4 py-3 rounded-xl flex items-center space-x-2 transition-colors ${
                        isDark
                          ? "bg-gold/20 border border-gold/30 text-gold hover:bg-gold/30"
                          : "bg-amber-100 border border-amber-300 text-amber-700 hover:bg-amber-200"
                      }`}
                    >
                      <Upload className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="addIsActive"
                    checked={newService.isActive}
                    onChange={(e) =>
                      setNewService({
                        ...newService,
                        isActive: e.target.checked,
                      })
                    }
                    className="w-5 h-5 rounded"
                  />
                  <label
                    htmlFor="addIsActive"
                    className={`text-sm font-medium ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    Aktif
                  </label>
                </div>

                <div className="flex space-x-4">
                  <button
                    onClick={() => setIsAddModalOpen(false)}
                    className={`flex-1 py-3 rounded-xl font-medium transition-colors ${
                      isDark
                        ? "bg-white/5 border border-white/10 text-white hover:bg-gold/20 hover:border-gold/30"
                        : "bg-gray-100 border border-gray-300 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    İptal
                  </button>
                  <button
                    onClick={handleAddService}
                    disabled={isSaving}
                    className={`flex-1 py-3 rounded-xl font-bold transition-colors disabled:opacity-50 ${
                      isDark
                        ? "bg-gradient-to-r from-gold to-yellow-500 text-black"
                        : "bg-gradient-to-r from-amber-500 to-yellow-500 text-white"
                    }`}
                  >
                    {isSaving ? "Ekleniyor..." : "Ekle"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Service Modal */}
      <AnimatePresence>
        {editingService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setEditingService(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className={`${
                isDark
                  ? "bg-gray-900 border-gold/30"
                  : "bg-white border-amber-300"
              } border rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`}
            >
              <div
                className={`p-6 border-b flex items-center justify-between ${
                  isDark ? "border-gold/20" : "border-amber-200"
                }`}
              >
                <h2
                  className={`text-2xl font-bold ${
                    isDark ? "text-gold" : "text-amber-600"
                  }`}
                >
                  Hizmet Düzenle
                </h2>
                <button
                  onClick={() => setEditingService(null)}
                  className={`p-2 rounded-lg transition-colors ${
                    isDark ? "hover:bg-gold/20" : "hover:bg-amber-100"
                  }`}
                >
                  <X
                    className={`w-5 h-5 ${
                      isDark ? "text-gray-400" : "text-gray-500"
                    }`}
                  />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label
                      className={`block text-sm font-medium mb-2 ${
                        isDark ? "text-gold" : "text-amber-600"
                      }`}
                    >
                      Hizmet Adı
                    </label>
                    <input
                      type="text"
                      value={editingService.title}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          title: e.target.value,
                        })
                      }
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none ${
                        isDark
                          ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                          : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                      }`}
                    />
                  </div>
                  <div>
                    <label
                      className={`block text-sm font-medium mb-2 ${
                        isDark ? "text-gold" : "text-amber-600"
                      }`}
                    >
                      İkon
                    </label>
                    <select
                      value={editingService.icon}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          icon: e.target.value,
                        })
                      }
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none ${
                        isDark
                          ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                          : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                      }`}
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
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    Açıklama
                  </label>
                  <textarea
                    value={editingService.description}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        description: e.target.value,
                      })
                    }
                    rows={3}
                    className={`w-full px-4 py-3 rounded-xl focus:outline-none resize-none ${
                      isDark
                        ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                        : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                    }`}
                  />
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    Özellikler
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {(editingService.features || []).map((feature, idx) => (
                      <input
                        key={idx}
                        type="text"
                        value={feature}
                        onChange={(e) => {
                          const newFeatures = [...editingService.features];
                          newFeatures[idx] = e.target.value;
                          setEditingService({
                            ...editingService,
                            features: newFeatures,
                          });
                        }}
                        className={`px-4 py-3 rounded-xl focus:outline-none ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                            : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                        }`}
                        placeholder={`Özellik ${idx + 1}`}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium mb-2 ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    Görsel
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={editingService.image}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          image: e.target.value,
                        })
                      }
                      className={`flex-1 px-4 py-3 rounded-xl focus:outline-none ${
                        isDark
                          ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                          : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                      }`}
                    />
                    <input
                      type="file"
                      ref={editFileInputRef}
                      onChange={handleEditFileSelect}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => editFileInputRef.current?.click()}
                      className={`px-4 py-3 rounded-xl flex items-center space-x-2 transition-colors ${
                        isDark
                          ? "bg-gold/20 border border-gold/30 text-gold hover:bg-gold/30"
                          : "bg-amber-100 border border-amber-300 text-amber-700 hover:bg-amber-200"
                      }`}
                    >
                      <Upload className="w-5 h-5" />
                    </button>
                  </div>
                  {editingService.image && (
                    <img
                      src={editingService.image}
                      alt="Önizleme"
                      className="mt-3 w-full h-32 object-cover rounded-xl"
                    />
                  )}
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="editIsActive"
                    checked={editingService.isActive}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        isActive: e.target.checked,
                      })
                    }
                    className="w-5 h-5 rounded"
                  />
                  <label
                    htmlFor="editIsActive"
                    className={`text-sm font-medium ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    Aktif
                  </label>
                </div>

                <div className="flex space-x-4">
                  <button
                    onClick={() => setEditingService(null)}
                    className={`flex-1 py-3 rounded-xl font-medium transition-colors ${
                      isDark
                        ? "bg-white/5 border border-white/10 text-white hover:bg-gold/20 hover:border-gold/30"
                        : "bg-gray-100 border border-gray-300 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    İptal
                  </button>
                  <button
                    onClick={handleUpdateService}
                    disabled={isSaving}
                    className={`flex-1 py-3 rounded-xl font-bold transition-colors disabled:opacity-50 ${
                      isDark
                        ? "bg-gradient-to-r from-gold to-yellow-500 text-black"
                        : "bg-gradient-to-r from-amber-500 to-yellow-500 text-white"
                    }`}
                  >
                    {isSaving ? "Kaydediliyor..." : "Kaydet"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
