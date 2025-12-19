"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, User, ArrowRight, Sparkles } from "lucide-react";
import AdminLoadingScreen from "@/components/admin/AdminLoadingScreen";

export default function AdminLoginPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    // Small delay for loading screen
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    // API call
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("[Login] Response data:", data);
        // Token'ları localStorage'a kaydet (backend PascalCase döndürüyor)
        const accessToken = data.accessToken || data.AccessToken;
        const refreshToken = data.refreshToken || data.RefreshToken;
        console.log(
          "[Login] Parsed accessToken:",
          accessToken ? accessToken.substring(0, 50) + "..." : "null"
        );
        console.log(
          "[Login] Parsed refreshToken:",
          refreshToken ? refreshToken.substring(0, 20) + "..." : "null"
        );
        if (accessToken) {
          localStorage.setItem("bh_access_token", accessToken);
          console.log("[Login] Access token saved to localStorage");
        }
        if (refreshToken) {
          localStorage.setItem("bh_refresh_token", refreshToken);
          console.log("[Login] Refresh token saved to localStorage");
        }
        // Verify tokens were saved
        console.log(
          "[Login] Verification - localStorage bh_access_token:",
          localStorage.getItem("bh_access_token") ? "exists" : "missing"
        );
        // Small delay to ensure localStorage is written before navigation
        await new Promise((resolve) => setTimeout(resolve, 100));
        router.replace("/admin/dashboard");
        return;
      }

      if (response.status === 401) {
        setError("Kullanıcı adı veya şifre hatalı");
        return;
      }

      if (response.status === 429) {
        setError(
          "Çok fazla giriş denemesi yaptınız. Lütfen biraz bekleyip tekrar deneyin."
        );
        return;
      }

      if (response.status === 403) {
        setError("Bu kullanıcı admin paneline erişemez");
        return;
      }

      let payload;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      setError(payload?.error || "Giriş sırasında beklenmeyen bir hata oluştu");
    } catch (err) {
      setError("Sunucuya bağlanılamadı");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <AdminLoadingScreen text="Admin Panel Yükleniyor" />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        {/* Grid Pattern */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "linear-gradient(rgba(212, 175, 55, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(212, 175, 55, 0.2) 1px, transparent 1px)",
            backgroundSize: "100px 100px",
          }}
        />

        {/* Floating Orbs - Hidden on small screens */}
        <motion.div
          className="hidden sm:block absolute top-1/4 left-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-gold/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 50, 0],
            y: [0, 30, 0],
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="hidden sm:block absolute bottom-1/4 right-1/4 w-72 sm:w-[500px] h-72 sm:h-[500px] bg-purple-500/10 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            x: [0, -30, 0],
            y: [0, -50, 0],
          }}
          transition={{ duration: 10, repeat: Infinity }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-72 sm:w-[600px] h-72 sm:h-[600px] bg-gold/5 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 180, 360],
          }}
          transition={{ duration: 20, repeat: Infinity }}
        />
      </div>

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
        className="relative w-full max-w-md"
      >
        {/* Card Glow */}
        <div className="absolute -inset-1 bg-gradient-to-r from-gold/30 via-yellow-500/20 to-gold/30 rounded-3xl blur-xl opacity-50" />

        <div className="relative bg-gray-900/80 backdrop-blur-2xl rounded-2xl sm:rounded-3xl border border-gold/20 overflow-hidden shadow-2xl">
          {/* Header */}
          <div className="relative p-6 sm:p-8 pb-0">
            {/* Logo */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              className="relative w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-6"
            >
              <motion.img
                src="https://customer-assets.emergentagent.com/job_0e9cc432-6468-480a-8ec5-24014712d8b7/artifacts/mhbq0w1u_Logo%20-%20D%C3%BCzenlendi.png"
                alt="BAŞ & KAR Logo"
                className="w-full h-full object-contain drop-shadow-[0_0_30px_rgba(212,175,55,0.5)]"
              />
              <motion.div
                className="absolute inset-0 bg-gold/20 rounded-full blur-2xl"
                animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-center mb-6 sm:mb-8"
            >
              <h1 className="text-2xl sm:text-3xl font-bold mb-2">
                <span className="text-gold">Admin Panel</span>
              </h1>
              <p className="text-gray-300 text-sm">
                Yönetim paneline giriş yapın
              </p>
            </motion.div>
          </div>

          {/* Form */}
          <div className="p-6 sm:p-8 pt-0">
            <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
              {/* Username Input */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
              >
                <label className="block text-sm font-medium text-gold mb-2">
                  E-posta
                </label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-gold/20 to-transparent rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative flex items-center">
                    <User className="absolute left-4 w-5 h-5 text-gray-400 group-focus-within:text-gold transition-colors" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      autoComplete="username"
                      className="w-full pl-12 pr-4 py-3 sm:py-4 bg-black/50 border border-gold/20 rounded-xl text-white placeholder-gray-400 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all text-base"
                      placeholder="E-posta adresinizi girin"
                      required
                    />
                  </div>
                </div>
              </motion.div>

              {/* Password Input */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
              >
                <label className="block text-sm font-medium text-gold mb-2">
                  Şifre
                </label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-gold/20 to-transparent rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative flex items-center">
                    <Lock className="absolute left-4 w-5 h-5 text-gray-400 group-focus-within:text-gold transition-colors" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      autoComplete="current-password"
                      className="w-full pl-12 pr-12 py-3 sm:py-4 bg-black/50 border border-gold/20 rounded-xl text-white placeholder-gray-400 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/20 transition-all text-base"
                      placeholder="Şifrenizi girin"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 text-gray-400 hover:text-gold transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* Error Message */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm text-center"
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit Button */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative w-full py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg overflow-hidden group disabled:opacity-50"
                >
                  {/* Button Background */}
                  <div className="absolute inset-0 bg-gradient-to-r from-gold via-yellow-500 to-gold transition-all duration-300" />

                  {/* Shine Effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                    animate={{ x: ["-100%", "100%"] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      repeatDelay: 1,
                    }}
                  />

                  <span className="relative flex items-center justify-center space-x-2 text-black">
                    {isSubmitting ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          className="w-5 h-5 border-2 border-black border-t-transparent rounded-full"
                        />
                        <span>Giriş Yapılıyor...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        <span>Giriş Yap</span>
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </span>
                </motion.button>
              </motion.div>
            </form>

            {/* Demo Credentials */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-5 sm:mt-6 p-3 sm:p-4 bg-gold/5 border border-gold/20 rounded-xl"
            >
              <p className="text-xs text-gray-300 text-center mb-2">
                Demo Giriş Bilgileri:
              </p>
              <div className="flex flex-col sm:flex-row justify-center sm:space-x-4 space-y-1 sm:space-y-0 text-xs text-center">
                <span className="text-gold">
                  E-posta:{" "}
                  <strong className="text-white">admin@baskar.com</strong>
                </span>
                <span className="text-gold">
                  Şifre: <strong className="text-white">admin123</strong>
                </span>
              </div>
            </motion.div>
          </div>

          {/* Footer */}
          <div className="px-6 sm:px-8 pb-6 sm:pb-8">
            <p className="text-center text-xs text-gray-400">
              © 2025 BAŞ & KAR - Tüm hakları saklıdır
            </p>
          </div>
        </div>
      </motion.div>

      {/* Floating Particles - Reduced on mobile */}
      {[
        { left: 15, top: 20, duration: 4.5, delay: 0.3 },
        { left: 85, top: 35, duration: 5.2, delay: 1.2 },
        { left: 42, top: 75, duration: 4.8, delay: 0.7 },
        { left: 68, top: 15, duration: 5.5, delay: 1.5 },
        { left: 25, top: 88, duration: 4.2, delay: 0.5 },
        { left: 78, top: 55, duration: 5.0, delay: 1.8 },
        { left: 55, top: 42, duration: 4.6, delay: 0.9 },
        { left: 12, top: 65, duration: 5.3, delay: 1.1 },
        { left: 92, top: 82, duration: 4.4, delay: 0.2 },
        { left: 35, top: 28, duration: 5.1, delay: 1.6 },
      ].map((particle, i) => (
        <motion.div
          key={i}
          className="hidden sm:block absolute w-1 h-1 bg-gold/50 rounded-full"
          style={{
            left: `${particle.left}%`,
            top: `${particle.top}%`,
          }}
          animate={{
            y: [0, -100, 0],
            opacity: [0, 1, 0],
            scale: [0, 1, 0],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
          }}
        />
      ))}
    </div>
  );
}
