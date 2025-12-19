"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Target, Eye, Award, Users, TrendingUp, Shield } from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";
import Footer from "@/components/Footer";

const API_BASE = "/api";

const iconMap = {
  Target: Target,
  Eye: Eye,
  Award: Award,
  Users: Users,
  TrendingUp: TrendingUp,
  Shield: Shield,
};

const defaultStory = {
  title: "Hikayemiz",
  paragraph1:
    "2010 yılında İstanbul'da küçük bir ekiple başlayan BAŞ & KAR, bugün Türkiye'nin en güvenilir hafriyat ekipmanı kiralama şirketlerinden biri haline gelmiştir.",
  paragraph2:
    "İlk günden itibaren kalite, güvenlik ve müşteri memnuniyetini ön planda tutan yaklaşımımız, bizi sektörde lider konuma taşıdı. 50'den fazla modern iş makinası ve 150 kişilik profesyonel ekibimizle, her ölçekte projeye hizmet veriyoruz.",
  paragraph3:
    "ISO sertifikalı işletmemiz, sıfır kazalı çalışma prensibiyle sektörde örnek teşkil etmektedir.",
  image: "https://images.unsplash.com/photo-1580901369227-308f6f40bdeb",
};

const defaultValues = [
  {
    icon: "Target",
    title: "Misyonumuz",
    description:
      "Müşterilerimizin projelerini en kaliteli ekipman ve profesyonel hizmetle destekleyerek sektörde standart oluşturmak.",
  },
  {
    icon: "Eye",
    title: "Vizyonumuz",
    description:
      "Türkiye'nin lider hafriyat ekipmanı kiralama şirketi olarak, uluslararası pazarda da söz sahibi olmak.",
  },
  {
    icon: "Award",
    title: "Kalite Politikamız",
    description:
      "En yüksek kalite standartlarını koruyarak, sıfır kazalı ve kesintisiz hizmet sunmak.",
  },
];

const defaultStats = [
  { icon: "Users", value: "150+", label: "Profesyonel Ekip" },
  { icon: "TrendingUp", value: "750+", label: "Tamamlanan Proje" },
  { icon: "Shield", value: "15", label: "Yıllık Tecrübe" },
];

const defaultTimeline = [
  {
    year: "2010",
    title: "Kuruluş",
    description: "İstanbul'da 5 makine ile başladık.",
  },
  {
    year: "2013",
    title: "Genişleme",
    description: "Filo sayımız 20'ye ulaştı.",
  },
  {
    year: "2017",
    title: "ISO Sertifikası",
    description: "Uluslararası kalite belgesi aldık.",
  },
  {
    year: "2020",
    title: "Dijital Dönüşüm",
    description: "Akıllı filo yönetim sistemine geçtik.",
  },
  { year: "2025", title: "Liderlik", description: "Sektörde öncü konumdayız." },
];

export default function HakkimizdaPage() {
  const [story, setStory] = useState(defaultStory);
  const [values, setValues] = useState(defaultValues);
  const [stats, setStats] = useState(defaultStats);
  const [timeline, setTimeline] = useState(defaultTimeline);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [storyRes, valuesRes, statsRes, timelineRes] = await Promise.all([
          fetch(`${API_BASE}/about/story`),
          fetch(`${API_BASE}/about/values`),
          fetch(`${API_BASE}/about/stats`),
          fetch(`${API_BASE}/about/timeline`),
        ]);

        if (storyRes.ok) {
          const data = await storyRes.json();
          if (data && data.title) setStory(data);
        }

        if (valuesRes.ok) {
          const data = await valuesRes.json();
          if (data && data.length > 0) setValues(data);
        }

        if (statsRes.ok) {
          const data = await statsRes.json();
          if (data && data.length > 0) setStats(data);
        }

        if (timelineRes.ok) {
          const data = await timelineRes.json();
          if (data && data.length > 0) setTimeline(data);
        }
      } catch (error) {
        console.error("Veri yüklenirken hata:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <main className="min-h-screen bg-black">
      {/* Hero Section */}
      <section className="relative h-[70vh] overflow-hidden">
        <motion.div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "url(https://images.unsplash.com/photo-1649807533255-bbc9c9fb7d77)",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundAttachment: "fixed",
          }}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5 }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black"></div>
        </motion.div>

        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.h1
                className="text-5xl md:text-7xl font-bold mb-6"
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <span className="gold-gradient-text">Hakkımızda</span>
              </motion.h1>
              <p className="text-xl md:text-2xl text-gray-300 leading-relaxed">
                15 yıldır hafriyat sektöründe güvenilir ve kaliteli hizmetin
                adıyız. Müşteri memnuniyeti ve mükemmellik anlayışıyla yol
                alıyoruz.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <AnimatedSection>
              <div className="space-y-6">
                <h2 className="text-4xl md:text-5xl font-bold">
                  <span className="gold-gradient-text">{story.title}</span>
                </h2>
                <div className="space-y-4 text-gray-400 leading-relaxed">
                  <p>{story.paragraph1}</p>
                  <p>{story.paragraph2}</p>
                  <p>{story.paragraph3}</p>
                </div>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={0.3}>
              <motion.div
                className="relative aspect-[4/3] rounded-2xl overflow-hidden"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.4 }}
              >
                <img
                  src={story.image}
                  alt="Hikayemiz"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <motion.div
                  className="absolute inset-0 border-4 border-gold/30 rounded-2xl"
                  animate={{
                    borderColor: [
                      "rgba(212, 175, 55, 0.3)",
                      "rgba(255, 215, 0, 0.5)",
                      "rgba(212, 175, 55, 0.3)",
                    ],
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                />
              </motion.div>
            </AnimatedSection>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 bg-gradient-to-b from-black to-gray-900">
        <div className="container mx-auto px-4">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="gold-gradient-text">Değerlerimiz</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              İş anlayışımızı ve şirket kültürümüzü şekillendiren temel
              değerlerimiz.
            </p>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-8">
            {values.map((value, index) => {
              const IconComponent = iconMap[value.icon] || Target;
              return (
                <AnimatedSection key={value.id || index} delay={index * 0.2}>
                  <motion.div
                    whileHover={{ y: -10, scale: 1.03 }}
                    className="group relative bg-gradient-to-br from-gray-900 to-black p-8 rounded-2xl border border-gold/20 hover:border-gold/50 transition-all duration-500"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl"></div>
                    <div className="relative z-10">
                      <motion.div
                        className="w-16 h-16 bg-gradient-to-br from-gold to-gold-dark rounded-xl flex items-center justify-center mb-6"
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.6 }}
                      >
                        <IconComponent className="w-8 h-8 text-black" />
                      </motion.div>
                      <h3 className="text-2xl font-bold gold-gradient-text mb-4">
                        {value.title}
                      </h3>
                      <p className="text-gray-400 leading-relaxed">
                        {value.description}
                      </p>
                    </div>
                  </motion.div>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {stats.map((stat, index) => {
              const IconComponent = iconMap[stat.icon] || Users;
              return (
                <AnimatedSection key={stat.id || index} delay={index * 0.2}>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="text-center p-8 rounded-2xl bg-gradient-to-br from-gold/10 to-transparent border border-gold/20"
                  >
                    <motion.div
                      className="w-16 h-16 mx-auto mb-4 bg-gold/20 rounded-full flex items-center justify-center"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <IconComponent className="w-8 h-8 text-gold" />
                    </motion.div>
                    <motion.span
                      className="block text-5xl font-bold gold-gradient-text mb-2"
                      initial={{ opacity: 0, scale: 0 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.5, delay: index * 0.2 }}
                    >
                      {stat.value}
                    </motion.span>
                    <span className="text-gray-400">{stat.label}</span>
                  </motion.div>
                </AnimatedSection>
              );
            })}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-24 bg-gradient-to-b from-gray-900 to-black">
        <div className="container mx-auto px-4">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="gold-gradient-text">Yolculuğumuz</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              15 yıllık gelişim ve büyüme hikayemiz.
            </p>
          </AnimatedSection>

          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-gradient-to-b from-gold via-gold-dark to-gold hidden md:block"></div>

            {timeline.map((item, index) => (
              <AnimatedSection key={item.id || index} delay={index * 0.2}>
                <motion.div
                  className={`flex items-center mb-12 ${
                    index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                  }`}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex-1 p-6">
                    <div
                      className={`bg-gray-900 p-6 rounded-2xl border border-gold/20 hover:border-gold/50 transition-colors ${
                        index % 2 === 0 ? "md:text-right" : "md:text-left"
                      }`}
                    >
                      <span className="text-gold text-3xl font-bold">
                        {item.year}
                      </span>
                      <h3 className="text-xl font-bold text-white mt-2">
                        {item.title}
                      </h3>
                      <p className="text-gray-400 mt-2">{item.description}</p>
                    </div>
                  </div>
                  <motion.div
                    className="w-6 h-6 bg-gold rounded-full border-4 border-black mx-4 hidden md:block"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  ></motion.div>
                  <div className="flex-1 hidden md:block"></div>
                </motion.div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
