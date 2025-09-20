'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { MoreHorizontal, Star, Edit3, Trash2 } from 'lucide-react'
import { Board } from '@/types'

interface BoardCardProps {
  board: Board
  onClick: () => void
  onFavorite?: () => void
  onEdit?: (board: Board) => void
  onDelete?: (boardId: string) => void
  isFavorite?: boolean
}

export default function BoardCard({ board, onClick, onFavorite, onEdit, onDelete, isFavorite = false }: BoardCardProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onFavorite?.()
  }

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    onEdit?.(board)
    setIsMenuOpen(false)
  }

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm(`Tem certeza que deseja excluir o quadro "${board.title}"?`)) {
      onDelete?.(board.id)
    }
    setIsMenuOpen(false)
  }

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="group cursor-pointer rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white border border-gray-100 relative"
    >
      <div 
        className="h-32 relative"
        style={{ backgroundColor: board.backgroundColor }}
      >
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />
        
        <button 
          onClick={handleFavoriteClick}
          className="absolute top-3 right-3 p-2 bg-white/90 hover:bg-white rounded-xl shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-200 z-10"
        >
          <Star 
            size={16} 
            className={isFavorite ? 'text-yellow-500 fill-current' : 'text-gray-400'} 
          />
        </button>
        
        <div className="absolute top-3 left-3" ref={menuRef}>
          <button 
            onClick={(e) => {
              e.stopPropagation()
              setIsMenuOpen(!isMenuOpen)
            }}
            className="p-2 bg-white/90 hover:bg-white rounded-xl shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-200"
          >
            <MoreHorizontal size={16} className="text-gray-600" />
          </button>
          
          {isMenuOpen && (
            <div className="absolute left-0 top-10 w-40 bg-white rounded-xl shadow-lg border border-gray-200 z-20">
              <button
                onClick={handleEditClick}
                className="w-full px-4 py-3 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2 rounded-t-xl"
              >
                <Edit3 size={14} />
                <span>Editar</span>
              </button>
              <button
                onClick={handleDeleteClick}
                className="w-full px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2 rounded-b-xl"
              >
                <Trash2 size={14} />
                <span>Excluir</span>
              </button>
            </div>
          )}
        </div>
      </div>
      
      <div className="p-4">
        <h3 className="font-semibold text-gray-800 truncate mb-1">
          {board.title}
        </h3>
        {board.description && (
          <p className="text-sm text-gray-600 line-clamp-2">
            {board.description}
          </p>
        )}
        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-gray-500">
            {new Date(board.createdAt).toLocaleDateString('pt-BR')}
          </span>
          {isFavorite && (
            <Star size={12} className="text-yellow-500 fill-current" />
          )}
        </div>
      </div>
    </motion.div>
  )
}