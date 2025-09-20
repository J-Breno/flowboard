'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Image } from 'lucide-react'

interface CreateBoardModalProps {
  onClose: () => void
  onCreate: (title: string, backgroundColor: string) => void
}

const backgroundOptions = [
  { color: '#00456d', name: 'Azul' },
  { color: '#D29034', name: 'Laranja' },
  { color: '#40ff00', name: 'Verde Limão' },
  { color: '#dd3514', name: 'Vermelho' },
  { color: '#ab02ff', name: 'Roxo' },
  { color: '#f4117f', name: 'Rosa' },
  { color: '#218d3f', name: 'Verde' },
  { color: '#00d9ff', name: 'Azul Claro' },
]

export default function CreateBoardModal({ onClose, onCreate }: CreateBoardModalProps) {
  const [title, setTitle] = useState('')
  const [selectedColor, setSelectedColor] = useState(backgroundOptions[0].color)

  const handleCreate = () => {
    if (title.trim()) {
      onCreate(title, selectedColor)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-md overflow-hidden"
      >
        <div 
          className="h-20 relative"
          style={{ backgroundColor: selectedColor }}
        >
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1 bg-white/80 hover:bg-white rounded-md"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">
            Criar quadro
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Título do quadro *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Projeto Marketing"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Plano de fundo
              </label>
              <div className="grid grid-cols-4 gap-2">
                {backgroundOptions.map((option) => (
                  <button
                    key={option.color}
                    onClick={() => setSelectedColor(option.color)}
                    className={`h-12 rounded-md relative ${
                      selectedColor === option.color ? 'ring-2 ring-primary-500 ring-offset-2' : ''
                    }`}
                    style={{ backgroundColor: option.color }}
                    title={option.name}
                  >
                    {selectedColor === option.color && (
                      <div className="absolute inset-0 flex items-center justify-center text-white">
                        ✓
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreate}
                disabled={!title.trim()}
                className="px-4 py-2 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white rounded-lg transition-colors"
              >
                Criar
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}