"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminLoadingScreen from "@/components/admin/AdminLoadingScreen";
import { useAdminTheme } from "@/contexts/AdminThemeContext";
import {
  Plus,
  Trash2,
  Edit3,
  Save,
  X,
  Upload,
  Image as ImageIcon,
  Eye,
  EyeOff,
  GripVertical,
  Settings,
  Filter,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import { apiFetch } from "@/lib/adminApiFetch";

export default function GaleriAdminPage() {
  const API_BASE = "/api";
  const { isDark } = useAdminTheme();
  const fileInputRef = useRef(null);
  const editFileInputRef = useRef(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  const [settings, setSettings] = useState({
    title: "Galerimiz",
    subtitle: "Projelerimizden kareler",
    description: "",
    backgroundImage: "",
    itemsPerPage: 12,
    showCategories: true,
  });

  const [activeTab, setActiveTab] = useState("images"); // images, settings
  const [editingImage, setEditingImage] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newImage, setNewImage] = useState({
    title: "",
    description: "",
    imageUrl: "",
    thumbnailUrl: "",
    mediumUrl: "",
    category: "",
    isActive: true,
  });

  // Preview states
  const [showPreview, setShowPreview] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const fetchJson = async (url, options = {}) => {
    const res = await apiFetch(url, {
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {}),
      },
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
      body: formData,
    });

    const text = await res.text();
    const data = text ? JSON.parse(text) : null;

    if (!res.ok) {
      throw new Error((data && data.error) || "Görsel yüklenemedi");
    }

    return data;
  };

  const fetchGallery = async () => {
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        pageSize: "20",
      });

      if (selectedCategory) {
        params.append("category", selectedCategory);
      }

      const data = await fetchJson(`${API_BASE}/gallery/admin?${params}`);
      setImages(data.images || []);
      setTotalPages(data.totalPages || 1);
      setCategories(data.categories || []);
    } catch (err) {
      console.error("Gallery fetch error:", err);
    }
  };

  const fetchSettings = async () => {
    try {
      const data = await fetchJson(`${API_BASE}/gallery/settings`);
      if (data) {
        setSettings(data);
      }
    } catch (err) {
      console.error("Settings fetch error:", err);
    }
  };

  const loadAll = async () => {
    setIsLoading(true);
    try {
      await Promise.all([fetchGallery(), fetchSettings()]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      fetchGallery();
    }
  }, [currentPage, selectedCategory]);

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      await fetchJson(`${API_BASE}/gallery/settings`, {
        method: "PUT",
        body: settings,
      });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      alert(err.message || "Ayarlar kaydedilemedi");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddImage = async () => {
    if (!newImage.title || !newImage.imageUrl) {
      alert("Başlık ve görsel URL'si zorunludur");
      return;
    }

    setIsSaving(true);
    try {
      const created = await fetchJson(`${API_BASE}/gallery`, {
        method: "POST",
        body: {
          ...newImage,
          order: images.length,
        },
      });

      setImages((prev) => [...prev, created]);
      setNewImage({
        title: "",
        description: "",
        imageUrl: "",
        thumbnailUrl: "",
        mediumUrl: "",
        category: "",
        isActive: true,
      });
      setShowAddModal(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      alert(err.message || "Görsel eklenemedi");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateImage = async () => {
    if (!editingImage) return;

    setIsSaving(true);
    try {
      const updated = await fetchJson(
        `${API_BASE}/gallery/${editingImage.id}`,
        {
          method: "PUT",
          body: {
            title: editingImage.title,
            description: editingImage.description,
            imageUrl: editingImage.imageUrl,
            thumbnailUrl: editingImage.thumbnailUrl,
            mediumUrl: editingImage.mediumUrl,
            category: editingImage.category,
            order: editingImage.order,
            isActive: editingImage.isActive,
          },
        }
      );

      setImages((prev) =>
        prev.map((img) => (img.id === updated.id ? updated : img))
      );
      setEditingImage(null);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      alert(err.message || "Görsel güncellenemedi");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteImage = async (id) => {
    if (!confirm("Bu görseli silmek istediğinize emin misiniz?")) return;

    try {
      await fetchJson(`${API_BASE}/gallery/${id}`, {
        method: "DELETE",
      });
      setImages((prev) => prev.filter((img) => img.id !== id));
    } catch (err) {
      alert(err.message || "Görsel silinemedi");
    }
  };

  const handleToggleActive = async (image) => {
    try {
      const updated = await fetchJson(`${API_BASE}/gallery/${image.id}`, {
        method: "PUT",
        body: {
          ...image,
          isActive: !image.isActive,
        },
      });
      setImages((prev) =>
        prev.map((img) => (img.id === updated.id ? updated : img))
      );
    } catch (err) {
      alert(err.message || "Durum güncellenemedi");
    }
  };

  const handleFileUpload = async (e, isNew = true) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsSaving(true);
      const uploaded = await uploadImage(file);

      if (isNew) {
        setNewImage((prev) => ({
          ...prev,
          imageUrl: uploaded.url,
          thumbnailUrl: uploaded.thumbnailUrl || uploaded.url,
          mediumUrl: uploaded.mediumUrl || uploaded.url,
        }));
      } else if (editingImage) {
        setEditingImage((prev) => ({
          ...prev,
          imageUrl: uploaded.url,
          thumbnailUrl: uploaded.thumbnailUrl || uploaded.url,
          mediumUrl: uploaded.mediumUrl || uploaded.url,
        }));
      }
    } catch (err) {
      alert(err.message || "Görsel yüklenemedi");
    } finally {
      setIsSaving(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleReorder = async (newOrder) => {
    const orderedIds = newOrder.map((img) => img.id);
    setImages(newOrder);

    try {
      await fetchJson(`${API_BASE}/gallery/reorder`, {
        method: "PUT",
        body: orderedIds,
      });
    } catch (err) {
      console.error("Reorder error:", err);
      fetchGallery();
    }
  };

  const filteredImages = images.filter(
    (img) =>
      img.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      img.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return <AdminLoadingScreen text="Galeri Yükleniyor" />;
  }

  return (
    <div
      className={`min-h-screen ${
        isDark
          ? "bg-gradient-to-br from-gray-900 via-black to-gray-900"
          : "bg-gray-100"
      }`}
    >
      <AdminSidebar />

      <main className="lg:ml-64 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                Galeri Yönetimi
              </h1>
              <p className="text-gray-400">
                Galeri görsellerini ve ayarlarını yönetin
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Preview Button */}
              <a
                href="/galeri"
                target="_blank"
                className="px-4 py-2 bg-white/10 border border-white/20 rounded-xl text-white hover:bg-white/20 transition-colors flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                <span className="hidden sm:inline">Önizleme</span>
              </a>

              {/* Add Button */}
              <button
                onClick={() => setShowAddModal(true)}
                className="px-4 py-2 bg-gradient-to-r from-gold to-gold-light text-black font-semibold rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                <span>Görsel Ekle</span>
              </button>
            </div>
          </div>

          {/* Success Message */}
          <AnimatePresence>
            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mb-6 p-4 bg-green-500/20 border border-green-500/30 rounded-xl flex items-center gap-3"
              >
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-green-400">
                  İşlem başarıyla tamamlandı
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setActiveTab("images")}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                activeTab === "images"
                  ? "bg-gold text-black"
                  : "bg-white/5 text-gray-400 hover:bg-white/10"
              }`}
            >
              <ImageIcon className="w-4 h-4 inline mr-2" />
              Görseller
            </button>
            <button
              onClick={() => setActiveTab("settings")}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                activeTab === "settings"
                  ? "bg-gold text-black"
                  : "bg-white/5 text-gray-400 hover:bg-white/10"
              }`}
            >
              <Settings className="w-4 h-4 inline mr-2" />
              Ayarlar
            </button>
          </div>

          {/* Images Tab */}
          {activeTab === "images" && (
            <div className="space-y-6">
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4">
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Görsel ara..."
                    className="w-full pl-12 pr-4 py-3 bg-gray-900/50 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-gold/50"
                  />
                </div>

                {/* Category Filter */}
                <select
                  value={selectedCategory || ""}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value || null);
                    setCurrentPage(1);
                  }}
                  className="px-4 py-3 bg-gray-900/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                >
                  <option value="">Tüm Kategoriler</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Images Grid */}
              {filteredImages.length === 0 ? (
                <div className="text-center py-20 bg-gray-900/50 border border-white/10 rounded-2xl">
                  <ImageIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">Henüz görsel eklenmemiş</p>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="px-6 py-3 bg-gold text-black font-semibold rounded-xl hover:opacity-90 transition-opacity"
                  >
                    İlk Görseli Ekle
                  </button>
                </div>
              ) : (
                <Reorder.Group
                  axis="y"
                  values={filteredImages}
                  onReorder={handleReorder}
                  className="space-y-4"
                >
                  {filteredImages.map((image) => (
                    <Reorder.Item
                      key={image.id}
                      value={image}
                      className="bg-gray-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-center gap-4 sm:w-auto">
                        <GripVertical className="w-5 h-5 text-gray-500 hidden sm:block" />
                        <div className="relative w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                          <img
                            src={image.thumbnailUrl || image.imageUrl}
                            alt={image.title}
                            className="w-full h-full object-cover"
                          />
                          {!image.isActive && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                              <EyeOff className="w-6 h-6 text-gray-400" />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-semibold mb-1 truncate">
                          {image.title}
                        </h3>
                        {image.description && (
                          <p className="text-gray-400 text-sm mb-2 truncate">
                            {image.description}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-2">
                          {image.category && (
                            <span className="px-2 py-1 bg-gold/20 text-gold text-xs rounded-full">
                              {image.category}
                            </span>
                          )}
                          <span
                            className={`px-2 py-1 text-xs rounded-full ${
                              image.isActive
                                ? "bg-green-500/20 text-green-400"
                                : "bg-red-500/20 text-red-400"
                            }`}
                          >
                            {image.isActive ? "Aktif" : "Pasif"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 sm:flex-col sm:justify-center">
                        <button
                          onClick={() => {
                            setPreviewImage(image);
                            setShowPreview(true);
                          }}
                          className="p-2 bg-white/5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                          title="Önizle"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => setEditingImage(image)}
                          className="p-2 bg-white/5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                          title="Düzenle"
                        >
                          <Edit3 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleToggleActive(image)}
                          className="p-2 bg-white/5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                          title={image.isActive ? "Pasif Yap" : "Aktif Yap"}
                        >
                          {image.isActive ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteImage(image.id)}
                          className="p-2 bg-red-500/10 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                          title="Sil"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="p-3 rounded-xl bg-white/5 border border-white/10 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/10 transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <span className="text-gray-400 px-4">
                    Sayfa {currentPage} / {totalPages}
                  </span>

                  <button
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="p-3 rounded-xl bg-white/5 border border-white/10 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/10 transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                <Settings className="w-5 h-5 text-gold" />
                Galeri Ayarları
              </h2>

              <div className="grid gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Başlık
                  </label>
                  <input
                    type="text"
                    value={settings.title}
                    onChange={(e) =>
                      setSettings({ ...settings, title: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Alt Başlık
                  </label>
                  <input
                    type="text"
                    value={settings.subtitle}
                    onChange={(e) =>
                      setSettings({ ...settings, subtitle: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Açıklama
                  </label>
                  <textarea
                    value={settings.description || ""}
                    onChange={(e) =>
                      setSettings({ ...settings, description: e.target.value })
                    }
                    rows={3}
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Arkaplan Görseli
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={settings.backgroundImage || ""}
                      onChange={(e) =>
                        setSettings({ ...settings, backgroundImage: e.target.value })
                      }
                      placeholder="https://example.com/image.jpg veya dosya seçin"
                      className="flex-1 px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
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
                            setSettings({ ...settings, backgroundImage: result.url });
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
                  <p className="text-sm text-gray-400 mt-2">
                    Galeri sayfası hero bölümünün arkaplan görseli
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-200 mb-2">
                      Sayfa Başına Görsel
                    </label>
                    <input
                      type="number"
                      value={settings.itemsPerPage}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          itemsPerPage: parseInt(e.target.value) || 12,
                        })
                      }
                      min={4}
                      max={50}
                      className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-black/30 rounded-xl">
                    <div>
                      <p className="text-white font-medium">
                        Kategorileri Göster
                      </p>
                      <p className="text-sm text-gray-400">
                        Kategori filtresini göster
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        setSettings({
                          ...settings,
                          showCategories: !settings.showCategories,
                        })
                      }
                      className={`relative w-14 h-7 rounded-full transition-colors ${
                        settings.showCategories ? "bg-gold" : "bg-gray-600"
                      }`}
                    >
                      <span
                        className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                          settings.showCategories ? "left-8" : "left-1"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleSaveSettings}
                  disabled={isSaving}
                  className="w-full py-3 bg-gradient-to-r from-gold to-gold-light text-black font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSaving ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Save className="w-5 h-5" />
                  )}
                  Ayarları Kaydet
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-lg bg-gray-900 border border-white/10 rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">
                  Yeni Görsel Ekle
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Görsel
                  </label>
                  {newImage.imageUrl ? (
                    <div className="relative">
                      <img
                        src={newImage.imageUrl}
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-xl"
                      />
                      <button
                        onClick={() =>
                          setNewImage({
                            ...newImage,
                            imageUrl: "",
                            thumbnailUrl: "",
                            mediumUrl: "",
                          })
                        }
                        className="absolute top-2 right-2 p-2 bg-red-500 rounded-lg text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-48 border-2 border-dashed border-white/20 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-gold/50 transition-colors"
                    >
                      <Upload className="w-10 h-10 text-gray-500 mb-2" />
                      <p className="text-gray-400">
                        Görsel yüklemek için tıklayın
                      </p>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, true)}
                    className="hidden"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Başlık *
                  </label>
                  <input
                    type="text"
                    value={newImage.title}
                    onChange={(e) =>
                      setNewImage({ ...newImage, title: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Açıklama
                  </label>
                  <textarea
                    value={newImage.description}
                    onChange={(e) =>
                      setNewImage({ ...newImage, description: e.target.value })
                    }
                    rows={2}
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Kategori
                  </label>
                  <input
                    type="text"
                    value={newImage.category}
                    onChange={(e) =>
                      setNewImage({ ...newImage, category: e.target.value })
                    }
                    placeholder="Örn: Kazı İşleri"
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-black/30 rounded-xl">
                  <div>
                    <p className="text-white font-medium">Aktif</p>
                    <p className="text-sm text-gray-400">
                      Görseli hemen yayınla
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setNewImage({ ...newImage, isActive: !newImage.isActive })
                    }
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      newImage.isActive ? "bg-gold" : "bg-gray-600"
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                        newImage.isActive ? "left-8" : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-3 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    onClick={handleAddImage}
                    disabled={isSaving || !newImage.title || !newImage.imageUrl}
                    className="flex-1 py-3 bg-gold text-black font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isSaving ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Plus className="w-5 h-5" />
                    )}
                    Ekle
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={() => setEditingImage(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-lg bg-gray-900 border border-white/10 rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">
                  Görseli Düzenle
                </h3>
                <button
                  onClick={() => setEditingImage(null)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Image Preview */}
                <div className="relative">
                  <img
                    src={editingImage.imageUrl}
                    alt={editingImage.title}
                    className="w-full h-48 object-cover rounded-xl"
                  />
                  <button
                    onClick={() => editFileInputRef.current?.click()}
                    className="absolute bottom-2 right-2 px-3 py-1 bg-black/70 rounded-lg text-white text-sm flex items-center gap-1"
                  >
                    <Upload className="w-4 h-4" />
                    Değiştir
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Başlık *
                  </label>
                  <input
                    type="text"
                    value={editingImage.title}
                    onChange={(e) =>
                      setEditingImage({
                        ...editingImage,
                        title: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Açıklama
                  </label>
                  <textarea
                    value={editingImage.description || ""}
                    onChange={(e) =>
                      setEditingImage({
                        ...editingImage,
                        description: e.target.value,
                      })
                    }
                    rows={2}
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-200 mb-2">
                    Kategori
                  </label>
                  <input
                    type="text"
                    value={editingImage.category || ""}
                    onChange={(e) =>
                      setEditingImage({
                        ...editingImage,
                        category: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-black/30 rounded-xl">
                  <div>
                    <p className="text-white font-medium">Aktif</p>
                    <p className="text-sm text-gray-400">Görseli yayınla</p>
                  </div>
                  <button
                    onClick={() =>
                      setEditingImage({
                        ...editingImage,
                        isActive: !editingImage.isActive,
                      })
                    }
                    className={`relative w-14 h-7 rounded-full transition-colors ${
                      editingImage.isActive ? "bg-gold" : "bg-gray-600"
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                        editingImage.isActive ? "left-8" : "left-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setEditingImage(null)}
                    className="flex-1 py-3 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    onClick={handleUpdateImage}
                    disabled={isSaving}
                    className="flex-1 py-3 bg-gold text-black font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isSaving ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Save className="w-5 h-5" />
                    )}
                    Kaydet
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preview Modal */}
      <AnimatePresence>
        {showPreview && previewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl"
            onClick={() => setShowPreview(false)}
          >
            <button
              onClick={() => setShowPreview(false)}
              className="absolute top-6 right-6 p-3 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors z-10"
            >
              <X className="w-6 h-6" />
            </button>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="relative max-w-[90vw] max-h-[85vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={previewImage.imageUrl}
                alt={previewImage.title}
                className="max-w-full max-h-[85vh] object-contain rounded-lg"
              />

              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent rounded-b-lg">
                <h3 className="text-white font-semibold text-xl">
                  {previewImage.title}
                </h3>
                {previewImage.description && (
                  <p className="text-gray-400 text-sm mt-1">
                    {previewImage.description}
                  </p>
                )}
                {previewImage.category && (
                  <span className="inline-block mt-2 px-3 py-1 bg-gold/20 text-gold text-xs rounded-full">
                    {previewImage.category}
                  </span>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden file input for editing */}
      <input
        ref={editFileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleFileUpload(e, false)}
        className="hidden"
        id="edit-file-input"
      />
    </div>
  );
}
