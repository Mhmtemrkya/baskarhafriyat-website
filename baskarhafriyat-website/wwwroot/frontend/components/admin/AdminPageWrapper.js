"use client";

import { useAdminTheme } from "@/contexts/AdminThemeContext";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminPageWrapper({ children }) {
  const { isDark } = useAdminTheme();

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark
          ? "bg-gradient-to-br from-gray-900 via-black to-gray-900"
          : "bg-gradient-to-br from-gray-100 via-white to-gray-100"
      }`}
    >
      <AdminSidebar />
      {children}
    </div>
  );
}

// Export reusable theme-aware components
export function AdminCard({ children, className = "", ...props }) {
  const { isDark } = useAdminTheme();
  return (
    <div
      className={`backdrop-blur-xl rounded-2xl transition-colors ${
        isDark
          ? "bg-gray-900/50 border border-gold/20"
          : "bg-white/80 border border-amber-200 shadow-lg"
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function AdminTitle({ children, className = "" }) {
  const { isDark } = useAdminTheme();
  return (
    <span className={`${isDark ? "text-gold" : "text-amber-600"} ${className}`}>
      {children}
    </span>
  );
}

export function AdminText({ children, className = "", muted = false }) {
  const { isDark } = useAdminTheme();

  if (muted) {
    return (
      <span
        className={`${isDark ? "text-gray-400" : "text-gray-500"} ${className}`}
      >
        {children}
      </span>
    );
  }

  return (
    <span className={`${isDark ? "text-white" : "text-gray-900"} ${className}`}>
      {children}
    </span>
  );
}

export function AdminButton({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  const { isDark } = useAdminTheme();

  const variants = {
    primary:
      "bg-gradient-to-r from-gold to-yellow-500 hover:from-yellow-400 hover:to-gold text-black font-bold",
    secondary: isDark
      ? "bg-white/5 border border-white/10 text-white hover:bg-gold/20 hover:text-black hover:border-gold/30"
      : "bg-gray-100 border border-gray-200 text-gray-900 hover:bg-amber-100 hover:border-amber-300",
    danger:
      "bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20",
  };

  return (
    <button
      className={`px-4 py-2 rounded-xl font-medium transition-all ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function AdminInput({ className = "", ...props }) {
  const { isDark } = useAdminTheme();
  return (
    <input
      className={`w-full px-4 py-3 rounded-xl transition-colors focus:outline-none focus:ring-2 ${
        isDark
          ? "bg-black/30 border border-white/10 text-white focus:border-gold/50 focus:ring-gold/20 placeholder-gray-500"
          : "bg-white border border-gray-200 text-gray-900 focus:border-amber-400 focus:ring-amber-200 placeholder-gray-400"
      } ${className}`}
      {...props}
    />
  );
}

export function AdminTextarea({ className = "", ...props }) {
  const { isDark } = useAdminTheme();
  return (
    <textarea
      className={`w-full px-4 py-3 rounded-xl resize-none transition-colors focus:outline-none focus:ring-2 ${
        isDark
          ? "bg-black/30 border border-white/10 text-white focus:border-gold/50 focus:ring-gold/20 placeholder-gray-500"
          : "bg-white border border-gray-200 text-gray-900 focus:border-amber-400 focus:ring-amber-200 placeholder-gray-400"
      } ${className}`}
      {...props}
    />
  );
}

export function AdminLabel({ children, className = "" }) {
  const { isDark } = useAdminTheme();
  return (
    <label
      className={`block text-sm font-medium mb-2 ${
        isDark ? "text-gray-300" : "text-gray-700"
      } ${className}`}
    >
      {children}
    </label>
  );
}

export function AdminTab({ active, children, className = "", ...props }) {
  const { isDark } = useAdminTheme();
  return (
    <button
      className={`px-4 py-2 rounded-lg font-medium transition-all ${
        active
          ? isDark
            ? "bg-gold/20 text-gold border border-gold/30"
            : "bg-amber-100 text-amber-700 border border-amber-300"
          : isDark
          ? "text-gray-300 hover:text-gold hover:bg-gold/10"
          : "text-gray-600 hover:text-amber-700 hover:bg-amber-50"
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function AdminIcon({ className = "" }) {
  const { isDark } = useAdminTheme();
  return isDark ? "text-gold" : "text-amber-600";
}

// Hook to access theme
export { useAdminTheme };
