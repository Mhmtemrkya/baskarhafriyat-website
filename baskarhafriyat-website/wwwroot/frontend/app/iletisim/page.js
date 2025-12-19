"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle,
  Globe,
} from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";
import Footer from "@/components/Footer";

const API_BASE = "/api";

const iconMap = {
  Phone,
  Mail,
  MapPin,
  Clock,
  Globe,
};

const defaultContactInfo = [
  {
    id: "1",
    icon: "Phone",
    title: "Telefon",
    details: ["+90 555 123 45 67", "+90 555 987 65 43"],
    link: "tel:+905551234567",
  },
  {
    id: "2",
    icon: "Mail",
    title: "E-posta",
    details: ["info@baskar.com", "destek@baskar.com"],
    link: "mailto:info@baskar.com",
  },
  {
    id: "3",
    icon: "MapPin",
    title: "Adres",
    details: ["Merkez Ofis", "İstanbul, Türkiye"],
    link: "#",
  },
  {
    id: "4",
    icon: "Clock",
    title: "Çalışma Saatleri",
    details: ["Pazartesi - Cuma: 08:00 - 18:00", "Cumartesi: 09:00 - 15:00"],
    link: "#",
  },
];

const defaultSettings = {
  heroTitle: "İletişim",
  heroSubtitle:
    "Profesyonel ekibimiz sizinle iletişime geçmek ve projelerinize en uygun çözümleri sunmak için hazır.",
  formTitle: "Teklif Alın",
  formSubtitle: "Formu doldurun, size en kısa sürede dönüş yapalım.",
  mapIframe:
    '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3009.1572759825583!2d29.034567315415147!3d41.04091397929715!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cab7e75571e4bd%3A0x1e1e0f0f0f0f0f0f!2sIstanbul%2C%20Turkey!5e0!3m2!1sen!2str!4v1620000000000!5m2!1sen!2str" width="100%" height="100%" style="border:0;" allowfullscreen="" loading="lazy"></iframe>',
  emergencyTitle: "7/24 Acil Destek",
  emergencyText:
    "Acil durumlar için 7 gün 24 saat ulaşabileceğiniz destek hattımız hizmetinizdedir.",
  emergencyPhone: "+90 555 123 45 67",
  whatsappNumber: "905551234567",
  whatsappMessage:
    "Merhaba, BAŞ & KAR hizmetleri hakkında bilgi almak istiyorum.",
  whatsappEnabled: true,
};

export default function IletisimPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [contactInfo, setContactInfo] = useState(defaultContactInfo);
  const [settings, setSettings] = useState(defaultSettings);
  const [services, setServices] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [infoRes, settingsRes, servicesRes] = await Promise.all([
          fetch(`${API_BASE}/contact/info`),
          fetch(`${API_BASE}/contact/settings`),
          fetch(`${API_BASE}/services`),
        ]);

        if (infoRes.ok) {
          const infoData = await infoRes.json();
          if (infoData && infoData.length > 0) {
            setContactInfo(infoData);
          }
        }

        if (settingsRes.ok) {
          const settingsData = await settingsRes.json();
          if (settingsData && settingsData.heroTitle) {
            setSettings(settingsData);
          }
        }

        if (servicesRes.ok) {
          const servicesData = await servicesRes.json();
          if (servicesData && servicesData.length > 0) {
            setServices(servicesData);
          }
        }
      } catch (error) {
        console.error("Veri yüklenirken hata:", error);
      }
    };

    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE}/contact/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          service: formData.service,
          message: formData.message,
        }),
      });

      if (response.ok) {
        setIsSubmitted(true);
        setTimeout(() => {
          setIsSubmitted(false);
          setFormData({
            name: "",
            email: "",
            phone: "",
            service: "",
            message: "",
          });
        }, 3000);
      } else {
        alert("Form gönderilirken bir hata oluştu. Lütfen tekrar deneyin.");
      }
    } catch (error) {
      console.error("Form gönderme hatası:", error);
      alert("Bağlantı hatası. Lütfen tekrar deneyin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getMapSrc = () => {
    if (!settings.mapIframe) return "";
    const match = settings.mapIframe.match(/src="([^"]+)"/);
    return match ? match[1] : "";
  };

  const IconComponent = ({ iconName }) => {
    const Icon = iconMap[iconName] || Phone;
    return <Icon className="w-7 h-7 text-black" />;
  };

  return (
    <main className="min-h-screen bg-black">
      {/* Hero Section */}
      <section className="relative h-[50vh] overflow-hidden">
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1610477865545-37711c53144d)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5 }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black"></div>
        </motion.div>

        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-5xl md:text-7xl font-bold mb-6">
                <span className="gold-gradient-text">{settings.heroTitle}</span>
              </h1>
              <p className="text-xl text-gray-300 leading-relaxed">
                {settings.heroSubtitle}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {contactInfo.map((info, index) => (
              <AnimatedSection key={info.id} delay={index * 0.1}>
                <motion.a
                  href={info.link || "#"}
                  whileHover={{ y: -10, scale: 1.03 }}
                  className="block h-full p-6 rounded-2xl glass-effect border border-gold/20 hover:border-gold/50 transition-all duration-300 group"
                >
                  <motion.div
                    whileHover={{ rotate: 360, scale: 1.2 }}
                    transition={{ duration: 0.6 }}
                    className="w-14 h-14 mb-4 gold-gradient rounded-xl flex items-center justify-center"
                  >
                    <IconComponent iconName={info.icon} />
                  </motion.div>
                  <h3 className="text-xl font-bold text-white group-hover:gold-gradient-text transition-all duration-300 mb-3">
                    {info.title}
                  </h3>
                  <div className="space-y-1">
                    {info.details.map((detail, idx) => (
                      <p key={idx} className="text-gray-400 text-sm">
                        {detail}
                      </p>
                    ))}
                  </div>
                </motion.a>
              </AnimatedSection>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <AnimatedSection delay={0.2}>
              <motion.div
                className="p-8 md:p-10 rounded-3xl glass-effect border border-gold/20"
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-3xl md:text-4xl font-bold mb-6 gold-gradient-text">
                  {settings.formTitle}
                </h2>
                <p className="text-gray-400 mb-8">{settings.formSubtitle}</p>

                {isSubmitted ? (
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-center py-16"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.6 }}
                      className="w-20 h-20 mx-auto mb-6 gold-gradient rounded-full flex items-center justify-center"
                    >
                      <CheckCircle className="w-10 h-10 text-black" />
                    </motion.div>
                    <h3 className="text-2xl font-bold gold-gradient-text mb-2">
                      Mesajınız Alındı!
                    </h3>
                    <p className="text-gray-400">
                      En kısa sürede size geri dönüş yapacağız.
                    </p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gold mb-2">
                        Ad Soyad *
                      </label>
                      <motion.input
                        whileFocus={{ scale: 1.02 }}
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-black/50 border border-gold/30 rounded-lg text-white focus:border-gold focus:outline-none transition-all duration-300"
                        placeholder="Adınızı ve soyadınızı girin"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-semibold text-gold mb-2">
                          E-posta *
                        </label>
                        <motion.input
                          whileFocus={{ scale: 1.02 }}
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 bg-black/50 border border-gold/30 rounded-lg text-white focus:border-gold focus:outline-none transition-all duration-300"
                          placeholder="ornek@email.com"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gold mb-2">
                          Telefon *
                        </label>
                        <motion.input
                          whileFocus={{ scale: 1.02 }}
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 bg-black/50 border border-gold/30 rounded-lg text-white focus:border-gold focus:outline-none transition-all duration-300"
                          placeholder="+90 555 123 45 67"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gold mb-2">
                        Hizmet Seçimi *
                      </label>
                      <motion.select
                        whileFocus={{ scale: 1.02 }}
                        name="service"
                        value={formData.service}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-black/50 border border-gold/30 rounded-lg text-white focus:border-gold focus:outline-none transition-all duration-300"
                      >
                        <option value="">Hizmet seçin</option>
                        {services.length > 0 ? (
                          services.map((service) => (
                            <option key={service.id} value={service.title}>
                              {service.title}
                            </option>
                          ))
                        ) : (
                          <>
                            <option value="Ekskavatör Kiralama">
                              Ekskavatör Kiralama
                            </option>
                            <option value="Dozer Kiralama">
                              Dozer Kiralama
                            </option>
                            <option value="Greyder Kiralama">
                              Greyder Kiralama
                            </option>
                            <option value="Yükleyici Kiralama">
                              Yükleyici Kiralama
                            </option>
                          </>
                        )}
                        <option value="Diğer">Diğer</option>
                      </motion.select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gold mb-2">
                        Mesajınız *
                      </label>
                      <motion.textarea
                        whileFocus={{ scale: 1.02 }}
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        className="w-full px-4 py-3 bg-black/50 border border-gold/30 rounded-lg text-white focus:border-gold focus:outline-none transition-all duration-300 resize-none"
                        placeholder="Projeniz hakkında detaylı bilgi verin..."
                      />
                    </div>

                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-full py-4 gold-gradient text-black font-bold rounded-lg text-lg flex items-center justify-center space-x-2 group overflow-hidden relative disabled:opacity-50"
                    >
                      <span className="relative z-10">
                        {isSubmitting ? "Gönderiliyor..." : "Gönder"}
                      </span>
                      <Send className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                    </motion.button>
                  </form>
                )}
              </motion.div>
            </AnimatedSection>

            {/* Map & Additional Info */}
            <AnimatedSection delay={0.4}>
              <div className="space-y-6">
                {/* Map iframe */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="relative aspect-[4/3] rounded-2xl overflow-hidden border-2 border-gold/30"
                >
                  {getMapSrc() ? (
                    <iframe
                      src={getMapSrc()}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                      className="absolute inset-0"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
                      <MapPin className="w-12 h-12 text-gold" />
                    </div>
                  )}
                  <motion.div
                    className="absolute inset-0 border-4 border-gold/0 pointer-events-none"
                    whileHover={{ borderColor: "rgba(212, 175, 55, 0.5)" }}
                    transition={{ duration: 0.3 }}
                  />
                </motion.div>

                {/* Additional CTA */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="p-8 rounded-2xl bg-gradient-to-br from-gold/20 to-transparent border-2 border-gold/30"
                >
                  <h3 className="text-2xl font-bold gold-gradient-text mb-4">
                    {settings.emergencyTitle}
                  </h3>
                  <p className="text-gray-300 mb-6">{settings.emergencyText}</p>
                  <motion.a
                    href={`tel:${settings.emergencyPhone?.replace(/\s/g, "")}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex items-center space-x-2 px-6 py-3 bg-gold text-black font-bold rounded-lg"
                  >
                    <Phone className="w-5 h-5" />
                    <span>Hemen Ara</span>
                  </motion.a>
                </motion.div>

                {/* FAQ Prompt */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="p-8 rounded-2xl glass-effect border border-gold/20"
                >
                  <h3 className="text-xl font-bold text-white mb-4">
                    Sıkça Sorulan Sorular
                  </h3>
                  <div className="space-y-3 text-gray-400">
                    <p className="flex items-start space-x-2">
                      <CheckCircle className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                      <span>Minimum kiralama süresi nedir?</span>
                    </p>
                    <p className="flex items-start space-x-2">
                      <CheckCircle className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                      <span>Operatör dahil mi?</span>
                    </p>
                    <p className="flex items-start space-x-2">
                      <CheckCircle className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                      <span>Nakliye ücreti var mı?</span>
                    </p>
                  </div>
                </motion.div>
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-b from-black to-gray-900">
        <div className="container mx-auto px-4">
          <AnimatedSection>
            <motion.div
              className="text-center max-w-3xl mx-auto"
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <h2 className="text-4xl md:text-5xl font-bold mb-6">
                Projeniz için{" "}
                <span className="gold-gradient-text">Hemen Başlayın</span>
              </h2>
              <p className="text-xl text-gray-300 mb-8">
                Uzman ekibimiz ve modern filomuzla projelerinize güç katmaya
                hazırız.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <motion.a
                  href={`tel:${settings.emergencyPhone?.replace(/\s/g, "")}`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 gold-gradient text-black font-bold rounded-lg text-lg flex items-center space-x-2"
                >
                  <Phone className="w-5 h-5" />
                  <span>Hemen Ara</span>
                </motion.a>
                <motion.a
                  href="mailto:info@baskar.com"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 bg-transparent border-2 border-gold text-gold font-bold rounded-lg text-lg hover:bg-gold hover:text-black transition-all duration-300 flex items-center space-x-2"
                >
                  <Mail className="w-5 h-5" />
                  <span>E-posta Gönder</span>
                </motion.a>
              </div>
            </motion.div>
          </AnimatedSection>
        </div>
      </section>

      {/* WhatsApp Button */}
      {settings.whatsappEnabled && settings.whatsappNumber && (
        <motion.a
          href={`https://wa.me/${
            settings.whatsappNumber
          }?text=${encodeURIComponent(settings.whatsappMessage || "")}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 right-6 z-50 w-16 h-16 bg-green-500 rounded-full flex items-center justify-center shadow-lg hover:bg-green-600 transition-colors"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <svg viewBox="0 0 24 24" className="w-8 h-8 text-white fill-current">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
        </motion.a>
      )}

      <Footer />
    </main>
  );
}
