'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { 
  ArrowRight, Shield, Clock, Award, Sparkles, ChevronRight, 
  Star, TrendingUp, Users, CheckCircle2, Play, Zap, Target, 
  Eye, Trophy, Phone, Mail, Building2, Wrench
} from 'lucide-react'
import LoadingScreen from '@/components/LoadingScreen'
import AnimatedSection from '@/components/AnimatedSection'
import Footer from '@/components/Footer'

export default function HomePage() {
  const [isLoading, setIsLoading] = useState(true)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [activeTestimonial, setActiveTestimonial] = useState(0)
  const [count, setCount] = useState({ projects: 0, machines: 0, clients: 0 })

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % 3)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  // Counter animation
  useEffect(() => {
    const duration = 2000
    const steps = 50
    const interval = duration / steps
    
    let step = 0
    const timer = setInterval(() => {
      step++
      setCount({
        projects: Math.min(Math.floor((750 / steps) * step), 750),
        machines: Math.min(Math.floor((50 / steps) * step), 50),
        clients: Math.min(Math.floor((500 / steps) * step), 500),
      })
      if (step >= steps) clearInterval(timer)
    }, interval)

    return () => clearInterval(timer)
  }, [])

  const features = [
    {
      icon: Shield,
      title: 'Güvenilir Hizmet',
      description: 'ISO sertifikalı işletme ve sıfır kazalı çalışma prensipleri',
    },
    {
      icon: Clock,
      title: '7/24 Destek',
      description: 'Her zaman yanınızdayız, kesintisiz destek ve hızlı çözüm',
    },
    {
      icon: Award,
      title: 'Uzman Ekip',
      description: '15 yıllık tecrübe ve 150+ profesyonel ekip üyesi',
    },
    {
      icon: Zap,
      title: 'Hızlı Teslimat',
      description: 'İhtiyacınız olan ekipmanı 24 saat içinde sahaya ulaştırıyoruz',
    },
  ]

  const services = [
    { name: 'Ekskavatör Kiralama', projects: '250+', icon: Wrench },
    { name: 'Dozer Kiralama', projects: '180+', icon: Building2 },
    { name: 'Greyder Kiralama', projects: '120+', icon: Target },
    { name: 'Yükleyici Kiralama', projects: '200+', icon: Trophy },
  ]

  const testimonials = [
    {
      name: 'Mehmet Yılmaz',
      company: 'YMR İnşaat',
      text: 'BAŞ & KAR ile çalışmak gerçekten mükemmel bir deneyim. Profesyonel ekipleri ve kaliteli makinaları sayesinde projemizi zamanında tamamladık.',
      rating: 5,
    },
    {
      name: 'Ayşe Demir',
      company: 'Demir Yapı',
      text: '15 yıldır sektördeyim ve bu kadar güvenilir bir firma ile ilk defa çalışıyorum. Kesinlikle tavsiye ediyorum.',
      rating: 5,
    },
    {
      name: 'Can Öztürk',
      company: 'Öztürk Hafriyat',
      text: 'Acil bir ihtiyaç için aradık, 24 saat içinde ekipmanları sahada hazırdı. Müthiş bir hizmet!',
      rating: 5,
    },
  ]

  const whyChooseUs = [
    {
      icon: Target,
      title: 'Modern Filo',
      description: '2023-2024 model makinalarla en yüksek performans',
      stats: '50+ Makina',
    },
    {
      icon: Users,
      title: 'Deneyimli Ekip',
      description: 'Sertifikalı operatörler ve teknik destek',
      stats: '150+ Profesyonel',
    },
    {
      icon: Eye,
      title: 'Şeffaf Fiyatlandırma',
      description: 'Gizli maliyet yok, net ve açık fiyatlar',
      stats: '%100 Şeffaf',
    },
    {
      icon: Trophy,
      title: 'Sektör Lideri',
      description: '15 yıllık tecrübe ve binlerce başarılı proje',
      stats: '750+ Proje',
    },
  ]

  return (
    <>
      <AnimatePresence>
        {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}
      </AnimatePresence>

      {!isLoading && (
        <main className=\"min-h-screen bg-black\">
          {/* Hero Section with Parallax */}
          <section className=\"relative h-screen overflow-hidden\">
            {/* Parallax Background */}
            <motion.div
              className=\"absolute inset-0\"
              style={{
                backgroundImage: 'url(https://images.unsplash.com/photo-1628645419184-26a1f2757340)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
              animate={{
                scale: 1 + mousePosition.y * 0.00005,
                x: mousePosition.x * 0.02,
              }}
              transition={{ type: 'spring', stiffness: 50, damping: 20 }}
            >
              <div className=\"absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black\"></div>
            </motion.div>

            {/* Animated Particles */}
            <div className=\"absolute inset-0 overflow-hidden\">
              {[...Array(30)].map((_, i) => (
                <motion.div
                  key={i}
                  className=\"absolute w-1 h-1 bg-gold rounded-full\"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                  }}
                  animate={{
                    y: [0, -100, 0],
                    opacity: [0, 1, 0],
                    scale: [0, 1.5, 0],
                  }}
                  transition={{
                    duration: 3 + Math.random() * 2,
                    repeat: Infinity,
                    delay: Math.random() * 2,
                  }}
                />
              ))}
            </div>

            {/* Hero Content */}
            <div className=\"relative container mx-auto px-4 h-full flex items-center\">
              <div className=\"max-w-4xl\">
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  <motion.div
                    className=\"inline-block mb-6\"
                    animate={{ rotate: [0, 5, 0, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <span className=\"px-4 py-2 bg-gold/10 border border-gold/30 rounded-full text-gold text-sm font-semibold backdrop-blur-sm\">
                      <Sparkles className=\"inline-block w-4 h-4 mr-2\" />
                      Profesyonel İş Makinası Kiralama
                    </span>
                  </motion.div>

                  <h1 className=\"text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight\">
                    <motion.span
                      className=\"block text-white\"
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.8, delay: 0.4 }}
                    >
                      Projelerinize
                    </motion.span>
                    <motion.span
                      className=\"block gold-gradient-text\"
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.8, delay: 0.6 }}
                    >
                      Güç Katıyoruz
                    </motion.span>
                  </h1>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.8 }}
                    className=\"text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed max-w-2xl\"
                  >
                    En son teknoloji hafriyat ekipmanları ve uzman ekibimizle projelerinizi
                    zamanında ve kaliteli bir şekilde tamamlayın.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 1 }}
                    className=\"flex flex-wrap gap-4\"
                  >
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Link
                        href=\"/filomuz\"
                        className=\"group relative px-8 py-4 gold-gradient text-black font-bold rounded-lg overflow-hidden flex items-center space-x-2 shadow-2xl shadow-gold/30\"
                      >
                        <span className=\"relative z-10\">Filomuz</span>
                        <ArrowRight className=\"relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform\" />
                        <div className=\"absolute inset-0 bg-white/20 translate-x-full group-hover:translate-x-0 transition-transform duration-300\"></div>
                      </Link>
                    </motion.div>

                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Link
                        href=\"/iletisim\"
                        className=\"group px-8 py-4 bg-transparent border-2 border-gold text-gold font-bold rounded-lg hover:bg-gold hover:text-black transition-all duration-300 flex items-center space-x-2\"
                      >
                        <span>İletişime Geçin</span>
                        <ChevronRight className=\"w-5 h-5 group-hover:translate-x-1 transition-transform\" />
                      </Link>
                    </motion.div>
                  </motion.div>

                  {/* Quick Stats */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 1.2 }}
                    className=\"mt-12 grid grid-cols-3 gap-8 max-w-2xl\"
                  >
                    {[
                      { value: `${count.projects}+`, label: 'Tamamlanan Proje' },
                      { value: `${count.machines}+`, label: 'İş Makinası' },
                      { value: `${count.clients}+`, label: 'Mutlu Müşteri' },
                    ].map((stat, index) => (
                      <div key={index} className=\"text-center\">
                        <div className=\"text-3xl md:text-4xl font-bold gold-gradient-text mb-2\">
                          {stat.value}
                        </div>
                        <div className=\"text-sm text-gray-400\">{stat.label}</div>
                      </div>
                    ))}
                  </motion.div>
                </motion.div>
              </div>
            </div>

            {/* Scroll Indicator */}
            <motion.div
              className=\"absolute bottom-10 left-1/2 transform -translate-x-1/2\"
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <div className=\"w-6 h-10 border-2 border-gold/50 rounded-full flex justify-center pt-2\">
                <motion.div
                  className=\"w-1.5 h-1.5 bg-gold rounded-full\"
                  animate={{ y: [0, 16, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              </div>
            </motion.div>
          </section>

          {/* Features Section */}
          <section className=\"relative py-32 overflow-hidden\">
            <div className=\"absolute inset-0 bg-gradient-to-b from-black via-gray-900 to-black opacity-50\"></div>
            
            <div className=\"relative container mx-auto px-4\">
              <AnimatedSection className=\"text-center mb-20\">
                <motion.span
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className=\"inline-block px-4 py-2 bg-gold/10 border border-gold/30 rounded-full text-gold text-sm font-semibold mb-6\"
                >
                  Neden Bizi Tercih Etmelisiniz?
                </motion.span>
                <h2 className=\"text-4xl md:text-6xl font-bold mb-6\">
                  Neden <span className=\"gold-gradient-text\">BAŞ & KAR</span>?
                </h2>
                <p className=\"text-gray-400 text-lg max-w-3xl mx-auto\">
                  Sektörde 15 yıllık tecrübemiz ve müşteri memnuniyeti odaklı yaklaşımımızla
                  fark yaratıyoruz. Kalite, güvenlik ve profesyonellik bizim için öncelik.
                </p>
              </AnimatedSection>

              <div className=\"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8\">
                {features.map((feature, index) => (
                  <AnimatedSection key={index} delay={index * 0.15}>"
