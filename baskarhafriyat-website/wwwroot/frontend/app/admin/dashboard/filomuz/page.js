"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminLoadingScreen from "@/components/admin/AdminLoadingScreen";
import { useAdminTheme } from "@/contexts/AdminThemeContext";
import {
  Save,
  Plus,
  Trash2,
  Edit3,
  X,
  Check,
  Zap,
  Calendar,
  Search,
  Upload,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/adminApiFetch";

const API_BASE = "/api";

const defaultCategories = [
  "Tümü",
  "Ekskavatör",
  "Dozer",
  "Greyder",
  "Yükleyici",
];

export default function FilomuzEditPage() {
  const { isDark } = useAdminTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [fleet, setFleet] = useState([]);
  const [categories, setCategories] = useState(defaultCategories);
  const [selectedCategory, setSelectedCategory] = useState("Tümü");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingMachine, setEditingMachine] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [newMachine, setNewMachine] = useState({
    name: "",
    category: "Ekskavatör",
    capacity: "",
    specs: {
      power: "",
      bucket: "",
      reach: "",
      year: new Date().getFullYear().toString(),
    },
    image: "",
    description: "",
    isActive: true,
  });

  // File input refs
  const addFileInputRef = useRef(null);
  const editFileInputRef = useRef(null);

  // Fetch fleet data
  const fetchFleet = async () => {
    try {
      const response = await apiFetch(`${API_BASE}/fleet?includeInactive=true`);
      if (response.ok) {
        const data = await response.json();
        setFleet(data);
        // Extract unique categories
        const uniqueCategories = [
          "Tümü",
          ...new Set(data.map((m) => m.category)),
        ];
        setCategories(uniqueCategories);
      }
    } catch (error) {
      console.error("Filo verisi yüklenirken hata:", error);
      setErrorMessage("Filo verisi yüklenirken hata oluştu");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFleet();
  }, []);

  // Handle file upload
  const handleFileUpload = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await apiFetch(`${API_BASE}/media/upload`, {
        method: "POST",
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

  const handleEditFileSelect = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await handleFileUpload(file);
      if (url) {
        setEditingMachine({ ...editingMachine, image: url });
      }
    }
  };

  const handleAddFileSelect = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = await handleFileUpload(file);
      if (url) {
        setNewMachine({ ...newMachine, image: url });
      }
    }
  };

  const filteredFleet = fleet.filter((machine) => {
    const matchesCategory =
      selectedCategory === "Tümü" || machine.category === selectedCategory;
    const matchesSearch = machine.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Add Machine
  const handleAddMachine = async () => {
    if (!newMachine.name || !newMachine.category) {
      setErrorMessage("Makina adı ve kategori zorunludur");
      return;
    }

    setIsSaving(true);
    try {
      const response = await apiFetch(`${API_BASE}/fleet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMachine),
      });

      if (response.ok) {
        await fetchFleet();
        setNewMachine({
          name: "",
          category: "Ekskavatör",
          capacity: "",
          specs: {
            power: "",
            bucket: "",
            reach: "",
            year: new Date().getFullYear().toString(),
          },
          image: "",
          description: "",
          isActive: true,
        });
        setIsAddModalOpen(false);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage("Makina eklenirken hata oluştu");
      }
    } catch (error) {
      console.error("Makina ekleme hatası:", error);
      setErrorMessage("Makina eklenirken hata oluştu");
    } finally {
      setIsSaving(false);
    }
  };

  // Update Machine
  const handleUpdateMachine = async () => {
    if (!editingMachine) return;

    setIsSaving(true);
    try {
      const response = await apiFetch(
        `${API_BASE}/fleet/${editingMachine.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editingMachine),
        }
      );

      if (response.ok) {
        await fetchFleet();
        setEditingMachine(null);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage("Makina güncellenirken hata oluştu");
      }
    } catch (error) {
      console.error("Makina güncelleme hatası:", error);
      setErrorMessage("Makina güncellenirken hata oluştu");
    } finally {
      setIsSaving(false);
    }
  };

  // Delete Machine
  const handleDelete = async (id) => {
    if (!confirm("Bu makinayı silmek istediğinize emin misiniz?")) return;

    try {
      const response = await apiFetch(`${API_BASE}/fleet/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchFleet();
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 3000);
      } else {
        setErrorMessage("Makina silinirken hata oluştu");
      }
    } catch (error) {
      console.error("Makina silme hatası:", error);
      setErrorMessage("Makina silinirken hata oluştu");
    }
  };

  if (isLoading) {
    return <AdminLoadingScreen text="Filo Yönetimi Yükleniyor" />;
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
                Filo Yönetimi
              </span>
            </h1>
            <p
              className={`${
                isDark ? "text-gray-300" : "text-gray-600"
              } text-sm sm:text-base`}
            >
              Makinalarınızı yönetin ve güncelleyin
            </p>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
            <motion.button
              onClick={fetchFleet}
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
              <span className="hidden sm:inline">Yeni Makina</span>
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

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col sm:flex-row gap-4 mb-6 lg:mb-8"
        >
          {/* Search */}
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Makina ara..."
              className={`w-full pl-12 pr-4 py-3 ${
                isDark
                  ? "bg-gray-900/50 border border-gold/20 text-white"
                  : "bg-white/80 border border-amber-200 text-gray-900 shadow-lg"
              } rounded-xl placeholder-gray-400 focus:border-gold focus:outline-none`}
            />
          </div>

          {/* Category Filter */}
          <div
            className={`flex items-center flex-wrap gap-2 p-2 ${
              isDark
                ? "bg-gray-900/50 border border-gold/20"
                : "bg-white/80 border border-amber-200 shadow-lg"
            } rounded-xl`}
          >
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all text-sm sm:text-base ${
                  selectedCategory === cat
                    ? isDark
                      ? "bg-gold text-black"
                      : "bg-amber-500 text-white"
                    : isDark
                    ? "text-gray-300 hover:bg-gold/20"
                    : "text-gray-600 hover:bg-amber-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Fleet Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredFleet.map((machine, index) => (
            <motion.div
              key={machine.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className={`${
                isDark
                  ? "bg-gray-900/50 border border-gold/20 hover:border-gold/40"
                  : "bg-white/80 border border-amber-200 shadow-lg hover:border-amber-300"
              } backdrop-blur-xl rounded-2xl overflow-hidden group transition-colors ${
                !machine.isActive ? "opacity-60" : ""
              }`}
            >
              {/* Image */}
              <div className="relative aspect-[4/3]">
                <img
                  src={machine.image || "https://via.placeholder.com/400x300"}
                  alt={machine.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                <div className="absolute top-4 right-4 flex space-x-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      isDark ? "bg-gold text-black" : "bg-amber-500 text-white"
                    }`}
                  >
                    {machine.category}
                  </span>
                  {!machine.isActive && (
                    <span className="px-3 py-1 bg-red-500 rounded-full text-white text-xs font-bold">
                      Pasif
                    </span>
                  )}
                </div>
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-lg font-bold text-white">
                    {machine.name}
                  </h3>
                  <p
                    className={`text-sm ${
                      isDark ? "text-gold" : "text-amber-400"
                    }`}
                  >
                    {machine.capacity}
                  </p>
                </div>
              </div>

              {/* Content */}
              <div className="p-4 space-y-4">
                <p
                  className={`text-sm line-clamp-2 ${
                    isDark ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  {machine.description}
                </p>

                {/* Specs */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center space-x-2 text-xs">
                    <Zap
                      className={`w-3 h-3 ${
                        isDark ? "text-gold" : "text-amber-500"
                      }`}
                    />
                    <span
                      className={isDark ? "text-gray-300" : "text-gray-600"}
                    >
                      {machine.specs?.power}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 text-xs">
                    <Calendar
                      className={`w-3 h-3 ${
                        isDark ? "text-gold" : "text-amber-500"
                      }`}
                    />
                    <span
                      className={isDark ? "text-gray-300" : "text-gray-600"}
                    >
                      {machine.specs?.year}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div
                  className={`flex items-center space-x-2 pt-2 border-t ${
                    isDark ? "border-white/5" : "border-gray-200"
                  }`}
                >
                  <button
                    onClick={() => setEditingMachine(machine)}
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
                    onClick={() => handleDelete(machine.id)}
                    className="p-2 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}

          {/* Add New Card */}
          <motion.button
            onClick={() => setIsAddModalOpen(true)}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            whileHover={{ scale: 1.02 }}
            className={`border-2 border-dashed rounded-2xl min-h-[400px] flex flex-col items-center justify-center space-y-4 transition-all ${
              isDark
                ? "bg-gray-900/30 border-gold/30 text-gold hover:border-gold hover:bg-gold/5"
                : "bg-white/30 border-amber-300 text-amber-600 hover:border-amber-500 hover:bg-amber-50"
            }`}
          >
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center ${
                isDark ? "bg-gold/20" : "bg-amber-100"
              }`}
            >
              <Plus className="w-8 h-8" />
            </div>
            <span className="font-medium">Yeni Makina Ekle</span>
          </motion.button>
        </div>

        {/* Edit Modal */}
        <AnimatePresence>
          {editingMachine && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setEditingMachine(null)}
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
                    Makina Düzenle
                  </h2>
                  <button
                    onClick={() => setEditingMachine(null)}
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
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          isDark ? "text-gold" : "text-amber-600"
                        }`}
                      >
                        Makina Adı
                      </label>
                      <input
                        type="text"
                        value={editingMachine.name}
                        onChange={(e) =>
                          setEditingMachine({
                            ...editingMachine,
                            name: e.target.value,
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
                        Kategori
                      </label>
                      <select
                        value={editingMachine.category}
                        onChange={(e) =>
                          setEditingMachine({
                            ...editingMachine,
                            category: e.target.value,
                          })
                        }
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                            : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                        }`}
                      >
                        {categories
                          .filter((c) => c !== "Tümü")
                          .map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          isDark ? "text-gold" : "text-amber-600"
                        }`}
                      >
                        Kapasite
                      </label>
                      <input
                        type="text"
                        value={editingMachine.capacity}
                        onChange={(e) =>
                          setEditingMachine({
                            ...editingMachine,
                            capacity: e.target.value,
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
                        Motor Gücü
                      </label>
                      <input
                        type="text"
                        value={editingMachine.specs?.power || ""}
                        onChange={(e) =>
                          setEditingMachine({
                            ...editingMachine,
                            specs: {
                              ...editingMachine.specs,
                              power: e.target.value,
                            },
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
                        Kova Kapasitesi
                      </label>
                      <input
                        type="text"
                        value={editingMachine.specs?.bucket || ""}
                        onChange={(e) =>
                          setEditingMachine({
                            ...editingMachine,
                            specs: {
                              ...editingMachine.specs,
                              bucket: e.target.value,
                            },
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
                        Erişim
                      </label>
                      <input
                        type="text"
                        value={editingMachine.specs?.reach || ""}
                        onChange={(e) =>
                          setEditingMachine({
                            ...editingMachine,
                            specs: {
                              ...editingMachine.specs,
                              reach: e.target.value,
                            },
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
                        Model Yılı
                      </label>
                      <input
                        type="text"
                        value={editingMachine.specs?.year || ""}
                        onChange={(e) =>
                          setEditingMachine({
                            ...editingMachine,
                            specs: {
                              ...editingMachine.specs,
                              year: e.target.value,
                            },
                          })
                        }
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                            : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                        }`}
                      />
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id="editIsActive"
                        checked={editingMachine.isActive}
                        onChange={(e) =>
                          setEditingMachine({
                            ...editingMachine,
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
                      value={editingMachine.description}
                      onChange={(e) =>
                        setEditingMachine({
                          ...editingMachine,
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
                      Görsel
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={editingMachine.image}
                        onChange={(e) =>
                          setEditingMachine({
                            ...editingMachine,
                            image: e.target.value,
                          })
                        }
                        className={`flex-1 px-4 py-3 rounded-xl focus:outline-none ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                            : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                        }`}
                        placeholder="Görsel URL'si veya PC'den seçin"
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
                        <span>Yükle</span>
                      </button>
                    </div>
                    {editingMachine.image && (
                      <div className="mt-3 relative">
                        <img
                          src={editingMachine.image}
                          alt="Önizleme"
                          className="w-full h-32 object-cover rounded-xl"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-4">
                    <button
                      onClick={() => setEditingMachine(null)}
                      className={`flex-1 py-3 rounded-xl font-medium transition-colors ${
                        isDark
                          ? "bg-white/5 border border-white/10 text-white hover:bg-gold/20 hover:border-gold/30"
                          : "bg-gray-100 border border-gray-300 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      İptal
                    </button>
                    <button
                      onClick={handleUpdateMachine}
                      disabled={isSaving}
                      className={`flex-1 py-3 rounded-xl font-bold transition-colors ${
                        isDark
                          ? "bg-gradient-to-r from-gold to-yellow-500 text-black"
                          : "bg-gradient-to-r from-amber-500 to-yellow-500 text-white"
                      } disabled:opacity-50`}
                    >
                      {isSaving ? "Kaydediliyor..." : "Kaydet"}
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Add Modal */}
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
                    Yeni Makina Ekle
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
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          isDark ? "text-gold" : "text-amber-600"
                        }`}
                      >
                        Makina Adı
                      </label>
                      <input
                        type="text"
                        value={newMachine.name}
                        onChange={(e) =>
                          setNewMachine({
                            ...newMachine,
                            name: e.target.value,
                          })
                        }
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                            : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                        }`}
                        placeholder="Ekskavatör CAT 320"
                      />
                    </div>
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          isDark ? "text-gold" : "text-amber-600"
                        }`}
                      >
                        Kategori
                      </label>
                      <select
                        value={newMachine.category}
                        onChange={(e) =>
                          setNewMachine({
                            ...newMachine,
                            category: e.target.value,
                          })
                        }
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                            : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                        }`}
                      >
                        {categories
                          .filter((c) => c !== "Tümü")
                          .map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          isDark ? "text-gold" : "text-amber-600"
                        }`}
                      >
                        Kapasite
                      </label>
                      <input
                        type="text"
                        value={newMachine.capacity}
                        onChange={(e) =>
                          setNewMachine({
                            ...newMachine,
                            capacity: e.target.value,
                          })
                        }
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                            : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                        }`}
                        placeholder="20 Ton"
                      />
                    </div>
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          isDark ? "text-gold" : "text-amber-600"
                        }`}
                      >
                        Motor Gücü
                      </label>
                      <input
                        type="text"
                        value={newMachine.specs.power}
                        onChange={(e) =>
                          setNewMachine({
                            ...newMachine,
                            specs: {
                              ...newMachine.specs,
                              power: e.target.value,
                            },
                          })
                        }
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                            : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                        }`}
                        placeholder="121 HP"
                      />
                    </div>
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          isDark ? "text-gold" : "text-amber-600"
                        }`}
                      >
                        Kova Kapasitesi
                      </label>
                      <input
                        type="text"
                        value={newMachine.specs.bucket}
                        onChange={(e) =>
                          setNewMachine({
                            ...newMachine,
                            specs: {
                              ...newMachine.specs,
                              bucket: e.target.value,
                            },
                          })
                        }
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                            : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                        }`}
                        placeholder="1.0 m³"
                      />
                    </div>
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          isDark ? "text-gold" : "text-amber-600"
                        }`}
                      >
                        Erişim
                      </label>
                      <input
                        type="text"
                        value={newMachine.specs.reach}
                        onChange={(e) =>
                          setNewMachine({
                            ...newMachine,
                            specs: {
                              ...newMachine.specs,
                              reach: e.target.value,
                            },
                          })
                        }
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                            : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                        }`}
                        placeholder="9.5 m"
                      />
                    </div>
                    <div>
                      <label
                        className={`block text-sm font-medium mb-2 ${
                          isDark ? "text-gold" : "text-amber-600"
                        }`}
                      >
                        Model Yılı
                      </label>
                      <input
                        type="text"
                        value={newMachine.specs.year}
                        onChange={(e) =>
                          setNewMachine({
                            ...newMachine,
                            specs: {
                              ...newMachine.specs,
                              year: e.target.value,
                            },
                          })
                        }
                        className={`w-full px-4 py-3 rounded-xl focus:outline-none ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                            : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                        }`}
                        placeholder="2024"
                      />
                    </div>
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id="addIsActive"
                        checked={newMachine.isActive}
                        onChange={(e) =>
                          setNewMachine({
                            ...newMachine,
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
                      value={newMachine.description}
                      onChange={(e) =>
                        setNewMachine({
                          ...newMachine,
                          description: e.target.value,
                        })
                      }
                      rows={3}
                      className={`w-full px-4 py-3 rounded-xl focus:outline-none resize-none ${
                        isDark
                          ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                          : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                      }`}
                      placeholder="Makina hakkında açıklama yazın..."
                    />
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
                        value={newMachine.image}
                        onChange={(e) =>
                          setNewMachine({
                            ...newMachine,
                            image: e.target.value,
                          })
                        }
                        className={`flex-1 px-4 py-3 rounded-xl focus:outline-none ${
                          isDark
                            ? "bg-black/50 border border-gold/20 text-white focus:border-gold"
                            : "bg-gray-50 border border-amber-200 text-gray-900 focus:border-amber-500"
                        }`}
                        placeholder="Görsel URL'si veya PC'den seçin"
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
                        <span>Yükle</span>
                      </button>
                    </div>
                    {newMachine.image && (
                      <div className="mt-3 relative">
                        <img
                          src={newMachine.image}
                          alt="Önizleme"
                          className="w-full h-32 object-cover rounded-xl"
                        />
                      </div>
                    )}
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
                      onClick={handleAddMachine}
                      disabled={isSaving}
                      className={`flex-1 py-3 rounded-xl font-bold transition-colors ${
                        isDark
                          ? "bg-gradient-to-r from-gold to-yellow-500 text-black"
                          : "bg-gradient-to-r from-amber-500 to-yellow-500 text-white"
                      } disabled:opacity-50`}
                    >
                      {isSaving ? "Ekleniyor..." : "Ekle"}
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
