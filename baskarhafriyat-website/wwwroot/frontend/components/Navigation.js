"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Phone, ChevronDown, Sparkles } from "lucide-react";
import TeklifModal from "./TeklifModal";

const navLinks = [
  { href: "/", label: "Ana Sayfa" },
  { href: "/hizmetler", label: "Hizmetler" },
  { href: "/filomuz", label: "Filomuz" },
  { href: "/galeri", label: "Galeri" },
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/iletisim", label: "İletişim" },
];

export default function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isTeklifModalOpen, setIsTeklifModalOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState(null);
  const [contactSettings, setContactSettings] = useState(null);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const fetchContactSettings = async () => {
      try {
        const res = await fetch("/api/contact/settings");
        if (res.ok) {
          const data = await res.json();
          setContactSettings(data);
        }
      } catch (err) {
        console.error("Contact settings fetch error:", err);
      }
    };

    fetchContactSettings();
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${
          isScrolled ? "py-2" : "py-4"
        }`}
      >
        {/* Glassmorphism Background */}
        <motion.div
          className={`absolute inset-0 transition-all duration-500 ${
            isScrolled
              ? "bg-black/80 backdrop-blur-2xl border-b border-gold/20 shadow-2xl shadow-gold/5"
              : "bg-gradient-to-b from-black/60 via-black/40 to-transparent"
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />

        {/* Animated Gold Line */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 h-[1px]"
          style={{
            background:
              "linear-gradient(90deg, transparent, #D4AF37, #FFD700, #D4AF37, transparent)",
          }}
          animate={{
            opacity: isScrolled ? [0.3, 0.8, 0.3] : 0,
            scaleX: isScrolled ? 1 : 0,
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />

        <div className="relative container mx-auto px-4 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link href="/" className="relative group z-50">
              <motion.div
                className="flex items-center space-x-4"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                {/* Logo Container with Glow */}
                <div className="relative">
                  <motion.div className="absolute -inset-4 bg-gradient-to-r from-gold/40 via-yellow-500/40 to-gold/40 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <motion.img
                    src="https://customer-assets.emergentagent.com/job_0e9cc432-6468-480a-8ec5-24014712d8b7/artifacts/mhbq0w1u_Logo%20-%20D%C3%BCzenlendi.png"
                    alt="BAŞ & KAR Logo"
                    className="relative w-32 h-32 object-contain drop-shadow-[0_0_30px_rgba(212,175,55,0.5)]"
                    whileHover={{ rotate: [0, -5, 5, 0] }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </motion.div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center">
              {/* Navigation Links with Elegant Styling */}
              <div className="flex items-center bg-white/5 backdrop-blur-xl rounded-full px-2 py-2 border border-white/10">
                {navLinks.map((link, index) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="relative px-5 py-2.5 group"
                    onMouseEnter={() => setHoveredLink(index)}
                    onMouseLeave={() => setHoveredLink(null)}
                  >
                    {/* Active/Hover Background */}
                    {(pathname === link.href || hoveredLink === index) && (
                      <motion.div
                        layoutId="navBg"
                        className="absolute inset-0 rounded-full"
                        style={{
                          background:
                            pathname === link.href
                              ? "linear-gradient(135deg, rgba(212, 175, 55, 0.2), rgba(255, 215, 0, 0.1))"
                              : "rgba(255, 255, 255, 0.05)",
                          border:
                            pathname === link.href
                              ? "1px solid rgba(212, 175, 55, 0.3)"
                              : "none",
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 30,
                        }}
                      />
                    )}

                    <span
                      className={`relative z-10 text-sm font-medium transition-all duration-300 ${
                        pathname === link.href
                          ? "text-gold"
                          : "text-gray-300 group-hover:text-white"
                      }`}
                    >
                      {link.label}
                    </span>

                    {/* Active Indicator Dot */}
                    {pathname === link.href && (
                      <motion.div
                        className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-gold rounded-full"
                        layoutId="activeIndicator"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 500 }}
                      />
                    )}
                  </Link>
                ))}
              </div>

              {/* Right Side Actions */}
              <div className="flex items-center ml-6 space-x-4">
                {/* Phone Button */}
                {contactSettings?.emergencyPhone && (
                  <motion.a
                    href={`tel:${contactSettings.emergencyPhone.replace(/\s/g, '')}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center space-x-2 px-4 py-2.5 rounded-full border border-gold/30 bg-gold/5 hover:bg-gold/10 transition-all duration-300 group"
                  >
                    <motion.div
                      animate={{ rotate: [0, 15, -15, 0] }}
                      transition={{
                        duration: 0.5,
                        repeat: Infinity,
                        repeatDelay: 3,
                      }}
                    >
                      <Phone className="w-4 h-4 text-gold" />
                    </motion.div>
                    <span className="text-sm text-gold font-medium hidden xl:inline">
                      {contactSettings.emergencyPhone.replace('+90', '').trim()}
                    </span>
                  </motion.a>
                )}

                {/* CTA Button */}
                <motion.button
                  onClick={() => setIsTeklifModalOpen(true)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative group overflow-hidden"
                >
                  {/* Button Glow */}
                  <motion.div
                    className="absolute -inset-1 bg-gradient-to-r from-gold via-yellow-500 to-gold rounded-full blur-lg opacity-50 group-hover:opacity-75 transition-opacity"
                    animate={{
                      scale: [1, 1.1, 1],
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />

                  <div className="relative px-6 py-2.5 bg-gradient-to-r from-gold via-yellow-500 to-gold rounded-full">
                    <span className="flex items-center space-x-2 text-black font-bold text-sm">
                      <Sparkles className="w-4 h-4" />
                      <span>Teklif Al</span>
                    </span>

                    {/* Shine Effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent rounded-full"
                      animate={{ x: ["-100%", "100%"] }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        repeatDelay: 1,
                      }}
                    />
                  </div>
                </motion.button>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <motion.button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              whileTap={{ scale: 0.9 }}
              className="lg:hidden relative z-50 w-12 h-12 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center"
            >
              <AnimatePresence mode="wait">
                {isMobileMenuOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <X size={24} className="text-gold" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Menu size={24} className="text-gold" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 lg:hidden"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/95 backdrop-blur-3xl"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <motion.div
                className="absolute top-20 left-10 w-64 h-64 bg-gold/10 rounded-full blur-3xl"
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 4, repeat: Infinity }}
              />
              <motion.div
                className="absolute bottom-40 right-10 w-96 h-96 bg-gold/10 rounded-full blur-3xl"
                animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
                transition={{ duration: 5, repeat: Infinity }}
              />
            </div>

            {/* Menu Content */}
            <div className="relative h-full flex flex-col items-center justify-center px-8">
              {/* Logo */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="mb-12"
              >
                <img
                  src="https://customer-assets.emergentagent.com/job_0e9cc432-6468-480a-8ec5-24014712d8b7/artifacts/mhbq0w1u_Logo%20-%20D%C3%BCzenlendi.png"
                  alt="BAŞ & KAR Logo"
                  className="w-32 h-32 object-contain drop-shadow-[0_0_30px_rgba(212,175,55,0.5)]"
                />
              </motion.div>

              {/* Navigation Links */}
              <div className="space-y-3 w-full max-w-xs mb-12">
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`block w-full px-6 py-4 rounded-2xl text-center text-lg font-semibold transition-all duration-300 ${
                        pathname === link.href
                          ? "bg-gradient-to-r from-gold/20 via-gold/30 to-gold/20 text-gold border border-gold/50 shadow-lg shadow-gold/10"
                          : "bg-white/5 text-gray-300 hover:bg-white/10 hover:text-gold border border-white/10"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
              </div>

              {/* CTA Button */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="w-full max-w-xs"
              >
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsTeklifModalOpen(true);
                  }}
                  className="w-full px-8 py-4 bg-gradient-to-r from-gold via-yellow-500 to-gold text-black text-lg font-bold rounded-2xl shadow-2xl shadow-gold/30"
                >
                  <span className="flex items-center justify-center space-x-2">
                    <Sparkles className="w-5 h-5" />
                    <span>Teklif Al</span>
                  </span>
                </button>
              </motion.div>

              {/* Contact Info */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-12 text-center"
              >
                <p className="text-gray-500 text-sm mb-2">7/24 Destek Hattı</p>
                <a
                  href="tel:+905551234567"
                  className="text-gold text-xl font-bold flex items-center justify-center space-x-2"
                >
                  <Phone className="w-5 h-5" />
                  <span>+90 555 123 45 67</span>
                </a>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Teklif Modal */}
      <TeklifModal
        isOpen={isTeklifModalOpen}
        onClose={() => setIsTeklifModalOpen(false)}
      />
    </>
  );
}
