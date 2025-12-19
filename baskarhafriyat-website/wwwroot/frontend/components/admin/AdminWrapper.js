"use client";

import { useAdminTheme } from "@/contexts/AdminThemeContext";

export default function AdminWrapper({ children }) {
  const { isDark } = useAdminTheme();

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isDark
          ? "bg-gradient-to-br from-gray-900 via-black to-gray-900"
          : "bg-gradient-to-br from-slate-100 via-white to-slate-100"
      }`}
    >
      {children}
    </div>
  );
}

// Theme-aware card component
export function AdminCard({ children, className = "" }) {
  const { isDark } = useAdminTheme();

  return (
    <div
      className={`backdrop-blur-xl rounded-2xl transition-colors duration-300 ${
        isDark
          ? "bg-gray-900/50 border border-gold/20"
          : "bg-white/80 border border-gold/30 shadow-lg shadow-gold/5"
      } ${className}`}
    >
      {children}
    </div>
  );
}

// Theme-aware text component
export function AdminText({ children, variant = "primary", className = "" }) {
  const { isDark } = useAdminTheme();

  const variants = {
    primary: isDark ? "text-white" : "text-gray-900",
    secondary: isDark ? "text-gray-300" : "text-gray-600",
    muted: isDark ? "text-gray-400" : "text-gray-500",
  };

  return (
    <span className={`${variants[variant]} ${className}`}>{children}</span>
  );
}

// Theme-aware input component
export function AdminInput({ className = "", ...props }) {
  const { isDark } = useAdminTheme();

  return (
    <input
      className={`w-full px-4 py-3 rounded-xl transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gold/50 ${
        isDark
          ? "bg-black/50 border border-gold/20 text-white placeholder-gray-400"
          : "bg-slate-100 border border-gold/30 text-gray-900 placeholder-gray-500"
      } ${className}`}
      {...props}
    />
  );
}

// Theme-aware textarea component
export function AdminTextarea({ className = "", ...props }) {
  const { isDark } = useAdminTheme();

  return (
    <textarea
      className={`w-full px-4 py-3 rounded-xl transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-gold/50 resize-none ${
        isDark
          ? "bg-black/50 border border-gold/20 text-white placeholder-gray-400"
          : "bg-slate-100 border border-gold/30 text-gray-900 placeholder-gray-500"
      } ${className}`}
      {...props}
    />
  );
}

// Theme-aware label component
export function AdminLabel({ children, className = "" }) {
  const { isDark } = useAdminTheme();

  return (
    <label
      className={`block text-sm font-medium mb-2 ${
        isDark ? "text-gold" : "text-amber-700"
      } ${className}`}
    >
      {children}
    </label>
  );
}
