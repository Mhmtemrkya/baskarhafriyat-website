"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Zap, Gauge, Shield, Calendar } from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";
import Footer from "@/components/Footer";

const API_BASE = "/api";

const defaultFleet = [
  {
    id: "1",
    name: "Ekskavatör CAT 320",
    category: "Ekskavatör",
    capacity: "20 Ton",
    specs: {
      power: "121 HP",
      bucket: "1.0 m³",
      reach: "9.5 m",
      year: "2023",
    },
    image: "https://images.unsplash.com/photo-1628645419184-26a1f2757340",
    description:
      "Yüksek performans ve yakıt verimliliği ile orta ölçekli projelerde ideal.",
  },
  {
    id: "2",
    name: "Ekskavatör Komatsu PC360",
    category: "Ekskavatör",
    capacity: "36 Ton",
    specs: {
      power: "257 HP",
      bucket: "1.8 m³",
      reach: "11.2 m",
      year: "2024",
    },
    image: "https://images.unsplash.com/photo-1580901369227-308f6f40bdeb",
    description: "Büyük ölçekli hafriyat projeleri için güçlü ve verimli.",
  },
  {
    id: "3",
    name: "Dozer CAT D8T",
    category: "Dozer",
    capacity: "38 Ton",
    specs: {
      power: "305 HP",
      bucket: "7.4 m³",
      reach: "-",
      year: "2023",
    },
    image: "https://images.unsplash.com/photo-1649807533255-bbc9c9fb7d77",
    description: "Ağır arazi düzenleme ve yıkım işleri için mükemmel.",
  },
  {
    id: "4",
    name: "Greyder CAT 140M",
    category: "Greyder",
    capacity: "16 Ton",
    specs: {
      power: "205 HP",
      bucket: "3.7 m",
      reach: "-",
      year: "2024",
    },
    image: "https://images.unsplash.com/photo-1523848309072-c199db53f137",
    description: "Hassas seviye kontrolü ile yol inşaatında lider.",
  },
  {
    id: "5",
    name: "Yükleyici Volvo L120",
    category: "Yükleyici",
    capacity: "20 Ton",
    specs: {
      power: "197 HP",
      bucket: "3.4 m³",
      reach: "-",
      year: "2023",
    },
    image: "https://images.unsplash.com/photo-1610477865545-37711c53144d",
    description: "Hızlı yükleme ve taşıma işlemleri için ideal.",
  },
  {
    id: "6",
    name: "Ekskavatör Hitachi ZX210",
    category: "Ekskavatör",
    capacity: "21 Ton",
    specs: {
      power: "123 HP",
      bucket: "1.1 m³",
      reach: "9.8 m",
      year: "2024",
    },
    image: "https://images.unsplash.com/photo-1649807479468-40011b31ee09",
    description: "Modern teknoloji ve düşük yakıt tüketimi.",
  },
];

const defaultCategories = [
  "Tümü",
  "Ekskavatör",
  "Dozer",
  "Greyder",
  "Yükleyici",
];

export default function FilomuzPage() {
  const [fleet, setFleet] = useState(defaultFleet);
  const [categories, setCategories] = useState(defaultCategories);
  const [selectedCategory, setSelectedCategory] = useState("Tümü");
  const [selectedMachine, setSelectedMachine] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);

  useEffect(() => {
    const fetchFleet = async () => {
      try {
        const response = await fetch(`${API_BASE}/fleet`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
            setFleet(data);
            // Extract unique categories from data
            const uniqueCategories = [
              "Tümü",
              ...new Set(data.map((m) => m.category)),
            ];
            setCategories(uniqueCategories);
          }
        }
      } catch (error) {
        console.error("Filo verisi yüklenirken hata:", error);
      }
    };

    fetchFleet();
  }, []);

  const filteredFleet =
    selectedCategory === "Tümü"
      ? fleet
      : fleet.filter((item) => item.category === selectedCategory);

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
                <span className="gold-gradient-text">Filomuz</span>
              </h1>
              <p className="text-xl text-gray-300 leading-relaxed">
                Son teknoloji iş makinalarımız ile projelerinizi güçlendirin.
                Modern ve bakımlı ekipmanlarımız her zaman hizmetinizde.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Category Filter */}
      <section className="py-12 border-b border-gold/20">
        <div className="container mx-auto px-4">
          <AnimatedSection>
            <div className="flex flex-wrap justify-center gap-4">
              {categories.map((category) => (
                <motion.button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                    selectedCategory === category
                      ? "gold-gradient text-black"
                      : "bg-gray-900 text-gray-300 hover:bg-gray-800 border border-gold/30"
                  }`}
                >
                  {category}
                </motion.button>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Fleet Grid */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedCategory}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {filteredFleet.map((machine, index) => (
                <motion.div
                  key={machine.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -10 }}
                  onHoverStart={() => setHoveredId(machine.id)}
                  onHoverEnd={() => setHoveredId(null)}
                  onClick={() => setSelectedMachine(machine)}
                  className="group cursor-pointer"
                >
                  <div className="relative rounded-2xl overflow-hidden glass-effect border border-gold/20 hover:border-gold/50 transition-all duration-500">
                    {/* Image */}
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <motion.img
                        src={machine.image}
                        alt={machine.name}
                        className="w-full h-full object-cover"
                        animate={{
                          scale: hoveredId === machine.id ? 1.1 : 1,
                        }}
                        transition={{ duration: 0.6 }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>

                      {/* Hover Overlay */}
                      <motion.div
                        className="absolute inset-0 bg-gold/20"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: hoveredId === machine.id ? 1 : 0 }}
                        transition={{ duration: 0.3 }}
                      />

                      {/* Badge */}
                      <div className="absolute top-4 right-4 px-4 py-2 gold-gradient rounded-full text-black font-bold text-sm">
                        {machine.category}
                      </div>

                      {/* Shine Effect */}
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                        animate={{
                          x: hoveredId === machine.id ? ["0%", "100%"] : "0%",
                        }}
                        transition={{ duration: 0.8 }}
                      />
                    </div>

                    {/* Content */}
                    <div className="p-6 space-y-4">
                      <div>
                        <h3 className="text-2xl font-bold text-white group-hover:gold-gradient-text transition-all duration-300 mb-2">
                          {machine.name}
                        </h3>
                        <p className="text-gold text-sm font-semibold">
                          {machine.capacity}
                        </p>
                      </div>

                      <p className="text-gray-400 text-sm leading-relaxed">
                        {machine.description}
                      </p>

                      {/* Quick Specs */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex items-center space-x-2 text-sm">
                          <Zap className="w-4 h-4 text-gold" />
                          <span className="text-gray-300">
                            {machine.specs.power}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm">
                          <Calendar className="w-4 h-4 text-gold" />
                          <span className="text-gray-300">
                            {machine.specs.year}
                          </span>
                        </div>
                      </div>

                      {/* View Button */}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full py-3 gold-gradient text-black font-bold rounded-lg mt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      >
                        Detayları Gör
                      </motion.button>
                    </div>

                    {/* Animated Border */}
                    <motion.div
                      className="absolute inset-0 border-2 border-gold rounded-2xl"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{
                        opacity: hoveredId === machine.id ? 1 : 0,
                        scale: hoveredId === machine.id ? 1 : 0.95,
                      }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-gradient-to-b from-black to-gray-900">
        <div className="container mx-auto px-4">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              <span className="gold-gradient-text">Rakamlarla Filomuz</span>
            </h2>
          </AnimatedSection>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "50+", label: "İş Makinası" },
              { value: "15", label: "Yıllık Tecrübe" },
              { value: "750+", label: "Tamamlanan Proje" },
              { value: "%98", label: "Müşteri Memnuniyeti" },
            ].map((stat, index) => (
              <AnimatedSection key={index} delay={index * 0.1}>
                <motion.div
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="text-center p-8 rounded-2xl glass-effect border border-gold/20 hover:border-gold/50 transition-all duration-300"
                >
                  <motion.div
                    className="text-5xl md:text-6xl font-bold gold-gradient-text mb-4"
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.2, type: "spring" }}
                  >
                    {stat.value}
                  </motion.div>
                  <p className="text-gray-400 text-sm md:text-base">
                    {stat.label}
                  </p>
                </motion.div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Modal */}
      <AnimatePresence>
        {selectedMachine && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMachine(null)}
            className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-gray-900 rounded-3xl max-w-4xl w-full overflow-hidden border-2 border-gold/30"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedMachine(null)}
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-gold hover:bg-gold hover:text-black transition-all duration-300"
              >
                <X size={24} />
              </button>

              <div className="grid md:grid-cols-2">
                {/* Image */}
                <div className="relative aspect-square md:aspect-auto">
                  <img
                    src={selectedMachine.image}
                    alt={selectedMachine.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent"></div>
                </div>

                {/* Details */}
                <div className="p-8 space-y-6">
                  <div>
                    <div className="inline-block px-4 py-2 gold-gradient rounded-full text-black font-bold text-sm mb-4">
                      {selectedMachine.category}
                    </div>
                    <h2 className="text-3xl font-bold gold-gradient-text mb-2">
                      {selectedMachine.name}
                    </h2>
                    <p className="text-xl text-gold font-semibold">
                      {selectedMachine.capacity}
                    </p>
                  </div>

                  <p className="text-gray-400 leading-relaxed">
                    {selectedMachine.description}
                  </p>

                  {/* Detailed Specs */}
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-white">
                      Teknik Özellikler
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-black/50 border border-gold/20">
                        <Zap className="w-6 h-6 text-gold mb-2" />
                        <p className="text-xs text-gray-400 mb-1">Motor Gücü</p>
                        <p className="text-lg font-bold text-white">
                          {selectedMachine.specs.power}
                        </p>
                      </div>
                      <div className="p-4 rounded-lg bg-black/50 border border-gold/20">
                        <Gauge className="w-6 h-6 text-gold mb-2" />
                        <p className="text-xs text-gray-400 mb-1">Kova/Bıçak</p>
                        <p className="text-lg font-bold text-white">
                          {selectedMachine.specs.bucket}
                        </p>
                      </div>
                      <div className="p-4 rounded-lg bg-black/50 border border-gold/20">
                        <Shield className="w-6 h-6 text-gold mb-2" />
                        <p className="text-xs text-gray-400 mb-1">Erişim</p>
                        <p className="text-lg font-bold text-white">
                          {selectedMachine.specs.reach}
                        </p>
                      </div>
                      <div className="p-4 rounded-lg bg-black/50 border border-gold/20">
                        <Calendar className="w-6 h-6 text-gold mb-2" />
                        <p className="text-xs text-gray-400 mb-1">Model Yılı</p>
                        <p className="text-lg font-bold text-white">
                          {selectedMachine.specs.year}
                        </p>
                      </div>
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full py-4 gold-gradient text-black font-bold rounded-lg text-lg"
                  >
                    Teklif Al
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </main>
  );
}
