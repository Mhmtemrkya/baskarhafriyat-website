'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { X, Send, CheckCircle } from 'lucide-react'
import { useState } from 'react'

export default function TeklifModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    projectDate: '',
    location: '',
    duration: '',
    message: '',
  })
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setIsSubmitted(true)
    setTimeout(() => {
      setIsSubmitted(false)
      setFormData({
        name: '',
        email: '',
        phone: '',
        service: '',
        projectDate: '',
        location: '',
        duration: '',
        message: '',
      })
      onClose()
    }, 2500)
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 50 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative bg-gradient-to-br from-gray-900 via-black to-gray-900 rounded-3xl max-w-4xl w-full border-2 border-gold/30 overflow-hidden shadow-2xl my-8"
          >
            {/* Animated Background */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 left-0 w-96 h-96 bg-gold rounded-full blur-3xl animate-pulse"></div>
              <div className="absolute bottom-0 right-0 w-96 h-96 bg-gold rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
            </div>

            {/* Close Button */}
            <motion.button
              onClick={onClose}
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              className="absolute top-4 right-4 z-10 w-12 h-12 rounded-full bg-black/50 backdrop-blur-sm border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-black transition-all duration-300"
            >
              <X size={24} />
            </motion.button>

            <div className="relative p-8 md:p-12">
              {isSubmitted ? (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center py-16"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className="w-24 h-24 mx-auto mb-6 gold-gradient rounded-full flex items-center justify-center shadow-2xl"
                  >
                    <CheckCircle className="w-12 h-12 text-black" />
                  </motion.div>
                  <h3 className="text-3xl font-bold gold-gradient-text mb-4">
                    Talebiniz Alındı!
                  </h3>
                  <p className="text-gray-400 text-lg">
                    En kısa sürede size geri dönüş yapacağız.
                  </p>
                </motion.div>
              ) : (
                <div>
                  {/* Header */}
                  <div className="text-center mb-8">
                    <motion.h2
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-3xl md:text-4xl font-bold mb-3"
                    >
                      <span className="gold-gradient-text">Teklif Alın</span>
                    </motion.h2>
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="text-gray-400"
                    >
                      Formu doldurun, size özel teklifimizi hazırlayalım
                    </motion.p>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      {/* Ad Soyad */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                      >
                        <label className="block text-sm font-semibold text-gold mb-2">
                          Ad Soyad *
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 bg-black/50 border border-gold/30 rounded-lg text-white focus:border-gold focus:outline-none transition-all duration-300 focus:scale-105"
                          placeholder="Adınız ve soyadınız"
                        />
                      </motion.div>

                      {/* Telefon */}
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 }}
                      >
                        <label className="block text-sm font-semibold text-gold mb-2">
                          Telefon *
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 bg-black/50 border border-gold/30 rounded-lg text-white focus:border-gold focus:outline-none transition-all duration-300 focus:scale-105"
                          placeholder="+90 555 123 45 67"
                        />
                      </motion.div>

                      {/* E-posta */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <label className="block text-sm font-semibold text-gold mb-2">
                          E-posta *
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 bg-black/50 border border-gold/30 rounded-lg text-white focus:border-gold focus:outline-none transition-all duration-300 focus:scale-105"
                          placeholder="ornek@email.com"
                        />
                      </motion.div>

                      {/* Hizmet Seçimi */}
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.25 }}
                      >
                        <label className="block text-sm font-semibold text-gold mb-2">
                          Hizmet Seçimi *
                        </label>
                        <select
                          name="service"
                          value={formData.service}
                          onChange={handleChange}
                          required
                          className="w-full px-4 py-3 bg-black/50 border border-gold/30 rounded-lg text-white focus:border-gold focus:outline-none transition-all duration-300 focus:scale-105"
                        >
                          <option value="">Hizmet seçin</option>
                          <option value="ekskavatör">Ekskavatör Kiralama</option>
                          <option value="dozer">Dozer Kiralama</option>
                          <option value="greyder">Greyder Kiralama</option>
                          <option value="yükleyici">Yükleyici Kiralama</option>
                          <option value="diğer">Diğer</option>
                        </select>
                      </motion.div>

                      {/* Proje Başlangıç */}
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                      >
                        <label className="block text-sm font-semibold text-gold mb-2">
                          Proje Başlangıç Tarihi
                        </label>
                        <input
                          type="date"
                          name="projectDate"
                          value={formData.projectDate}
                          onChange={handleChange}
                          className="w-full px-4 py-3 bg-black/50 border border-gold/30 rounded-lg text-white focus:border-gold focus:outline-none transition-all duration-300 focus:scale-105"
                        />
                      </motion.div>

                      {/* Kiralama Süresi */}
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.35 }}
                      >
                        <label className="block text-sm font-semibold text-gold mb-2">
                          Kiralama Süresi
                        </label>
                        <select
                          name="duration"
                          value={formData.duration}
                          onChange={handleChange}
                          className="w-full px-4 py-3 bg-black/50 border border-gold/30 rounded-lg text-white focus:border-gold focus:outline-none transition-all duration-300 focus:scale-105"
                        >
                          <option value="">Süre seçin</option>
                          <option value="1-7">1-7 Gün</option>
                          <option value="1-4">1-4 Hafta</option>
                          <option value="1-3">1-3 Ay</option>
                          <option value="3+">3+ Ay</option>
                        </select>
                      </motion.div>
                    </div>

                    {/* Konum */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <label className="block text-sm font-semibold text-gold mb-2">
                        Proje Konumu *
                      </label>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-black/50 border border-gold/30 rounded-lg text-white focus:border-gold focus:outline-none transition-all duration-300 focus:scale-105"
                        placeholder="Şehir, İlçe"
                      />
                    </motion.div>

                    {/* Mesaj */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.45 }}
                    >
                      <label className="block text-sm font-semibold text-gold mb-2">
                        Proje Detayları
                      </label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        rows={4}
                        className="w-full px-4 py-3 bg-black/50 border border-gold/30 rounded-lg text-white focus:border-gold focus:outline-none transition-all duration-300 focus:scale-105 resize-none"
                        placeholder="Projeniz hakkında detaylı bilgi verin..."
                      />
                    </motion.div>

                    {/* Submit Button */}
                    <motion.button
                      type="submit"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-4 gold-gradient text-black font-bold rounded-lg text-lg flex items-center justify-center space-x-2 group overflow-hidden relative shadow-2xl"
                    >
                      <span className="relative z-10">Teklif İste</span>
                      <Send className="relative z-10 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                    </motion.button>
                  </form>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
