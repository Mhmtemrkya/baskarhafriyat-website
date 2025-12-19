"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle,
  Wrench,
  Zap,
  Users,
  PhoneCall,
  Shield,
  Clock,
  Award,
  Star,
} from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";
import Footer from "@/components/Footer";

const API_BASE = "/api";

const iconMap = {
  Wrench: Wrench,
  Zap: Zap,
  Users: Users,
  PhoneCall: PhoneCall,
  Shield: Shield,
  Clock: Clock,
  Award: Award,
  Star: Star,
};

const defaultServices = [
  {
    id: "1",
    title: "Ekskavatör Kiralama",
    description:
      "Farklı kapasitelerde ekskavatörlerimizle her türlü hafriyat ve kazı işlerinde profesyonel hizmet.",
    features: [
      "5-40 Ton Kapasite",
      "Son Model Ekipman",
      "Uzman Operatör",
      "Akıllı Kontrol Sistemi",
    ],
    image: "https://images.unsplash.com/photo-1628645419184-26a1f2757340",
    icon: "Wrench",
  },
  {
    id: "2",
    title: "Dozer Kiralama",
    description:
      "Yüksek performanslı dozerlerimiz ile arazi düzenleme, yıkım ve toprak çalışmalarında mükemmel sonuçlar.",
    features: [
      "Güçlü Motor Kapasitesi",
      "GPS Kontrollü",
      "7/24 Servis",
      "Yakıt Verimliliği",
    ],
    image: "https://images.unsplash.com/photo-1580901369227-308f6f40bdeb",
    icon: "Zap",
  },
  {
    id: "3",
    title: "Greyder Kiralama",
    description:
      "Hassas zemin düzenleme ve yol inşaatı işleri için son teknoloji greyder ekipmanları.",
    features: [
      "Hassas Seviye Kontrol",
      "Geniş Bıçak Seçenekleri",
      "Tecrübeli Ekip",
      "Hızlı Teslimat",
    ],
    image: "https://images.unsplash.com/photo-1649807533255-bbc9c9fb7d77",
    icon: "Users",
  },
  {
    id: "4",
    title: "Yükleyici Kiralama",
    description:
      "Malzeme taşıma ve yükleme işleri için çeşitli kapasitelerde yükleyici makinaları.",
    features: [
      "Esnek Kova Seçenekleri",
      "Hızlı Çalışma",
      "Güvenlik Sertifikalı",
      "Uygun Fiyat",
    ],
    image: "https://images.unsplash.com/photo-1523848309072-c199db53f137",
    icon: "PhoneCall",
  },
];

const defaultAdditionalServices = [
  { id: "1", name: "Operatör Eğitimi" },
  { id: "2", name: "Teknik Destek" },
  { id: "3", name: "Bakım ve Onarım" },
  { id: "4", name: "Nakliye Hizmeti" },
  { id: "5", name: "Sigorta Hizmetleri" },
  { id: "6", name: "Proje Danışmanlığı" },
];

export default function HizmetlerPage() {
  const [services, setServices] = useState(defaultServices);
  const [additionalServices, setAdditionalServices] = useState(
    defaultAdditionalServices
  );
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [servicesRes, additionalRes] = await Promise.all([
          fetch(`${API_BASE}/services`),
          fetch(`${API_BASE}/services/additional`),
        ]);

        if (servicesRes.ok) {
          const data = await servicesRes.json();
          if (data && data.length > 0) {
            setServices(data);
          }
        }

        if (additionalRes.ok) {
          const data = await additionalRes.json();
          if (data && data.length > 0) {
            setAdditionalServices(data);
          }
        }
      } catch (error) {
        console.error("Hizmetler yüklenirken hata:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <main className="min-h-screen bg-black">
      {/* Hero Section */}
      <section className="relative h-[60vh] overflow-hidden">
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1523848309072-c199db53f137)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5 }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black"></div>
        </motion.div>

        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-5xl md:text-7xl font-bold mb-6">
                <span className="gold-gradient-text">Hizmetlerimiz</span>
              </h1>
              <p className="text-xl text-gray-300 leading-relaxed">
                Profesyonel ekibimiz ve modern ekipmanlarımızla her türlü
                hafriyat ihtiyacınıza çözüm sunuyoruz.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="space-y-16">
            {services.map((service, index) => {
              const IconComponent = iconMap[service.icon] || Wrench;
              return (
                <AnimatedSection key={service.id} delay={index * 0.2}>
                  <motion.div
                    className={`flex flex-col ${
                      index % 2 === 0 ? "lg:flex-row" : "lg:flex-row-reverse"
                    } gap-8 lg:gap-12 items-center`}
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Image */}
                    <div className="w-full lg:w-1/2 relative group">
                      <motion.div
                        className="relative aspect-[4/3] rounded-2xl overflow-hidden"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.4 }}
                      >
                        <img
                          src={service.image}
                          alt={service.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>

                        {/* Hover Overlay */}
                        <motion.div
                          className="absolute inset-0 bg-gold/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                          initial={{ opacity: 0 }}
                          whileHover={{ opacity: 1 }}
                        />

                        {/* Shine Effect */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                          initial={{ x: "-100%" }}
                          whileHover={{ x: "100%" }}
                          transition={{ duration: 0.8 }}
                        />
                      </motion.div>

                      {/* Floating Badge */}
                      <motion.div
                        className="absolute -top-4 -right-4 w-20 h-20 gold-gradient rounded-full flex items-center justify-center shadow-2xl"
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 20,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                      >
                        <IconComponent className="w-10 h-10 text-black" />
                      </motion.div>
                    </div>

                    {/* Content */}
                    <div className="w-full lg:w-1/2 space-y-6">
                      <div>
                        <motion.h2
                          className="text-3xl md:text-4xl font-bold mb-4 gold-gradient-text"
                          whileHover={{ scale: 1.05 }}
                          transition={{ duration: 0.2 }}
                        >
                          {service.title}
                        </motion.h2>
                        <p className="text-gray-400 text-lg leading-relaxed">
                          {service.description}
                        </p>
                      </div>

                      {/* Features */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {service.features.map((feature, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            className="flex items-center space-x-3 p-3 rounded-lg glass-effect hover:bg-gold/5 transition-all duration-300 group"
                          >
                            <CheckCircle className="w-5 h-5 text-gold flex-shrink-0 group-hover:scale-110 transition-transform" />
                            <span className="text-gray-300 group-hover:text-white transition-colors">
                              {feature}
                            </span>
                          </motion.div>
                        ))}
                      </div>

                      {/* CTA Button */}
                      <motion.div
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <button
                          onClick={() => setSelectedService(service)}
                          className="group flex items-center space-x-2 px-6 py-3 gold-gradient text-black font-bold rounded-lg overflow-hidden relative"
                        >
                          <span className="relative z-10">Detaylı Bilgi</span>
                          <ArrowRight className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                          <div className="absolute inset-0 bg-white/20 translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
                        </button>
                      </motion.div>
                    </div>
                  </motion.div>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* Additional Services */}
      <section className="py-24 bg-gradient-to-b from-black to-gray-900">
        <div className="container mx-auto px-4">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="gold-gradient-text">Ek Hizmetlerimiz</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Ana hizmetlerimizin yanı sıra sunduğumuz ek destek ve danışmanlık
              hizmetleri.
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {additionalServices.map((service, index) => (
              <AnimatedSection key={service.id || index} delay={index * 0.1}>
                <motion.div
                  whileHover={{ y: -5, scale: 1.02 }}
                  className="p-6 rounded-xl glass-effect hover:border-gold/50 border border-gold/20 transition-all duration-300 group"
                >
                  <CheckCircle className="w-8 h-8 text-gold mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="text-xl font-bold text-white group-hover:gold-gradient-text transition-all">
                    {service.name || service}
                  </h3>
                </motion.div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <AnimatedSection>
            <motion.div
              className="relative p-12 md:p-16 rounded-3xl overflow-hidden"
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.3 }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-gold/20 to-transparent"></div>
              <div className="absolute inset-0 border-2 border-gold/30 rounded-3xl"></div>

              <div className="relative text-center">
                <h2 className="text-4xl md:text-5xl font-bold mb-6">
                  Projeniz için{" "}
                  <span className="gold-gradient-text">Hemen Başlayın</span>
                </h2>
                <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                  Uzman ekibimiz size özel çözümler sunmak için hazır. Şimdi
                  iletişime geçin!
                </p>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    href="/iletisim"
                    className="inline-flex items-center space-x-2 px-10 py-5 gold-gradient text-black font-bold rounded-lg text-lg"
                  >
                    <span>İletişime Geçin</span>
                    <ArrowRight className="w-6 h-6" />
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </AnimatedSection>
        </div>
      </section>

      <Footer />
    </main>
  );
}
