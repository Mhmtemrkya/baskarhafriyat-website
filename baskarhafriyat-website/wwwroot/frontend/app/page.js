"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  Shield,
  Clock,
  Award,
  Sparkles,
  ChevronRight,
  Star,
  TrendingUp,
  Users,
  CheckCircle2,
  Play,
  Zap,
  Target,
  Eye,
  Trophy,
} from "lucide-react";
import LoadingScreen from "@/components/LoadingScreen";
import AnimatedSection from "@/components/AnimatedSection";
import Footer from "@/components/Footer";

// API base URL - production'da backend ile aynı origin
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "";

// Icon mapping
const iconMap = {
  Shield,
  Clock,
  Award,
  Star,
  Zap,
  Target,
  Users,
  CheckCircle: CheckCircle2,
  CheckCircle2,
  TrendingUp,
  Trophy,
  Eye,
  Sparkles,
};

// Sabit particle pozisyonları - hydration hatası önlemek için
const HERO_PARTICLES = [
  { left: 12, top: 18, duration: 3.5, delay: 0.2 },
  { left: 88, top: 25, duration: 4.2, delay: 1.1 },
  { left: 35, top: 72, duration: 3.8, delay: 0.6 },
  { left: 62, top: 45, duration: 4.5, delay: 1.4 },
  { left: 8, top: 85, duration: 3.2, delay: 0.9 },
  { left: 75, top: 12, duration: 4.0, delay: 0.3 },
  { left: 45, top: 58, duration: 3.6, delay: 1.7 },
  { left: 92, top: 68, duration: 4.3, delay: 0.5 },
  { left: 28, top: 32, duration: 3.9, delay: 1.2 },
  { left: 55, top: 92, duration: 4.1, delay: 0.8 },
  { left: 18, top: 48, duration: 3.4, delay: 1.5 },
  { left: 82, top: 78, duration: 4.4, delay: 0.1 },
  { left: 42, top: 15, duration: 3.7, delay: 1.8 },
  { left: 68, top: 55, duration: 4.2, delay: 0.4 },
  { left: 5, top: 65, duration: 3.3, delay: 1.0 },
  { left: 95, top: 38, duration: 4.0, delay: 0.7 },
  { left: 52, top: 82, duration: 3.5, delay: 1.3 },
  { left: 22, top: 8, duration: 4.3, delay: 0.2 },
  { left: 78, top: 95, duration: 3.8, delay: 1.6 },
  { left: 38, top: 42, duration: 4.1, delay: 0.9 },
];

// Default values for fallback
const defaultHero = {
  title1: "Projelerinize",
  title2: "Güç Katıyoruz",
  subtitle:
    "En son teknoloji hafriyat ekipmanları ve uzman ekibimizle projelerinizi zamanında ve kaliteli bir şekilde tamamlayın.",
  badge: "Profesyonel İş Makinası Kiralama",
  backgroundImage:
    "https://images.unsplash.com/photo-1628645419184-26a1f2757340",
};

const defaultFeatures = [
  {
    icon: "Shield",
    title: "Güvenilir Hizmet",
    description:
      "Profesyonel ekibimiz ve sıfır kazalı filosu ile güvenli hizmet",
  },
  {
    icon: "Clock",
    title: "7/24 Destek",
    description: "Her zaman yanınızdayız, kesintisiz destek ve hızlı çözüm",
  },
  {
    icon: "Award",
    title: "Uzman Ekip",
    description: "15 yıllık tecrübe ile sektörde lider konumdayız",
  },
];

const defaultServices = [
  { name: "Ekskavatör Kiralama", projects: "250+" },
  { name: "Dozer Kiralama", projects: "180+" },
  { name: "Greyder Kiralama", projects: "120+" },
  { name: "Yükleyici Kiralama", projects: "200+" },
];

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Dynamic data states
  const [heroData, setHeroData] = useState(defaultHero);
  const [features, setFeatures] = useState(defaultFeatures);
  const [services, setServices] = useState(defaultServices);
  const [contactSettings, setContactSettings] = useState(null);

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [heroRes, featuresRes, servicesRes, contactRes] = await Promise.all([
          fetch(`${API_BASE}/api/homepage/hero`).catch(() => null),
          fetch(`${API_BASE}/api/homepage/features`).catch(() => null),
          fetch(`${API_BASE}/api/homepage/services-preview`).catch(() => null),
          fetch(`${API_BASE}/api/contact/settings`).catch(() => null),
        ]);

        if (heroRes?.ok) {
          const data = await heroRes.json();
          if (data && data.title1) {
            setHeroData(data);
          }
        }

        if (featuresRes?.ok) {
          const data = await featuresRes.json();
          if (Array.isArray(data) && data.length > 0) {
            setFeatures(data);
          }
        }

        if (servicesRes?.ok) {
          const data = await servicesRes.json();
          if (data?.items && data.items.length > 0) {
            setServices(data.items);
          }
        }

        if (contactRes?.ok) {
          const data = await contactRes.json();
          setContactSettings(data);
        }
      } catch (error) {
        console.error("API verisi yüklenirken hata:", error);
        // Fallback to defaults - already set
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % 3);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <AnimatePresence>
        {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}
      </AnimatePresence>

      {!isLoading && (
        <main className="min-h-screen bg-black">
          {/* Hero Section with Parallax */}
          <section className="relative h-screen overflow-hidden">
            {/* Parallax Background */}
            <motion.div
              className="absolute inset-0"
              style={{
                backgroundImage: `url(${heroData.backgroundImage})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
              animate={{
                scale: 1 + mousePosition.y * 0.00005,
                x: mousePosition.x * 0.02,
              }}
              transition={{ type: "spring", stiffness: 50, damping: 20 }}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black"></div>
            </motion.div>

            {/* Animated Particles */}
            <div className="absolute inset-0 overflow-hidden">
              {HERO_PARTICLES.map((particle, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 h-1 bg-gold rounded-full"
                  style={{
                    left: `${particle.left}%`,
                    top: `${particle.top}%`,
                  }}
                  animate={{
                    y: [0, -100, 0],
                    opacity: [0, 1, 0],
                    scale: [0, 1.5, 0],
                  }}
                  transition={{
                    duration: particle.duration,
                    repeat: Infinity,
                    delay: particle.delay,
                  }}
                />
              ))}
            </div>

            {/* Hero Content */}
            <div className="relative container mx-auto px-4 h-full flex items-center">
              <div className="max-w-4xl">
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  <motion.div
                    className="inline-block mb-6"
                    animate={{ rotate: [0, 5, 0, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <span className="px-4 py-2 bg-gold/10 border border-gold/30 rounded-full text-gold text-sm font-semibold backdrop-blur-sm">
                      <Sparkles className="inline-block w-4 h-4 mr-2" />
                      {heroData.badge}
                    </span>
                  </motion.div>

                  <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                    <motion.span
                      className="block text-white"
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.8, delay: 0.4 }}
                    >
                      {heroData.title1}
                    </motion.span>
                    <motion.span
                      className="block gold-gradient-text"
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.8, delay: 0.6 }}
                    >
                      {heroData.title2}
                    </motion.span>
                  </h1>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.8 }}
                    className="text-xl text-gray-300 mb-8 leading-relaxed max-w-2xl"
                  >
                    {heroData.subtitle}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 1 }}
                    className="flex flex-wrap gap-4"
                  >
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Link
                        href="/filomuz"
                        className="group relative px-8 py-4 gold-gradient text-black font-bold rounded-lg overflow-hidden flex items-center space-x-2"
                      >
                        <span className="relative z-10">Filomuz</span>
                        <ArrowRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        <div className="absolute inset-0 bg-white/20 translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
                      </Link>
                    </motion.div>

                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Link
                        href="/iletisim"
                        className="group px-8 py-4 bg-transparent border-2 border-gold text-gold font-bold rounded-lg hover:bg-gold hover:text-black transition-all duration-300 flex items-center space-x-2"
                      >
                        <span>İletişime Geçin</span>
                        <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </motion.div>
                  </motion.div>
                </motion.div>
              </div>
            </div>

            {/* Scroll Indicator */}
            <motion.div
              className="absolute bottom-10 left-1/2 transform -translate-x-1/2"
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <div className="w-6 h-10 border-2 border-gold/50 rounded-full flex justify-center pt-2">
                <motion.div
                  className="w-1.5 h-1.5 bg-gold rounded-full"
                  animate={{ y: [0, 16, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              </div>
            </motion.div>
          </section>

          {/* Features Section */}
          <section className="relative py-24 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-900 to-black opacity-50"></div>

            <div className="relative container mx-auto px-4">
              <AnimatedSection className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6">
                  Neden <span className="gold-gradient-text">BAŞ & KAR</span>?
                </h2>
                <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                  Sektörde 15 yıllık teçrübemiz ve müşteri memnuniyeti odaklı
                  yaklaşımımızla fark yaratıyoruz.
                </p>
              </AnimatedSection>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {features.map((feature, index) => {
                  const IconComponent = iconMap[feature.icon] || Shield;
                  return (
                    <AnimatedSection
                      key={feature.id || index}
                      delay={index * 0.2}
                    >
                      <motion.div
                        whileHover={{ y: -10, scale: 1.02 }}
                        className="group relative p-8 rounded-2xl glass-effect overflow-hidden"
                      >
                        {/* Animated Background */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-br from-gold/0 to-gold/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                          animate={{
                            backgroundPosition: ["0% 0%", "100% 100%"],
                          }}
                          transition={{
                            duration: 3,
                            repeat: Infinity,
                            repeatType: "reverse",
                          }}
                        />

                        <div className="relative z-10">
                          <motion.div
                            whileHover={{ rotate: 360, scale: 1.2 }}
                            transition={{ duration: 0.6 }}
                            className="w-16 h-16 mb-6 gold-gradient rounded-xl flex items-center justify-center"
                          >
                            <IconComponent className="w-8 h-8 text-black" />
                          </motion.div>

                          <h3 className="text-xl font-bold text-gold mb-4 group-hover:gold-gradient-text transition-all duration-300">
                            {feature.title}
                          </h3>
                          <p className="text-gray-400 leading-relaxed">
                            {feature.description}
                          </p>
                        </div>

                        {/* Hover Border Effect */}
                        <div className="absolute inset-0 border-2 border-gold/0 group-hover:border-gold/30 rounded-2xl transition-all duration-300"></div>
                      </motion.div>
                    </AnimatedSection>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Services Showcase */}
          <section className="relative py-24">
            <div className="container mx-auto px-4">
              <AnimatedSection className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold mb-6">
                  <span className="gold-gradient-text">Hizmetlerimiz</span>
                </h2>
                <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                  Geniş makine parkurumuz ile her türlü hafriyat ve inşaat
                  ihtiyacınıza çözüm sunuyoruz.
                </p>
              </AnimatedSection>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {services.map((service, index) => (
                  <AnimatedSection
                    key={service.id || index}
                    delay={index * 0.1}
                  >
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="relative group cursor-pointer overflow-hidden rounded-xl"
                    >
                      <div className="aspect-square bg-gradient-to-br from-gray-900 to-black border border-gold/20 group-hover:border-gold/50 transition-all duration-300 flex flex-col items-center justify-center p-6 text-center">
                        <motion.div
                          className="absolute inset-0 bg-gold/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                          animate={{
                            backgroundPosition: ["0% 0%", "100% 100%"],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            repeatType: "reverse",
                          }}
                        />

                        <div className="relative z-10">
                          <h3 className="text-xl font-bold text-white group-hover:gold-gradient-text transition-all duration-300 mb-4">
                            {service.name}
                          </h3>
                          <div className="text-4xl font-bold gold-gradient-text mb-2">
                            {service.projects}
                          </div>
                          <p className="text-gray-400 text-sm">
                            Tamamlanan Proje
                          </p>
                        </div>

                        {/* Shine Effect */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                          initial={{ x: "-100%" }}
                          whileHover={{ x: "100%" }}
                          transition={{ duration: 0.6 }}
                        />
                      </div>
                    </motion.div>
                  </AnimatedSection>
                ))}
              </div>

              <AnimatedSection delay={0.6} className="text-center mt-12">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    href="/hizmetler"
                    className="inline-flex items-center space-x-2 px-8 py-4 gold-gradient text-black font-bold rounded-lg"
                  >
                    <span>Tüm Hizmetleri Görün</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </motion.div>
              </AnimatedSection>
            </div>
          </section>

          {/* CTA Section */}
          <section className="relative py-24 overflow-hidden">
            <motion.div
              className="absolute inset-0"
              style={{
                backgroundImage: `url(${contactSettings?.ctaBackgroundImage || heroData.backgroundImage})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundAttachment: "fixed",
              }}
            >
              <div className="absolute inset-0 bg-black/80"></div>
            </motion.div>

            <div className="relative container mx-auto px-4 text-center">
              <AnimatedSection>
                <motion.h2
                  className="text-4xl md:text-6xl font-bold mb-6"
                  animate={{ scale: [1, 1.02, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  Projeniz için{" "}
                  <span className="gold-gradient-text">
                    Hemen İletişime Geçin
                  </span>
                </motion.h2>
                <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                  Uzman ekibimiz size en uygun çözümü sunmak için hazır.
                </p>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    href="/iletisim"
                    className="inline-flex items-center space-x-2 px-10 py-5 gold-gradient text-black font-bold rounded-lg text-lg animate-glow"
                  >
                    <span>Teklif Alın</span>
                    <ArrowRight className="w-6 h-6" />
                  </Link>
                </motion.div>
              </AnimatedSection>
            </div>
          </section>

          <Footer />
        </main>
      )}
    </>
  );
}
