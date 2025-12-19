"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminLoadingScreen from "@/components/admin/AdminLoadingScreen";
import { useAdminTheme } from "@/contexts/AdminThemeContext";
import {
  Save,
  Search,
  Globe,
  FileText,
  Tag,
  Image,
  Link2,
  Settings,
  Eye,
  RefreshCw,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Loader2,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  TrendingUp,
} from "lucide-react";

import { apiFetch } from "@/lib/adminApiFetch";

// Sayfa SEO verileri
const initialPages = [
  {
    id: "home",
    name: "Ana Sayfa",
    path: "/",
    seo: {
      title: "BAŞ & KAR - Hafriyat İş Makinası Kiralama",
      description:
        "Profesyonel iş makinası kiralama hizmetleri. Ekskavatör, dozer, greyder ve yükleyici kiralama. 15 yıllık tecrübe ile kaliteli hizmet.",
      keywords:
        "iş makinası kiralama, ekskavatör kiralama, dozer kiralama, hafriyat, istanbul",
      ogImage: "https://images.unsplash.com/photo-1628645419184-26a1f2757340",
      ogTitle: "BAŞ & KAR - Profesyonel İş Makinası Kiralama",
      ogDescription:
        "Türkiye'nin önde gelen hafriyat ve iş makinası kiralama firması.",
      canonical: "https://baskar.com/",
    },
  },
  {
    id: "filomuz",
    name: "Filomuz",
    path: "/filomuz",
    seo: {
      title: "Filomuz - BAŞ & KAR İş Makinaları",
      description:
        "50+ modern iş makinası ile her türlü projeniz için çözüm. Ekskavatör, dozer, greyder ve yükleyici filosu.",
      keywords: "filo, iş makinaları, ekskavatör, dozer, greyder, yükleyici",
      ogImage: "https://images.unsplash.com/photo-1580901369227-308f6f40bdeb",
      ogTitle: "BAŞ & KAR Filo",
      ogDescription: "Modern ve bakımlı iş makinası filosu.",
      canonical: "https://baskar.com/filomuz",
    },
  },
  {
    id: "hizmetler",
    name: "Hizmetler",
    path: "/hizmetler",
    seo: {
      title: "Hizmetlerimiz - BAŞ & KAR",
      description:
        "Ekskavatör, dozer, greyder ve yükleyici kiralama hizmetleri. Operatörlü veya operatörsüz kiralama seçenekleri.",
      keywords: "hizmetler, kiralama, operatörlü kiralama, hafriyat hizmetleri",
      ogImage: "https://images.unsplash.com/photo-1649807533255-bbc9c9fb7d77",
      ogTitle: "BAŞ & KAR Hizmetler",
      ogDescription: "Profesyonel iş makinası kiralama hizmetleri.",
      canonical: "https://baskar.com/hizmetler",
    },
  },
  {
    id: "hakkimizda",
    name: "Hakkımızda",
    path: "/hakkimizda",
    seo: {
      title: "Hakkımızda - BAŞ & KAR",
      description:
        "2010'dan beri güvenilir hizmet. 15 yıllık tecrübe, 750+ tamamlanan proje, 150+ profesyonel ekip.",
      keywords: "hakkımızda, şirket, tarihçe, vizyon, misyon",
      ogImage: "https://images.unsplash.com/photo-1580901369227-308f6f40bdeb",
      ogTitle: "BAŞ & KAR Hakkında",
      ogDescription: "15 yıllık tecrübe ile sektör lideri.",
      canonical: "https://baskar.com/hakkimizda",
    },
  },
  {
    id: "iletisim",
    name: "İletişim",
    path: "/iletisim",
    seo: {
      title: "İletişim - BAŞ & KAR",
      description:
        "Bizimle iletişime geçin. 7/24 destek hattı, online teklif formu. İstanbul merkez ofis.",
      keywords: "iletişim, telefon, adres, teklif, iletişim formu",
      ogImage: "https://images.unsplash.com/photo-1649807533255-bbc9c9fb7d77",
      ogTitle: "BAŞ & KAR İletişim",
      ogDescription: "Projeleriniz için hemen bizimle iletişime geçin.",
      canonical: "https://baskar.com/iletisim",
    },
  },
];

// Genel SEO ayarları
const initialGeneralSeo = {
  siteName: "BAŞ & KAR",
  siteUrl: "https://baskar.com",
  defaultLanguage: "tr",
  favicon: "/favicon.ico",
  robots: "index, follow",
  googleAnalyticsId: "G-XXXXXXXXXX",
  googleVerification: "",
  bingVerification: "",
  twitterHandle: "@baskar",
  facebookAppId: "",
};

export default function SeoEditPage() {
  const API_BASE = "/api";

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState("pages");
  const [selectedPage, setSelectedPage] = useState(null);
  const [pages, setPages] = useState(initialPages);
  const [generalSeo, setGeneralSeo] = useState(initialGeneralSeo);
  const [seoScore, setSeoScore] = useState(85);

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

  const loadSeo = async () => {
    setIsLoading(true);
    try {
      const [pagesFromApi, generalFromApi] = await Promise.all([
        fetchJson(`${API_BASE}/seo/pages`),
        fetchJson(`${API_BASE}/seo/general`),
      ]);

      const safePages = Array.isArray(pagesFromApi)
        ? pagesFromApi
        : initialPages;
      const safeGeneral = generalFromApi || initialGeneralSeo;

      setPages(safePages);
      setGeneralSeo({ ...initialGeneralSeo, ...safeGeneral });
      setSelectedPage(safePages[0] || null);
    } catch (err) {
      console.error(err);
      alert(err?.message || "SEO ayarları yüklenemedi");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSeo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedPage?.seo) return;
    setSeoScore(calculateSeoScore(selectedPage.seo));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPage]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await Promise.all([
        fetchJson(`${API_BASE}/seo/general`, {
          method: "PUT",
          body: generalSeo,
        }),
        ...pages.map((p) =>
          fetchJson(`${API_BASE}/seo/pages/${encodeURIComponent(p.id)}`, {
            method: "PUT",
            body: {
              name: p.name,
              path: p.path,
              seo: p.seo,
            },
          })
        ),
      ]);

      // Re-fetch to ensure UI reflects canonical server state
      await loadSeo();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert(err?.message || "SEO ayarları kaydedilemedi");
    } finally {
      setIsSaving(false);
    }
  };

  const updatePageSeo = (pageId, field, value) => {
    setPages(
      pages.map((page) =>
        page.id === pageId
          ? { ...page, seo: { ...page.seo, [field]: value } }
          : page
      )
    );

    setSelectedPage((prev) =>
      prev && prev.id === pageId
        ? { ...prev, seo: { ...prev.seo, [field]: value } }
        : prev
    );
  };

  const calculateSeoScore = (seo) => {
    let score = 0;
    if (seo.title && seo.title.length >= 30 && seo.title.length <= 60)
      score += 20;
    else if (seo.title) score += 10;
    if (
      seo.description &&
      seo.description.length >= 120 &&
      seo.description.length <= 160
    )
      score += 20;
    else if (seo.description) score += 10;
    if (seo.keywords && seo.keywords.split(",").length >= 3) score += 20;
    else if (seo.keywords) score += 10;
    if (seo.ogImage) score += 15;
    if (seo.canonical) score += 15;
    if (seo.ogTitle) score += 5;
    if (seo.ogDescription) score += 5;
    return score;
  };

  const tabs = [
    { id: "pages", label: "Sayfa SEO", icon: FileText },
    { id: "general", label: "Genel Ayarlar", icon: Settings },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
  ];

  const { isDark } = useAdminTheme();

  if (isLoading) {
    return <AdminLoadingScreen text="SEO Ayarları Yükleniyor" />;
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
                SEO Ayarları
              </span>
            </h1>
            <p
              className={`${
                isDark ? "text-gray-300" : "text-gray-600"
              } text-sm sm:text-base`}
            >
              Arama motoru optimizasyonu ayarlarını yönetin
            </p>
          </div>
          <div className="flex items-center space-x-3 sm:space-x-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 sm:px-6 py-2 sm:py-3 bg-white/5 border border-white/10 rounded-xl text-white font-medium flex items-center space-x-2 hover:bg-gold/20 hover:text-black hover:border-gold/30 transition-colors text-sm sm:text-base"
            >
              <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">Önizleme</span>
            </motion.button>
            <motion.button
              onClick={handleSave}
              disabled={isSaving}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-gold to-yellow-500 hover:from-yellow-400 hover:to-gold rounded-xl text-black font-semibold flex items-center space-x-2 disabled:opacity-50 text-sm sm:text-base"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                  <span>Kaydediliyor...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Kaydet</span>
                </>
              )}
            </motion.button>
          </div>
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
                SEO ayarları başarıyla kaydedildi!
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SEO Score Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-6 lg:mb-8 p-4 sm:p-6 ${
            isDark
              ? "bg-gray-900/50 border border-gold/20"
              : "bg-white/80 border border-amber-200 shadow-lg"
          } backdrop-blur-xl rounded-2xl`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-gold/20 to-gold/5 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-gold" />
              </div>
              <div>
                <h3
                  className={`text-lg sm:text-xl font-bold ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                >
                  Genel SEO Puanı
                </h3>
                <p
                  className={`${
                    isDark ? "text-gray-300" : "text-gray-600"
                  } text-sm`}
                >
                  Sitenizin SEO performansı
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4 sm:space-x-6 w-full sm:w-auto justify-between sm:justify-end">
              <div className="text-center">
                <div
                  className={`text-3xl sm:text-4xl font-bold ${
                    seoScore >= 80
                      ? "text-green-400"
                      : seoScore >= 60
                      ? "text-yellow-400"
                      : "text-red-400"
                  }`}
                >
                  {seoScore}%
                </div>
                <p className="text-gray-400 text-sm">Puan</p>
              </div>
              <div className="w-24 h-24 sm:w-32 sm:h-32 relative">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="50%"
                    cy="50%"
                    r="40%"
                    fill="none"
                    stroke="#1f2937"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50%"
                    cy="50%"
                    r="40%"
                    fill="none"
                    stroke={
                      seoScore >= 80
                        ? "#22c55e"
                        : seoScore >= 60
                        ? "#eab308"
                        : "#ef4444"
                    }
                    strokeWidth="8"
                    strokeDasharray={`${seoScore * 3.52} 352`}
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </motion.div>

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
                className={`flex items-center space-x-2 px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-medium transition-all text-sm sm:text-base ${
                  activeTab === tab.id
                    ? "bg-gradient-to-r from-gold/20 to-yellow-500/20 text-gold border border-gold/30"
                    : "bg-gray-900/50 text-gray-300 border border-white/10 hover:bg-gold/20 hover:text-black hover:border-gold/30"
                }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>{tab.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Pages SEO Tab */}
        {activeTab === "pages" && (
          <div className="grid lg:grid-cols-3 gap-4 lg:gap-8">
            {/* Page List */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1"
            >
              <div className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl font-bold text-white mb-4 flex items-center space-x-2">
                  <Globe className="w-5 h-5 text-gold" />
                  <span>Sayfalar</span>
                </h2>
                <div className="space-y-2">
                  {pages.map((page) => {
                    const score = calculateSeoScore(page.seo);
                    return (
                      <motion.button
                        key={page.id}
                        onClick={() => setSelectedPage(page)}
                        whileHover={{ x: 5 }}
                        className={`w-full p-3 sm:p-4 rounded-xl text-left transition-all ${
                          selectedPage?.id === page.id
                            ? "bg-gold/20 border border-gold/30"
                            : "bg-black/30 border border-white/5 hover:border-gold/20"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="min-w-0">
                            <p className="font-medium text-white truncate">
                              {page.name}
                            </p>
                            <p className="text-sm text-gray-400 truncate">
                              {page.path}
                            </p>
                          </div>
                          <div
                            className={`px-2 py-1 rounded-lg text-xs font-medium flex-shrink-0 ml-2 ${
                              score >= 80
                                ? "bg-green-500/20 text-green-400"
                                : score >= 60
                                ? "bg-yellow-500/20 text-yellow-400"
                                : "bg-red-500/20 text-red-400"
                            }`}
                          >
                            {score}%
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>

            {/* Page SEO Editor */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-2"
            >
              {selectedPage ? (
                <div className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-4 sm:p-6">
                  <h2 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6 flex items-center space-x-2">
                    <Search className="w-5 h-5 text-gold" />
                    <span className="truncate">
                      {selectedPage.name} - SEO Ayarları
                    </span>
                  </h2>

                  <div className="space-y-4 sm:space-y-6">
                    {/* Meta Title */}
                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-2">
                        Meta Başlık{" "}
                        <span className="text-gray-400">
                          ({selectedPage.seo.title.length}/60)
                        </span>
                      </label>
                      <input
                        type="text"
                        value={selectedPage.seo.title}
                        onChange={(e) =>
                          updatePageSeo(
                            selectedPage.id,
                            "title",
                            e.target.value
                          )
                        }
                        className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-gold/50"
                        placeholder="Sayfa başlığı..."
                      />
                      {selectedPage.seo.title.length > 60 && (
                        <p className="mt-1 text-xs text-yellow-400 flex items-center space-x-1">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Başlık çok uzun, 60 karakteri geçmemeli</span>
                        </p>
                      )}
                    </div>

                    {/* Meta Description */}
                    <div>
                      <label className="block text-sm font-medium text-gray-200 mb-2">
                        Meta Açıklama{" "}
                        <span className="text-gray-400">
                          ({selectedPage.seo.description.length}/160)
                        </span>
                      </label>
                      <textarea
                        value={selectedPage.seo.description}
                        onChange={(e) =>
                          updatePageSeo(
                            selectedPage.id,
                            "description",
                            e.target.value
                          )
                        }
                        rows={3}
                        className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-gold/50 resize-none"
                        placeholder="Sayfa açıklaması..."
                      />
                      {selectedPage.seo.description.length > 160 && (
                        <p className="mt-1 text-xs text-yellow-400 flex items-center space-x-1">
                          <AlertTriangle className="w-3 h-3" />
                          <span>
                            Açıklama çok uzun, 160 karakteri geçmemeli
                          </span>
                        </p>
                      )}
                    </div>

                    {/* Keywords */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Anahtar Kelimeler
                      </label>
                      <input
                        type="text"
                        value={selectedPage.seo.keywords}
                        onChange={(e) =>
                          updatePageSeo(
                            selectedPage.id,
                            "keywords",
                            e.target.value
                          )
                        }
                        className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-gold/50"
                        placeholder="anahtar, kelimeler, virgülle, ayrılmış"
                      />
                    </div>

                    {/* Canonical URL */}
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Canonical URL
                      </label>
                      <div className="flex items-center space-x-2">
                        <Link2 className="w-5 h-5 text-gray-500" />
                        <input
                          type="text"
                          value={selectedPage.seo.canonical}
                          onChange={(e) =>
                            updatePageSeo(
                              selectedPage.id,
                              "canonical",
                              e.target.value
                            )
                          }
                          className="flex-1 px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-gold/50"
                          placeholder="https://baskar.com/sayfa"
                        />
                      </div>
                    </div>

                    {/* Open Graph */}
                    <div className="border-t border-white/10 pt-6">
                      <h3 className="text-lg font-semibold text-white mb-4">
                        Open Graph (Sosyal Medya)
                      </h3>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            OG Başlık
                          </label>
                          <input
                            type="text"
                            value={selectedPage.seo.ogTitle}
                            onChange={(e) =>
                              updatePageSeo(
                                selectedPage.id,
                                "ogTitle",
                                e.target.value
                              )
                            }
                            className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-gold/50"
                            placeholder="Sosyal medya başlığı..."
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            OG Açıklama
                          </label>
                          <textarea
                            value={selectedPage.seo.ogDescription}
                            onChange={(e) =>
                              updatePageSeo(
                                selectedPage.id,
                                "ogDescription",
                                e.target.value
                              )
                            }
                            rows={2}
                            className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-gold/50 resize-none"
                            placeholder="Sosyal medya açıklaması..."
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-300 mb-2">
                            OG Görsel URL
                          </label>
                          <div className="flex items-center space-x-2">
                            <Image className="w-5 h-5 text-gray-500" />
                            <input
                              type="text"
                              value={selectedPage.seo.ogImage}
                              onChange={(e) =>
                                updatePageSeo(
                                  selectedPage.id,
                                  "ogImage",
                                  e.target.value
                                )
                              }
                              className="flex-1 px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-gold/50"
                              placeholder="https://example.com/image.jpg"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Preview */}
                    <div className="border-t border-white/10 pt-4 sm:pt-6">
                      <h3 className="text-base sm:text-lg font-semibold text-white mb-4">
                        Google Önizleme
                      </h3>
                      <div className="p-3 sm:p-4 bg-white rounded-xl overflow-hidden">
                        <p className="text-blue-600 text-base sm:text-lg hover:underline cursor-pointer truncate">
                          {selectedPage.seo.title || "Sayfa Başlığı"}
                        </p>
                        <p className="text-green-700 text-xs sm:text-sm truncate">
                          {selectedPage.seo.canonical || "https://baskar.com"}
                        </p>
                        <p className="text-gray-600 text-xs sm:text-sm mt-1 line-clamp-2">
                          {selectedPage.seo.description ||
                            "Sayfa açıklaması burada görünecek..."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-6 sm:p-12 text-center">
                  <Search className="w-12 h-12 sm:w-16 sm:h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-lg sm:text-xl font-medium text-gray-300 mb-2">
                    Sayfa Seçin
                  </h3>
                  <p className="text-gray-400 text-sm sm:text-base">
                    SEO ayarlarını düzenlemek için sol taraftan bir sayfa seçin
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* General SEO Tab */}
        {activeTab === "general" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-4 sm:p-6"
          >
            <h2 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-6 flex items-center space-x-2">
              <Settings className="w-5 h-5 text-gold" />
              <span>Genel SEO Ayarları</span>
            </h2>

            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Site Adı
                </label>
                <input
                  type="text"
                  value={generalSeo.siteName}
                  onChange={(e) =>
                    setGeneralSeo({ ...generalSeo, siteName: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Site URL
                </label>
                <input
                  type="text"
                  value={generalSeo.siteUrl}
                  onChange={(e) =>
                    setGeneralSeo({ ...generalSeo, siteUrl: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Varsayılan Dil
                </label>
                <select
                  value={generalSeo.defaultLanguage}
                  onChange={(e) =>
                    setGeneralSeo({
                      ...generalSeo,
                      defaultLanguage: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                >
                  <option value="tr">Türkçe</option>
                  <option value="en">English</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Robots
                </label>
                <select
                  value={generalSeo.robots}
                  onChange={(e) =>
                    setGeneralSeo({ ...generalSeo, robots: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white focus:outline-none focus:border-gold/50"
                >
                  <option value="index, follow">index, follow</option>
                  <option value="noindex, follow">noindex, follow</option>
                  <option value="index, nofollow">index, nofollow</option>
                  <option value="noindex, nofollow">noindex, nofollow</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Google Verification
                </label>
                <input
                  type="text"
                  value={generalSeo.googleVerification}
                  onChange={(e) =>
                    setGeneralSeo({
                      ...generalSeo,
                      googleVerification: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-gold/50"
                  placeholder="Google doğrulama kodu"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Bing Verification
                </label>
                <input
                  type="text"
                  value={generalSeo.bingVerification}
                  onChange={(e) =>
                    setGeneralSeo({
                      ...generalSeo,
                      bingVerification: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-gold/50"
                  placeholder="Bing doğrulama kodu"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Twitter Handle
                </label>
                <input
                  type="text"
                  value={generalSeo.twitterHandle}
                  onChange={(e) =>
                    setGeneralSeo({
                      ...generalSeo,
                      twitterHandle: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-gold/50"
                  placeholder="@kullaniciadi"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Facebook App ID
                </label>
                <input
                  type="text"
                  value={generalSeo.facebookAppId}
                  onChange={(e) =>
                    setGeneralSeo({
                      ...generalSeo,
                      facebookAppId: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-gold/50"
                  placeholder="Facebook App ID"
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gray-900/50 backdrop-blur-xl border border-gold/20 rounded-2xl p-6"
          >
            <h2 className="text-xl font-bold text-white mb-6 flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-gold" />
              <span>Analytics Entegrasyonları</span>
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Google Analytics 4 ID
                </label>
                <input
                  type="text"
                  value={generalSeo.googleAnalyticsId}
                  onChange={(e) =>
                    setGeneralSeo({
                      ...generalSeo,
                      googleAnalyticsId: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-gold/50"
                  placeholder="G-XXXXXXXXXX"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Google Analytics hesabınızdan ölçüm kimliğinizi girin
                </p>
              </div>

              <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                <h4 className="text-blue-400 font-medium mb-2">
                  Google Analytics Kurulum Rehberi
                </h4>
                <ol className="text-sm text-gray-300 space-y-1 list-decimal list-inside">
                  <li>analytics.google.com adresine gidin</li>
                  <li>Yeni bir özellik oluşturun veya mevcut olanı seçin</li>
                  <li>
                    Yönetici {">"} Veri Akışları {">"} Web bölümüne gidin
                  </li>
                  <li>G- ile başlayan Ölçüm Kimliğini kopyalayın</li>
                  <li>Yukarıdaki alana yapıştırın</li>
                </ol>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-4 bg-black/30 rounded-xl border border-white/10">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
                      <BarChart3 className="w-5 h-5 text-orange-400" />
                    </div>
                    <span className="text-white font-medium">
                      Google Analytics
                    </span>
                  </div>
                  <p
                    className={`text-sm ${
                      generalSeo.googleAnalyticsId
                        ? "text-green-400"
                        : "text-gray-400"
                    }`}
                  >
                    {generalSeo.googleAnalyticsId ? "Bağlı" : "Bağlı değil"}
                  </p>
                </div>

                <div className="p-4 bg-black/30 rounded-xl border border-white/10">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                      <Search className="w-5 h-5 text-blue-400" />
                    </div>
                    <span className="text-white font-medium">
                      Google Search Console
                    </span>
                  </div>
                  <p
                    className={`text-sm ${
                      generalSeo.googleVerification
                        ? "text-green-400"
                        : "text-gray-400"
                    }`}
                  >
                    {generalSeo.googleVerification
                      ? "Doğrulandı"
                      : "Doğrulanmadı"}
                  </p>
                </div>

                <div className="p-4 bg-black/30 rounded-xl border border-white/10 sm:col-span-2 lg:col-span-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                      <Globe className="w-5 h-5 text-cyan-400" />
                    </div>
                    <span className="text-white font-medium">
                      Bing Webmaster
                    </span>
                  </div>
                  <p
                    className={`text-sm ${
                      generalSeo.bingVerification
                        ? "text-green-400"
                        : "text-gray-400"
                    }`}
                  >
                    {generalSeo.bingVerification
                      ? "Doğrulandı"
                      : "Doğrulanmadı"}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
