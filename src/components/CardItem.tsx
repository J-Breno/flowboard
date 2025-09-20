'use client'

import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Clock, Paperclip, MessageSquare, Ellipsis, GripVertical, Trash2 } from 'lucide-react'
import { Card } from '@/types'

interface CardItemProps {
  card: Card
  index: number
  dragHandleProps?: any
  onUpdateCard?: (cardId: string, updates: Partial<Card>) => void
  onDeleteCard?: (cardId: string) => void
}

export default function CardItem({ card, index, dragHandleProps, onUpdateCard, onDeleteCard }: CardItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedTitle, setEditedTitle] = useState(card.title)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus()
      inputRef.current.select()
    }
  }, [isEditing])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleTitleClick = () => {
    setIsEditing(true)
    setEditedTitle(card.title)
  }

  const handleSave = () => {
    if (editedTitle.trim() && editedTitle !== card.title && onUpdateCard) {
      onUpdateCard(card.id, { title: editedTitle.trim() })
    }
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditedTitle(card.title)
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  const handleDelete = () => {
    if (onDeleteCard) {
      onDeleteCard(card.id)
    }
    setIsMenuOpen(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4 cursor-pointer hover:bg-white/20 hover:border-white/30 transition-all duration-200 group relative"
    >
      <div 
        {...dragHandleProps}
        className="absolute top-2 right-8 p-1 text-white/40 hover:text-white/60 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity z-10"
      >
        <GripVertical size={14} />
      </div>
      
      <div className="absolute top-2 right-2" ref={menuRef}>
        <button 
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="p-1 text-white/40 hover:text-white/60 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Ellipsis size={14} />
        </button>
        
        {isMenuOpen && (
          <div className="absolute right-0 top-6 w-32 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20">
            <button
              onClick={handleDelete}
              className="w-full px-3 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center space-x-2"
            >
              <Trash2 size={12} />
              <span>Excluir</span>
            </button>
          </div>
        )}
      </div>
      
      {card.labels && card.labels.length > 0 && (
        <div className="flex space-x-1 mb-3">
          {card.labels.slice(0, 3).map((label: string, i: number) => (
            <div
              key={i}
              className="h-2 rounded-full"
              style={{ backgroundColor: label, width: '40px' }}
            />
          ))}
          {card.labels.length > 3 && (
            <span className="text-xs text-white/60">+{card.labels.length - 3}</span>
          )}
        </div>
      )}
      
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={editedTitle}
          onChange={(e) => setEditedTitle(e.target.value)}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
          className="w-full px-2 py-1 bg-white/20 border border-white/30 rounded text-sm text-white mb-3 focus:outline-none focus:ring-1 focus:ring-white/50"
          style={{ font: 'inherit' }}
        />
      ) : (
        <h4 
          onClick={handleTitleClick}
          className="text-sm font-medium text-white mb-3 group-hover:text-white/90 pr-8 cursor-text"
        >
          {card.title}
        </h4>
      )}
      
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {card.dueDate && (
            <div className="flex items-center space-x-1 text-white/60">
              <Clock size={12} />
              <span className="text-xs">{new Date(card.dueDate).toLocaleDateString()}</span>
            </div>
          )}
          
          {(card.attachments || 0) > 0 && (
            <div className="flex items-center space-x-1 text-white/60">
              <Paperclip size={12} />
              <span className="text-xs">{card.attachments}</span>
            </div>
          )}
          
          {(card.comments || 0) > 0 && (
            <div className="flex items-center space-x-1 text-white/60">
              <MessageSquare size={12} />
              <span className="text-xs">{card.comments}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}