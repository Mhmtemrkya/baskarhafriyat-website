"use client";

import { motion } from "framer-motion";
import { useEffect, useState, useMemo } from "react";

const loadingTexts = [
  "Veriler yükleniyor...",
  "İçerikler hazırlanıyor...",
  "Neredeyse hazır...",
];

// Sabit particle pozisyonları - hydration hatası önlemek için
const PARTICLE_POSITIONS = [
  { left: 15, top: 25, duration: 3.2, delay: 0.3 },
  { left: 85, top: 10, duration: 4.1, delay: 1.2 },
  { left: 45, top: 80, duration: 3.5, delay: 0.7 },
  { left: 10, top: 60, duration: 4.5, delay: 1.8 },
  { left: 90, top: 45, duration: 3.8, delay: 0.5 },
  { left: 30, top: 15, duration: 4.2, delay: 1.5 },
  { left: 70, top: 70, duration: 3.3, delay: 0.9 },
  { left: 55, top: 35, duration: 4.0, delay: 1.1 },
  { left: 25, top: 90, duration: 3.7, delay: 0.2 },
  { left: 80, top: 55, duration: 4.3, delay: 1.6 },
  { left: 5, top: 40, duration: 3.4, delay: 0.8 },
  { left: 60, top: 20, duration: 4.4, delay: 1.3 },
  { left: 40, top: 65, duration: 3.6, delay: 0.4 },
  { left: 95, top: 85, duration: 4.1, delay: 1.9 },
  { left: 20, top: 50, duration: 3.9, delay: 0.6 },
  { left: 75, top: 30, duration: 4.2, delay: 1.4 },
  { left: 35, top: 75, duration: 3.1, delay: 1.0 },
  { left: 65, top: 5, duration: 4.0, delay: 0.1 },
  { left: 50, top: 95, duration: 3.8, delay: 1.7 },
  { left: 12, top: 72, duration: 4.3, delay: 0.5 },
];

export default function AdminLoadingScreen({
  onComplete,
  text = "Yükleniyor",
}) {
  const [progress, setProgress] = useState(0);
  const [currentTextIndex, setCurrentTextIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => onComplete?.(), 300);
          return 100;
        }
        return prev + 2;
      });
    }, 20);

    return () => clearInterval(interval);
  }, [onComplete]);

  useEffect(() => {
    const textInterval = setInterval(() => {
      setCurrentTextIndex((prev) => (prev + 1) % loadingTexts.length);
    }, 1500);
    return () => clearInterval(textInterval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-[100] bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center overflow-hidden"
    >
      {/* Animated Background Grid */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(rgba(212, 175, 55, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(212, 175, 55, 0.1) 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }}
        />

        {/* Animated Lines */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent"
            style={{
              top: `${20 + i * 15}%`,
              left: 0,
              right: 0,
            }}
            animate={{
              opacity: [0, 1, 0],
              scaleX: [0, 1, 0],
            }}
            transition={{
              duration: 2,
              delay: i * 0.3,
              repeat: Infinity,
            }}
          />
        ))}
      </div>

      {/* Floating Orbs */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-64 h-64 bg-gold/10 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.3, 0.6, 0.3],
          x: [0, 50, 0],
          y: [0, -30, 0],
        }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <motion.div
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.2, 0.5, 0.2],
          x: [0, -30, 0],
          y: [0, 50, 0],
        }}
        transition={{ duration: 5, repeat: Infinity }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gold/5 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 180, 360],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />

      {/* Floating Particles */}
      {PARTICLE_POSITIONS.map((particle, i) => (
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

      <div className="relative text-center z-10">
        {/* Logo Container with Multiple Rings */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
          className="relative w-40 h-40 mx-auto mb-10"
        >
          {/* Outer Rotating Ring */}
          <motion.div
            className="absolute inset-0 border-4 border-gold/20 rounded-full"
            style={{ borderStyle: "dashed" }}
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          />

          {/* Second Ring */}
          <motion.div
            className="absolute inset-2 border-2 border-gold/40 rounded-full"
            animate={{ rotate: -360, scale: [1, 1.1, 1] }}
            transition={{
              rotate: { duration: 8, repeat: Infinity, ease: "linear" },
              scale: { duration: 2, repeat: Infinity },
            }}
          />

          {/* Third Ring */}
          <motion.div
            className="absolute inset-4 border border-gold/60 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          />

          {/* Inner Pulsing Ring */}
          <motion.div
            className="absolute inset-6 border-2 border-gold rounded-full"
            animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />

          {/* Center Logo */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="w-24 h-24 rounded-2xl flex items-center justify-center shadow-lg shadow-gold/30 relative overflow-hidden bg-black/50 backdrop-blur-sm border border-gold/30">
              <motion.img
                src="https://customer-assets.emergentagent.com/job_0e9cc432-6468-480a-8ec5-24014712d8b7/artifacts/mhbq0w1u_Logo%20-%20D%C3%BCzenlendi.png"
                alt="BAŞ & KAR Logo"
                className="w-20 h-20 object-contain relative z-10"
                animate={{
                  filter: [
                    "brightness(1) drop-shadow(0 0 10px rgba(212, 175, 55, 0.5))",
                    "brightness(1.2) drop-shadow(0 0 20px rgba(255, 215, 0, 0.7))",
                    "brightness(1) drop-shadow(0 0 10px rgba(212, 175, 55, 0.5))",
                  ],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              {/* Shine Effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{ x: ["-100%", "100%"] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
              />
            </div>
          </motion.div>

          {/* Glow Effect */}
          <motion.div
            className="absolute inset-0 bg-gold/20 rounded-full blur-2xl"
            animate={{ opacity: [0.3, 0.7, 0.3], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 2, repeat: Infinity }}
          />

          {/* Orbiting Dots */}
          {[0, 120, 240].map((angle, i) => (
            <motion.div
              key={i}
              className="absolute w-3 h-3 bg-gold rounded-full shadow-lg shadow-gold/50"
              style={{
                top: "50%",
                left: "50%",
              }}
              animate={{
                x: [
                  Math.cos((angle * Math.PI) / 180) * 70,
                  Math.cos(((angle + 360) * Math.PI) / 180) * 70,
                ],
                y: [
                  Math.sin((angle * Math.PI) / 180) * 70,
                  Math.sin(((angle + 360) * Math.PI) / 180) * 70,
                ],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          ))}
        </motion.div>

        {/* Loading Text */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          <h2 className="text-3xl font-bold text-white">{text}</h2>

          {/* Animated Sub Text */}
          <motion.p
            key={currentTextIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-gray-400 text-sm h-5"
          >
            {loadingTexts[currentTextIndex]}
          </motion.p>

          {/* Progress Bar Container */}
          <div className="w-80 mx-auto">
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden relative">
              {/* Background Shimmer */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-gold/20 to-transparent"
                animate={{ x: ["-100%", "100%"] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              {/* Progress Fill */}
              <motion.div
                className="h-full bg-gradient-to-r from-gold via-yellow-400 to-gold rounded-full relative"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.1 }}
              >
                {/* Shine on Progress */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              </motion.div>
            </div>
            {/* Progress Percentage */}
            <motion.p
              className="text-gold text-sm mt-2 font-medium"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              {progress}%
            </motion.p>
          </div>

          {/* Loading Dots */}
          <div className="flex items-center justify-center space-x-3 pt-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 bg-gold rounded-full"
                animate={{
                  scale: [1, 1.5, 1],
                  opacity: [0.3, 1, 0.3],
                  y: [0, -8, 0],
                }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  delay: i * 0.15,
                }}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
