'use client'

import { motion } from 'framer-motion'

export default function GhostIcon() {
  return (
    <motion.div
      animate={{ 
        y: [0, -15, 0],
        rotate: [0, -2, 0, 2, 0]
      }}
      transition={{ 
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut"
      }}
      className="relative w-32 h-32"
    >
      <div className="absolute inset-0 bg-white rounded-t-full rounded-b-3xl shadow-lg border-2 border-gray-200 dark:border-gray-600" />
      
      <div className="absolute top-8 left-6 w-6 h-6 bg-gray-600 dark:bg-gray-400 rounded-full animate-pulse" />
      <div className="absolute top-8 right-6 w-6 h-6 bg-gray-600 dark:bg-gray-400 rounded-full animate-pulse" />
      
      <div className="absolute top-16 left-1/2 transform -translate-x-1/2 w-8 h-4 bg-gray-600 dark:bg-gray-400 rounded-b-full" />
      
      <div className="absolute -bottom-2 left-4 w-6 h-4 bg-white rounded-b-full" />
      <div className="absolute -bottom-2 left-12 w-6 h-4 bg-white rounded-b-full" />
      <div className="absolute -bottom-2 right-12 w-6 h-4 bg-white rounded-b-full" />
      <div className="absolute -bottom-2 right-4 w-6 h-4 bg-white rounded-b-full" />
      
      <motion.div
        animate={{ 
          opacity: [0.3, 0.6, 0.3],
          scale: [1, 1.1, 1]
        }}
        transition={{ 
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute inset-0 bg-white dark:bg-gray-300 rounded-full blur-xl opacity-30"
      />
    </motion.div>
  )
}