'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MoreHorizontal, Plus, X, Trash2, Edit3 } from 'lucide-react'
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { Column as ColumnInterface, Card } from '@/types'
import SortableCard from './SortableCard'
import { toast } from 'sonner'

interface ColumnProps {
  column: ColumnInterface
  onUpdateColumns: (columns: ColumnInterface[] | ((prev: ColumnInterface[]) => ColumnInterface[])) => void
  onDeleteColumn: (columnId: string) => void
}

export default function Column({ column, onUpdateColumns, onDeleteColumn }: ColumnProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isAddingCard, setIsAddingCard] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [title, setTitle] = useState(column.title)
  const [newCardTitle, setNewCardTitle] = useState('')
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

  const handleUpdateCard = (cardId: string, updates: Partial<Card>) => {
  const allCards = JSON.parse(localStorage.getItem('cards') || '[]')
  const updatedCards = allCards.map((card: Card) =>
    card.id === cardId ? { ...card, ...updates, updatedAt: new Date().toISOString() } : card
  )
  localStorage.setItem('cards', JSON.stringify(updatedCards))

  onUpdateColumns(prev => prev.map(col => 
    col.id === column.id 
      ? { 
          ...col, 
          cards: col.cards.map(card => 
            card.id === cardId ? { ...card, ...updates } : card
          )
        }
      : col
  ))

  toast.success('Cartão atualizado com sucesso!')
}

const handleDeleteCard = (cardId: string) => {
  const allCards = JSON.parse(localStorage.getItem('cards') || '[]')
  const updatedCards = allCards.filter((card: Card) => card.id !== cardId)
  localStorage.setItem('cards', JSON.stringify(updatedCards))

  onUpdateColumns(prev => prev.map(col => 
    col.id === column.id 
      ? { 
          ...col, 
          cards: col.cards.filter(card => card.id !== cardId)
        }
      : col
  ))

  toast.success('Cartão excluído com sucesso!')
}

  const handleAddCard = () => {
  if (column.cards.length >= 5) {
    toast.error('Limite máximo de 5 cartões por lista atingido!')
    return
  }

  if (!newCardTitle.trim() || !column.id) return

  const newCard: Card = {
    id: Math.random().toString(36).substr(2, 9),
    title: newCardTitle.trim(),
    columnId: column.id,
    userId: '',
    position: column.cards.length,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    attachments: 0,
    comments: 0
  }

  const allCards = JSON.parse(localStorage.getItem('cards') || '[]')
  const updatedCards = [...allCards, newCard]
  localStorage.setItem('cards', JSON.stringify(updatedCards))

  onUpdateColumns(prev => prev.map(col => 
    col.id === column.id 
      ? { ...col, cards: [...col.cards, newCard] }
      : col
  ))

  setNewCardTitle('')
  setIsAddingCard(false)
  toast.success('Cartão criado com sucesso!')
}

  const handleTitleSave = () => {
    if (title.trim()) {
      const allColumns = JSON.parse(localStorage.getItem('columns') || '[]')
      const updatedColumns = allColumns.map((col: ColumnInterface) =>
        col.id === column.id ? { ...col, title, updatedAt: new Date().toISOString() } : col
      )
      localStorage.setItem('columns', JSON.stringify(updatedColumns))
      
      onUpdateColumns(prev => prev.map(col => 
        col.id === column.id ? { ...col, title } : col
      ))
      toast.success('Lista renomeada com sucesso!')
    }
    setIsEditing(false)
  }

  const handleDelete = () => {
    if (column.cards.length > 0) {
      if (!confirm(`Tem certeza que deseja excluir a lista "${column.title}" com ${column.cards.length} cartões?`)) {
        return
      }
    }
    onDeleteColumn(column.id)
    setIsMenuOpen(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-w-[280px] bg-white/10 backdrop-blur-lg rounded-xl shadow-xl border border-white/20"
    >
      <div className="p-4 flex items-center justify-between border-b border-white/10">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleSave}
            onKeyDown={(e) => e.key === 'Enter' && handleTitleSave()}
            className="flex-1 px-3 py-2 bg-white/20 border border-white/30 rounded-lg text-sm font-medium text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
            placeholder="Nome da lista"
          />
        ) : (
          <h3
            onClick={() => setIsEditing(true)}
            className="flex-1 text-sm font-semibold text-white cursor-text px-2 py-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            {column.title}
          </h3>
        )}
        
        <div className="relative" ref={menuRef}>
          <button 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-1 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <MoreHorizontal size={16} />
          </button>
          
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -10 }}
                className="absolute right-0 top-8 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10"
              >
                <button
                  onClick={() => {
                    setIsEditing(true)
                    setIsMenuOpen(false)
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                >
                  <Edit3 size={14} />
                  <span>Renomear</span>
                </button>
                <button
                  onClick={handleDelete}
                  className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center space-x-2"
                >
                  <Trash2 size={14} />
                  <span>Excluir lista</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="p-3 space-y-2 max-h-[calc(100vh-250px)] overflow-y-auto">
        <SortableContext items={column.cards.map(card => card.id)} strategy={verticalListSortingStrategy}>
          {column.cards.map((card: Card, index: number) => (
            <SortableCard 
              key={card.id} 
              card={card} 
              index={index} 
              onUpdateCard={handleUpdateCard}
              onDeleteCard={handleDeleteCard}
            />
          ))}
        </SortableContext>

        <AnimatePresence>
          {isAddingCard ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white/5 rounded-lg p-3 border border-white/10"
            >
              <textarea
                value={newCardTitle}
                onChange={(e) => setNewCardTitle(e.target.value)}
                placeholder="Digite o título do cartão..."
                className="w-full px-3 py-2 bg-white/20 border border-white/30 rounded-lg text-sm text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50 resize-none"
                rows={3}
                autoFocus
              />
              <div className="flex items-center space-x-2 mt-3">
                <button
                  onClick={handleAddCard}
                  disabled={!newCardTitle.trim()}
                  className="px-4 py-2 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white text-sm rounded-lg transition-colors"
                >
                  Adicionar
                </button>
                <button
                  onClick={() => {
                    setIsAddingCard(false)
                    setNewCardTitle('')
                  }}
                  className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddingCard(true)}
              className="w-full p-3 text-sm text-white/80 hover:text-white hover:bg-white/10 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Plus size={16} />
              <span>Adicionar um cartão</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}