// app/not-found.tsx
'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Home, Search, ArrowLeft } from 'lucide-react'
import ThemeToggle from '@/components/ThemeToggle'
import GhostIcon from '@/components/GhostIcon'
import { useTheme } from '@/contexts/ThemeContext'

export default function NotFound() {
  const { theme } = useTheme()

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 transition-colors duration-300 relative overflow-hidden ${
      theme === 'dark' 
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700' 
        : 'bg-gradient-to-br from-blue-50 via-white to-indigo-100'
    }`}>
      <div className="absolute top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      
      <div className="text-center max-w-2xl mx-auto relative z-10">
        <motion.div
          initial={{ y: -50, opacity: 0, rotate: -10 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          transition={{ duration: 0.8, type: 'spring' }}
          className="relative mb-8 mx-auto w-48 h-48"
        >
          <div className="absolute inset-0 flex items-center justify-center">
            <GhostIcon />
          </div>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="text-8xl font-bold mb-4"
        >
          4<span className="text-primary-500 animate-pulse">0</span>4
        </motion.h1>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="text-3xl md:text-4xl font-bold mb-6"
        >
          Oops! Página não encontrada
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mb-8 max-w-md mx-auto text-lg"
        >
          Parece que o fantasma levou embora esta página. 
          Não se assuste, vamos te ajudar a encontrar o caminho de volta!
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8"
        >
          

          <Link href="/login">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 border font-medium px-6 py-3 rounded-xl transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
              Voltar ao Login
            </motion.button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="p-6 border-1 rounded-2xl max-w-md mx-auto backdrop-blur-sm"
        >
          <div className="flex items-center gap-3">
            <Search className="w-6 h-6 flex-shrink-0" />
            <p className="text-sm">
              <strong>Dica:</strong> Verifique se o URL está correto ou use a busca para encontrar o que precisa.
            </p>
          </div>
        </motion.div>

        <motion.div
          animate={{ 
            y: [0, -25, 0],
            rotate: [0, 8, 0, -8, 0]
          }}
          transition={{ 
            duration: 7,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-20 left-10 opacity-20 text-6xl"
        >
          🕸️
        </motion.div>

        <motion.div
          animate={{ 
            y: [0, 20, 0],
            rotate: [0, -8, 0, 8, 0]
          }}
          transition={{ 
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
          className="absolute bottom-20 right-10 opacity-20 text-6xl"
        >
          🕷️
        </motion.div>

        <motion.div
          animate={{ 
            scale: [1, 1.3, 1],
            opacity: [0.1, 0.3, 0.1]
          }}
          transition={{ 
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-1/3 right-1/4 w-20 h-20 rounded-full blur-2xl"
        />

        <motion.div
          animate={{ 
            scale: [1.2, 1, 1.2],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ 
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 0.5
          }}
          className="absolute bottom-1/3 left-1/4 w-24 h-24 rounded-full blur-2xl"
        />

        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              y: [0, -40, 0],
              x: [0, i % 2 === 0 ? 30 : -30, 0],
              opacity: [0, 0.7, 0],
              scale: [0.5, 1, 0.5]
            }}
            transition={{ 
              duration: 4 + i,
              repeat: Infinity,
              delay: i * 0.3,
              ease: "easeInOut"
            }}
            className={`absolute w-3 h-3 rounded-full ${
              i % 3 === 0 ? 'bg-primary-400' : 
              i % 3 === 1 ? 'bg-purple-400' : 'bg-blue-400'
            }`}
            style={{
              top: `${15 + i * 10}%`,
              left: `${5 + i * 12}%`,
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white/50 pointer-events-none" />
    </div>
  )
}