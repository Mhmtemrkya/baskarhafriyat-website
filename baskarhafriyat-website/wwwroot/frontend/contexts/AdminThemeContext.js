"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { apiFetch } from "@/lib/adminApiFetch";

const AdminThemeContext = createContext();

export function AdminThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(true);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [loadingScreenEnabled, setLoadingScreenEnabled] = useState(true);
  const [primaryColor, setPrimaryColor] = useState("#D4AF37");
  const [secondaryColor, setSecondaryColor] = useState("#1a1a1a");
  const [accentColor, setAccentColor] = useState("#F5E6A3");
  const [fontFamily, setFontFamily] = useState("Inter");

  // Load theme from API on mount
  useEffect(() => {
    const loadThemeSettings = async () => {
      try {
        // First try localStorage for quick initial load
        const savedTheme = localStorage.getItem("adminTheme");
        if (savedTheme) {
          setIsDark(savedTheme === "dark");
        }

        // Then fetch from API for actual settings
        const res = await apiFetch("/api/settings/theme");
        if (res.ok) {
          const data = await res.json();
          if (data) {
            setIsDark(data.darkMode ?? true);
            setAnimationsEnabled(data.animationsEnabled ?? true);
            setLoadingScreenEnabled(data.loadingScreenEnabled ?? true);
            setPrimaryColor(data.primaryColor || "#D4AF37");
            setSecondaryColor(data.secondaryColor || "#1a1a1a");
            setAccentColor(data.accentColor || "#F5E6A3");
            setFontFamily(data.fontFamily || "Inter");
            // Sync localStorage with API
            localStorage.setItem(
              "adminTheme",
              data.darkMode ? "dark" : "light"
            );
          }
        }
      } catch (err) {
        console.error("Failed to load theme settings:", err);
      }
    };

    loadThemeSettings();
  }, []);

  // Save theme to localStorage and apply to document
  useEffect(() => {
    localStorage.setItem("adminTheme", isDark ? "dark" : "light");

    // Apply theme class to document
    if (isDark) {
      document.documentElement.classList.add("admin-dark");
      document.documentElement.classList.remove("admin-light");
    } else {
      document.documentElement.classList.add("admin-light");
      document.documentElement.classList.remove("admin-dark");
    }
  }, [isDark]);

  // Apply CSS variables for colors
  useEffect(() => {
    document.documentElement.style.setProperty("--primary-color", primaryColor);
    document.documentElement.style.setProperty(
      "--secondary-color",
      secondaryColor
    );
    document.documentElement.style.setProperty("--accent-color", accentColor);
    document.documentElement.style.setProperty("--font-family", fontFamily);
  }, [primaryColor, secondaryColor, accentColor, fontFamily]);

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  // Update all theme settings at once (called from settings page)
  const updateThemeSettings = useCallback((settings) => {
    if (settings.darkMode !== undefined) setIsDark(settings.darkMode);
    if (settings.animationsEnabled !== undefined)
      setAnimationsEnabled(settings.animationsEnabled);
    if (settings.loadingScreenEnabled !== undefined)
      setLoadingScreenEnabled(settings.loadingScreenEnabled);
    if (settings.primaryColor) setPrimaryColor(settings.primaryColor);
    if (settings.secondaryColor) setSecondaryColor(settings.secondaryColor);
    if (settings.accentColor) setAccentColor(settings.accentColor);
    if (settings.fontFamily) setFontFamily(settings.fontFamily);
  }, []);

  return (
    <AdminThemeContext.Provider
      value={{
        isDark,
        toggleTheme,
        setIsDark,
        animationsEnabled,
        setAnimationsEnabled,
        loadingScreenEnabled,
        setLoadingScreenEnabled,
        primaryColor,
        setPrimaryColor,
        secondaryColor,
        setSecondaryColor,
        accentColor,
        setAccentColor,
        fontFamily,
        setFontFamily,
        updateThemeSettings,
      }}
    >
      {children}
    </AdminThemeContext.Provider>
  );
}

export function useAdminTheme() {
  const context = useContext(AdminThemeContext);
  if (!context) {
    throw new Error("useAdminTheme must be used within an AdminThemeProvider");
  }
  return context;
}
