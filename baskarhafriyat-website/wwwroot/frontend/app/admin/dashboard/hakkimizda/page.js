"use client";

import { useState, useEffect, useRef } from "react";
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
  Target,
  Eye,
  Award,
  Users,
  TrendingUp,
  Shield,
  Check,
  X,
  Calendar,
  Loader2,
  Upload,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { apiFetch } from "@/lib/adminApiFetch";

const API_BASE = "/api";

const iconOptions = [
  { value: "Target", label: "Hedef", Icon: Target },
  { value: "Eye", label: "Göz", Icon: Eye },
  { value: "Award", label: "Ödül", Icon: Award },
  { value: "Users", label: "Kullanıcılar", Icon: Users },
  { value: "TrendingUp", label: "Trend", Icon: TrendingUp },
  { value: "Shield", label: "Kalkan", Icon: Shield },
];

const getIcon = (iconName) => {
  const found = iconOptions.find((i) => i.value === iconName);
  return found ? found.Icon : Target;
};

const defaultStory = {
  title: "Hikayemiz",
  paragraph1: "",
  paragraph2: "",
  paragraph3: "",
  image: "",
};

const defaultStats = [
  { id: "stat-1", icon: "Users", value: "150+", label: "Profesyonel Ekip" },
  {
    id: "stat-2",
    icon: "TrendingUp",
    value: "750+",
    label: "Tamamlanan Proje",
  },
  { id: "stat-3", icon: "Shield", value: "15", label: "Yıllık Tecrübe" },
];

export default function HakkimizdaEditPage() {
  const { isDark } = useAdminTheme();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [activeTab, setActiveTab] = useState("story");

  // Data states
  const [storyData, setStoryData] = useState(defaultStory);
  const [values, setValues] = useState([]);
  const [stats, setStats] = useState([]);
  const [timeline, setTimeline] = useState([]);

  // Modal states
  const [editingValue, setEditingValue] = useState(null);
  const [editingStat, setEditingStat] = useState(null);
  const [editingTimeline, setEditingTimeline] = useState(null);
  const [isAddValueModal, setIsAddValueModal] = useState(false);
  const [isAddTimelineModal, setIsAddTimelineModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteType, setDeleteType] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  // New item forms
  const [newValue, setNewValue] = useState({
    icon: "Target",
    title: "",
    description: "",
  });
  const [newTimeline, setNewTimeline] = useState({
    year: "",
    title: "",
    description: "",
  });

  // File input ref
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await apiFetch(`${API_BASE}/media`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (res.ok) {
        const data = await res.json();
        setStoryData({ ...storyData, image: data.url });
      } else {
        setErrorMessage("Görsel yüklenirken hata oluştu");
      }
    } catch (error) {
      console.error("Görsel yükleme hatası:", error);
      setErrorMessage("Görsel yüklenirken hata oluştu");
    }
  };

  // Fetch all data
  const fetchAllData = async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const [storyRes, valuesRes, statsRes, timelineRes] = await Promise.all([
        apiFetch(`${API_BASE}/about/story`),
        apiFetch(`${API_BASE}/about/values`),
        apiFetch(`${API_BASE}/about/stats`),
        apiFetch(`${API_BASE}/about/timeline`),
      ]);

      if (storyRes.ok) {
        const data = await storyRes.json();
        if (data && data.title) {
          setStoryData(data);
        }
      }

      if (valuesRes.ok) {
        const data = await valuesRes.json();
        setValues(data || []);
      }

      if (statsRes.ok) {
        const data = await statsRes.json();
        if (data && data.length > 0) {
          setStats(data);
        } else {
          setStats(defaultStats);
        }
      } else {
        setStats(defaultStats);
      }

      if (timelineRes.ok) {
        const data = await timelineRes.json();
        setTimeline(data || []);
      }
    } catch (error) {
      console.error("Veri yüklenirken hata:", error);
      setErrorMessage("Veri yüklenirken hata oluştu");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Save story
  const saveStory = async () => {
    try {
      const res = await apiFetch(`${API_BASE}/about/story`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(storyData),
      });
      return res.ok;
    } catch (error) {
      console.error("Hikaye kaydedilemedi:", error);
      return false;
    }
  };

  // Save stats
  const saveStats = async () => {
    try {
      const promises = stats.map((stat) =>
        apiFetch(`${API_BASE}/about/stats/${stat.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            icon: stat.icon,
            value: stat.value,
            label: stat.label,
            order: stat.order,
          }),
        })
      );
      const results = await Promise.all(promises);
      return results.every((r) => r.ok);
    } catch (error) {
      console.error("İstatistikler kaydedilemedi:", error);
      return false;
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setErrorMessage("");

    try {
      let success = true;

      if (activeTab === "story") {
        success = await saveStory();
      } else if (activeTab === "stats") {
        success = await saveStats();
      }

      if (success) {
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage("Kaydedilirken hata oluştu");
      }
    } catch (error) {
      console.error("Kaydetme hatası:", error);
      setErrorMessage("Kaydedilirken hata oluştu");
    } finally {
      setIsSaving(false);
    }
  };

  // Value CRUD
  const addValue = async () => {
    if (!newValue.title || !newValue.description) return;

    try {
      const res = await apiFetch(`${API_BASE}/about/values`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newValue),
      });

      if (res.ok) {
        const data = await res.json();
        setValues([...values, data]);
        setNewValue({ icon: "Target", title: "", description: "" });
        setIsAddValueModal(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage("Değer eklenirken hata oluştu");
      }
    } catch (error) {
      console.error("Değer ekleme hatası:", error);
      setErrorMessage("Değer eklenirken hata oluştu");
    }
  };

  const updateValue = async () => {
    if (!editingValue) return;

    try {
      const res = await apiFetch(
        `${API_BASE}/about/values/${editingValue.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            icon: editingValue.icon,
            title: editingValue.title,
            description: editingValue.description,
            order: editingValue.order,
          }),
        }
      );

      if (res.ok) {
        const data = await res.json();
        setValues(values.map((v) => (v.id === data.id ? data : v)));
        setEditingValue(null);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage("Değer güncellenirken hata oluştu");
      }
    } catch (error) {
      console.error("Değer güncelleme hatası:", error);
      setErrorMessage("Değer güncellenirken hata oluştu");
    }
  };

  const deleteValue = async (id) => {
    try {
      const res = await apiFetch(`${API_BASE}/about/values/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setValues(values.filter((v) => v.id !== id));
        setDeleteTarget(null);
        setDeleteType("");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage("Değer silinirken hata oluştu");
      }
    } catch (error) {
      console.error("Değer silme hatası:", error);
      setErrorMessage("Değer silinirken hata oluştu");
    }
  };

  // Timeline CRUD
  const addTimeline = async () => {
    if (!newTimeline.year || !newTimeline.title) return;

    try {
      const res = await apiFetch(`${API_BASE}/about/timeline`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTimeline),
      });

      if (res.ok) {
        const data = await res.json();
        setTimeline([...timeline, data]);
        setNewTimeline({ year: "", title: "", description: "" });
        setIsAddTimelineModal(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage("Zaman dilimi eklenirken hata oluştu");
      }
    } catch (error) {
      console.error("Zaman dilimi ekleme hatası:", error);
      setErrorMessage("Zaman dilimi eklenirken hata oluştu");
    }
  };

  const updateTimeline = async (item) => {
    try {
      const res = await apiFetch(`${API_BASE}/about/timeline/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          year: item.year,
          title: item.title,
          description: item.description,
          order: item.order,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setTimeline(timeline.map((t) => (t.id === data.id ? data : t)));
      }
    } catch (error) {
      console.error("Zaman dilimi güncelleme hatası:", error);
    }
  };

  const deleteTimeline = async (id) => {
    try {
      const res = await apiFetch(`${API_BASE}/about/timeline/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setTimeline(timeline.filter((t) => t.id !== id));
        setDeleteTarget(null);
        setDeleteType("");
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage("Zaman dilimi silinirken hata oluştu");
      }
    } catch (error) {
      console.error("Zaman dilimi silme hatası:", error);
      setErrorMessage("Zaman dilimi silinirken hata oluştu");
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);

    if (deleteType === "value") {
      await deleteValue(deleteTarget.id);
    } else if (deleteType === "timeline") {
      await deleteTimeline(deleteTarget.id);
    }

    setIsDeleting(false);
  };

  const tabs = [
    { id: "story", label: "Hikaye" },
    { id: "values", label: "Değerler" },
    { id: "stats", label: "İstatistikler" },
    { id: "timeline", label: "Zaman Çizelgesi" },
  ];

  if (isLoading) {
    return <AdminLoadingScreen text="Hakkımızda Yükleniyor" />;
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
                Hakkımızda Yönetimi
              </span>
            </h1>
            <p
              className={`${
                isDark ? "text-gray-300" : "text-gray-600"
              } text-sm sm:text-base`}
            >
              Hakkımızda sayfası içeriklerini düzenleyin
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
                İşlem başarıyla tamamlandı!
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
                  layoutId="activeTabHakkimizda"
                  className="absolute inset-0 bg-gradient-to-r from-gold to-yellow-500 rounded-xl"
                />
              )}
              <span className="relative">{tab.label}</span>
            </button>
          ))}
        </motion.div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {/* Story Tab */}
          {activeTab === "story" && (
            <motion.div
              key="story"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid lg:grid-cols-2 gap-8"
            >
              <div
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
                  Hikaye İçeriği
                </h2>

                <div>
                  <label
                    className={`block text-sm font-medium ${
                      isDark ? "text-gold" : "text-amber-600"
                    } mb-2`}
                  >
                    Başlık
                  </label>
                  <input
                    type="text"
                    value={storyData.title}
                    onChange={(e) =>
                      setStoryData({ ...storyData, title: e.target.value })
                    }
                    className={`w-full px-4 py-3 ${
                      isDark
                        ? "bg-black/50 border-gold/20 text-white"
                        : "bg-gray-50 border-amber-200 text-gray-900"
                    } border rounded-xl focus:border-gold focus:outline-none`}
                  />
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium ${
                      isDark ? "text-gold" : "text-amber-600"
                    } mb-2`}
                  >
                    Paragraf 1
                  </label>
                  <textarea
                    value={storyData.paragraph1}
                    onChange={(e) =>
                      setStoryData({ ...storyData, paragraph1: e.target.value })
                    }
                    rows={3}
                    className={`w-full px-4 py-3 ${
                      isDark
                        ? "bg-black/50 border-gold/20 text-white"
                        : "bg-gray-50 border-amber-200 text-gray-900"
                    } border rounded-xl focus:border-gold focus:outline-none resize-none`}
                  />
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium ${
                      isDark ? "text-gold" : "text-amber-600"
                    } mb-2`}
                  >
                    Paragraf 2
                  </label>
                  <textarea
                    value={storyData.paragraph2}
                    onChange={(e) =>
                      setStoryData({ ...storyData, paragraph2: e.target.value })
                    }
                    rows={3}
                    className={`w-full px-4 py-3 ${
                      isDark
                        ? "bg-black/50 border-gold/20 text-white"
                        : "bg-gray-50 border-amber-200 text-gray-900"
                    } border rounded-xl focus:border-gold focus:outline-none resize-none`}
                  />
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium ${
                      isDark ? "text-gold" : "text-amber-600"
                    } mb-2`}
                  >
                    Paragraf 3
                  </label>
                  <textarea
                    value={storyData.paragraph3}
                    onChange={(e) =>
                      setStoryData({ ...storyData, paragraph3: e.target.value })
                    }
                    rows={3}
                    className={`w-full px-4 py-3 ${
                      isDark
                        ? "bg-black/50 border-gold/20 text-white"
                        : "bg-gray-50 border-amber-200 text-gray-900"
                    } border rounded-xl focus:border-gold focus:outline-none resize-none`}
                  />
                </div>

                <div>
                  <label
                    className={`block text-sm font-medium ${
                      isDark ? "text-gold" : "text-amber-600"
                    } mb-2`}
                  >
                    Görsel
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={storyData.image}
                      onChange={(e) =>
                        setStoryData({ ...storyData, image: e.target.value })
                      }
                      className={`flex-1 px-4 py-3 ${
                        isDark
                          ? "bg-black/50 border-gold/20 text-white"
                          : "bg-gray-50 border-amber-200 text-gray-900"
                      } border rounded-xl focus:border-gold focus:outline-none`}
                      placeholder="Görsel URL'si veya PC'den seçin"
                    />
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileSelect}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={`px-4 py-3 ${
                        isDark
                          ? "bg-gold/20 border-gold/30 text-gold hover:bg-gold/30"
                          : "bg-amber-100 border-amber-300 text-amber-700 hover:bg-amber-200"
                      } border rounded-xl transition-colors flex items-center space-x-2`}
                    >
                      <Upload className="w-5 h-5" />
                      <span>Yükle</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div
                className={`${
                  isDark
                    ? "bg-gray-900/50 border-gold/20"
                    : "bg-white/80 border-amber-200 shadow-lg"
                } backdrop-blur-xl border rounded-2xl p-6`}
              >
                <h2
                  className={`text-xl font-bold ${
                    isDark ? "text-white" : "text-gray-900"
                  } mb-4`}
                >
                  Önizleme
                </h2>
                {storyData.image && (
                  <div className="aspect-video rounded-xl overflow-hidden mb-4">
                    <img
                      src={storyData.image}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <h3
                  className={`text-2xl font-bold ${
                    isDark ? "text-gold" : "text-amber-600"
                  } mb-4`}
                >
                  {storyData.title}
                </h3>
                <div
                  className={`space-y-3 ${
                    isDark ? "text-gray-400" : "text-gray-600"
                  } text-sm`}
                >
                  <p>{storyData.paragraph1}</p>
                  <p>{storyData.paragraph2}</p>
                  <p>{storyData.paragraph3}</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Values Tab */}
          {activeTab === "values" && (
            <motion.div
              key="values"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={`${
                isDark
                  ? "bg-gray-900/50 border-gold/20"
                  : "bg-white/80 border-amber-200 shadow-lg"
              } backdrop-blur-xl border rounded-2xl p-6`}
            >
              <div className="flex items-center justify-between mb-6">
                <h2
                  className={`text-xl font-bold ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                >
                  Değerlerimiz
                </h2>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsAddValueModal(true)}
                  className={`px-4 py-2 ${
                    isDark
                      ? "bg-gold/20 border-gold/30 text-gold hover:bg-gold/30"
                      : "bg-amber-100 border-amber-300 text-amber-700 hover:bg-amber-200"
                  } border rounded-xl font-medium transition-colors flex items-center space-x-2`}
                >
                  <Plus className="w-4 h-4" />
                  <span>Yeni Ekle</span>
                </motion.button>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                {values.map((value, index) => {
                  const IconComponent = getIcon(value.icon);
                  return (
                    <motion.div
                      key={value.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`p-6 ${
                        isDark
                          ? "bg-black/30 border-white/5 hover:border-gold/20"
                          : "bg-gray-50 border-gray-200 hover:border-amber-300"
                      } border rounded-xl group transition-colors`}
                    >
                      <div className="w-14 h-14 mb-4 gold-gradient rounded-xl flex items-center justify-center">
                        <IconComponent className="w-7 h-7 text-black" />
                      </div>
                      <h3
                        className={`text-lg font-bold ${
                          isDark ? "text-white" : "text-gray-900"
                        } mb-2`}
                      >
                        {value.title}
                      </h3>
                      <p
                        className={`${
                          isDark ? "text-gray-400" : "text-gray-600"
                        } text-sm mb-4 line-clamp-3`}
                      >
                        {value.description}
                      </p>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => setEditingValue({ ...value })}
                          className={`flex-1 py-2 ${
                            isDark
                              ? "bg-gold/20 border-gold/30 text-gold hover:bg-gold/30"
                              : "bg-amber-100 border-amber-300 text-amber-700 hover:bg-amber-200"
                          } border rounded-lg text-sm transition-colors flex items-center justify-center space-x-1`}
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Düzenle</span>
                        </button>
                        <button
                          onClick={() => {
                            setDeleteTarget(value);
                            setDeleteType("value");
                          }}
                          className="p-2 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Stats Tab */}
          {activeTab === "stats" && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={`${
                isDark
                  ? "bg-gray-900/50 border-gold/20"
                  : "bg-white/80 border-amber-200 shadow-lg"
              } backdrop-blur-xl border rounded-2xl p-6`}
            >
              <h2
                className={`text-xl font-bold ${
                  isDark ? "text-white" : "text-gray-900"
                } mb-6`}
              >
                İstatistikler
              </h2>

              <div className="grid md:grid-cols-3 gap-6">
                {stats.map((stat, index) => {
                  const IconComponent = getIcon(stat.icon);
                  return (
                    <motion.div
                      key={stat.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`p-6 ${
                        isDark
                          ? "bg-black/30 border-white/5"
                          : "bg-gray-50 border-gray-200"
                      } border rounded-xl`}
                    >
                      <div className="w-14 h-14 mb-4 gold-gradient rounded-full flex items-center justify-center mx-auto">
                        <IconComponent className="w-7 h-7 text-black" />
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label
                            className={`block text-xs ${
                              isDark ? "text-gray-500" : "text-gray-500"
                            } mb-1`}
                          >
                            Değer
                          </label>
                          <input
                            type="text"
                            value={stat.value}
                            onChange={(e) => {
                              const newStats = [...stats];
                              newStats[index].value = e.target.value;
                              setStats(newStats);
                            }}
                            className={`w-full px-3 py-2 ${
                              isDark
                                ? "bg-black/50 border-gold/20 text-white"
                                : "bg-white border-amber-200 text-gray-900"
                            } border rounded-lg text-center text-2xl font-bold focus:border-gold focus:outline-none`}
                          />
                        </div>
                        <div>
                          <label
                            className={`block text-xs ${
                              isDark ? "text-gray-500" : "text-gray-500"
                            } mb-1`}
                          >
                            Etiket
                          </label>
                          <input
                            type="text"
                            value={stat.label}
                            onChange={(e) => {
                              const newStats = [...stats];
                              newStats[index].label = e.target.value;
                              setStats(newStats);
                            }}
                            className={`w-full px-3 py-2 ${
                              isDark
                                ? "bg-black/50 border-gold/20 text-white"
                                : "bg-white border-amber-200 text-gray-900"
                            } border rounded-lg text-center text-sm focus:border-gold focus:outline-none`}
                          />
                        </div>
                        <div>
                          <label
                            className={`block text-xs ${
                              isDark ? "text-gray-500" : "text-gray-500"
                            } mb-1`}
                          >
                            İkon
                          </label>
                          <select
                            value={stat.icon}
                            onChange={(e) => {
                              const newStats = [...stats];
                              newStats[index].icon = e.target.value;
                              setStats(newStats);
                            }}
                            className={`w-full px-3 py-2 ${
                              isDark
                                ? "bg-black/50 border-gold/20 text-white"
                                : "bg-white border-amber-200 text-gray-900"
                            } border rounded-lg text-sm focus:border-gold focus:outline-none`}
                          >
                            {iconOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Timeline Tab */}
          {activeTab === "timeline" && (
            <motion.div
              key="timeline"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className={`${
                isDark
                  ? "bg-gray-900/50 border-gold/20"
                  : "bg-white/80 border-amber-200 shadow-lg"
              } backdrop-blur-xl border rounded-2xl p-6`}
            >
              <div className="flex items-center justify-between mb-6">
                <h2
                  className={`text-xl font-bold ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                >
                  Zaman Çizelgesi
                </h2>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsAddTimelineModal(true)}
                  className={`px-4 py-2 ${
                    isDark
                      ? "bg-gold/20 border-gold/30 text-gold hover:bg-gold/30"
                      : "bg-amber-100 border-amber-300 text-amber-700 hover:bg-amber-200"
                  } border rounded-xl font-medium transition-colors flex items-center space-x-2`}
                >
                  <Plus className="w-4 h-4" />
                  <span>Yeni Ekle</span>
                </motion.button>
              </div>

              <div className="space-y-4">
                {timeline.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`flex items-center gap-4 p-4 ${
                      isDark
                        ? "bg-black/30 border-white/5 hover:border-gold/20"
                        : "bg-gray-50 border-gray-200 hover:border-amber-300"
                    } border rounded-xl group transition-colors`}
                  >
                    <div className="w-16 h-16 gold-gradient rounded-full flex items-center justify-center text-black font-bold text-lg flex-shrink-0">
                      {item.year}
                    </div>
                    <div className="flex-1 grid md:grid-cols-2 gap-4">
                      <div>
                        <label
                          className={`block text-xs ${
                            isDark ? "text-gray-500" : "text-gray-500"
                          } mb-1`}
                        >
                          Başlık
                        </label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => {
                            const newTimeline = [...timeline];
                            newTimeline[index].title = e.target.value;
                            setTimeline(newTimeline);
                            updateTimeline({ ...item, title: e.target.value });
                          }}
                          className={`w-full px-3 py-2 ${
                            isDark
                              ? "bg-black/50 border-gold/20 text-white"
                              : "bg-white border-amber-200 text-gray-900"
                          } border rounded-lg text-sm focus:border-gold focus:outline-none`}
                        />
                      </div>
                      <div>
                        <label
                          className={`block text-xs ${
                            isDark ? "text-gray-500" : "text-gray-500"
                          } mb-1`}
                        >
                          Açıklama
                        </label>
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => {
                            const newTimeline = [...timeline];
                            newTimeline[index].description = e.target.value;
                            setTimeline(newTimeline);
                            updateTimeline({
                              ...item,
                              description: e.target.value,
                            });
                          }}
                          className={`w-full px-3 py-2 ${
                            isDark
                              ? "bg-black/50 border-gold/20 text-white"
                              : "bg-white border-amber-200 text-gray-900"
                          } border rounded-lg text-sm focus:border-gold focus:outline-none`}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setDeleteTarget(item);
                        setDeleteType("timeline");
                      }}
                      className="p-2 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Add Value Modal */}
      <FormModal
        isOpen={isAddValueModal}
        onClose={() => setIsAddValueModal(false)}
        onSave={addValue}
        title="Yeni Değer Ekle"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gold mb-2">
              İkon
            </label>
            <select
              value={newValue.icon}
              onChange={(e) =>
                setNewValue({ ...newValue, icon: e.target.value })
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
          <div>
            <label className="block text-sm font-medium text-gold mb-2">
              Başlık
            </label>
            <input
              type="text"
              value={newValue.title}
              onChange={(e) =>
                setNewValue({ ...newValue, title: e.target.value })
              }
              className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
              placeholder="Misyonumuz"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gold mb-2">
              Açıklama
            </label>
            <textarea
              value={newValue.description}
              onChange={(e) =>
                setNewValue({ ...newValue, description: e.target.value })
              }
              rows={4}
              className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none resize-none"
              placeholder="Açıklama..."
            />
          </div>
        </div>
      </FormModal>

      {/* Edit Value Modal */}
      <FormModal
        isOpen={!!editingValue}
        onClose={() => setEditingValue(null)}
        onSave={updateValue}
        title="Değer Düzenle"
      >
        {editingValue && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gold mb-2">
                İkon
              </label>
              <select
                value={editingValue.icon}
                onChange={(e) =>
                  setEditingValue({ ...editingValue, icon: e.target.value })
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
            <div>
              <label className="block text-sm font-medium text-gold mb-2">
                Başlık
              </label>
              <input
                type="text"
                value={editingValue.title}
                onChange={(e) =>
                  setEditingValue({ ...editingValue, title: e.target.value })
                }
                className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gold mb-2">
                Açıklama
              </label>
              <textarea
                value={editingValue.description}
                onChange={(e) =>
                  setEditingValue({
                    ...editingValue,
                    description: e.target.value,
                  })
                }
                rows={4}
                className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none resize-none"
              />
            </div>
          </div>
        )}
      </FormModal>

      {/* Add Timeline Modal */}
      <FormModal
        isOpen={isAddTimelineModal}
        onClose={() => setIsAddTimelineModal(false)}
        onSave={addTimeline}
        title="Yeni Zaman Dilimi Ekle"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gold mb-2">
              Yıl
            </label>
            <input
              type="text"
              value={newTimeline.year}
              onChange={(e) =>
                setNewTimeline({ ...newTimeline, year: e.target.value })
              }
              className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
              placeholder="2025"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gold mb-2">
              Başlık
            </label>
            <input
              type="text"
              value={newTimeline.title}
              onChange={(e) =>
                setNewTimeline({ ...newTimeline, title: e.target.value })
              }
              className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none"
              placeholder="Yeni Dönem"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gold mb-2">
              Açıklama
            </label>
            <textarea
              value={newTimeline.description}
              onChange={(e) =>
                setNewTimeline({ ...newTimeline, description: e.target.value })
              }
              rows={3}
              className="w-full px-4 py-3 bg-black/50 border border-gold/20 rounded-xl text-white focus:border-gold focus:outline-none resize-none"
              placeholder="Açıklama..."
            />
          </div>
        </div>
      </FormModal>

      {/* Delete Modal */}
      <DeleteModal
        isOpen={!!deleteTarget}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteType("");
        }}
        onConfirm={handleDelete}
        title="Silmek istediğinize emin misiniz?"
        message="Bu işlem geri alınamaz."
        isDeleting={isDeleting}
      />
    </div>
  );
}
