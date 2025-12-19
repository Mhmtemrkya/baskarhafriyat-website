"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAdminTheme } from "@/contexts/AdminThemeContext";
import { clearTokens, getAccessToken, apiFetch } from "@/lib/adminApiFetch";
import {
  LayoutDashboard,
  Home,
  Truck,
  Wrench,
  Users,
  MessageSquare,
  Search,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Bell,
  Moon,
  Sun,
  Menu,
  X,
  Check,
  Clock,
  AlertCircle,
  Info,
  PanelBottom,
  Trash2,
  Images,
} from "lucide-react";

const menuItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/dashboard/anasayfa", label: "Ana Sayfa", icon: Home },
  { href: "/admin/dashboard/filomuz", label: "Filomuz", icon: Truck },
  { href: "/admin/dashboard/hizmetler", label: "Hizmetler", icon: Wrench },
  { href: "/admin/dashboard/hakkimizda", label: "Hakkımızda", icon: Users },
  { href: "/admin/dashboard/galeri", label: "Galeri", icon: Images },
  { href: "/admin/dashboard/iletisim", label: "İletişim", icon: MessageSquare },
  { href: "/admin/dashboard/footer", label: "Footer", icon: PanelBottom },
  { href: "/admin/dashboard/seo", label: "SEO Ayarları", icon: Search },
  { href: "/admin/dashboard/ayarlar", label: "Genel Ayarlar", icon: Settings },
];

// Sample notifications data
const sampleNotifications = [
  {
    id: 1,
    type: "success",
    title: "Yeni mesaj",
    message: "İletişim formundan yeni bir mesaj aldınız",
    time: "5 dk önce",
    read: false,
  },
  {
    id: 2,
    type: "info",
    title: "Sistem güncellemesi",
    message: "Sistem başarıyla güncellendi",
    time: "1 saat önce",
    read: false,
  },
  {
    id: 3,
    type: "warning",
    title: "Dikkat",
    message: "SEO ayarları kontrol edilmeli",
    time: "3 saat önce",
    read: true,
  },
];

export default function AdminSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAllNotifications, setShowAllNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { isDark, toggleTheme } = useAdminTheme();
  const pathname = usePathname();
  const router = useRouter();
  const notificationRef = useRef(null);

  // Fetch notifications from API
  const fetchNotifications = useCallback(async () => {
    try {
      const res = await apiFetch("/api/notifications?take=50");
      if (res.ok) {
        const data = await res.json();
        const formattedNotifications = (data || []).map((n) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          message: n.message,
          time: formatTimeAgo(n.createdAt),
          read: n.isRead,
        }));
        setNotifications(formattedNotifications);
        setUnreadCount(formattedNotifications.filter((n) => !n.read).length);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  }, []);

  // Format time ago
  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return "Az önce";
    if (diffInSeconds < 3600)
      return `${Math.floor(diffInSeconds / 60)} dk önce`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)} saat önce`;
    if (diffInSeconds < 604800)
      return `${Math.floor(diffInSeconds / 86400)} gün önce`;
    return date.toLocaleDateString("tr-TR");
  };

  // Mark notification as read
  const markAsRead = async (id) => {
    try {
      const res = await apiFetch(`/api/notifications/${id}/read`, {
        method: "PUT",
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      const res = await apiFetch("/api/notifications/read-all", {
        method: "PUT",
      });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        setUnreadCount(0);
      }
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  // Delete notification
  const deleteNotification = async (id) => {
    try {
      const res = await apiFetch(`/api/notifications/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setNotifications((prev) => {
          const deleted = prev.find((n) => n.id === id);
          if (deleted && !deleted.read) {
            setUnreadCount((c) => Math.max(0, c - 1));
          }
          return prev.filter((n) => n.id !== id);
        });
      }
    } catch (err) {
      console.error("Failed to delete notification:", err);
    }
  };

  // Clear all notifications
  const clearAllNotifications = async () => {
    try {
      const res = await apiFetch("/api/notifications/clear-all", {
        method: "DELETE",
      });
      if (res.ok) {
        setNotifications([]);
        setUnreadCount(0);
      }
    } catch (err) {
      console.error("Failed to clear notifications:", err);
    }
  };

  // Fetch notifications on mount and every 30 seconds
  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const handleLogout = async () => {
    const accessToken = getAccessToken();
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({}),
      });
    } catch {
    } finally {
      clearTokens();
      router.replace("/admin/login");
    }
  };

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  // Close notification dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close mobile menu on resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const closeMobileMenu = () => {
    setIsMobileOpen(false);
  };

  const openMobileMenu = () => {
    setIsMobileOpen(true);
  };

  return (
    <>
      {/* Mobile Menu Button - Always visible on mobile */}
      {!isMobileOpen && (
        <button
          type="button"
          onClick={openMobileMenu}
          className="lg:hidden fixed top-4 left-4 z-[100] w-14 h-14 bg-gradient-to-br from-gold to-yellow-500 rounded-xl flex items-center justify-center text-black shadow-xl shadow-gold/30 hover:scale-105 active:scale-95 transition-transform"
        >
          <Menu size={28} strokeWidth={2.5} />
        </button>
      )}

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          onClick={closeMobileMenu}
          className={`lg:hidden fixed inset-0 backdrop-blur-sm z-[90] cursor-pointer ${
            isDark ? "bg-black/70" : "bg-gray-600/50"
          }`}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 bottom-0 z-[95] 
          transition-all duration-300
          ${
            isDark
              ? "bg-gradient-to-b from-gray-900 via-black to-gray-900 border-r border-gold/20"
              : "bg-gradient-to-b from-white via-gray-50 to-white border-r border-amber-200 shadow-xl"
          }
          ${isCollapsed ? "lg:w-20" : "lg:w-72"}
          ${
            isMobileOpen
              ? "translate-x-0 w-72"
              : "-translate-x-full lg:translate-x-0"
          }
        `}
      >
        {/* Mobile Header with Close Button */}
        <div
          className={`lg:hidden h-16 flex items-center justify-between px-4 border-b ${
            isDark
              ? "border-gold/20 bg-gray-900/80"
              : "border-amber-200 bg-white/90"
          }`}
        >
          <span className="text-gold font-bold text-lg">Menü</span>
          <button
            type="button"
            onClick={closeMobileMenu}
            className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center text-white shadow-lg hover:scale-110 active:scale-95 transition-transform"
          >
            <X size={22} strokeWidth={2.5} />
          </button>
        </div>

        {/* Logo Section */}
        <div
          className={`relative h-20 flex items-center justify-center border-b ${
            isDark ? "border-gold/20" : "border-amber-200"
          }`}
        >
          <AnimatePresence mode="wait">
            {!isCollapsed || isMobileOpen ? (
              <motion.div
                key="full"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center space-x-3"
              >
                <img
                  src="https://customer-assets.emergentagent.com/job_0e9cc432-6468-480a-8ec5-24014712d8b7/artifacts/mhbq0w1u_Logo%20-%20D%C3%BCzenlendi.png"
                  alt="Logo"
                  className="w-12 h-12 object-contain"
                />
                <div>
                  <h1
                    className={`text-xl font-bold ${
                      isDark ? "text-gold" : "text-amber-600"
                    }`}
                  >
                    BAŞ & KAR
                  </h1>
                  <p
                    className={`text-xs ${
                      isDark ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    Admin Panel
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="mini"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="w-10 h-10 bg-gradient-to-br from-gold to-yellow-600 rounded-xl flex items-center justify-center"
              >
                <span className="text-black font-bold text-lg">BK</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Collapse Button - Desktop Only - Outside logo section */}
        <motion.button
          onClick={() => setIsCollapsed(!isCollapsed)}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          className="hidden lg:flex absolute -right-5 top-24 w-10 h-10 bg-gradient-to-br from-gold to-yellow-500 rounded-full items-center justify-center text-black shadow-xl shadow-gold/50 z-[70] border-4 border-gray-900"
        >
          {isCollapsed ? (
            <ChevronRight size={20} strokeWidth={3} />
          ) : (
            <ChevronLeft size={20} strokeWidth={3} />
          )}
        </motion.button>

        {/* Navigation */}
        <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-280px)] lg:h-[calc(100vh-200px)]">
          {menuItems.map((item, index) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            const showLabel = !isCollapsed || isMobileOpen;

            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link href={item.href}>
                  <motion.div
                    whileHover={{ x: 5 }}
                    className={`relative flex items-center ${
                      !showLabel ? "justify-center" : "space-x-3"
                    } px-4 py-3 rounded-xl transition-all duration-300 group ${
                      isActive
                        ? isDark
                          ? "bg-gradient-to-r from-gold/20 to-transparent text-gold"
                          : "bg-gradient-to-r from-amber-100 to-transparent text-amber-700"
                        : isDark
                        ? "text-gray-300 hover:text-black hover:bg-gold/20"
                        : "text-gray-600 hover:text-amber-700 hover:bg-amber-100"
                    }`}
                  >
                    {/* Active Indicator */}
                    {isActive && (
                      <motion.div
                        layoutId="activeIndicator"
                        className={`absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full ${
                          isDark ? "bg-gold" : "bg-amber-500"
                        }`}
                      />
                    )}

                    <Icon
                      size={20}
                      className={
                        isActive
                          ? isDark
                            ? "text-gold"
                            : "text-amber-600"
                          : isDark
                          ? "group-hover:text-gold transition-colors"
                          : "group-hover:text-amber-600 transition-colors"
                      }
                    />

                    <AnimatePresence>
                      {showLabel && (
                        <motion.span
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: "auto" }}
                          exit={{ opacity: 0, width: 0 }}
                          className="font-medium whitespace-nowrap overflow-hidden"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>

                    {/* Tooltip for collapsed state */}
                    {isCollapsed && !isMobileOpen && (
                      <div
                        className={`absolute left-full ml-2 px-3 py-2 text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap border z-50 ${
                          isDark
                            ? "bg-gray-900 text-white border-gold/20"
                            : "bg-white text-gray-900 border-amber-200 shadow-lg"
                        }`}
                      >
                        {item.label}
                      </div>
                    )}
                  </motion.div>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div
          className={`absolute bottom-0 left-0 right-0 p-4 border-t backdrop-blur-sm ${
            isDark
              ? "border-gold/20 bg-black/50"
              : "border-amber-200 bg-white/80"
          }`}
        >
          <div
            className={`flex ${
              isCollapsed && !isMobileOpen
                ? "flex-col space-y-2"
                : "items-center justify-between"
            }`}
          >
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 ${
                isDark
                  ? "bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/30"
                  : "bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/30"
              }`}
              title={isDark ? "Gündüz Moduna Geç" : "Gece Moduna Geç"}
            >
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notifications */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative w-10 h-10 rounded-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all ${
                  isDark
                    ? "bg-white/5 border border-white/10 text-gray-300 hover:text-gold"
                    : "bg-gray-100 border border-gray-200 text-gray-600 hover:text-amber-600"
                }`}
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-medium">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown - Opens to the right */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, x: -10, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className={`absolute bottom-0 left-full ml-3 w-80 rounded-2xl shadow-2xl border overflow-hidden z-[200] ${
                      isDark
                        ? "bg-gray-900 border-gold/20"
                        : "bg-white border-gray-200"
                    }`}
                  >
                    {/* Header */}
                    <div
                      className={`p-4 border-b ${
                        isDark ? "border-gold/20" : "border-gray-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h3
                          className={`font-bold ${
                            isDark ? "text-white" : "text-gray-900"
                          }`}
                        >
                          Bildirimler
                        </h3>
                        <button
                          onClick={markAllAsRead}
                          className={`text-xs ${
                            isDark
                              ? "text-gold hover:text-yellow-400"
                              : "text-amber-600 hover:text-amber-700"
                          }`}
                        >
                          Tümünü Okundu İşaretle
                        </button>
                      </div>
                    </div>

                    {/* Notifications List - Show only 3 */}
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center">
                          <Bell
                            className={`w-12 h-12 mx-auto mb-2 ${
                              isDark ? "text-gray-600" : "text-gray-400"
                            }`}
                          />
                          <p
                            className={
                              isDark ? "text-gray-400" : "text-gray-500"
                            }
                          >
                            Bildirim bulunmuyor
                          </p>
                        </div>
                      ) : (
                        notifications.slice(0, 3).map((notification) => (
                          <div
                            key={notification.id}
                            className={`p-4 border-b last:border-b-0 cursor-pointer transition-colors ${
                              isDark
                                ? `border-gold/10 ${
                                    notification.read
                                      ? "bg-transparent"
                                      : "bg-gold/5"
                                  } hover:bg-gold/10`
                                : `border-gray-100 ${
                                    notification.read
                                      ? "bg-transparent"
                                      : "bg-amber-50"
                                  } hover:bg-amber-50`
                            }`}
                            onClick={() => markAsRead(notification.id)}
                          >
                            <div className="flex items-start space-x-3">
                              <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                  notification.type === "success"
                                    ? "bg-green-500/20 text-green-400"
                                    : notification.type === "warning"
                                    ? "bg-yellow-500/20 text-yellow-400"
                                    : "bg-blue-500/20 text-blue-400"
                                }`}
                              >
                                {notification.type === "success" ? (
                                  <Check size={16} />
                                ) : notification.type === "warning" ? (
                                  <AlertCircle size={16} />
                                ) : (
                                  <Info size={16} />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <p
                                    className={`font-medium text-sm ${
                                      isDark ? "text-white" : "text-gray-900"
                                    }`}
                                  >
                                    {notification.title}
                                  </p>
                                  {!notification.read && (
                                    <span className="w-2 h-2 bg-gold rounded-full flex-shrink-0"></span>
                                  )}
                                </div>
                                <p
                                  className={`text-xs mt-1 line-clamp-1 ${
                                    isDark ? "text-gray-400" : "text-gray-500"
                                  }`}
                                >
                                  {notification.message}
                                </p>
                                <p
                                  className={`text-xs mt-1 flex items-center ${
                                    isDark ? "text-gray-500" : "text-gray-400"
                                  }`}
                                >
                                  <Clock size={10} className="mr-1" />
                                  {notification.time}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Footer */}
                    <div
                      className={`p-3 border-t ${
                        isDark
                          ? "border-gold/20 bg-black/30"
                          : "border-gray-200 bg-gray-50"
                      }`}
                    >
                      <button
                        onClick={() => {
                          setShowNotifications(false);
                          setShowAllNotifications(true);
                        }}
                        className={`w-full py-2 text-sm font-medium rounded-xl transition-colors ${
                          isDark
                            ? "text-gold hover:bg-gold/20"
                            : "text-amber-600 hover:bg-amber-100"
                        }`}
                      >
                        Tüm Bildirimleri Gör ({notifications.length})
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Logout */}
            <button
              type="button"
              onClick={handleLogout}
              className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 hover:text-red-300 hover:bg-red-500/20 hover:scale-110 active:scale-95 transition-all"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>

      {/* All Notifications Modal */}
      <AnimatePresence>
        {showAllNotifications && (
          <>
            {/* Modal Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAllNotifications(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[300] flex items-center justify-center"
            >
              {/* Modal Content */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ type: "spring", duration: 0.5 }}
                onClick={(e) => e.stopPropagation()}
                className={`w-[95%] max-w-2xl max-h-[85vh] rounded-3xl shadow-2xl border overflow-hidden ${
                  isDark
                    ? "bg-gradient-to-br from-gray-900 via-gray-900 to-black border-gold/30"
                    : "bg-white border-gray-200"
                }`}
              >
                {/* Modal Header */}
                <div
                  className={`sticky top-0 p-6 border-b backdrop-blur-xl ${
                    isDark
                      ? "border-gold/20 bg-gray-900/90"
                      : "border-gray-200 bg-white/90"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          isDark
                            ? "bg-gold/20 text-gold"
                            : "bg-amber-100 text-amber-600"
                        }`}
                      >
                        <Bell size={24} />
                      </div>
                      <div>
                        <h2
                          className={`text-xl font-bold ${
                            isDark ? "text-white" : "text-gray-900"
                          }`}
                        >
                          Tüm Bildirimler
                        </h2>
                        <p
                          className={`text-sm ${
                            isDark ? "text-gray-400" : "text-gray-500"
                          }`}
                        >
                          {notifications.filter((n) => !n.read).length}{" "}
                          okunmamış bildirim
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() =>
                          setNotifications(
                            notifications.map((n) => ({ ...n, read: true }))
                          )
                        }
                        className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors ${
                          isDark
                            ? "text-gold hover:bg-gold/20"
                            : "text-amber-600 hover:bg-amber-100"
                        }`}
                      >
                        Tümünü Okundu İşaretle
                      </button>
                      <button
                        onClick={() => setShowAllNotifications(false)}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                          isDark
                            ? "bg-white/10 hover:bg-white/20 text-white"
                            : "bg-gray-100 hover:bg-gray-200 text-gray-600"
                        }`}
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Modal Body - Notifications List */}
                <div className="overflow-y-auto max-h-[calc(85vh-180px)]">
                  {notifications.length === 0 ? (
                    <div className="p-12 text-center">
                      <div
                        className={`w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center ${
                          isDark ? "bg-gray-800" : "bg-gray-100"
                        }`}
                      >
                        <Bell
                          className={`w-10 h-10 ${
                            isDark ? "text-gray-600" : "text-gray-400"
                          }`}
                        />
                      </div>
                      <h3
                        className={`text-lg font-medium mb-2 ${
                          isDark ? "text-white" : "text-gray-900"
                        }`}
                      >
                        Bildirim Bulunmuyor
                      </h3>
                      <p className={isDark ? "text-gray-400" : "text-gray-500"}>
                        Henüz hiç bildiriminiz yok.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-200 dark:divide-gold/10">
                      {notifications.map((notification, index) => (
                        <motion.div
                          key={notification.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className={`p-5 cursor-pointer transition-colors ${
                            isDark
                              ? `${
                                  notification.read
                                    ? "bg-transparent"
                                    : "bg-gold/5"
                                } hover:bg-gold/10 border-b border-gold/10`
                              : `${
                                  notification.read
                                    ? "bg-transparent"
                                    : "bg-amber-50"
                                } hover:bg-amber-50 border-b border-gray-100`
                          }`}
                          onClick={() => markAsRead(notification.id)}
                        >
                          <div className="flex items-start space-x-4">
                            <div
                              className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                                notification.type === "success"
                                  ? "bg-green-500/20 text-green-400"
                                  : notification.type === "warning"
                                  ? "bg-yellow-500/20 text-yellow-400"
                                  : "bg-blue-500/20 text-blue-400"
                              }`}
                            >
                              {notification.type === "success" ? (
                                <Check size={22} />
                              ) : notification.type === "warning" ? (
                                <AlertCircle size={22} />
                              ) : (
                                <Info size={22} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between">
                                <div>
                                  <p
                                    className={`font-semibold ${
                                      isDark ? "text-white" : "text-gray-900"
                                    }`}
                                  >
                                    {notification.title}
                                  </p>
                                  <p
                                    className={`text-sm mt-1 ${
                                      isDark ? "text-gray-400" : "text-gray-600"
                                    }`}
                                  >
                                    {notification.message}
                                  </p>
                                  <p
                                    className={`text-xs mt-2 flex items-center ${
                                      isDark ? "text-gray-500" : "text-gray-400"
                                    }`}
                                  >
                                    <Clock size={12} className="mr-1" />
                                    {notification.time}
                                  </p>
                                </div>
                                <div className="flex items-center space-x-2 flex-shrink-0">
                                  {!notification.read && (
                                    <span className="w-3 h-3 bg-gold rounded-full animate-pulse"></span>
                                  )}
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteNotification(notification.id);
                                    }}
                                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                                      isDark
                                        ? "hover:bg-red-500/20 text-gray-500 hover:text-red-400"
                                        : "hover:bg-red-50 text-gray-400 hover:text-red-500"
                                    }`}
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Modal Footer */}
                {notifications.length > 0 && (
                  <div
                    className={`sticky bottom-0 p-4 border-t ${
                      isDark
                        ? "border-gold/20 bg-gray-900/90 backdrop-blur-xl"
                        : "border-gray-200 bg-white/90 backdrop-blur-xl"
                    }`}
                  >
                    <button
                      onClick={clearAllNotifications}
                      className={`w-full py-3 text-sm font-medium rounded-xl transition-colors ${
                        isDark
                          ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                          : "bg-red-50 text-red-600 hover:bg-red-100"
                      }`}
                    >
                      <Trash2 size={16} className="inline mr-2" />
                      Tüm Bildirimleri Temizle
                    </button>
                  </div>
                )}
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
