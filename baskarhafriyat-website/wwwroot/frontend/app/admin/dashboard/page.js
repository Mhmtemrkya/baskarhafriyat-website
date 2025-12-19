"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminLoadingScreen from "@/components/admin/AdminLoadingScreen";
import { useAdminTheme } from "@/contexts/AdminThemeContext";
import {
  TrendingUp,
  Users,
  Eye,
  MessageSquare,
  ArrowUp,
  ArrowDown,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  BarChart3,
  Activity,
} from "lucide-react";

const stats = [
  {
    label: "Toplam Ziyaretçi",
    value: "12,543",
    change: "+12.5%",
    isPositive: true,
    icon: Users,
  },
  {
    label: "Sayfa Görüntüleme",
    value: "45,678",
    change: "+8.2%",
    isPositive: true,
    icon: Eye,
  },
  {
    label: "Form Gönderimi",
    value: "234",
    change: "+23.1%",
    isPositive: true,
    icon: MessageSquare,
  },
  {
    label: "Hemen Çıkma Oranı",
    value: "%32",
    change: "-5.4%",
    isPositive: true,
    icon: TrendingUp,
  },
];

const recentActivities = [
  {
    type: "form",
    message: "Yeni teklif talebi alındı",
    time: "5 dk önce",
    status: "new",
  },
  {
    type: "visit",
    message: "Filomuz sayfası ziyaret edildi",
    time: "12 dk önce",
    status: "info",
  },
  {
    type: "form",
    message: "İletişim formu dolduruldu",
    time: "25 dk önce",
    status: "new",
  },
  {
    type: "update",
    message: "Ana sayfa güncellendi",
    time: "1 saat önce",
    status: "success",
  },
  {
    type: "visit",
    message: "Hizmetler sayfası ziyaret edildi",
    time: "2 saat önce",
    status: "info",
  },
];

const quickActions = [
  {
    label: "Ana Sayfa Düzenle",
    href: "/admin/dashboard/anasayfa",
    color: "from-blue-500 to-cyan-500",
  },
  {
    label: "Filo Yönet",
    href: "/admin/dashboard/filomuz",
    color: "from-green-500 to-emerald-500",
  },
  {
    label: "SEO Ayarları",
    href: "/admin/dashboard/seo",
    color: "from-purple-500 to-pink-500",
  },
  {
    label: "Genel Ayarlar",
    href: "/admin/dashboard/ayarlar",
    color: "from-orange-500 to-red-500",
  },
];

export default function AdminDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const { isDark } = useAdminTheme();

  useEffect(() => {
    // Backend cookie guard handles auth; just show loading briefly then render.
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <AdminLoadingScreen text="Dashboard Yükleniyor" />;
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark
          ? "bg-gradient-to-br from-gray-900 via-black to-gray-900"
          : "bg-gradient-to-br from-slate-100 via-white to-slate-100"
      }`}
    >
      <AdminSidebar />

      {/* Main Content */}
      <main className="lg:ml-72 p-4 sm:p-6 lg:p-8 pt-20 lg:pt-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 lg:mb-8"
        >
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2">
            <span className={isDark ? "text-gold" : "text-amber-600"}>
              Hoş Geldiniz
            </span>
          </h1>
          <p
            className={`text-sm sm:text-base ${
              isDark ? "text-gray-300" : "text-gray-600"
            }`}
          >
            BAŞ & KAR Admin Panel - Site yönetim merkezi
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-6 lg:mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className="relative group"
              >
                <div
                  className={`absolute inset-0 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity ${
                    isDark
                      ? "bg-gradient-to-r from-gold/10 to-transparent"
                      : "bg-gradient-to-r from-amber-200/50 to-transparent"
                  }`}
                />
                <div
                  className={`relative backdrop-blur-xl rounded-2xl p-4 sm:p-6 transition-colors ${
                    isDark
                      ? "bg-gray-900/50 border border-gold/20 hover:border-gold/40"
                      : "bg-white/80 border border-amber-200 hover:border-amber-400 shadow-lg"
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center ${
                        isDark
                          ? "bg-gradient-to-br from-gold/20 to-gold/5"
                          : "bg-gradient-to-br from-amber-100 to-amber-50"
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 sm:w-6 sm:h-6 ${
                          isDark ? "text-gold" : "text-amber-600"
                        }`}
                      />
                    </div>
                    <div
                      className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${
                        stat.isPositive
                          ? "bg-green-500/20 text-green-400"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {stat.isPositive ? (
                        <ArrowUp className="w-3 h-3" />
                      ) : (
                        <ArrowDown className="w-3 h-3" />
                      )}
                      <span>{stat.change}</span>
                    </div>
                  </div>
                  <h3
                    className={`text-2xl sm:text-3xl font-bold mb-1 ${
                      isDark ? "text-white" : "text-gray-900"
                    }`}
                  >
                    {stat.value}
                  </h3>
                  <p
                    className={`text-sm ${
                      isDark ? "text-gray-300" : "text-gray-600"
                    }`}
                  >
                    {stat.label}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2"
          >
            <div
              className={`backdrop-blur-xl rounded-2xl p-4 sm:p-6 transition-colors ${
                isDark
                  ? "bg-gray-900/50 border border-gold/20"
                  : "bg-white/80 border border-amber-200 shadow-lg"
              }`}
            >
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <h2
                  className={`text-lg sm:text-xl font-bold flex items-center space-x-2 ${
                    isDark ? "text-white" : "text-gray-900"
                  }`}
                >
                  <Activity
                    className={`w-5 h-5 ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  />
                  <span>Son Aktiviteler</span>
                </h2>
                <button
                  className={`text-sm hover:underline ${
                    isDark ? "text-gold" : "text-amber-600"
                  }`}
                >
                  Tümünü Gör
                </button>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {recentActivities.map((activity, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className={`flex items-center justify-between p-3 sm:p-4 rounded-xl transition-colors ${
                      isDark
                        ? "bg-black/30 border border-white/5 hover:border-gold/20"
                        : "bg-gray-50 border border-gray-200 hover:border-amber-300"
                    }`}
                  >
                    <div className="flex items-center space-x-3 sm:space-x-4">
                      <div
                        className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          activity.status === "new"
                            ? "bg-blue-500/20 text-blue-400"
                            : activity.status === "success"
                            ? "bg-green-500/20 text-green-400"
                            : isDark
                            ? "bg-gray-500/20 text-gray-300"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {activity.status === "new" ? (
                          <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
                        ) : activity.status === "success" ? (
                          <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                        ) : (
                          <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p
                          className={`font-medium text-sm sm:text-base truncate ${
                            isDark ? "text-white" : "text-gray-900"
                          }`}
                        >
                          {activity.message}
                        </p>
                        <p
                          className={`text-xs sm:text-sm flex items-center space-x-1 ${
                            isDark ? "text-gray-400" : "text-gray-500"
                          }`}
                        >
                          <Clock className="w-3 h-3" />
                          <span>{activity.time}</span>
                        </p>
                      </div>
                    </div>
                    {activity.status === "new" && (
                      <span
                        className={`hidden sm:inline-block px-3 py-1 text-xs font-medium rounded-full flex-shrink-0 ${
                          isDark
                            ? "bg-gold/20 text-gold"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        Yeni
                      </span>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div
              className={`backdrop-blur-xl rounded-2xl p-4 sm:p-6 transition-colors ${
                isDark
                  ? "bg-gray-900/50 border border-gold/20"
                  : "bg-white/80 border border-amber-200 shadow-lg"
              }`}
            >
              <h2
                className={`text-lg sm:text-xl font-bold mb-4 sm:mb-6 flex items-center space-x-2 ${
                  isDark ? "text-white" : "text-gray-900"
                }`}
              >
                <BarChart3
                  className={`w-5 h-5 ${
                    isDark ? "text-gold" : "text-amber-600"
                  }`}
                />
                <span>Hızlı İşlemler</span>
              </h2>
              <div className="space-y-3 sm:space-y-4">
                {quickActions.map((action, index) => (
                  <motion.button
                    key={index}
                    onClick={() => router.push(action.href)}
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full p-3 sm:p-4 rounded-xl text-left group relative overflow-hidden ${
                      isDark
                        ? ""
                        : "border border-gray-200 hover:border-amber-300"
                    }`}
                  >
                    <div
                      className={`absolute inset-0 bg-gradient-to-r ${action.color} opacity-10 group-hover:opacity-20 transition-opacity`}
                    />
                    <div className="relative flex items-center justify-between">
                      <span
                        className={`font-medium transition-colors text-sm sm:text-base ${
                          isDark
                            ? "text-white group-hover:text-gold"
                            : "text-gray-900 group-hover:text-amber-600"
                        }`}
                      >
                        {action.label}
                      </span>
                      <motion.div
                        className={`transition-colors ${
                          isDark
                            ? "text-gray-300 group-hover:text-gold"
                            : "text-gray-500 group-hover:text-amber-600"
                        }`}
                        animate={{ x: [0, 5, 0] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        →
                      </motion.div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* System Status */}
            <div
              className={`mt-4 sm:mt-6 backdrop-blur-xl rounded-2xl p-4 sm:p-6 transition-colors ${
                isDark
                  ? "bg-gray-900/50 border border-gold/20"
                  : "bg-white/80 border border-amber-200 shadow-lg"
              }`}
            >
              <h2
                className={`text-lg sm:text-xl font-bold mb-4 ${
                  isDark ? "text-white" : "text-gray-900"
                }`}
              >
                Sistem Durumu
              </h2>
              <div className="space-y-3">
                {[
                  { label: "Sunucu", status: "online" },
                  { label: "Veritabanı", status: "online" },
                  { label: "API", status: "online" },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between py-2"
                  >
                    <span
                      className={isDark ? "text-gray-300" : "text-gray-600"}
                    >
                      {item.label}
                    </span>
                    <span className="flex items-center space-x-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          item.status === "online"
                            ? "bg-green-500"
                            : "bg-red-500"
                        } animate-pulse`}
                      />
                      <span
                        className={`text-sm ${
                          item.status === "online"
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {item.status === "online" ? "Çevrimiçi" : "Çevrimdışı"}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
