'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

export default function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setTimeout(() => onComplete?.(), 500)
          return 100
        }
        return prev + 2
      })
    }, 30)

    return () => clearInterval(interval)
  }, [])

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center"
    >
      <div className="text-center">
        {/* Animated Logo */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 1, type: 'spring', stiffness: 100 }}
          className="relative w-48 h-48 mx-auto mb-8"
        >
          <motion.img
            src="https://customer-assets.emergentagent.com/job_0e9cc432-6468-480a-8ec5-24014712d8b7/artifacts/mhbq0w1u_Logo%20-%20D%C3%BCzenlendi.png"
            alt="BAŞ & KAR Logo"
            className="w-full h-full object-contain"
            animate={{
              filter: [
                'brightness(1) drop-shadow(0 0 20px rgba(212, 175, 55, 0.5))',
                'brightness(1.3) drop-shadow(0 0 40px rgba(255, 215, 0, 0.8))',
                'brightness(1) drop-shadow(0 0 20px rgba(212, 175, 55, 0.5))',
              ],
            }}
            transition={{ duration: 2, repeat: Infinity }}
          />

          {/* Rotating Ring */}
          <motion.div
            className="absolute inset-0 border-4 border-transparent border-t-gold border-r-gold/50 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          />

          {/* Second Rotating Ring */}
          <motion.div
            className="absolute inset-2 border-2 border-transparent border-b-gold/50 rounded-full"
            animate={{ rotate: -360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          />

          {/* Pulsing Glow */}
          <motion.div
            className="absolute inset-0 bg-gold/30 rounded-full blur-3xl"
            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0.2, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        </motion.div>

        {/* Loading Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-4"
        >
          <p className="text-gold/70 text-sm tracking-widest uppercase">Yükleniyor</p>

          {/* Progress Bar */}
          <div className="w-64 h-1 bg-gray-800 rounded-full overflow-hidden mx-auto">
            <motion.div
              className="h-full bg-gradient-to-r from-gold via-yellow-500 to-gold"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>

          <p className="text-gold/50 text-xs font-mono">{progress}%</p>
        </motion.div>

        {/* Animated Particles */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-gold rounded-full"
            style={{
              left: `${20 + i * 10}%`,
              top: `${30 + (i % 3) * 20}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0, 1, 0],
              scale: [0, 1.5, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>
    </motion.div>
  )
}
