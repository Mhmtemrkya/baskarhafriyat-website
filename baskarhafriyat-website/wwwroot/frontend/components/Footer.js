"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone,
  Mail,
  MapPin,
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
  ArrowUpRight,
  X,
} from "lucide-react";

export default function Footer() {
  const [footerSettings, setFooterSettings] = useState(null);
  const [quickLinks, setQuickLinks] = useState([]);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  useEffect(() => {
    const fetchFooterData = async () => {
      try {
        const [settingsRes, linksRes] = await Promise.all([
          fetch("/api/footer/settings"),
          fetch("/api/footer/quick-links")
        ]);

        if (settingsRes.ok) {
          const data = await settingsRes.json();
          setFooterSettings(data);
        }

        if (linksRes.ok) {
          const data = await linksRes.json();
          setQuickLinks(data || []);
        }
      } catch (err) {
        console.error("Footer data fetch error:", err);
      }
    };

    fetchFooterData();
  }, []);

  useEffect(() => {
    if (showPrivacyModal || showTermsModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [showPrivacyModal, showTermsModal]);

  return (
    <footer className="relative bg-black border-t border-gold/20 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gold rounded-full blur-3xl animate-pulse-gold"></div>
        <div
          className="absolute bottom-0 right-0 w-96 h-96 bg-gold rounded-full blur-3xl animate-pulse-gold"
          style={{ animationDelay: "1s" }}
        ></div>
      </div>

      <div className="relative container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Company Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center space-x-3 mb-6">
              <img
                src="https://customer-assets.emergentagent.com/job_0e9cc432-6468-480a-8ec5-24014712d8b7/artifacts/mhbq0w1u_Logo%20-%20D%C3%BCzenlendi.png"
                alt="BAŞ & KAR Logo"
                className="w-40 h-40 object-contain drop-shadow-[0_0_35px_rgba(212,175,55,0.5)]"
              />
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Profesyonel iş makinası kiralama hizmetleri ile projelerinize güç
              katıyoruz. 15 yıllık tecrübemizle yanınızdayız.
            </p>
            {/* Social Media */}
            <div className="flex items-center space-x-3">
              {[Facebook, Instagram, Twitter, Linkedin, Youtube].map(
                (Icon, index) => (
                  <motion.a
                    key={index}
                    href="#"
                    whileHover={{ scale: 1.2, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-10 h-10 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-black transition-all duration-300"
                  >
                    <Icon size={16} />
                  </motion.a>
                )
              )}
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h4 className="text-lg font-bold text-gold mb-6">Hızlı Erişim</h4>
            <ul className="space-y-3">
              {quickLinks.map((item, index) => (
                <li key={item.id || index}>
                  <Link
                    href={item.href}
                    className="text-gray-400 hover:text-gold transition-colors duration-300 text-sm flex items-center group"
                  >
                    <span className="w-0 h-0.5 bg-gold group-hover:w-4 transition-all duration-300 mr-0 group-hover:mr-2"></span>
                    {item.label}
                    <ArrowUpRight className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Services */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h4 className="text-lg font-bold text-gold mb-6">Hizmetlerimiz</h4>
            <ul className="space-y-3">
              {[
                "Ekskavatör Kiralama",
                "Dozer Kiralama",
                "Greyder Kiralama",
                "Yükleyici Kiralama",
                "Nakliye Hizmeti",
              ].map((item, index) => (
                <li
                  key={index}
                  className="text-gray-400 text-sm flex items-center"
                >
                  <span className="w-1.5 h-1.5 bg-gold rounded-full mr-2"></span>
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h4 className="text-lg font-bold text-gold mb-6">İletişim</h4>
            <ul className="space-y-4">
              <li>
                <a
                  href="tel:+905551234567"
                  className="flex items-start space-x-3 text-gray-400 text-sm group hover:text-gold transition-colors"
                >
                  <Phone size={18} className="text-gold mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold">+90 555 123 45 67</p>
                    <p className="text-xs text-gray-500">7/24 Destek</p>
                  </div>
                </a>
              </li>
              <li>
                <a
                  href="mailto:info@baskar.com"
                  className="flex items-start space-x-3 text-gray-400 text-sm group hover:text-gold transition-colors"
                >
                  <Mail size={18} className="text-gold mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold">info@baskar.com</p>
                    <p className="text-xs text-gray-500">E-posta</p>
                  </div>
                </a>
              </li>
              <li className="flex items-start space-x-3 text-gray-400 text-sm">
                <MapPin size={18} className="text-gold mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold">İstanbul, Türkiye</p>
                  <p className="text-xs text-gray-500">Merkez Ofis</p>
                </div>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Bottom Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 pt-8 border-t border-gold/20"
        >
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <p className="text-gray-500 text-sm">
              © 2025 <span className="text-gold font-semibold">BAŞ & KAR</span>.
              Tüm hakları saklıdır.
            </p>
            <div className="flex items-center space-x-6 text-sm text-gray-500">
              <button
                onClick={() => setShowPrivacyModal(true)}
                className="hover:text-gold transition-colors"
              >
                Gizlilik Politikası
              </button>
              <button
                onClick={() => setShowTermsModal(true)}
                className="hover:text-gold transition-colors"
              >
                Kullanım Şartları
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Privacy Policy Modal */}
      <AnimatePresence>
        {showPrivacyModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={() => setShowPrivacyModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-3xl bg-gray-900 border border-gold/20 rounded-2xl p-6 md:p-8 max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl md:text-3xl font-bold text-gold">
                  Gizlilik Politikası
                </h2>
                <button
                  onClick={() => setShowPrivacyModal(false)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>
              <div
                className="prose prose-invert prose-gold max-w-none text-gray-300"
                dangerouslySetInnerHTML={{
                  __html: footerSettings?.privacyContent || "<p>İçerik yükleniyor...</p>",
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Terms of Use Modal */}
      <AnimatePresence>
        {showTermsModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={() => setShowTermsModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-3xl bg-gray-900 border border-gold/20 rounded-2xl p-6 md:p-8 max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl md:text-3xl font-bold text-gold">
                  Kullanım Şartları
                </h2>
                <button
                  onClick={() => setShowTermsModal(false)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>
              <div
                className="prose prose-invert prose-gold max-w-none text-gray-300"
                dangerouslySetInnerHTML={{
                  __html: footerSettings?.termsContent || "<p>İçerik yükleniyor...</p>",
                }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </footer>
  );
}
