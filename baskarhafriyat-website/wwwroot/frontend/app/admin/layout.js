"use client";

import { AdminThemeProvider } from "@/contexts/AdminThemeContext";

export default function AdminLayout({ children }) {
  return (
    <AdminThemeProvider>
      <div className="admin-layout">{children}</div>
    </AdminThemeProvider>
  );
}
